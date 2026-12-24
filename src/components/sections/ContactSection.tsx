"use client";

import { useState, type FormEvent } from "react";
import { containerClass, inputClass } from "@/lib/styles";
import { Select } from "@/components/common/FormFields";
import Icon from "@/components/common/Icon";

const SUPPORT_EMAIL = "contact@GoldCalculator.us.com";

function RequiredLabel({ children }: { children: string }) {
  return (
    <span className="text-sm font-semibold text-navy">
      {children} <span className="text-[#b91c1c]">*</span>
    </span>
  );
}

export default function ContactSection() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Question");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const fullName = `${firstName} ${lastName}`.trim();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="border-b border-line bg-white py-12 sm:py-16">
      <div
        className={`${containerClass} grid items-stretch gap-6 lg:grid-cols-[0.95fr_1.35fr] lg:gap-8`}
      >
        {/* Left Column: Single Dark Navy Conversation Card */}
        <aside className="relative isolate flex flex-col overflow-hidden rounded-3xl border border-navy-border bg-navy-deep p-7 text-white shadow-[0_20px_54px_rgba(11,21,49,0.22)] sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 -z-10 size-72 rounded-full border border-white/8 shadow-[0_0_0_28px_rgba(255,255,255,0.03)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-72 rounded-full bg-gold/12 blur-3xl"
          />

          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-gold-light">
            <Icon name="info" className="size-6" />
          </span>

          <h2 className="mt-6 text-[clamp(1.85rem,3.1vw,2.45rem)] leading-[1.08] font-extrabold tracking-[-0.035em] text-white">
            Let&apos;s Start a
            <span className="block italic text-gold-light">Conversation.</span>
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#d4deee] sm:text-[15px]">
            Have a question about our gold calculator or something to share?
            We&apos;re here to listen, help, and make your experience better.
          </p>

          <div className="mt-7 grid gap-4">
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-gold-light">
                <Icon name="book" className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-white sm:text-[15px]">
                  Questions &amp; Support
                </h3>
                <p className="mt-0.5 text-xs text-[#b9c6df] sm:text-sm">
                  Get help with any gold calculator question
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-gold-light">
                <Icon name="sparkles" className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-white sm:text-[15px]">
                  Ideas &amp; Feedback
                </h3>
                <p className="mt-0.5 text-xs text-[#b9c6df] sm:text-sm">
                  Your ideas help us improve
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-8">
            {/* <div className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-sm sm:p-5">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#ced8ec]">
                <Icon name="send" className="size-3.5 text-gold-light" />
                Email Us Directly
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2.5">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="min-w-0 break-all text-sm font-bold text-white hover:text-gold-light hover:underline sm:text-[15px]"
                >
                  {SUPPORT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:border-gold/60 hover:bg-gold hover:text-navy-deep"
                >
                  <Icon name={copied ? 'check' : 'copy'} className="size-3.5" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div> */}

            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-[#ced8ec]">
              <span className="size-2 rounded-full bg-gold-light" />
              We&apos;re always happy to hear from you.
            </p>
          </div>
        </aside>

        {/* Right Column: Contact Form */}
        <div
          id="contact-form"
          className="scroll-mt-24 rounded-3xl border border-gold-border bg-white p-6 shadow-[0_10px_30px_rgba(23,37,84,0.06)] sm:p-8"
        >
          <h2 className="text-[24px] font-bold tracking-[-.03em] text-navy">
            Send Us a Message
          </h2>
          <p className="mt-1 text-sm text-muted">
            Fill out the form and we&apos;ll be happy to help.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-2xl border border-[#cfe5d7] bg-[#f2fbf5] p-6 text-sm text-[#1e4d33]">
              <p className="flex items-center gap-2 font-bold">
                <Icon name="check" className="size-4" />
                Thank you, {fullName || "there"}!
              </p>
              <p className="mt-2 leading-relaxed">
                This static form preview has drafted your message locally (no
                backend email was sent). To send it directly, open your email
                client below:
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                    `[${topic}] Inquiry from ${fullName || "Website Visitor"}`,
                  )}&body=${encodeURIComponent(
                    `First Name: ${firstName}\nLast Name: ${lastName}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
                  )}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-bold text-navy-deep hover:bg-gold-hover"
                >
                  Open Email Draft <Icon name="arrow" className="size-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setFirstName("");
                    setLastName("");
                    setEmail("");
                    setTopic("General Question");
                    setMessage("");
                    setSubmitted(false);
                  }}
                  className="inline-flex min-h-10 items-center rounded-lg border border-navy/20 bg-white px-4 text-sm font-semibold text-navy hover:bg-cream"
                >
                  Send another message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid min-w-0 gap-2">
                  <RequiredLabel>First Name</RequiredLabel>
                  <input
                    required
                    type="text"
                    placeholder="Enter first name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className="grid min-w-0 gap-2">
                  <RequiredLabel>Last Name</RequiredLabel>
                  <input
                    required
                    type="text"
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="grid min-w-0 gap-2">
                <RequiredLabel>Email Address</RequiredLabel>
                <input
                  required
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="grid min-w-0 gap-2 text-sm font-semibold text-navy">
                What Can We Help You With?
                <Select value={topic} onChange={setTopic}>
                  <option value="General Question">General Question</option>
                  <option value="Calculation Feedback">
                    Calculation Feedback
                  </option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Feature Suggestion">Feature Suggestion</option>
                </Select>
              </label>

              <label className="grid min-w-0 gap-2">
                <RequiredLabel>Your Message</RequiredLabel>
                <textarea
                  required
                  rows={5}
                  placeholder="Tell us how we can help you..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-[#dcdfe6] bg-[#fcfcfe] px-3.5 py-3 text-sm font-medium text-navy placeholder-[#7d889c] focus:border-[#9a701e] focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-panel"
              >
                <Icon name="send" className="size-4 text-gold-light" />
                Send Message
                <Icon name="arrow" className="size-4 text-gold-light" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
