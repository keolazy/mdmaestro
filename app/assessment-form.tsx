"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import Cal from "@calcom/embed-react";

const consentCopy = "I agree that MDMaestro may use these details to respond to this assessment and contact me about the pilot.";
const steps = ["Your spa", "Inquiry channels", "Follow-up", "Booking tools", "Inquiry volume", "Your details"];
const channelOptions = ["LINE", "Instagram", "Phone calls", "WhatsApp", "Facebook", "Website", "Other"];
const gapOptions = ["Replies take too long", "Follow-up is inconsistent", "Some inquiries get missed", "Customers do not complete bookings", "We are not sure what is working", "Other"];
const calBookingPath = process.env.NEXT_PUBLIC_CALCOM_BOOKING_PATH?.trim().replace(/^\/+|\/+$/g, "") || "nate-k-xw6mew/15min";

type Answers = {
  spaName: string; area: string; channels: string[]; otherChannel: string; gaps: string[];
  bookingTool: string; inquiryRange: string; contactName: string; email: string;
  phone: string; contactMethod: string; contactTime: string; consent: boolean;
};

const emptyAnswers: Answers = {
  spaName: "", area: "", channels: [], otherChannel: "", gaps: [], bookingTool: "",
  inquiryRange: "", contactName: "", email: "", phone: "", contactMethod: "", contactTime: "No preference", consent: false,
};

