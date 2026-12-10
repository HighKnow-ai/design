import { useEffect, useRef, type ReactNode } from "react";
import { useCommandState } from "cmdk";
import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "./ui/command.js";

export interface CommandPaletteItem {
  readonly id: string;
  readonly label: string;
  /** A short code before the label, such as an issue key. It is searched like the label. */
  readonly code?: string | undefined;
  /** Words that find the item without being shown. */
  readonly keywords?: readonly string[] | undefined;
  readonly icon?: ReactNode;
  /** A key hint shown at the row's end. It is a label, not a binding. */
  readonly shortcut?: string | undefined;
  readonly onSelect: () => void;
}

/** One source of items: a product's places, its search, its recent work. */
export interface CommandPaletteGroup {
  readonly id: string;
  readonly heading: string;
  readonly items: readonly CommandPaletteItem[];
}

export interface CommandPaletteProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly groups: readonly CommandPaletteGroup[];
  /** The dialog's accessible name. */
  readonly title: string;
  readonly description: string;
  readonly placeholder: string;
  readonly emptyLabel: string;
}

/**
 * Every word typed must begin a word of the item, so "set" finds Settings and not each title that
 * holds an s, an e and a t in order, which is cmdk's default.
 */
export function matchWords(value: string, search: string, keywords?: string[]): number {
  const haystack = [value, ...(keywords ?? [])].join(" ").toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((word) => startsAWord(haystack, word)) ? 1 : 0;
}

function startsAWord(haystack: string, word: string): boolean {
  for (let at = haystack.indexOf(word); at !== -1; at = haystack.indexOf(word, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(haystack.charAt(at - 1))) return true;
  }
  return false;
}

/** An item's `value` is its identity, so only its words are searched. */
function matchItem(_identity: string, search: string, words?: string[]): number {
  return matchWords("", search, words);
}

/** ⌘K on macOS and Ctrl+K elsewhere; Alt and Shift never open it. */
export function isPaletteShortcut(event: KeyboardEvent): boolean {
  return (
    event.key.toLowerCase() === "k" &&
    (event.metaKey || event.ctrlKey) &&
    !event.altKey &&
    !event.shiftKey
  );
}

/** The convention: ⌘K (Ctrl+K) opens the palette from anywhere in the window. */
export function useCommandPaletteShortcut(onOpen: () => void, enabled = true): void {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (!isPaletteShortcut(event)) return;
      event.preventDefault();
      onOpen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpen, enabled]);
}

/**
 * The one command palette. Arrows move, Enter runs, Escape closes and focus returns to where it
 * was. Choosing an item closes the palette, then runs it. It is an accelerator: every item also
 * has a visible control in its product.
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  title,
  description,
  placeholder,
  emptyLabel,
}: CommandPaletteProps) {
  const returnTo = useRef<HTMLElement | null>(null);
  // The palette has no trigger element, so Radix has nowhere to return focus: it goes back to
  // what held it when the palette opened.
  useEffect(() => {
    if (open) {
      returnTo.current ??=
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      return undefined;
    }
    const target = returnTo.current;
    returnTo.current = null;
    if (target?.isConnected) target.focus();
    return undefined;
  }, [open]);
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      className="sm:max-w-xl"
      filter={matchItem}
    >
      <CommandInput placeholder={placeholder} aria-label={title} />
      <Results groups={groups} emptyLabel={emptyLabel} onOpenChange={onOpenChange} />
    </CommandDialog>
  );
}

/**
 * With nothing matched, the list is hidden and the message stands outside it: a listbox with no
 * option in it fails the ARIA rules.
 */
function Results({
  groups,
  emptyLabel,
  onOpenChange,
}: {
  readonly groups: readonly CommandPaletteGroup[];
  readonly emptyLabel: string;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const matched = useCommandState((state) => state.filtered.count);
  return (
    <>
      <CommandList className="max-h-96" hidden={matched === 0}>
        {groups
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <CommandGroup key={group.id} heading={group.heading}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.id}
                  value={`${group.id}/${item.id}`}
                  keywords={[item.code ?? "", item.label, ...(item.keywords ?? [])]}
                  onSelect={() => {
                    onOpenChange(false);
                    item.onSelect();
                  }}
                >
                  {item.icon}
                  {item.code === undefined ? null : (
                    <span className="min-w-[6ch] shrink-0 font-mono text-small text-muted-foreground">
                      {item.code}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                  {item.shortcut === undefined ? null : (
                    <CommandShortcut>{item.shortcut}</CommandShortcut>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
      </CommandList>
      {matched === 0 ? (
        <p role="status" className="py-6 text-center text-sm">
          {emptyLabel}
        </p>
      ) : null}
    </>
  );
}
