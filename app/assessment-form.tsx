"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import Cal from "@calcom/embed-react";

const consentCopy = "I agree that MDMaestro may use these details to respond to this assessment and contact me about the pilot.";
const steps = ["Your spa", "Lead sources", "Follow-up", "Systems & booking", "Inquiry volume & value", "Your details"];
const leadSourceOptions = ["Google Search or Maps", "Instagram", "TikTok", "Facebook", "LINE", "WhatsApp", "Paid ads", "Returning customers", "Referrals", "Walk-ins", "Other"];
const gapOptions = ["Follow-up is slow or inconsistent", "Some inquiries get missed", "Customers do not complete bookings", "Customers book but do not show up", "We are not sure what is working", "Other"];
const leadTrackingOptions = ["CRM", "Spreadsheet", "POS system", "Booking/calendar app", "LINE or WhatsApp chats", "No consistent lead tracking", "Other"];
const bookingChannels = ["LINE", "WhatsApp", "Neither"];
const phoneCodes = [
  ["Thailand (+66)", "+66"], ["United States / Canada (+1)", "+1"], ["United Kingdom (+44)", "+44"],
  ["China (+86)", "+86"], ["Hong Kong (+852)", "+852"], ["Singapore (+65)", "+65"],
  ["Australia (+61)", "+61"], ["New Zealand (+64)", "+64"], ["Germany (+49)", "+49"],
  ["France (+33)", "+33"], ["Italy (+39)", "+39"], ["Netherlands (+31)", "+31"],
  ["Spain (+34)", "+34"], ["Switzerland (+41)", "+41"], ["Japan (+81)", "+81"],
  ["India (+91)", "+91"],
];
const calBookingPath = process.env.NEXT_PUBLIC_CALCOM_BOOKING_PATH?.trim().replace(/^\/+|\/+$/g, "") || "nate-k-xw6mew/15min";

type Answers = {
  spaName: string; spaWebsite: string; area: string; leadSources: string[]; otherLeadSource: string; gaps: string[];
  leadTrackingMethods: string[]; crmName: string; spreadsheetName: string; posName: string; bookingSystemName: string; otherLeadTrackingMethod: string;
  bookingChannels: string[]; inquiryRange: string; firstVisitRevenue: string; contactName: string; email: string;
  phone: string; phoneCountryCode: string; otherPhoneCountryCode: string; lineContact: string;
  contactMethod: string; contactTime: string; consent: boolean;
};

const emptyAnswers: Answers = {
  spaName: "", spaWebsite: "", area: "", leadSources: [], otherLeadSource: "", gaps: [], leadTrackingMethods: [], crmName: "", spreadsheetName: "", posName: "", bookingSystemName: "", otherLeadTrackingMethod: "",
  bookingChannels: [], inquiryRange: "", firstVisitRevenue: "", contactName: "", email: "", phone: "", phoneCountryCode: "+66", otherPhoneCountryCode: "", lineContact: "", contactMethod: "", contactTime: "No preference", consent: false,
};

