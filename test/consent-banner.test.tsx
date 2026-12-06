import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConsentBanner, CookieSettings } from "../src/index.js";

const words = {
  label: "Cookie choice",
  title: "Measure how the site is used?",
  body: "We use an analytics cookie only if you agree.",
  acceptLabel: "Accept",
  declineLabel: "Decline",
};

describe("ConsentBanner", () => {
  it("is a named region with two equal choices that call back", async () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    render(<ConsentBanner {...words} onAccept={onAccept} onDecline={onDecline} />);
    expect(screen.getByRole("region", { name: "Cookie choice" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    await userEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(onDecline).toHaveBeenCalledOnce();
    expect(onAccept).toHaveBeenCalledOnce();
  });

  it("links to the notice only when one is given", () => {
    const { rerender } = render(
      <ConsentBanner {...words} onAccept={() => {}} onDecline={() => {}} />,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    rerender(
      <ConsentBanner
        {...words}
        learnMore={{ label: "Cookie notice", href: "/privacy" }}
        onAccept={() => {}}
        onDecline={() => {}}
      />,
    );
    expect(screen.getByRole("link", { name: "Cookie notice" })).toHaveAttribute("href", "/privacy");
  });

  it("plays its entrance only when motion is allowed", () => {
    render(<ConsentBanner {...words} onAccept={() => {}} onDecline={() => {}} />);
    const cls = screen.getByRole("region").className;
    expect(cls).toContain("motion-safe:animate-in");
    expect(cls).not.toMatch(/(^|\s)animate-in/);
  });
});

describe("CookieSettings", () => {
  it("is a button that reopens the choice", async () => {
    const onOpen = vi.fn();
    render(<CookieSettings label="Cookie settings" onOpen={onOpen} />);
    await userEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
