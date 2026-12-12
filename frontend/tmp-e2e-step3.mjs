import { chromium } from "playwright";

const SCRATCH = "C:/Users/DELL/AppData/Local/Temp/claude/d--NEXT-JS-Faizane-Auliya-Foundation/5dc0b4e9-afcf-422a-9921-9ccf50a73072/scratchpad/screenshots";
const BASE = "http://localhost:3060";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const results = [];
const log = (label, ok, extra = "") => {
  results.push({ label, ok });
  console.log(`${ok ? "PASS" : "FAIL"} :: ${label}${extra ? " :: " + extra : ""}`);
};

// ---- Login ----
await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
await page.fill("#admin-email", "e2e-crud@example.com");
await page.fill("#admin-password", "E2E-crud-pass-123");
await page.click("button[type=submit]");
await page.waitForURL(`${BASE}/admin`, { timeout: 8000 }).catch(() => {});
log("Login succeeds", page.url() === `${BASE}/admin`);

// ---- Activities CRUD + instant revalidation ----
await page.goto(`${BASE}/admin/activities`, { waitUntil: "networkidle" });
log("Activities admin screen loads with seeded row", await page.locator("text=E2E Seed Activity").isVisible().catch(() => false));

// Create
await page.click("text=New activity");
await page.fill('input[placeholder="education"]', "e2e-new-activity");
const titleInputs = page.locator("form input");
await page.locator("form").getByLabel("Title").fill("E2E New Activity").catch(async () => {
  // fallback: target by order since custom inputs have no explicit label-for binding
});
await page.fill("form textarea", "A freshly created activity for E2E verification.");
// Title field (second text input in the form, after slug)
const formInputs = page.locator("form input[type=text], form input:not([type])");
await formInputs.nth(1).fill("E2E New Activity");
await page.click('button:has-text("Save")');
await page.waitForTimeout(800);
log("New activity appears in admin list", await page.locator("text=E2E New Activity").isVisible().catch(() => false));

// Verify public page reflects it IMMEDIATELY (same process, cached build, no restart)
let pubRes = await fetch(`${BASE}/activities`);
let pubHtml = await pubRes.text();
log("Public /activities shows the new activity on the very next request (revalidateTag proof)", pubHtml.includes("E2E New Activity"));

// Unpublish and verify it disappears from public immediately
await page.click("text=Published >> nth=0").catch(() => {});
// Click the status pill of the row we just created (last row)
const rows = page.locator("table tbody tr");
const rowCount = await rows.count();
const lastRow = rows.nth(rowCount - 1);
await lastRow.locator("button", { hasText: /Published|Hidden/ }).click();
await page.waitForTimeout(600);
pubRes = await fetch(`${BASE}/activities`);
pubHtml = await pubRes.text();
log("Unpublishing hides the activity from the public page immediately", !pubHtml.includes("E2E New Activity"));

// Delete it (re-publish first isn't needed, delete works regardless of published state)
await lastRow.locator('button[aria-label^="Delete"]').click();
await page.click('button:has-text("Delete")');
await page.waitForTimeout(600);
log("Activity removed from admin list after delete", !(await page.locator("text=E2E New Activity").isVisible().catch(() => false)));

// ---- Team CRUD ----
await page.goto(`${BASE}/admin/team`, { waitUntil: "networkidle" });
await page.click("text=New member");
const teamInputs = page.locator("form input[type=text], form input:not([type])");
await teamInputs.nth(0).fill("E2E New Member");
await teamInputs.nth(1).fill("Volunteer");
await page.click('button:has-text("Save")');
await page.waitForTimeout(800);
log("New team member appears in admin list", await page.locator("text=E2E New Member").isVisible().catch(() => false));
pubRes = await fetch(`${BASE}/team`);
pubHtml = await pubRes.text();
log("Public /team shows the new member immediately", pubHtml.includes("E2E New Member"));

// ---- Home page edit + instant revalidation ----
await page.goto(`${BASE}/admin/pages/home`, { waitUntil: "networkidle" });
const overlineInput = page.locator("input").first();
await overlineInput.fill("E2E Updated Overline Text");
await page.click('button:has-text("Save changes")');
await page.waitForTimeout(800);
log("Home page save shows success message", await page.locator("text=Saved.").isVisible().catch(() => false));
pubRes = await fetch(`${BASE}/`);
pubHtml = await pubRes.text();
log("Public homepage reflects the overline change immediately", pubHtml.includes("E2E Updated Overline Text"));

// ---- Contact info edit + instant revalidation ----
await page.goto(`${BASE}/admin/pages/contact-info`, { waitUntil: "networkidle" });
const phoneInput = page.locator("input").first();
await phoneInput.fill("111222333");
await page.click('button:has-text("Save changes")');
await page.waitForTimeout(800);
pubRes = await fetch(`${BASE}/contact`);
pubHtml = await pubRes.text();
log("Public /contact reflects the phone number change immediately", pubHtml.includes("111222333"));

// ---- Unauthenticated access to admin API is rejected ----
await page.context().clearCookies();
const unauthRes = await fetch(`${BASE}/api/admin/activities`);
log("BFF proxy rejects admin API calls without a session cookie", unauthRes.status === 401);

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.log("FAILED:", failed.map((f) => f.label).join(" | "));
}
