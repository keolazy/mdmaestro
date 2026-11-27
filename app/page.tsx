import type { Metadata } from "next";
import { Button } from "@astryxdesign/core/Button";
import { ProofImage } from "./proof-image";
import { AssessmentForm } from "./assessment-form";

export const metadata: Metadata = {
  title: "MDMaestro.ai | More booked appointments for Bangkok spas",
  description:
    "MDMaestro helps Bangkok massage and health spas turn local interest into booked appointments with a practical lead follow-up system.",
};

const experienceImages = [
  { label: "Dropbox reply", src: "/proof-reply-dropbox-v7.png" },
  { label: "Crocs reply", src: "/proof-reply-crocs-v7.png" },
  { label: "Forever21 reply", src: "/proof-reply-forever21-v7.png" },
];

export default function Home() {
  return (
    <main>
      <section className="hero-section">
        <nav className="nav-bar" aria-label="Main navigation">
          <a className="brand" href="#top" aria-label="MDMaestro.ai home">
            <span className="brand-wordmark">MDMaestro<span>.ai</span></span>
          </a>
          <div className="nav-links">
            <a href="#how-it-works">How it works</a>
            <a href="#pilot">The pilot</a>
            <Button className="md-button nav-cta" variant="primary" size="sm" label="Check your lead flow" href="#assessment-form" />
          </div>
        </nav>

        <div className="hero-grid" id="top">
          <div className="hero-copy">
            <p className="eyebrow">For Bangkok massage &amp; health spas</p>
            <h1>Turn local interest into <em>booked appointments.</em></h1>
            <p className="hero-lede">
              MDMaestro sets up the lead capture, human follow-up, and booking
              workflow behind your next customer.
            </p>
            <div className="hero-actions">
              <Button className="md-button primary-button" variant="primary" size="lg" label="Check your lead flow" href="#assessment-form" />
              <Button className="md-button secondary-button" variant="secondary" size="lg" label="See the $500 pilot" href="#pilot" />
            </div>
            <p className="credibility-line">
              A practical, operator-led setup for independent spas in Bangkok.
            </p>
          </div>

          <aside className="campaign-panel pilot-preview" aria-label="Pilot overview">
            <div className="hero-motion" aria-hidden="true">
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster="/media/leadgen-motion-poster.jpg"
              >
                <source src="/media/leadgen-motion.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="pilot-card-content">
              <div className="panel-topline">
                <span>One-location pilot</span>
                <span>Setup fee</span>
              </div>
              <div className="offer-preview">
                <span className="metric-label">A clear first step</span>
                <strong>$500</strong>
                <p>One lead-capture and follow-up workflow, set up around your agreed booking process.</p>
                <ul className="offer-deliverables">
                  <li>One Pipedrive pipeline for your spa</li>
                  <li>One assessment and lead-capture path</li>
                  <li>One human follow-up workflow with tasks and booking activities</li>
                </ul>
                <p className="pilot-disclosure">
                  Pipedrive software is a separate recurring cost. The $500 is a one-time setup fee; ongoing software or service fees are agreed separately.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section process-section" id="how-it-works">
        <div className="section-heading">
          <p className="eyebrow">A simple lead-to-booking workflow</p>
          <h2>Make it easier to respond, follow up, and book.</h2>
          <p>We map what happens when someone finds your spa, then set up a clear next step for each inquiry.</p>
        </div>
        <div className="process-grid">
          <article className="process-card">
            <span>01</span><h3>Capture the inquiry</h3>
            <p>Bring the agreed inquiry channels into one simple place so a potential guest is not missed.</p>
          </article>
          <article className="process-card">
            <span>02</span><h3>Give your team a next action</h3>
            <p>Use human follow-up tasks and booking activities to make ownership and timing clear.</p>
          </article>
          <article className="process-card">
            <span>03</span><h3>Keep the booking moving</h3>
            <p>Track the conversation through your agreed booking process. Your team stays in control of every customer interaction.</p>
          </article>
        </div>
      </section>

      <section className="pilot-section" id="pilot">
        <div className="pilot-copy">
          <p className="eyebrow">The $500 one-location pilot</p>
          <h2>A focused setup for one spa location.</h2>
          <p>The pilot covers one Pipedrive pipeline, one assessment and lead-capture path, and one follow-up workflow for the booking process we agree together.</p>
          <p>Pipedrive is recurring software billed separately. If MDMaestro funds an initial subscription, any ongoing license subsidy requires an agreed recurring service fee.</p>
          <Button className="md-button primary-button" variant="primary" size="lg" label="Check your lead flow" href="#assessment-form" />
        </div>
        <div className="pilot-boundary">
          <span className="metric-label">What follow-up means</span>
          <h3>Your team makes the contact.</h3>
          <p>The setup creates clear human tasks and booking activities. It does not include AI voice calls or automatic customer outreach.</p>
          <span className="boundary-note">No customer health details are needed for this assessment.</span>
        </div>
      </section>

      <section className="section experience-section" id="experience">
        <div className="section-heading">
          <p className="eyebrow">Relevant operator experience</p>
          <h2>Experience building thoughtful outreach.</h2>
          <p>Before MDMaestro, Nate built outbound messaging and follow-up for software and ecommerce teams. These examples show prior outreach experience; they are not spa results or a promise of outcomes.</p>
        </div>
        <div className="experience-proof">
          <div className="experience-image">
            <ProofImage
              src="/proof-brand-replies-collage-v7.png"
              alt="Examples of replies to previous outbound campaigns"
              inspectable
              inspectSrc="/proof-brand-replies-inspect-v2.png"
              inspectImages={experienceImages}
            />
          </div>
          <div className="experience-caption">
            <strong>Prior campaign replies</strong>
            <p>Selected correspondence from past campaigns. Results depend on the business, offer, and follow-up process.</p>
          </div>
        </div>
      </section>

      <section className="closing-section" id="assessment-form">
        <div className="cta-section assessment-layout">
          <p className="eyebrow">Start with your current lead flow</p>
          <h2>See where your spa could make follow-up clearer.</h2>
          <p>This short assessment helps us understand why your spa may not be getting as many new customer inquiries as you’d like, and what happens after someone contacts you. We’ll review your answers and follow up about the assessment and pilot.</p>
          <AssessmentForm />
          <p className="privacy-inline">Your answers stay in this page until submission and are not saved in your browser. Read the <a href="/privacy">privacy notice</a>.</p>
        </div>
      </section>
      <footer className="site-footer"><span>MDMaestro.ai</span><a href="/privacy">Privacy</a></footer>
    </main>
  );
}
