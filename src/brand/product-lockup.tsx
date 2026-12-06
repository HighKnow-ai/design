import { cn } from "../lib/utils.js";
import type { Product } from "./product-art.js";
import { ProductMark } from "./product-mark.js";

export interface ProductLockupProps {
  readonly product: Product;
  /** The product's name, as the surface writes it. */
  readonly name: string;
  /** The visible endorsement, as the surface writes it: "by HighKnow" (decision 561). */
  readonly by: string;
  readonly className?: string | undefined;
  /** Classes for the words, so a frame can hide them beside the mark alone. */
  readonly textClassName?: string | undefined;
}

/** A product's mark, its name and a visible "by HighKnow". The words come from the surface. */
export function ProductLockup({ product, name, by, className, textClassName }: ProductLockupProps) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)} data-testid="product-lockup">
      <ProductMark product={product} size={24} className="shrink-0" />
      <span className={cn("flex min-w-0 flex-col leading-none", textClassName)}>
        <span data-product-name="" className="text-[0.875rem] font-medium text-foreground">
          {name}
        </span>
        <span data-product-by="" className="mt-0.5 text-[0.6875rem] text-muted-foreground">
          {by}
        </span>
      </span>
    </div>
  );
}