function fullWhatsAppNumber(answers: Answers) {
  const countryCode = answers.phoneCountryCode === "other"
    ? answers.otherPhoneCountryCode.trim()
    : answers.phoneCountryCode;
  let nationalNumber = answers.phone.replace(/\D/g, "");
  if (countryCode === "+66") nationalNumber = nationalNumber.replace(/^0/, "");
  return `${countryCode}${nationalNumber}`;
}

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
    if (step === 0 && answers.spaWebsite.trim()) {
      try {
        const website = /^https?:\/\//i.test(answers.spaWebsite.trim()) ? answers.spaWebsite.trim() : `https://${answers.spaWebsite.trim()}`;
        const parsed = new URL(website);
        if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) return "Enter a valid website address, or leave it blank.";
      } catch {
        return "Enter a valid website address, or leave it blank.";
      }
    }
    if (step === 1 && answers.leadSources.length === 0) return "Choose at least one lead source.";
    if (step === 1 && answers.leadSources.includes("Other") && !answers.otherLeadSource.trim()) return "Type the other lead source you use.";
    if (step === 2 && answers.gaps.length === 0) return "Choose at least one follow-up challenge.";
    if (step === 3 && answers.leadTrackingMethods.length === 0) return "Choose the systems you use, or select “No consistent lead tracking”.";
    if (step === 3 && answers.leadTrackingMethods.includes("CRM") && !answers.crmName.trim()) return "Enter your CRM name, or type “Not sure”.";
    if (step === 3 && answers.leadTrackingMethods.includes("Spreadsheet") && !answers.spreadsheetName.trim()) return "Enter your spreadsheet tool, or type “Not sure”.";
    if (step === 3 && answers.leadTrackingMethods.includes("POS system") && !answers.posName.trim()) return "Enter your POS name, or type “Not sure”.";
    if (step === 3 && answers.leadTrackingMethods.includes("Booking/calendar app") && !answers.bookingSystemName.trim()) return "Enter your booking app name, or type “Not sure”.";
    if (step === 3 && answers.leadTrackingMethods.includes("Other") && !answers.otherLeadTrackingMethod.trim()) return "Type the other way you track leads.";
    if (step === 3 && answers.bookingChannels.length === 0) return "Choose LINE, WhatsApp, or neither for booking.";
    if (step === 3 && answers.bookingChannels.includes("Neither") && answers.bookingChannels.length > 1) return "Choose “Neither” by itself, or select the channels you use.";
    if (step === 5) {
      if (!answers.contactName.trim()) return "Add your name so we know who to contact.";
      if (!answers.contactMethod) return "Choose how you would like us to contact you.";
      if (answers.contactMethod === "Email" && !/^\S+@\S+\.\S+$/.test(answers.email.trim())) return "Enter a valid email address.";
      if (answers.contactMethod === "WhatsApp" && !/^\+[1-9]\d{6,14}$/.test(fullWhatsAppNumber(answers))) return "Enter a valid WhatsApp number with its country code.";
      if (answers.contactMethod === "LINE" && !answers.lineContact.trim()) return "Enter your LINE ID or the phone number linked to LINE.";
      if (!answers.consent) return "Please agree to the follow-up described in the privacy notice to submit.";
    }
    return "";
  }

  function validateAllAnswers() {
    if (!answers.spaName.trim() || !answers.area.trim()) return "Add your spa name and Bangkok area to continue.";
    if (answers.leadSources.length === 0) return "Choose at least one lead source.";
    if (answers.leadSources.includes("Other") && !answers.otherLeadSource.trim()) return "Type the other lead source you use.";
    if (answers.gaps.length === 0) return "Choose at least one follow-up challenge.";
    if (answers.leadTrackingMethods.length === 0) return "Choose the systems you use, or select “No consistent lead tracking”.";
    if (answers.leadTrackingMethods.includes("CRM") && !answers.crmName.trim()) return "Enter your CRM name, or type “Not sure”.";
    if (answers.leadTrackingMethods.includes("Spreadsheet") && !answers.spreadsheetName.trim()) return "Enter your spreadsheet tool, or type “Not sure”.";
    if (answers.leadTrackingMethods.includes("POS system") && !answers.posName.trim()) return "Enter your POS name, or type “Not sure”.";
    if (answers.leadTrackingMethods.includes("Booking/calendar app") && !answers.bookingSystemName.trim()) return "Enter your booking app name, or type “Not sure”.";
    if (answers.leadTrackingMethods.includes("Other") && !answers.otherLeadTrackingMethod.trim()) return "Type the other way you track leads.";
    if (answers.bookingChannels.length === 0 || (answers.bookingChannels.includes("Neither") && answers.bookingChannels.length > 1)) return "Choose LINE, WhatsApp, or neither for booking.";
    if (!answers.contactName.trim()) return "Add your name so we know who to contact.";
    if (!answers.contactMethod) return "Choose how you would like us to contact you.";
    if (answers.contactMethod === "Email" && !/^\S+@\S+\.\S+$/.test(answers.email.trim())) return "Enter a valid email address.";
    if (answers.contactMethod === "WhatsApp" && !/^\+[1-9]\d{6,14}$/.test(fullWhatsAppNumber(answers))) return "Enter a valid WhatsApp number with its country code.";
    if (answers.contactMethod === "LINE" && !answers.lineContact.trim()) return "Enter your LINE ID or the phone number linked to LINE.";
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
    const submissionAnswers = { ...answers };
    delete submissionAnswers.phoneCountryCode;
    delete submissionAnswers.otherPhoneCountryCode;
    const contactEmail = answers.contactMethod === "Email" ? answers.email.trim().toLowerCase() : "";
    const contactPhone = answers.contactMethod === "WhatsApp" ? fullWhatsAppNumber(answers) : "";
    const lineContact = answers.contactMethod === "LINE" ? answers.lineContact.trim() : "";
    setStatus("submitting");
    setError("");
    try {
      const response = await fetch("/api/lead-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...submissionAnswers, email: contactEmail, phone: contactPhone, lineContact, submissionId: submissionId.current, utm, website: typeof website === "string" ? website : "" }),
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
                calLink={`${calBookingPath}?name=${encodeURIComponent(answers.contactName)}${answers.contactMethod === "Email" && answers.email ? `&email=${encodeURIComponent(answers.email)}` : ""}${submissionId.current ? `&metadata[submissionId]=${encodeURIComponent(submissionId.current)}` : ""}`}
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
                <p className="assessment-prompt">Tell us which spa this is for. A website helps us review its current customer journey.</p>
                <label className="assessment-field">Spa or business name<input value={answers.spaName} onChange={(e) => update("spaName", e.target.value)} autoComplete="organization" /></label>
                <label className="assessment-field">Website (if you have one)<input type="url" value={answers.spaWebsite} onChange={(e) => update("spaWebsite", e.target.value)} placeholder="https://yourspa.com" maxLength={255} autoComplete="url" /></label>
                <label className="assessment-field">Bangkok area<input value={answers.area} onChange={(e) => update("area", e.target.value)} placeholder="e.g. Ari, Sukhumvit, Silom" /></label>
              </>}
              {step === 1 && <>
                <p className="assessment-prompt">Where do most new customers first hear about your spa? Choose all that apply.</p>
                <fieldset className="assessment-options"><legend className="sr-only">Main lead sources</legend>{leadSourceOptions.map((option) => <label className="assessment-choice" key={option}><input type="checkbox" checked={answers.leadSources.includes(option)} onChange={(e) => {
                  const selected = e.target.checked;
                  update("leadSources", selected ? [...answers.leadSources, option] : answers.leadSources.filter((item) => item !== option));
                  if (option === "Other" && !selected) update("otherLeadSource", "");
                }} /><span>{option}</span></label>)}</fieldset>
                {answers.leadSources.includes("Other") && <label className="assessment-field">Other lead source<input value={answers.otherLeadSource} onChange={(e) => update("otherLeadSource", e.target.value)} placeholder="Tell us where new customers find you" maxLength={120} required /></label>}
              </>}
              {step === 2 && <>
                <p className="assessment-prompt">Which of these make it harder to turn inquiries into bookings? Choose all that apply.</p>
                <fieldset className="assessment-options"><legend className="sr-only">Follow-up challenges</legend>{gapOptions.map((option) => <label className="assessment-choice" key={option}><input type="checkbox" checked={answers.gaps.includes(option)} onChange={(e) => update("gaps", e.target.checked ? [...answers.gaps, option] : answers.gaps.filter((item) => item !== option))} /><span>{option}</span></label>)}</fieldset>
              </>}
              {step === 3 && <>
                <fieldset className="assessment-options"><legend className="assessment-fieldset-label">What systems do you use to track leads or manage bookings? Choose all that apply.</legend>{leadTrackingOptions.map((option) => <label className="assessment-choice" key={option}><input type="checkbox" checked={answers.leadTrackingMethods.includes(option)} onChange={(e) => {
                  const selected = e.target.checked;
                  const exclusive = "No consistent lead tracking";
                  const current = answers.leadTrackingMethods;
                  const trackRecords = ["CRM", "Spreadsheet", "POS system", "Other"];
                  const next = option === exclusive && selected
                    ? [...current.filter((item) => item === "Booking/calendar app" || item === "LINE or WhatsApp chats"), exclusive]
                    : selected
                      ? [...current.filter((item) => item !== exclusive), option]
                      : current.filter((item) => item !== option);
                  if (option === exclusive && selected && current.some((item) => trackRecords.includes(item))) {
                    update("crmName", ""); update("spreadsheetName", ""); update("posName", ""); update("otherLeadTrackingMethod", "");
                  }
                  update("leadTrackingMethods", next);
                  if (!selected && option === "CRM") update("crmName", "");
                  if (!selected && option === "Spreadsheet") update("spreadsheetName", "");
                  if (!selected && option === "POS system") update("posName", "");
                  if (!selected && option === "Booking/calendar app") update("bookingSystemName", "");
                  if (option === "Other" && !selected) update("otherLeadTrackingMethod", "");
                }} /><span>{option}</span></label>)}</fieldset>
                {answers.leadTrackingMethods.includes("CRM") && <label className="assessment-field">Which CRM do you use?<input value={answers.crmName} onChange={(e) => update("crmName", e.target.value)} placeholder="e.g. Pipedrive, or type “Not sure”" maxLength={120} required /></label>}
                {answers.leadTrackingMethods.includes("Spreadsheet") && <label className="assessment-field">Which spreadsheet tool do you use?<input value={answers.spreadsheetName} onChange={(e) => update("spreadsheetName", e.target.value)} placeholder="e.g. Google Sheets or Excel" maxLength={120} required /></label>}
                {answers.leadTrackingMethods.includes("POS system") && <label className="assessment-field">Which POS system do you use?<input value={answers.posName} onChange={(e) => update("posName", e.target.value)} placeholder="Enter its name, or type “Not sure”" maxLength={120} required /></label>}
                {answers.leadTrackingMethods.includes("Booking/calendar app") && <label className="assessment-field">Which booking or calendar app do you use?<input value={answers.bookingSystemName} onChange={(e) => update("bookingSystemName", e.target.value)} placeholder="e.g. Google Calendar, Fresha, or Cal.com" maxLength={120} required /></label>}
                {answers.leadTrackingMethods.includes("Other") && <label className="assessment-field">What other system or method do you use?<input value={answers.otherLeadTrackingMethod} onChange={(e) => update("otherLeadTrackingMethod", e.target.value)} placeholder="Type the system or method name" maxLength={120} required /></label>}
                <fieldset className="assessment-options"><legend className="assessment-fieldset-label">Do customers use LINE or WhatsApp to book or confirm appointments?</legend>{bookingChannels.map((option) => <label className="assessment-choice" key={option}><input type="checkbox" checked={answers.bookingChannels.includes(option)} onChange={(e) => {
                  const selected = e.target.checked;
                  const current = answers.bookingChannels;
                  const next = option === "Neither" && selected ? [option] : selected ? [...current.filter((item) => item !== "Neither"), option] : current.filter((item) => item !== option);
                  update("bookingChannels", next);
                }} /><span>{option}</span></label>)}</fieldset>
              </>}
              {step === 4 && <>
                <p className="assessment-prompt">About how many people ask about your services in a typical month?</p>
                <label className="assessment-field">New inquiries per month <span className="optional-note">Optional</span><select value={answers.inquiryRange} onChange={(e) => update("inquiryRange", e.target.value)}><option value="">Prefer not to say</option><option value="0–20">0–20 people</option><option value="21–50">21–50 people</option><option value="51–100">51–100 people</option><option value="101–250">101–250 people</option><option value="More than 250">More than 250 people</option><option>Not sure</option></select></label>
                <label className="assessment-field">When a new inquiry becomes a customer, about how much does their first visit bring in? <span className="optional-note">Optional · THB</span><input type="number" inputMode="decimal" min="0" step="any" value={answers.firstVisitRevenue} onChange={(e) => update("firstVisitRevenue", e.target.value)} placeholder="A rough amount is fine, e.g. 1,500" /></label>
              </>}
              {step === 5 && <>
                <p className="assessment-prompt">Share the contact details you would like us to use to reply about this assessment and the pilot.</p>
                <label className="assessment-field">Your name<input autoFocus value={answers.contactName} onChange={(e) => update("contactName", e.target.value)} autoComplete="name" /></label>
                <label className="assessment-field">Preferred contact method<select value={answers.contactMethod} onChange={(e) => setAnswers((current) => ({ ...current, contactMethod: e.target.value, email: "", phone: "", phoneCountryCode: "+66", otherPhoneCountryCode: "", lineContact: "" }))}><option value="">Choose one</option><option>WhatsApp</option><option>LINE</option><option>Email</option></select></label>
                {answers.contactMethod === "WhatsApp" && <label className="assessment-field">WhatsApp number
                  <div className="assessment-phone-row">
                    <select aria-label="Country calling code" value={answers.phoneCountryCode} onChange={(e) => update("phoneCountryCode", e.target.value)}>{phoneCodes.map(([label, code]) => <option key={code} value={code}>{label}</option>)}<option value="other">Other country code</option></select>
                    <input aria-label="WhatsApp phone number" type="tel" inputMode="tel" autoComplete="tel-national" value={answers.phone} onChange={(e) => update("phone", e.target.value)} placeholder="Phone number" />
                  </div>
                  {answers.phoneCountryCode === "other" && <input aria-label="Other country calling code" type="tel" value={answers.otherPhoneCountryCode} onChange={(e) => update("otherPhoneCountryCode", e.target.value)} placeholder="Enter country code, e.g. +46" />}
                  <span className="assessment-help">Country code defaults to Thailand (+66). Enter the local number without its country code or dialing prefix; for Thai numbers, a leading 0 is removed automatically.</span>
                </label>}
                {answers.contactMethod === "LINE" && <label className="assessment-field">LINE ID or phone number linked to LINE<input type="text" autoComplete="username" value={answers.lineContact} onChange={(e) => update("lineContact", e.target.value)} placeholder="Enter your LINE ID or phone number" maxLength={120} /></label>}
                {answers.contactMethod === "Email" && <label className="assessment-field">Email address<input type="email" autoComplete="email" value={answers.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" /></label>}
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
