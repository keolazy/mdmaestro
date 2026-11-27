"use client";

import { useEffect, useId, useRef, useState } from "react";

type ProofImageProps = {
  src: string;
  alt: string;
  inspectable?: boolean;
  inspectSrc?: string;
  inspectImages?: Array<{
    src: string;
    label: string;
  }>;
};

export function ProofImage({
  src,
  alt,
  inspectable = false,
  inspectSrc,
  inspectImages,
}: ProofImageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const image = <img src={src} alt={alt} />;

  if (!inspectable) {
    return image;
  }

  return (
    <>
      <button
        className="proof-image-trigger"
        type="button"
        aria-label="Open proof screenshot collage"
        onClick={() => setIsOpen(true)}
      >
        {image}
        <span>Click to inspect</span>
      </button>

      {isOpen ? (
        <div
          className="proof-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div className="proof-lightbox-panel">
            <div className="proof-lightbox-topline">
              <p id={titleId}>Cold email proof</p>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsOpen(false)}
              >
                Close
              </button>
            </div>
            {inspectImages?.length ? (
              <div className="proof-inspection-stack">
                {inspectImages.map((image) => (
                  <figure key={image.src}>
                    <figcaption>{image.label}</figcaption>
                    <img src={image.src} alt={`${image.label} proof screenshot`} />
                  </figure>
                ))}
              </div>
            ) : (
              <img src={inspectSrc ?? src} alt={alt} />
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
