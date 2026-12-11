"use client";

import { useState } from "react";
import { AlertCircle, Send, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { contact } from "@/content/site";
import { publicApiUrl } from "@/lib/public-api";

type Fields = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

type Errors = Partial<Record<keyof Fields, string>>;

const empty: Fields = { name: "", email: "", phone: "", subject: "", message: "" };

function validate(values: Fields): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) errors.email = "Please enter your email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Please enter a valid email address.";
  if (values.phone && !/^[\d+\-\s()]{6,}$/.test(values.phone))
    errors.phone = "Please enter a valid phone number.";
  if (!values.subject.trim()) errors.subject = "Please add a subject.";
  if (!values.message.trim()) errors.message = "Please write a message.";
  else if (values.message.trim().length < 10)
    errors.message = "Your message is a little short.";
  return errors;
}

/** Accessible, client-side validated contact form. Submits to the backend
 * (stored in MongoDB, visible in the admin inbox); falls back to a mailto
 * link only if the request itself fails (network/server error), so a
 * visitor's message is never silently lost. */
export function ContactForm() {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [sending, setSending] = useState(false);

  const update =
    (key: keyof Fields) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement
      >,
    ) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // focus the first invalid field
      const first = document.getElementById(
        `cf-${Object.keys(found)[0]}`,
      );
      first?.focus();
      return;
    }

    setSending(true);
    setSubmitError(false);
    try {
      const res = await fetch(publicApiUrl("/api/public/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone || null,
          subject: values.subject,
          message: values.message,
        }),
      });
      if (!res.ok) throw new Error("Request failed.");
      setSubmitted(true);
      setValues(empty);
    } catch {
      // Honest fallback if the request itself fails — never claim success.
      const body = encodeURIComponent(
        `Name: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone || "—"}\n\n${values.message}`,
      );
      const subject = encodeURIComponent(values.subject);
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      setSubmitError(true);
    } finally {
      setSending(false);
    }
  };

  const fieldBase =
    "w-full rounded-sm border bg-white px-4 py-3 text-body-sm text-charcoal placeholder:text-neutral-400 focus-visible:outline-none";
  const okBorder = "border-neutral-200 focus-visible:border-gold-500";
  const errBorder = "border-error focus-visible:border-error";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {submitted && !submitError ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-gold-200 bg-gold-50 px-5 py-4 text-body-sm text-neutral-700"
        >
          <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden />
          <p>Thank you — your message has been received. We&rsquo;ll get back to you soon.</p>
        </div>
      ) : null}
      {submitted && submitError ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-gold-200 bg-gold-50 px-5 py-4 text-body-sm text-neutral-700"
        >
          <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden />
          <p>
            We couldn&rsquo;t reach the server, so your email app should have opened with your message
            ready to send to <strong>{contact.email}</strong> instead.
          </p>
        </div>
      ) : null}

      <Field
        id="cf-name"
        label="Name"
        required
        error={errors.name}
        className={`${fieldBase} ${errors.name ? errBorder : okBorder}`}
        value={values.name}
        onChange={update("name")}
        autoComplete="name"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="cf-email"
          label="Email"
          type="email"
          required
          error={errors.email}
          className={`${fieldBase} ${errors.email ? errBorder : okBorder}`}
          value={values.email}
          onChange={update("email")}
          autoComplete="email"
          inputMode="email"
        />
        <Field
          id="cf-phone"
          label="Phone (optional)"
          type="tel"
          error={errors.phone}
          className={`${fieldBase} ${errors.phone ? errBorder : okBorder}`}
          value={values.phone}
          onChange={update("phone")}
          autoComplete="tel"
          inputMode="tel"
        />
      </div>

      <Field
        id="cf-subject"
        label="Subject"
        required
        error={errors.subject}
        className={`${fieldBase} ${errors.subject ? errBorder : okBorder}`}
        value={values.subject}
        onChange={update("subject")}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="cf-message" className="text-label uppercase text-neutral-600">
          Message <span className="text-gold-600">*</span>
        </label>
        <textarea
          id="cf-message"
          required
          rows={6}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
          className={`${fieldBase} resize-y ${errors.message ? errBorder : okBorder}`}
          value={values.message}
          onChange={update("message")}
        />
        {errors.message ? (
          <FieldError id="cf-message-err">{errors.message}</FieldError>
        ) : null}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={sending} className="mt-1 w-full sm:w-auto">
        <Send className="h-5 w-5" strokeWidth={1.75} />
        {sending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  required,
  className,
  ...rest
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label uppercase text-neutral-600">
        {label} {required ? <span className="text-gold-600">*</span> : null}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={className}
        {...rest}
      />
      {error ? <FieldError id={`${id}-err`}>{error}</FieldError> : null}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span id={id} className="flex items-center gap-1.5 text-caption text-error">
      <AlertCircle className="h-3.5 w-3.5" aria-hidden />
      {children}
    </span>
  );
}
