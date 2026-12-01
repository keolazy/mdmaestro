import type { Metadata } from "next";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Founding Partner Program — mdmaestro.",
  description: "The mdmaestro Founding Partner Program. A private invitation to grow.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  themeColor: "#F6F3ED",
};

const bookingUrl = "https://cal.com/nate-k-xw6mew/15min";

export default function FoundingPartnerProgram() {
  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#main">Skip to content</a>
      <header className={`${styles.masthead} ${styles.wrap}`}>
        <span className={styles.wordmark}>mdmaestro.</span>
        <span className={`${styles.eyebrow} ${styles.invitation}`}>By invitation only</span>
      </header>
      <main id="main">
        <section className={`${styles.hero} ${styles.wrap}`} aria-labelledby="hero-title">
          <p className={styles.eyebrow}>The Founding Partner Program / 001</p>
          <div className={styles.heroCopy}>
            <h1 id="hero-title">A private invitation<br /><em>to grow.</em></h1>
            <div className={styles.heroAside}>
              <p>30 days of customer acquisition, creative intelligence and AI-powered production. At our expense.</p>
              <a className={styles.textLink} href="#opportunity">Explore the partnership <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <img className={styles.heroPhoto} src="/founding-partner/hero-clinic.webp" width="1536" height="1024" fetchPriority="high" alt="Illustrative sunlit clinic reception with ivory stone, curved architecture and natural textures." />
          <dl className={styles.statistics}>
            <div><dt>30</dt><dd>Days of growth</dd></div>
            <div><dt>฿0</dt><dd>Agency fees</dd></div>
            <div><dt>3–5</dt><dd>Selected clinics</dd></div>
          </dl>
        </section>

        <section id="opportunity" className={`${styles.section} ${styles.opportunity} ${styles.wrap}`} aria-labelledby="opportunity-title">
          <p className={`${styles.eyebrow} ${styles.sectionLabel}`}>01 / The opportunity</p>
          <div className={styles.sectionContent}>
            <h2 id="opportunity-title">A partnership built<br /><em>on results, not promises.</em></h2>
            <div className={styles.opportunityBody}>
              <p>We're a team specializing in lead generation and AI automation, expanding into Thailand's aesthetics and healthcare space.</p>
              <p>We're selecting a small group of clinics to build meaningful case studies and long-term partnerships.</p>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.offerings} ${styles.wrap}`} aria-labelledby="bring-title">
          <h2 id="bring-title" className={`${styles.eyebrow} ${styles.sectionLabel}`}>02 / What we bring</h2>
          <ol className={`${styles.offeringList} ${styles.sectionContent}`}>
            <li><span className={styles.number} aria-hidden="true">01</span><div><h3>Creative intelligence</h3><p>Treatment-specific research and content strategy.</p></div></li>
            <li><span className={styles.number} aria-hidden="true">02</span><div><h3>Content production</h3><p>Premium short-form creative and organic distribution.</p></div></li>
            <li><span className={styles.number} aria-hidden="true">03</span><div><h3>Customer acquisition</h3><p>Dedicated landing pages and measurable booking journeys.</p></div></li>
            <li><span className={styles.number} aria-hidden="true">04</span><div><h3>Performance transparency</h3><p>Verified reservations and direct-to-clinic payments.</p></div></li>
          </ol>
        </section>

        <section className={styles.commitment} aria-labelledby="commitment-title">
          <div className={`${styles.section} ${styles.wrap}`}>
            <p className={`${styles.eyebrow} ${styles.sectionLabel}`}>03 / Our commitment</p>
            <div className={styles.sectionContent}>
              <h2 id="commitment-title">Your clinic.<br />Your customers.<br /><em>Your revenue.</em></h2>
              <ul className={styles.commitmentList}>
                <li>Zero setup or management fees</li>
                <li>No required advertising spend</li>
                <li>No long-term commitment</li>
                <li>Full control over published content</li>
                <li>All customer payments go directly to you</li>
              </ul>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.process} ${styles.wrap}`} aria-labelledby="process-title">
          <p className={`${styles.eyebrow} ${styles.sectionLabel}`}>04 / The process</p>
          <div className={styles.sectionContent}>
            <h2 id="process-title">Thirty days.<br /><em>A shared ambition.</em></h2>
            <ol className={styles.timeline}>
              <li><span>Week 01</span><h3>Research &amp; alignment</h3></li>
              <li><span>Week 02</span><h3>Creative production &amp; launch</h3></li>
              <li><span>Week 03</span><h3>Distribution &amp; optimization</h3></li>
              <li><span>Week 04</span><h3>Performance review &amp; next steps</h3></li>
            </ol>
            <p className={styles.processNote}>The pilot starts once required assets, approvals and tracking are ready.</p>
          </div>
        </section>

        <div className={`${styles.wrap} ${styles.closingPhotoWrap}`}>
          <img className={styles.closingPhoto} src="/founding-partner/editorial-still-life.webp" width="1536" height="1024" loading="lazy" alt="Illustrative editorial still life of an open architecture magazine and ceramic vessel on sunlit stone." />
        </div>
        <section className={`${styles.closing} ${styles.wrap}`} aria-labelledby="closing-title">
          <p className={styles.eyebrow}>An invitation to build together</p>
          <h2 id="closing-title">Good partnerships<br /><em>begin with trust.</em></h2>
          <a className={styles.buttonLink} href={bookingUrl}>Request a private introduction <span aria-hidden="true">↗</span></a>
          <p className={styles.closingNote}>No obligation. Limited founding partner availability.</p>
        </section>
      </main>
      <footer className={`${styles.footer} ${styles.wrap}`}><span className={styles.wordmark}>mdmaestro.</span><span className={styles.eyebrow}>Private / 2026</span></footer>
    </div>
  );
}
