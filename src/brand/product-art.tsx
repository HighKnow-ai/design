import type { ReactNode } from "react";

export type Product = "highknow" | "tenure" | "flywheel";

/**
 * Each product's tile colour (`hsl()` as the mark's source files write it). Product colours belong to
 * app icons, product cards and product switchers; they are never an interface colour.
 */
export const PRODUCT_COLOUR = {
  highknow: "hsl(225, 70%, 55%)",
  tenure: "hsl(170, 78%, 32%)",
  flywheel: "hsl(258, 62%, 56%)",
} as const satisfies Record<Product, string>;

const FLYWHEEL_GLYPH = (
  <>
    <g fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round">
      <g strokeWidth={30}>
        <g strokeWidth={36.6} transform="translate(512 528) scale(0.82) translate(-512 -518)">
          <rect x="290" y="300" width="444" height="436" rx="112" />
          <path d="M290 458 H266 Q244 458 244 480 V566 Q244 588 266 588 H290" />
          <path d="M734 458 H758 Q780 458 780 480 V566 Q780 588 758 588 H734" />
          <path d="M512 300 V236" />
        </g>
        <path d="M682.9 206.6 A364 364 0 1 1 319.1 219.3" />
        <path d="M272.5 201.3 L341.2 205.5 L314.9 269.1" />
      </g>
      <g strokeWidth={24}>
        <g strokeWidth={29.3} transform="translate(512 528) scale(0.82) translate(-512 -518)">
          <path d="M384 404 H636 Q676 404 676 444 V556 Q676 596 636 596 H384 Q372 596 372 584 V416 Q372 404 384 404 Z" />
          <path d="M372 500 H512" />
          <path d="M512 436 V566" />
          <path d="M512 500 L594 440 M512 500 L594 560" />
          <path d="M452 652 Q512 690 572 652" />
        </g>
      </g>
    </g>
    <g fill="white">
      <g transform="translate(512 528) scale(0.82) translate(-512 -518)">
        <circle cx="512" cy="214" r="26" />
        <circle cx="440" cy="500" r="20" />
      </g>
    </g>
  </>
);

const TENURE_GLYPH = (
  <>
    <g fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round">
      <g strokeWidth={24}>
        <path d="M214 458 V566" />
        <path d="M272 380 V644" />
        <path d="M330 334 V690" />
        <path d="M388 416 V608" />
        <path d="M388 512 H500" />
        <path d="M500 356 L500 512" />
        <path d="M500 512 L500 668" />
        <path d="M636 318 L636 512" />
        <path d="M636 512 L636 706" />
        <path d="M500 512 L636 512" />
        <path d="M636 512 L794 380" />
        <path d="M636 512 L794 644" />
      </g>
    </g>
    <g fill={PRODUCT_COLOUR.tenure} stroke="white" strokeWidth={24}>
      <circle cx="500" cy="356" r="30" />
      <circle cx="500" cy="668" r="30" />
      <circle cx="500" cy="512" r="34" />
      <circle cx="636" cy="318" r="30" />
      <circle cx="636" cy="706" r="30" />
      <circle cx="636" cy="512" r="40" />
      <circle cx="794" cy="380" r="30" />
      <circle cx="794" cy="644" r="30" />
    </g>
  </>
);

/** The art drawn over a product's tile, in the mark's 1024 px box. HighKnow's bulb is `MarkGlyph`. */
export const PRODUCT_ART: Record<Exclude<Product, "highknow">, ReactNode> = {
  flywheel: FLYWHEEL_GLYPH,
  tenure: TENURE_GLYPH,
};
