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
      </figure>

      <section className="section process-section" id="how-it-works">
        <div className="section-heading">
          <p className="eyebrow">A simple lead-to-booking workflow</p>
          <h2>More Leads. More repeat visits. Fewer missed bookings</h2>
          <p>Bring in leads through content, re-engage past customers, and use CRM workflows with AI-assisted follow-up to catch gaps before they cost you a booking.</p>
        </div>
        <div className="process-grid">
          <article className="process-card">
            <span>01</span><h3>Bring in new leads</h3>
            <p>Use focused content and campaigns to attract local prospects and give them a clear way to inquire.</p>
          </article>
          <article className="process-card">
            <span>02</span><h3>Capture contact and intent</h3>
            <p>Collect each prospect’s contact details, the service they’re interested in, and permission to follow up.</p>
          </article>
          <article className="process-card">
            <span>03</span><h3>Follow up through the booking</h3>
            <p>Persistent CRM follow-up and automated reminders keep every lead moving from inquiry to booking—and help more customers show up.</p>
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
          <h2>Hundreds of executive appointments booked. Now applied to local growth.</h2>
          <p>The team has experience generating hundreds of meetings with decision-makers at companies including Nike, Forever 21, and Salesforce. We adapted that approach for clinics and spas: defining clear customer profiles, then crafting highly personalized, targeted messages across channels like social, email, and WhatsApp.</p>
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
          <p>Tell us how new customers find your spa, how you follow up and book them, and which tools you use. We’ll map the full lead-to-booking flow, identify gaps, and share practical next steps.</p>
          <AssessmentForm />
          <p className="privacy-inline">Your answers stay in this page until submission and are not saved in your browser. Read the <a href="/privacy">privacy notice</a>.</p>
        </div>
      </section>
      <footer className="site-footer"><span>MDMaestro.ai</span><a href="/privacy">Privacy</a></footer>
    </main>
  );
}
