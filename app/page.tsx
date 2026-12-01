import type { Metadata } from "next";
import { Button } from "@astryxdesign/core/Button";
import { AssessmentForm } from "./assessment-form";

export const metadata: Metadata = {
  title: "MDMaestro.ai | More booked appointments for Bangkok spas",
  description:
    "MDMaestro helps Bangkok massage and health spas turn local interest into booked appointments with a practical lead follow-up system.",
};

export default function Home() {
  return (
    <main className="home-page">
      <section className="hero-section">
        <nav className="nav-bar" aria-label="Main navigation">
          <a className="brand" href="#top" aria-label="MDMaestro.ai home">
            <span className="brand-wordmark">MDMaestro<span>.ai</span></span>
          </a>
          <div className="nav-links">
            <a href="#how-it-works">How it works</a>
            <a href="/foundingpartnerprogram">The pilot</a>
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
              <Button className="md-button secondary-button" variant="secondary" size="lg" label="See the Founding Partner Program" href="/foundingpartnerprogram" />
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
                <span>Founding partner program</span>
                <span>30 days</span>
              </div>
              <div className="offer-preview">
                <span className="metric-label">Complimentary pilot</span>
                <strong>$0</strong>
                <p>Customer acquisition, creative intelligence, and AI-powered production for 3–5 selected clinics.</p>
                <ul className="offer-deliverables">
                  <li>Treatment-specific research and content strategy</li>
                  <li>Short-form creative and organic distribution</li>
                  <li>A focused landing page and measurable booking journey</li>
                </ul>
                <p className="pilot-disclosure">
                  No setup or management fees, required ad spend, or long-term commitment. Any optional media spend is discussed and approved separately.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <figure className="home-clinic-photo">
        <img
          src="/founding-partner/hero-clinic.webp"
          width="1536"
          height="1024"
          loading="lazy"
          alt="Illustrative fictional clinic reception with warm stone, muted olive seating, and afternoon light."
        />
        <figcaption>Illustrative clinic interior · Fictional architecture</figcaption>
      </figure>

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
          <p className="eyebrow">The complimentary 30-day Founding Partner Program</p>
          <h2>A focused customer-acquisition pilot for selected clinics.</h2>
          <p>We’ll align on a priority service, develop treatment-specific creative, and build a clear path from campaign to inquiry and booking.</p>
          <p>There are no setup or management fees, required ad spend, or long-term commitment. Any optional media spend is discussed and approved separately.</p>
          <Button className="md-button primary-button" variant="primary" size="lg" label="Check your lead flow" href="#assessment-form" />
        </div>
        <div className="pilot-boundary">
          <span className="metric-label">What follow-up means</span>
          <h3>Your clinic keeps control.</h3>
          <p>Your team remains in control of customer conversations, appointments, and payments. We measure the path from campaign to inquiry and booking.</p>
          <span className="boundary-note">No customer health details are needed for this assessment.</span>
        </div>
      </section>

      <section className="section experience-section experience-layout" id="experience">
        <div className="section-heading">
          <p className="eyebrow">Relevant operator experience</p>
          <h2>Hundreds of executive meetings. Now applied to local growth.</h2>
          <p>The team has experience generating hundreds of meetings with decision-makers at companies including Nike, Forever 21, and Salesforce. We adapted that approach for clinics and spas: defining clear customer profiles, then crafting highly personalized, targeted messages across channels like social, email, WhatsApp, and LINE.</p>
        </div>
        <figure className="experience-editorial-image">
          <img
            src="/founding-partner/editorial-still-life.webp"
            width="1536"
            height="1024"
            loading="lazy"
            alt="Illustrative editorial still life of an architecture magazine and ceramic vessel on sunlit stone."
          />
          <figcaption>Editorial concept image · Fictional, generated scene</figcaption>
        </figure>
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
