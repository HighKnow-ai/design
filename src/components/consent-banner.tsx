import { Button } from "./ui/button.js";
import { cn } from "../lib/utils.js";

export interface ConsentBannerProps {
  /** The accessible name of the region. */
  readonly label: string;
  readonly title: string;
  readonly body: string;
  readonly acceptLabel: string;
  readonly declineLabel: string;
  readonly onAccept: () => void;
  readonly onDecline: () => void;
  readonly learnMore?: { readonly label: string; readonly href: string } | undefined;
  readonly className?: string | undefined;
}

/**
 * A non-modal notice that asks once for consent to a non-essential tracker. The two choices carry
 * the same weight, so declining is as easy as accepting. The entrance motion is off under
 * `prefers-reduced-motion`.
 */
export function ConsentBanner(props: ConsentBannerProps) {
  const { label, title, body, acceptLabel, declineLabel, onAccept, onDecline, learnMore } = props;
  return (
    <section
      aria-label={label}
      data-slot="consent-banner"
      className={cn(
        "fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground shadow-lg",
        "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2",
        props.className,
      )}
    >
      <p className="text-row font-semibold">{title}</p>
      <p className="text-small text-muted-foreground">
        {body}
        {learnMore !== undefined ? (
          <>
            {" "}
            <a
              href={learnMore.href}
              className="text-running underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {learnMore.label}
            </a>
          </>
        ) : null}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={onDecline}>
          {declineLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onAccept}>
          {acceptLabel}
        </Button>
      </div>
    </section>
  );
}

export interface CookieSettingsProps {
  readonly label: string;
  readonly onOpen: () => void;
  /** Pins the control to the bottom-left corner, for a surface with no footer to hold it. */
  readonly floating?: boolean | undefined;
  readonly className?: string | undefined;
}

/** The control that reopens the consent choice, for a footer or a settings page. */
export function CookieSettings({ label, onOpen, floating, className }: CookieSettingsProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      data-slot="cookie-settings"
      className={cn(
        "text-meta text-muted-foreground transition-colors duration-(--duration-feedback) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        floating === true && "fixed bottom-2 left-2 z-40 rounded-sm bg-background/90 px-2 py-1",
        className,
      )}
    >
      {label}
    </button>
  );
}
