import { useCallback, useMemo, useState } from "react";
import { CommandPalette, useCommandPaletteShortcut } from "../components/command-palette.js";
import type { CommandPaletteGroup } from "../components/command-palette.js";
import type { AppShellLabels, AppShellNavGroup, AppShellNavItem } from "./app-shell.js";

export interface ShellPaletteProps {
  readonly labels: AppShellLabels;
  readonly navGroups: readonly AppShellNavGroup[];
  readonly searchNavId: string;
  readonly extraGroups: readonly CommandPaletteGroup[] | undefined;
  readonly onNavigate: ((href: string) => void) | undefined;
  readonly shortcut: boolean;
}

/** The shell's one ⌘K palette: its pages, the search page as its own source, then the surface's. */
export function ShellPalette({
  labels,
  navGroups,
  searchNavId,
  extraGroups = [],
  onNavigate,
  shortcut,
}: ShellPaletteProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  useCommandPaletteShortcut(show, shortcut);

  const groups = useMemo<CommandPaletteGroup[]>(() => {
    const go = (item: AppShellNavItem) => () => {
      if (item.onSelect !== undefined) item.onSelect();
      else onNavigate?.(item.href);
    };
    const search = navGroups
      .flatMap((group) => group.items)
      .find((item) => item.id === searchNavId);
    const pages: CommandPaletteGroup[] = navGroups.map((group) => ({
      id: group.id,
      heading: group.label ?? labels.palettePages,
      items: group.items
        .filter((item) => item.id !== searchNavId)
        .map((item) => ({ id: item.id, label: item.label, onSelect: go(item) })),
    }));
    const searchGroup: CommandPaletteGroup[] =
      search === undefined
        ? []
        : [
            {
              id: searchNavId,
              heading: labels.paletteSearchHeading,
              items: [
                {
                  id: searchNavId,
                  label: labels.paletteSearch,
                  keywords: [search.label],
                  onSelect: go(search),
                },
              ],
            },
          ];
    return [...pages, ...searchGroup, ...extraGroups];
  }, [navGroups, extraGroups, onNavigate, labels, searchNavId]);

  return (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      groups={groups}
      title={labels.paletteTitle}
      description={labels.paletteDescription}
      placeholder={labels.palettePlaceholder}
      emptyLabel={labels.paletteEmpty}
    />
  );
}
