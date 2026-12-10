import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AccountMenu } from "../src/index.js";

const groups = (signOut: () => void) => [
  {
    id: "products",
    label: "Products",
    items: [
      { id: "one", label: "One", onSelect: vi.fn(), current: true },
      { id: "two", label: "Two", onSelect: vi.fn() },
    ],
  },
  { id: "account", items: [{ id: "out", label: "Sign out", onSelect: signOut }] },
];

describe("AccountMenu", () => {
  it("is one row that opens the actions and marks the product in use", async () => {
    const signOut = vi.fn();
    render(<AccountMenu label="Camille" groups={groups(signOut)} />);
    expect(screen.queryByRole("menuitem")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Camille" }));
    expect(screen.getByRole("menuitem", { name: "One" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("menuitem", { name: "Two" }).hasAttribute("aria-current")).toBe(false);
    await userEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
  });

  it("does not open while one of its actions runs", async () => {
    render(<AccountMenu label="Camille" groups={groups(vi.fn())} busy />);
    const row = screen.getByRole("button", { name: "Camille" });
    expect(row.getAttribute("aria-busy")).toBe("true");
    await userEvent.click(row);
    expect(screen.queryByRole("menuitem")).toBeNull();
  });
});
