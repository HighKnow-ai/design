import { MarkGlyph } from "./mark-glyph.js";
import { PRODUCT_ART, PRODUCT_COLOUR, type Product } from "./product-art.js";

export interface ProductMarkProps {
  readonly product: Product;
  /** The accessible name. Omit it when the name is written beside the mark. */
  readonly name?: string | undefined;
  readonly size?: number | undefined;
  readonly className?: string | undefined;
}

const BULB_SCALE = 1.2;

/** The glyph a product draws on its tile, in the 1024 px box. */
export function ProductGlyph({
  product,
  scale,
}: {
  readonly product: Product;
  readonly scale?: number | undefined;
}) {
  if (product === "highknow") return <MarkGlyph scale={scale} />;
  // `scale` is the bulb's (1.20 is its full size); the other marks are drawn at 1.
  const relative = (scale ?? BULB_SCALE) / BULB_SCALE;
  if (relative === 1) return <>{PRODUCT_ART[product]}</>;
  return (
    <g transform={`translate(512 512) scale(${relative.toFixed(3)}) translate(-512 -512)`}>
      {PRODUCT_ART[product]}
    </g>
  );
}

/** A product's mark: its rounded tile with the white line art, the same in both schemes. */
export function ProductMark({ product, name, size = 24, className }: ProductMarkProps) {
  return (
    <svg
      viewBox="0 0 1024 1024"
      width={size}
      height={size}
      className={className}
      data-product={product}
      role={name === undefined ? undefined : "img"}
      aria-label={name}
      aria-hidden={name === undefined ? "true" : undefined}
    >
      <rect
        fill={PRODUCT_COLOUR[product]}
        x="0"
        y="0"
        width="1024"
        height="1024"
        rx="200"
        ry="200"
      />
      <ProductGlyph product={product} />
    </svg>
  );
}
