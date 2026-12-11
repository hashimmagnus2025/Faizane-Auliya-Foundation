import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import dotenv from "dotenv";

dotenv.config();

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "j".repeat(32);
process.env.JWT_EXPIRES_IN = "1h";
process.env.FRONTEND_URL = "http://localhost:3000";
process.env.RAZORPAY_KEY_ID = "";
process.env.RAZORPAY_KEY_SECRET = "";
process.env.RAZORPAY_WEBHOOK_SECRET = "";

const hasRealMongoUri =
  typeof process.env.MONGODB_URI === "string" &&
  (process.env.MONGODB_URI.startsWith("mongodb://") || process.env.MONGODB_URI.startsWith("mongodb+srv://")) &&
  !process.env.MONGODB_URI.includes("cluster.mongodb.net");

describe(
  "Donations, RBAC and Phase 5 CMS — integration (requires a real MONGODB_URI)",
  { skip: !hasRealMongoUri && "No real MONGODB_URI configured — skipping integration tests." },
  () => {
    let app, server, baseUrl, superadminToken, editorToken;
    let Donation;

    function fetchAs(token) {
      return (p, opts = {}) =>
        fetch(`${baseUrl}${p}`, {
          ...opts,
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...opts.headers },
        });
    }

    before(async () => {
      const { connectTestDb, clearTestDb } = await import("./helpers/testDb.js");
      await connectTestDb();
      await clearTestDb();

      ({ Donation } = await import("../src/models/Donation.js"));

      const { Admin } = await import("../src/models/Admin.js");
      const { hashPassword, issueSessionToken } = await import("../src/services/auth.service.js");

      const superadmin = await Admin.create({
        name: "Superadmin",
        email: "superadmin-donations@example.com",
        passwordHash: await hashPassword("whatever-123456"),
        role: "superadmin",
        isActive: true,
      });
      superadminToken = issueSessionToken(superadmin);

      const editor = await Admin.create({
        name: "Editor",
        email: "editor-donations@example.com",
        passwordHash: await hashPassword("whatever-123456"),
        role: "editor",
        isActive: true,
      });
      editorToken = issueSessionToken(editor);

      const { createApp } = await import("../src/app.js");
      app = createApp();
      server = app.listen(0);
      await new Promise((resolve) => server.once("listening", resolve));
      baseUrl = `http://127.0.0.1:${server.address().port}`;
    });

    after(async () => {
      await new Promise((resolve) => server.close(resolve));
      const { disconnectTestDb } = await import("./helpers/testDb.js");
      await disconnectTestDb();
    });

    describe("Public donation order creation", () => {
      let categoryId;

      before(async () => {
        const { DonationCategory } = await import("../src/models/DonationCategory.js");
        const category = await DonationCategory.create({
          name: "Test donations",
          normalizedName: "test donations",
        });
        categoryId = String(category._id);
      });

      test("returns 503 when Razorpay is not configured", async () => {
        const res = await fetch(`${baseUrl}/api/public/donations/order`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            donorName: "Test Donor",
            donorEmail: "donor@example.com",
            donorPhone: "9999999999",
            amount: 500,
            categoryId,
          }),
        });
        assert.equal(res.status, 503);
      });

      test("rejects an amount below the minimum", async () => {
        const res = await fetch(`${baseUrl}/api/public/donations/order`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            donorName: "Test Donor",
            donorEmail: "donor@example.com",
            donorPhone: "9999999999",
            amount: 1,
            categoryId,
          }),
        });
        assert.equal(res.status, 400);
      });
    });

    describe("Public donation payment verification — never trusts the browser", () => {
      let orderId;

      before(async () => {
        orderId = `order_test_${crypto.randomUUID()}`;
        await Donation.create({
          donorName: "Jane Donor",
          donorEmail: "jane@example.com",
          donorPhone: "9999999999",
          amount: 1000,
          razorpayOrderId: orderId,
          status: "created",
        });
      });

      test("rejects a bogus/unsigned payment claim without changing donation status", async () => {
        const res = await fetch(`${baseUrl}/api/public/donations/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderId,
            razorpay_payment_id: "pay_fake",
            razorpay_signature: "0".repeat(64),
          }),
        });
        assert.equal(res.status, 400);

        const donation = await Donation.findOne({ razorpayOrderId: orderId });
        assert.equal(donation.status, "created");
      });

      test("rejects non-hex suffixes on otherwise valid-looking HMAC signatures", async () => {
        const { verifyPaymentSignature } = await import("../src/services/razorpay.service.js");
        const paymentId = "pay_signature_format";
        const signature = crypto.createHmac("sha256", "unit-test-secret").update(`${orderId}|${paymentId}`).digest("hex");
        assert.equal(
          verifyPaymentSignature({ orderId, paymentId, signature, secret: "unit-test-secret" }),
          true,
        );
        assert.equal(
          verifyPaymentSignature({ orderId, paymentId, signature: `${signature}zz`, secret: "unit-test-secret" }),
          false,
        );
      });

      test(
        "a valid Checkout signature records pending verification, not payment success",
        {
          skip:
            !process.env.RAZORPAY_KEY_SECRET ||
            typeof process.env.RAZORPAY_KEY_ID !== "string" ||
            !process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_"),
        },
        async () => {
          const paymentId = `pay_${crypto.randomUUID()}`;
          const signature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${orderId}|${paymentId}`)
            .digest("hex");
          const res = await fetch(`${baseUrl}/api/public/donations/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: orderId,
              razorpay_payment_id: paymentId,
              razorpay_signature: signature,
            }),
          });
          const body = await res.json();
          assert.equal(res.status, 200, JSON.stringify(body));
          assert.equal(body.data.status, "pending");
          const donation = await Donation.findOne({ razorpayOrderId: orderId });
          assert.equal(donation.status, "pending");
          assert.equal(donation.razorpaySignatureVerified, true);
          assert.equal(donation.receiptNumber, undefined);
        },
      );

      test("status lookup requires the opaque token and does not expose donor contact details", async () => {
        const statusToken = crypto.randomBytes(32).toString("hex");
        await Donation.updateOne(
          { razorpayOrderId: orderId },
          { $set: { publicStatusTokenHash: crypto.createHash("sha256").update(statusToken).digest("hex") } },
        );
        const res = await fetch(`${baseUrl}/api/public/donations/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statusToken }),
        });
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.ok(["created", "pending"].includes(body.data.status));
        assert.equal(body.data.donorEmail, undefined);
        assert.equal(body.data.donorPhone, undefined);
      });
    });

    describe("Donation idempotency (service-level, no route involved)", () => {
      test("markDonationPaid is safe to call twice for the same verified webhook event", async () => {
        const { markDonationPaid } = await import("../src/services/donation.service.js");
        const orderId = `order_idem_${crypto.randomUUID()}`;
        await Donation.create({
          donorName: "Idem Donor",
          donorEmail: "idem@example.com",
          donorPhone: "9999999999",
          amount: 250,
          razorpayOrderId: orderId,
          status: "created",
        });

        const first = await markDonationPaid({ orderId, paymentId: "pay_once", amountInPaise: 25000, currency: "INR" });
        const second = await markDonationPaid({ orderId, paymentId: "pay_once", amountInPaise: 25000, currency: "INR" });

        assert.equal(first.status, "paid");
        assert.equal(second.status, "paid");
        assert.equal(first.receiptNumber, second.receiptNumber);
        assert.ok(first.receiptNumber?.startsWith("FAF-"));

        const count = await Donation.countDocuments({ razorpayOrderId: orderId });
        assert.equal(count, 1);
      });

      test("rejects the same Razorpay payment ID being attributed to another donation", async () => {
        const { markDonationPaid } = await import("../src/services/donation.service.js");
        const paymentId = `pay_duplicate_${crypto.randomUUID()}`;
        const firstOrder = `order_first_${crypto.randomUUID()}`;
        const secondOrder = `order_second_${crypto.randomUUID()}`;
        for (const orderId of [firstOrder, secondOrder]) {
          await Donation.create({
            donorName: "Duplicate Guard",
            donorEmail: "duplicate@example.com",
            donorPhone: "9999999999",
            amount: 250,
            razorpayOrderId: orderId,
            status: "created",
          });
        }
        await markDonationPaid({ orderId: firstOrder, paymentId, amountInPaise: 25000, currency: "INR" });
        await assert.rejects(
          markDonationPaid({ orderId: secondOrder, paymentId, amountInPaise: 25000, currency: "INR" }),
          { statusCode: 409 },
        );
        const second = await Donation.findOne({ razorpayOrderId: secondOrder });
        assert.equal(second.status, "created");
      });

      test("records unique partial refunds and only marks a fully refunded donation as refunded", async () => {
        const { markDonationRefunded } = await import("../src/services/donation.service.js");
        const orderId = `order_refund_${crypto.randomUUID()}`;
        const paymentId = `pay_refund_${crypto.randomUUID()}`;
        await Donation.create({
          donorName: "Refund Donor",
          donorEmail: "refund@example.com",
          donorPhone: "9999999999",
          amount: 1000,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          status: "paid",
        });
        await Donation.updateOne({ razorpayOrderId: orderId }, { $unset: { refundedAmountInPaise: 1 } });

        const firstRefund = await markDonationRefunded({
          paymentId,
          refundId: `rfnd_first_${crypto.randomUUID()}`,
          amountInPaise: 25000,
          eventId: "evt-refund-first",
        });
        assert.equal(firstRefund.status, "partially_refunded");
        assert.equal(firstRefund.refundedAmountInPaise, 25000);

        const finalRefundId = `rfnd_final_${crypto.randomUUID()}`;
        await markDonationRefunded({ paymentId, refundId: finalRefundId, amountInPaise: 75000, eventId: "evt-refund-final" });
        const duplicate = await markDonationRefunded({
          paymentId,
          refundId: finalRefundId,
          amountInPaise: 75000,
          eventId: "evt-refund-final-retry",
        });
        assert.equal(duplicate.status, "refunded");
        assert.equal(duplicate.refundedAmountInPaise, 100000);
        assert.equal(duplicate.refundHistory.length, 2);
      });

      test("allows a new checkout payment attempt after a prior attempt failed", async () => {
        const { markDonationFailed, markDonationPending, markDonationPaid } = await import(
          "../src/services/donation.service.js"
        );
        const orderId = `order_retry_${crypto.randomUUID()}`;
        const failedPaymentId = `pay_failed_${crypto.randomUUID()}`;
        const capturedPaymentId = `pay_captured_${crypto.randomUUID()}`;
        await Donation.create({
          donorName: "Retry Donor",
          donorEmail: "retry@example.com",
          donorPhone: "9999999999",
          amount: 500,
          razorpayOrderId: orderId,
        });

        await markDonationFailed({ orderId, paymentId: failedPaymentId, eventId: "evt-failed-attempt" });
        await markDonationPending({
          orderId,
          paymentId: capturedPaymentId,
          eventId: "evt-authorized-retry",
          source: "razorpay-webhook",
        });
        const paid = await markDonationPaid({
          orderId,
          paymentId: capturedPaymentId,
          amountInPaise: 50000,
          currency: "INR",
          eventId: "evt-captured-retry",
        });

        assert.equal(paid.status, "paid");
        assert.equal(paid.razorpayPaymentId, capturedPaymentId);
        assert.ok(paid.statusHistory.some((entry) => entry.paymentId === failedPaymentId));
      });
    });

    describe("Razorpay webhook endpoint", () => {
      test("rejects a delivery with no configured webhook secret / invalid signature", async () => {
        const rawBody = JSON.stringify({ event: "payment.captured", payload: {} });
        const res = await fetch(`${baseUrl}/api/webhooks/razorpay`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-razorpay-signature": "deadbeef" },
          body: rawBody,
        });
        assert.equal(res.status, 400);
      });
    });

    describe("Admin donation dashboard", () => {
      let panDonation;
      const publicStatusToken = "a".repeat(64);

      before(async () => {
        const donations = await Donation.create([
          {
            donorName: "Paid Donor",
            donorEmail: "paid@example.com",
            donorPhone: "9999999999",
            amount: 1500,
            category: "Education",
            razorpayOrderId: `order_${crypto.randomUUID()}`,
            razorpayPaymentId: `pay_${crypto.randomUUID()}`,
            status: "paid",
            receiptNumber: "FAF-TESTPAID",
            paidAt: new Date(),
            panNumber: "ABCDE1234F",
            publicStatusTokenHash: crypto.createHash("sha256").update(publicStatusToken).digest("hex"),
          },
          {
            donorName: "Failed Donor",
            donorEmail: "failed@example.com",
            donorPhone: "9999999999",
            amount: 2000,
            category: "General",
            razorpayOrderId: `order_${crypto.randomUUID()}`,
            status: "failed",
          },
        ]);
        panDonation = donations[0];
      });

      test("lists donations and computes paid totals", async () => {
        const res = await fetchAs(superadminToken)("/api/admin/donations?status=paid");
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.ok(body.data.length >= 1);
        assert.ok(body.meta.paidTotalAmount >= 1500);
      });

      test("search filters by donor email", async () => {
        const res = await fetchAs(superadminToken)("/api/admin/donations?search=failed@example.com");
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.equal(body.data.length, 1);
        assert.equal(body.data[0].donorEmail, "failed@example.com");
      });

      test("category is listed but PAN is excluded from donation lists and CSV", async () => {
        const res = await fetchAs(superadminToken)(`/api/admin/donations?search=${encodeURIComponent("paid@example.com")}`);
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.equal(body.data[0].category, "Education");
        assert.equal(body.data[0].panNumber, undefined);

        const csvRes = await fetchAs(superadminToken)("/api/admin/donations/export");
        const csv = await csvRes.text();
        assert.doesNotMatch(csv, /ABCDE1234F/);
      });

      test("only superadmins can read PAN in donation detail; public status and receipt omit it", async () => {
        const superadminRes = await fetchAs(superadminToken)(`/api/admin/donations/${panDonation._id}`);
        const superadminBody = await superadminRes.json();
        assert.equal(superadminRes.status, 200);
        assert.equal(superadminBody.data.panNumber, "ABCDE1234F");
        assert.equal(superadminBody.data.category, "Education");

        const editorRes = await fetchAs(editorToken)(`/api/admin/donations/${panDonation._id}`);
        const editorBody = await editorRes.json();
        assert.equal(editorRes.status, 200);
        assert.equal(editorBody.data.panNumber, undefined);

        const statusRes = await fetch(`${baseUrl}/api/public/donations/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statusToken: publicStatusToken }),
        });
        const statusBody = await statusRes.json();
        assert.equal(statusRes.status, 200);
        assert.equal(statusBody.data.panNumber, undefined);

        const receiptRes = await fetchAs(superadminToken)(`/api/admin/donations/${panDonation._id}/receipt`);
        const receiptBody = await receiptRes.json();
        assert.equal(receiptRes.status, 200);
        assert.equal(receiptBody.data.panNumber, undefined);
      });

      test("receipt is only available for paid donations", async () => {
        const failed = await Donation.findOne({ status: "failed" });
        const res = await fetchAs(superadminToken)(`/api/admin/donations/${failed._id}/receipt`);
        assert.equal(res.status, 400);

        const paid = await Donation.findOne({ status: "paid" });
        const okRes = await fetchAs(superadminToken)(`/api/admin/donations/${paid._id}/receipt`);
        const okBody = await okRes.json();
        assert.equal(okRes.status, 200);
        assert.equal(okBody.data.receiptNumber, "FAF-TESTPAID");
      });

      test("editor is forbidden from CSV export (superadmin-only, bulk PII)", async () => {
        const res = await fetchAs(editorToken)("/api/admin/donations/export");
        assert.equal(res.status, 403);
      });

      test("superadmin can export CSV", async () => {
        const res = await fetchAs(superadminToken)("/api/admin/donations/export");
        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type") ?? "", /text\/csv/);
        const text = await res.text();
        assert.match(text, /Receipt Number/);
      });
    });

    describe("RBAC on content delete routes", () => {
      let activityId;

      before(async () => {
        const res = await fetchAs(superadminToken)("/api/admin/activities", {
          method: "POST",
          body: JSON.stringify({ slug: "rbac-test", title: "RBAC Test", description: "d", icon: "Heart" }),
        });
        const body = await res.json();
        activityId = body.data._id;
      });

      test("editor cannot delete an activity", async () => {
        const res = await fetchAs(editorToken)(`/api/admin/activities/${activityId}`, { method: "DELETE" });
        assert.equal(res.status, 403);
      });

      test("editor CAN create/update content (not restricted)", async () => {
        const res = await fetchAs(editorToken)(`/api/admin/activities/${activityId}`, {
          method: "PUT",
          body: JSON.stringify({ title: "Updated by editor" }),
        });
        assert.equal(res.status, 200);
      });

      test("superadmin can delete the activity", async () => {
        const res = await fetchAs(superadminToken)(`/api/admin/activities/${activityId}`, { method: "DELETE" });
        assert.equal(res.status, 200);
      });
    });

    describe("Admin user management (superadmin-only)", () => {
      test("editor cannot list admin accounts", async () => {
        const res = await fetchAs(editorToken)("/api/admin/admins");
        assert.equal(res.status, 403);
      });

      test("superadmin can create a new editor account", async () => {
        const res = await fetchAs(superadminToken)("/api/admin/admins", {
          method: "POST",
          body: JSON.stringify({
            name: "New Editor",
            email: `new-editor-${crypto.randomUUID()}@example.com`,
            password: "another-whatever-123",
            role: "editor",
          }),
        });
        const body = await res.json();
        assert.equal(res.status, 201, JSON.stringify(body));
        assert.equal(body.data.role, "editor");
        assert.equal(body.data.passwordHash, undefined);
      });

      test("a superadmin cannot deactivate their own account (self-lockout guard)", async () => {
        const { Admin } = await import("../src/models/Admin.js");
        const self = await Admin.findOne({ email: "superadmin-donations@example.com" });
        const res = await fetchAs(superadminToken)(`/api/admin/admins/${self._id}`, {
          method: "PUT",
          body: JSON.stringify({ isActive: false }),
        });
        assert.equal(res.status, 400);
      });
    });

    describe("Phase 5 CMS resources — basic CRUD smoke", () => {
      test("testimonials: create, list, delete (superadmin)", async () => {
        const create = await fetchAs(superadminToken)("/api/admin/testimonials", {
          method: "POST",
          body: JSON.stringify({ name: "Verified Beneficiary", quote: "Real quote." }),
        });
        const created = await create.json();
        assert.equal(create.status, 201, JSON.stringify(created));

        const editorDelete = await fetchAs(editorToken)(`/api/admin/testimonials/${created.data._id}`, {
          method: "DELETE",
        });
        assert.equal(editorDelete.status, 403);

        const del = await fetchAs(superadminToken)(`/api/admin/testimonials/${created.data._id}`, {
          method: "DELETE",
        });
        assert.equal(del.status, 200);
      });

      test("impact stats: create and appear on public endpoint when published", async () => {
        const create = await fetchAs(superadminToken)("/api/admin/impact-stats", {
          method: "POST",
          body: JSON.stringify({ value: "300+", label: "students supported" }),
        });
        assert.equal(create.status, 201);

        const pub = await fetch(`${baseUrl}/api/public/impact-stats`);
        const pubBody = await pub.json();
        assert.equal(pub.status, 200);
        assert.ok(pubBody.data.some((s) => s.label === "students supported"));
      });

      test("schemes: rejects duplicate slug", async () => {
        const payload = { slug: "test-scheme", title: "Test Scheme", description: "d" };
        const first = await fetchAs(superadminToken)("/api/admin/schemes", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        assert.equal(first.status, 201);

        const second = await fetchAs(superadminToken)("/api/admin/schemes", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        assert.equal(second.status, 409);
      });

      test("donation tiers: public endpoint only returns published tiers", async () => {
        await fetchAs(superadminToken)("/api/admin/donation-tiers", {
          method: "POST",
          body: JSON.stringify({ amount: 500, label: "Supporter", published: true }),
        });
        await fetchAs(superadminToken)("/api/admin/donation-tiers", {
          method: "POST",
          body: JSON.stringify({ amount: 5000, label: "Hidden tier", published: false }),
        });

        const res = await fetch(`${baseUrl}/api/public/donations/tiers`);
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.ok(body.data.every((t) => t.published !== false));
        assert.ok(body.data.some((t) => t.label === "Supporter"));
        assert.ok(!body.data.some((t) => t.label === "Hidden tier"));
      });

      test("donation categories: create, edit, publish publicly and preserve donation snapshot on delete", async () => {
        const categoryName = `Category ${crypto.randomUUID()}`;
        const create = await fetchAs(editorToken)("/api/admin/donation-categories", {
          method: "POST",
          body: JSON.stringify({ name: categoryName }),
        });
        const created = await create.json();
        assert.equal(create.status, 201, JSON.stringify(created));

        const duplicate = await fetchAs(superadminToken)("/api/admin/donation-categories", {
          method: "POST",
          body: JSON.stringify({ name: categoryName.toLowerCase() }),
        });
        assert.equal(duplicate.status, 409);

        const renamed = `${categoryName} Updated`;
        const update = await fetchAs(editorToken)(`/api/admin/donation-categories/${created.data._id}`, {
          method: "PUT",
          body: JSON.stringify({ name: renamed }),
        });
        assert.equal(update.status, 200);

        const publicList = await fetch(`${baseUrl}/api/public/donations/categories`);
        const publicBody = await publicList.json();
        assert.equal(publicList.status, 200);
        assert.ok(publicBody.data.some((category) => category.name === renamed));

        const editorDelete = await fetchAs(editorToken)(`/api/admin/donation-categories/${created.data._id}`, {
          method: "DELETE",
        });
        assert.equal(editorDelete.status, 403);

        const historicalDonation = await Donation.create({
          donorName: "Category Snapshot Donor",
          donorEmail: "category-snapshot@example.com",
          donorPhone: "9999999999",
          amount: 100,
          category: renamed,
          razorpayOrderId: `order_${crypto.randomUUID()}`,
        });
        const remove = await fetchAs(superadminToken)(`/api/admin/donation-categories/${created.data._id}`, {
          method: "DELETE",
        });
        assert.equal(remove.status, 200);
        assert.equal((await Donation.findById(historicalDonation._id)).category, renamed);
      });
    });

    test("donation order requires a category and validates optional PAN", async () => {
      const { donationOrderSchema } = await import("../src/validators/donation.validators.js");
      const base = {
        donorName: "Donor",
        donorEmail: "donor@example.com",
        donorPhone: "9999999999",
        amount: 500,
      };
      assert.equal(donationOrderSchema.safeParse({ ...base, categoryId: "0123456789abcdef01234567" }).success, true);
      assert.equal(
        donationOrderSchema.safeParse({
          ...base,
          categoryId: "0123456789abcdef01234567",
          panNumber: "abcde1234f",
        }).data.panNumber,
        "ABCDE1234F",
      );
      assert.equal(
        donationOrderSchema.safeParse({
          ...base,
          categoryId: "0123456789abcdef01234567",
          panNumber: "not-a-pan",
        }).success,
        false,
      );
      assert.equal(donationOrderSchema.safeParse(base).success, false);
    });

    describe("Contact form submissions", () => {
      test("public can submit, admin can list and update status, editor cannot delete", async () => {
        const submit = await fetch(`${baseUrl}/api/public/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "Visitor", email: "visitor@example.com", message: "Hello there." }),
        });
        const submitBody = await submit.json();
        assert.equal(submit.status, 201);

        const list = await fetchAs(superadminToken)("/api/admin/contact-submissions");
        const listBody = await list.json();
        assert.equal(list.status, 200);
        assert.ok(listBody.data.length >= 1);

        const markRead = await fetchAs(editorToken)(`/api/admin/contact-submissions/${submitBody.data.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: "read" }),
        });
        assert.equal(markRead.status, 200);

        const editorDelete = await fetchAs(editorToken)(`/api/admin/contact-submissions/${submitBody.data.id}`, {
          method: "DELETE",
        });
        assert.equal(editorDelete.status, 403);
      });
    });
  },
);
