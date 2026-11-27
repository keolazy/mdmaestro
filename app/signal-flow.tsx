"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const stages = [
  {
    label: "Raw accounts",
    detail: "ICP, triggers, roles",
  },
  {
    label: "Waterfall enrichment",
    detail: "AI research, fresh context",
  },
  {
    label: "Sharper messaging",
    detail: "Angles tested by segment",
  },
];

const signals = [
  { left: "8%", top: "18%", height: 36, delay: 0 },
  { left: "15%", top: "56%", height: 28, delay: 0.9 },
  { left: "23%", top: "34%", height: 44, delay: 0.35 },
  { left: "32%", top: "70%", height: 30, delay: 1.4 },
  { left: "41%", top: "24%", height: 52, delay: 0.65 },
  { left: "50%", top: "58%", height: 34, delay: 1.75 },
  { left: "59%", top: "40%", height: 46, delay: 0.2 },
  { left: "68%", top: "20%", height: 32, delay: 1.15 },
  { left: "76%", top: "66%", height: 42, delay: 0.5 },
  { left: "86%", top: "38%", height: 30, delay: 1.95 },
  { left: "93%", top: "72%", height: 48, delay: 0.8 },
];

export function SignalFlow() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;

    if (!root) {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      return;
    }

    const context = gsap.context(() => {
      gsap.from(".signal-copy > *", {
        autoAlpha: 0,
        duration: 0.7,
        ease: "power2.out",
        stagger: 0.08,
        y: 18,
      });

      gsap.to(".signal-dash", {
        autoAlpha: 0.25,
        duration: 1.8,
        ease: "sine.inOut",
        repeat: -1,
        stagger: {
          amount: 1.4,
          from: "random",
        },
        y: 92,
        yoyo: true,
      });

      gsap.to(".signal-pulse", {
        duration: 2.81,
        ease: "power1.inOut",
        repeat: -1,
        scaleX: 1,
        stagger: 0.35,
        transformOrigin: "left center",
      });

      gsap.to(".signal-stage", {
        borderColor: "rgba(199, 91, 42, 0.72)",
        duration: 0.9,
        ease: "power1.inOut",
        repeat: -1,
        stagger: {
          amount: 2.4,
          repeat: -1,
        },
        yoyo: true,
      });
    }, root);

    return () => context.revert();
  }, []);

  return (
    <section
      id="system"
      className="signal-section"
      ref={rootRef}
      aria-labelledby="signal-flow-title"
    >
      <div className="signal-copy">
        <p className="eyebrow">GTM signal flow</p>
        <h2 id="signal-flow-title">
          From raw lead data to sharp personalized messaging.
        </h2>
        <p>
          We keep the list moving: accounts get enriched, buying context gets
          sorted, subsegments get tested, and reply signals feed the next round
          of messaging.
        </p>
      </div>

      <div className="signal-visual" aria-hidden="true">
        <div className="signal-field">
          {signals.map((signal) => (
            <span
              className="signal-dash"
              key={`${signal.left}-${signal.top}`}
              style={{
                animationDelay: `${signal.delay}s`,
                height: signal.height,
                left: signal.left,
                top: signal.top,
              }}
            />
          ))}
        </div>

        <div className="signal-stages">
          {stages.map((stage, index) => (
            <div className="signal-stage" data-signal-stage key={stage.label}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{stage.label}</strong>
              <p>{stage.detail}</p>
            </div>
          ))}
        </div>

        <div className="signal-pulse-row">
          <span className="signal-pulse" />
          <span className="signal-pulse" />
          <span className="signal-pulse" />
        </div>
      </div>
    </section>
  );
}
