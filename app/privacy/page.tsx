import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy notice | MDMaestro.ai",
  description: "How MDMaestro uses information submitted for a spa lead-flow assessment.",
};

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <nav className="nav-bar privacy-nav" aria-label="Main navigation">
        <a className="brand" href="/" aria-label="MDMaestro.ai home">
          <span className="brand-wordmark">MDMaestro<span>.ai</span></span>
        </a>
        <a className="secondary-button" href="/">Back to home</a>
      </nav>
      <article className="privacy-content">
        <p className="eyebrow">MDMaestro.ai</p>
        <h1>Privacy notice</h1>
        <p className="privacy-intro">This draft notice explains how information provided for a spa lead-flow assessment is intended to be used.</p>

        <h2>Information you provide</h2>
        <p>If you request an assessment, MDMaestro may collect your spa name and Bangkok area, main lead sources, follow-up challenges, lead-tracking methods, the names of CRM, spreadsheet, POS, and booking/calendar tools you use, an optional monthly inquiry estimate, an optional estimate of revenue from a new customer's first visit, and the contact details and callback time preference you choose to provide. These questions are about business operations; please do not include customer or patient health information.</p>

        <h2>How it is used</h2>
        <p>The information is used to review your assessment and respond to your request, including contacting you about the assessment or pilot when you have agreed to follow-up. The form is intended to request permission for this follow-up. It is not consent to unrelated marketing.</p>

        <h2>CRM processing</h2>
        <p>Assessment submissions are intended to be stored in Pipedrive, the CRM used to organize and follow up on assessment requests. This includes source and campaign attribution from the landing page (UTM values), a unique submission reference, and the callback consent copy, version, and timestamp. Pipedrive processes this information on its platform. Access is intended for people handling the assessment and related business follow-up.</p>

        <p>Cloudflare processes the request IP and related network metadata to apply approximate per-location rate limits and help prevent abuse. The application uses Cloudflare's request IP value as a rate-limit key and does not store that IP in the Pipedrive lead.</p>

        <h2>Retention</h2>
        <p>Assessment leads that have not converted are reviewed and deleted after 12 months, unless there is an active business relationship or another documented business need to retain them.</p>

        <h2>Your requests</h2>
        <p>You may request access to, correction of, or deletion of your information by replying to an MDMaestro follow-up message. We will use the information you provide to locate the relevant assessment record and respond to your request.</p>

        <p className="privacy-draft-note">This is an operational notice for the assessment flow and does not represent a compliance certification.</p>
        <a className="primary-button" href="/">Return to MDMaestro.ai</a>
      </article>
    </main>
  );
}
