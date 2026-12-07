/**
 * The shell as the package ships it: product-neutral, every word a prop. A page names its title to
 * the top bar through `ShellPage`; ⌘K lists the pages and the search as its own source.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Inbox } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, ShellPage, type AppShellLabels, type AppShellNavGroup } from "../src/index.js";

const LABELS: AppShellLabels = {
  toggleNavigation: "Toggle nav",
  navigation: "Navigation",
  navigationDescription: "Every page.",
  opensInBrowser: "(opens in your browser)",
  paletteTitle: "Palette title",
  paletteDescription: "Palette description",
  palettePlaceholder: "Find",
  paletteEmpty: "Nothing",
  palettePages: "Pages",
  paletteSearchHeading: "Search",
  paletteSearch: "Search everything",
};

const GROUPS: readonly AppShellNavGroup[] = [
  {
    id: "work",
    label: "Work",
    items: [
      { id: "meetings", label: "Meetings", href: "/meetings", icon: <Inbox />, active: true },
      { id: "search", label: "Search", href: "/search", icon: <Inbox /> },
      { id: "docs", label: "Docs", href: "https://example.test", icon: <Inbox />, external: true },
    ],
  },
];

function shell(onNavigate?: (href: string) => void, paletteShortcut?: boolean) {
  return render(
    <AppShell
      navGroups={GROUPS}
      labels={LABELS}
      brand={<span>Brand</span>}
      sidebarStorageKey={null}
      onNavigate={onNavigate}
      paletteShortcut={paletteShortcut}
    >
      <ShellPage title="Meetings page" count="12" />
      <p>content</p>
    </AppShell>,
  );
}

describe("AppShell", () => {
  it("renders the brand, the rows, the page's title and an external row's announcement", () => {
    shell();
    expect(screen.getAllByText("Brand").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Meetings/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: /Meetings page/ })).toBeInTheDocument();
    expect(screen.getByText("(opens in your browser)")).toBeInTheDocument();
    expect(screen.getByText("content")).toBeInTheDocument();
  });

  it("opens the palette on Ctrl+K and navigates to the chosen page", async () => {
    const onNavigate = vi.fn();
    shell(onNavigate);
    await userEvent.keyboard("{Control>}k{/Control}");
    const dialog = screen.getByRole("dialog", { name: LABELS.paletteTitle });
    expect(within(dialog).getByRole("option", { name: "Meetings" })).toBeInTheDocument();
    expect(within(dialog).getByRole("option", { name: "Search everything" })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("option", { name: "Meetings" }));
    expect(onNavigate).toHaveBeenCalledWith("/meetings");
  });

  it("leaves Ctrl+K to the page when paletteShortcut is false", async () => {
    shell(undefined, false);
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog", { name: LABELS.paletteTitle })).not.toBeInTheDocument();
  });
});
