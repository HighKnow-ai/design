/**
 * The command palette through its public props: it opens on ⌘K or Ctrl+K, it works by keyboard
 * alone, and focus returns to where it was.
 */
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  CommandPalette,
  isPaletteShortcut,
  matchWords,
  useCommandPaletteShortcut,
  type CommandPaletteGroup,
} from "../src/index.js";

function Harness({ groups }: { readonly groups: readonly CommandPaletteGroup[] }) {
  const [open, setOpen] = useState(false);
  useCommandPaletteShortcut(() => setOpen(true));
  return (
    <>
      <button type="button">Before</button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        title="Search Tenure"
        description="Find a place."
        placeholder="Find a place"
        emptyLabel="Nothing matches."
      />
    </>
  );
}

function groupsWith(run: (id: string) => void): CommandPaletteGroup[] {
  return [
    {
      id: "places",
      heading: "Places",
      items: [
        { id: "meetings", label: "Meetings", onSelect: () => run("meetings") },
        { id: "settings", label: "Settings", shortcut: "⌘,", onSelect: () => run("settings") },
      ],
    },
    {
      id: "search",
      heading: "Search",
      items: [
        {
          id: "search",
          label: "Search the knowledge base",
          keywords: ["find"],
          onSelect: () => run("search"),
        },
      ],
    },
    { id: "empty", heading: "Hidden", items: [] },
  ];
}

describe("the command palette", () => {
  it.each([
    ["⌘K", "{Meta>}k{/Meta}"],
    ["Ctrl+K", "{Control>}k{/Control}"],
  ])("opens on %s from anywhere and closes on Escape, returning focus", async (_name, keys) => {
    render(<Harness groups={groupsWith(() => {})} />);
    const before = screen.getByRole("button", { name: "Before" });
    before.focus();
    await userEvent.keyboard(keys);
    expect(screen.getByRole("dialog", { name: "Search Tenure" })).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(before).toHaveFocus();
  });

  it("moves with the arrows and runs the chosen item on Enter, closing first", async () => {
    const run = vi.fn();
    render(<Harness groups={groupsWith(run)} />);
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("option", { name: "Meetings" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(run).toHaveBeenCalledExactlyOnceWith("settings");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("filters by word starts and by hidden keywords, and says so when nothing matches", async () => {
    render(<Harness groups={groupsWith(() => {})} />);
    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.keyboard("find");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Search the knowledge base",
    ]);
    await userEvent.clear(screen.getByRole("combobox"));
    await userEvent.keyboard("etti");
    expect(screen.queryAllByRole("option")).toEqual([]);
    expect(screen.getByText("Nothing matches.")).toBeInTheDocument();
  });

  it("shows a group's heading and an item's key hint, and drops a group without items", async () => {
    render(<Harness groups={groupsWith(() => {})} />);
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByText("Places")).toBeInTheDocument();
    expect(screen.getByText("⌘,")).toBeInTheDocument();
    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();
  });
});

describe("the shortcut", () => {
  const key = (init: KeyboardEventInit) => new KeyboardEvent("keydown", init);
  it("takes ⌘K and Ctrl+K and nothing with Alt or Shift or a bare k", () => {
    expect(isPaletteShortcut(key({ key: "k", metaKey: true }))).toBe(true);
    expect(isPaletteShortcut(key({ key: "K", ctrlKey: true }))).toBe(true);
    expect(isPaletteShortcut(key({ key: "k" }))).toBe(false);
    expect(isPaletteShortcut(key({ key: "k", metaKey: true, altKey: true }))).toBe(false);
    expect(isPaletteShortcut(key({ key: "k", ctrlKey: true, shiftKey: true }))).toBe(false);
  });

  it("matches whole words from their start", () => {
    expect(matchWords("Settings", "set")).toBe(1);
    expect(matchWords("Settings", "ett")).toBe(0);
    expect(matchWords("Meetings", "xyz", ["find"])).toBe(0);
  });
});

describe("two entries with one label", () => {
  const twins = (run: (id: string) => void): CommandPaletteGroup[] => [
    {
      id: "projects",
      heading: "Projects",
      items: [
        { id: "first-checkout", label: "flywheel", code: "FLY", onSelect: () => run("first") },
        { id: "second-checkout", label: "flywheel", code: "FW2", onSelect: () => run("second") },
      ],
    },
  ];

  it("are two rows: one is highlighted at a time, and Enter runs that one", async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    render(<Harness groups={twins(run)} />);
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getAllByRole("option", { selected: true })).toHaveLength(1);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(run.mock.calls).toEqual([["second"]]);
  });

  it("are found by their code, and never by an id nobody sees", async () => {
    const user = userEvent.setup();
    render(<Harness groups={twins(vi.fn())} />);
    await user.keyboard("{Meta>}k{/Meta}");
    await user.keyboard("fw2");
    expect(screen.getByRole("option").textContent).toBe("FW2flywheel");
    await user.clear(screen.getByPlaceholderText("Find a place"));
    await user.keyboard("checkout");
    expect(screen.queryByRole("option")).toBeNull();
  });
});