export function AssessmentForm() {
  const [answers, setAnswers] = useState<Answers>(emptyAnswers);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"editing" | "submitting" | "failed" | "success">("editing");
  const [utm, setUtm] = useState<Record<string, string>>({});
  const submissionId = useRef("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus();
    previousStep.current = step;
  }, [step]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const values: Record<string, string> = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      const value = params.get(key)?.trim();
      if (value) values[key] = value.slice(0, 200);
    }
    setUtm(values);
  }, []);

  function update<K extends keyof Answers>(key: K, value: Answers[K]) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  function validateCurrentStep() {
    if (step === 0 && (!answers.spaName.trim() || !answers.area.trim())) return "Add your spa name and Bangkok area to continue.";
    if (step === 1 && answers.channels.length === 0) return "Choose at least one inquiry channel.";
    if (step === 1 && answers.channels.includes("Other") && !answers.otherChannel.trim()) return "Type the other channel you use.";
    if (step === 2 && answers.gaps.length === 0) return "Choose at least one follow-up challenge.";
    if (step === 3 && !answers.bookingTool.trim()) return "Tell us what booking or customer-management tool you use, or enter “None”.";
    if (step === 5) {
      if (!answers.contactName.trim()) return "Add your name so we know who to contact.";
      if (!answers.email.trim() && !answers.phone.trim()) return "Add an email address or phone number.";
      if (answers.email && !/^\S+@\S+\.\S+$/.test(answers.email)) return "Enter a valid email address.";
      if (!answers.contactMethod) return "Choose how you would like us to contact you.";
      if (answers.contactMethod === "Email" && !answers.email.trim()) return "Add an email address for us to contact you by email.";
      if (answers.contactMethod !== "Email" && !answers.phone.trim()) return `Add a phone number for us to contact you by ${answers.contactMethod}.`;
      if (!answers.consent) return "Please agree to the follow-up described in the privacy notice to submit.";
    }
    return "";
  }

  function validateAllAnswers() {
    if (!answers.spaName.trim() || !answers.area.trim()) return "Add your spa name and Bangkok area to continue.";
    if (answers.channels.length === 0) return "Choose at least one inquiry channel.";
    if (answers.channels.includes("Other") && !answers.otherChannel.trim()) return "Type the other channel you use.";
    if (answers.gaps.length === 0) return "Choose at least one follow-up challenge.";
    if (!answers.bookingTool.trim()) return "Tell us what booking or customer-management tool you use, or enter “None”.";
    if (!answers.contactName.trim()) return "Add your name so we know who to contact.";
    if (!answers.contactMethod) return "Choose how you would like us to contact you.";
    if (answers.contactMethod === "Email" && !answers.email.trim()) return "Add an email address for us to contact you by email.";
    if (answers.contactMethod !== "Email" && !answers.phone.trim()) return `Add a phone number for us to contact you by ${answers.contactMethod}.`;
    if (answers.email && !/^\S+@\S+\.\S+$/.test(answers.email)) return "Enter a valid email address.";
    if (!answers.consent) return "Please agree to the follow-up described in the privacy notice to submit.";
    return "";
  }

  function next() {
    const message = validateCurrentStep();
    if (message) { setError(message); return; }
    setError("");
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  function back() {
    setError("");
    setStep((value) => Math.max(value - 1, 0));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < steps.length - 1) {
      next();
      return;
    }
    const message = validateAllAnswers();
    if (message) { setError(message); return; }
    if (!submissionId.current) submissionId.current = crypto.randomUUID();
    const website = new FormData(event.currentTarget).get("website");
    setStatus("submitting");
    setError("");
    try {
      const response = await fetch("/api/lead-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, submissionId: submissionId.current, utm, website: typeof website === "string" ? website : "" }),
      });
      if (!response.ok) {
        let message = "We could not send your assessment. Please try again.";
        try { const data = await response.json(); if (typeof data.error === "string") message = data.error; } catch { /* keep safe fallback */ }
        throw new Error(message);
      }
      setStatus("success");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not send your assessment. Please try again.");
      setStatus("failed");
    }
  }

  const progress = ((step + 1) / steps.length) * 100;
  const selectedGaps = answers.gaps;

  return (
    <section className="assessment-card" aria-labelledby="assessment-title">
      {status === "success" ? (
        <div className="assessment-result" role="status">
          <span className="assessment-step-label">Assessment received</span>
          <h3 id="assessment-title">Thanks, {answers.contactName}.</h3>
          <p>Your assessment was submitted. You identified these follow-up challenges: <strong>{selectedGaps.join(", ").toLowerCase()}</strong>. Choose a time for us to review them together.</p>
          {calBookingPath ? (
            <div className="assessment-booking-embed">
              <Cal
                calLink={`${calBookingPath}?name=${encodeURIComponent(answers.contactName)}${answers.email ? `&email=${encodeURIComponent(answers.email)}` : ""}`}
                config={{ layout: "month_view", theme: "light" }}
                style={{ width: "100%", height: "700px", overflow: "auto" }}
              />
            </div>
          ) : (
            <Button className="md-button primary-button" variant="primary" size="lg" label="Choose a 15-minute time" href="https://cal.com/nate-k-xw6mew/15min" target="_blank" rel="noreferrer" />
          )}
        </div>
      ) : (
        <>
          <div className="assessment-header">
            <div><span className="assessment-step-label">Step {step + 1} of {steps.length}</span><h3 id="assessment-title" ref={headingRef} tabIndex={-1}>{steps[step]}</h3></div>
            <span className="assessment-percent">{Math.round(progress)}%</span>
          </div>
          <ProgressBar className="assessment-progress" label="Assessment progress" value={step + 1} max={steps.length} isLabelHidden />
          <form onSubmit={submit} noValidate>
            <label className="sr-only" aria-hidden="true" tabIndex={-1}>
              Website
              <input name="website" type="text" defaultValue="" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="assessment-question" key={step}>
              {step === 0 && <>
                {/* TODO: Add a Google Maps location picker for the spa location. */}
                <p className="assessment-prompt">Tell us which spa and Bangkok area this is for.</p>
                <label className="assessment-field">Spa or business name<input autoFocus value={answers.spaName} onChange={(e) => update("spaName", e.target.value)} autoComplete="organization" /></label>
                <label className="assessment-field">Bangkok area<input value={answers.area} onChange={(e) => update("area", e.target.value)} placeholder="e.g. Ari, Sukhumvit, Silom" /></label>
              </>}
              {step === 1 && <>
                <p className="assessment-prompt">Where do new inquiries usually come from? Choose all that apply.</p>
                <fieldset className="assessment-options"><legend className="sr-only">Inquiry channels</legend>{channelOptions.map((option) => <label className="assessment-choice" key={option}><input type="checkbox" checked={answers.channels.includes(option)} onChange={(e) => {
                  const selected = e.target.checked;
                  update("channels", selected ? [...answers.channels, option] : answers.channels.filter((item) => item !== option));
                  if (option === "Other" && !selected) update("otherChannel", "");
                }} /><span>{option}</span></label>)}</fieldset>
                {answers.channels.includes("Other") && <label className="assessment-field">Other channel<input value={answers.otherChannel} onChange={(e) => update("otherChannel", e.target.value)} placeholder="e.g. TikTok or Google Maps" maxLength={120} required /></label>}
              </>}
              {step === 2 && <>
                <p className="assessment-prompt">Which of these make it harder to turn inquiries into bookings? Choose all that apply.</p>
                <fieldset className="assessment-options"><legend className="sr-only">Follow-up challenges</legend>{gapOptions.map((option) => <label className="assessment-choice" key={option}><input type="checkbox" checked={answers.gaps.includes(option)} onChange={(e) => update("gaps", e.target.checked ? [...answers.gaps, option] : answers.gaps.filter((item) => item !== option))} /><span>{option}</span></label>)}</fieldset>
              </>}
              {step === 3 && <>
                <p className="assessment-prompt">What booking calendar or customer-management tool does your team use?</p>
                <label className="assessment-field">Current booking or CRM tool<input autoFocus value={answers.bookingTool} onChange={(e) => update("bookingTool", e.target.value)} placeholder="e.g. Google Calendar, Fresha, a spreadsheet, a notes app, or None" /></label>
              </>}
              {step === 4 && <>
                <p className="assessment-prompt">In a typical month, about how many people contact your spa to ask about a service?</p>
                <label className="assessment-field">People who ask about your services each month <span className="optional-note">Optional</span><select value={answers.inquiryRange} onChange={(e) => update("inquiryRange", e.target.value)}><option value="">Prefer not to say</option><option value="0–20">0–20 people</option><option value="21–50">21–50 people</option><option value="51–100">51–100 people</option><option value="101–250">101–250 people</option><option value="More than 250">More than 250 people</option><option>Not sure</option></select></label>
              </>}
              {step === 5 && <>
                <p className="assessment-prompt">Share the contact details you would like us to use to reply about this assessment and the pilot.</p>
                <label className="assessment-field">Your name<input autoFocus value={answers.contactName} onChange={(e) => update("contactName", e.target.value)} autoComplete="name" /></label>
                <div className="assessment-two-fields"><label className="assessment-field">Email<input type="email" value={answers.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" /></label><label className="assessment-field">Phone (for WhatsApp or LINE)<input type="tel" value={answers.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" /></label></div>
                <label className="assessment-field">Preferred contact method<select value={answers.contactMethod} onChange={(e) => update("contactMethod", e.target.value)}><option value="">Choose one</option><option>WhatsApp</option><option>LINE</option><option>Email</option></select></label>
                <label className="assessment-field">Preferred callback time <span className="optional-note">Optional</span><select value={answers.contactTime} onChange={(e) => update("contactTime", e.target.value)}><option>No preference</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
                <label className="assessment-consent"><input type="checkbox" checked={answers.consent} onChange={(e) => update("consent", e.target.checked)} /><span>{consentCopy} Read our <a href="/privacy" target="_blank" rel="noreferrer">privacy notice</a>.</span></label>
              </>}
            </div>
            {error && <p className="assessment-error" role="alert">{error}{status === "failed" && <span> Your answers are only held in this page’s memory and will be lost if you reload or close it.</span>}</p>}
            <div className="assessment-actions">
              {step > 0 && <Button className="md-button assessment-back" variant="ghost" label="Back" onClick={back} isDisabled={status === "submitting"} />}
              {step < steps.length - 1 ? <Button className="md-button primary-button" variant="primary" label="Next" type="button" onClick={next} /> : <Button className="md-button primary-button" variant="primary" label={status === "submitting" ? "Sending…" : status === "failed" ? "Try again" : "Send assessment"} type="submit" isLoading={status === "submitting"} />}
            </div>
          </form>
        </>
      )}
    </section>
  );
}
