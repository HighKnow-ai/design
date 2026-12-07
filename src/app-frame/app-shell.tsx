import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ExternalLink } from "lucide-react";
import type { CommandPaletteGroup } from "../components/command-palette.js";
import { NavGroup, NavItem, type NavLinkProps } from "./nav.js";
import { PageBody } from "./page-body.js";
import { ShellPalette } from "./shell-palette.js";
import { SidebarFrame } from "./sidebar-frame.js";
import { TopBar } from "./top-bar.js";
import { SidebarTrigger } from "../components/ui/sidebar.js";

/** Every word the shell shows or announces. The package owns none. */
export interface AppShellLabels {
  readonly toggleNavigation: string;
  readonly navigation: string;
  readonly navigationDescription: string;
  /** Read after the label of a row that opens the browser. */
  readonly opensInBrowser: string;
  readonly paletteTitle: string;
  readonly paletteDescription: string;
  readonly palettePlaceholder: string;
  readonly paletteEmpty: string;
  /** The heading of a nav group that has no label. */
  readonly palettePages: string;
  readonly paletteSearchHeading: string;
  readonly paletteSearch: string;
}

export interface AppShellNavItem {
  /** Stable, never the label: the active-row match keys on it, never on words. */
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly active?: boolean | undefined;
  readonly onSelect?: (() => void) | undefined;
  /** The row opens the browser, not a page of this app. */
  readonly external?: boolean | undefined;
  /** `undefined` and `null` are not known and render nothing. */
  readonly badgeCount?: number | null | undefined;
  readonly badgeAnnouncement?: string | undefined;
}

export interface AppShellNavGroup {
  readonly id: string;
  readonly label?: string | undefined;
  readonly items: readonly AppShellNavItem[];
}

export interface AppShellLinkProps {
  readonly href: string;
  readonly className?: string | undefined;
  readonly "aria-current"?: "page" | undefined;
  readonly onClick?: ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  readonly children: ReactNode;
}

export interface AppShellProps {
  readonly navGroups: readonly AppShellNavGroup[];
  readonly labels: AppShellLabels;
  /** The mark and the name at the head of the sidebar. */
  readonly brand: ReactNode;
  readonly renderLink?: ((props: AppShellLinkProps) => ReactNode) | undefined;
  readonly languageSwitcher?: ReactNode | undefined;
  readonly frameLinks?: ReactNode | undefined;
  readonly accountMenu?: ReactNode | undefined;
  /** Last in the sidebar's foot. */
  readonly legalLinks?: ReactNode | undefined;
  /** Opens a page for the palette when the row has no `onSelect` (a router's navigate). */
  readonly onNavigate?: ((href: string) => void) | undefined;
  /** The palette's entries beyond the pages and the search. */
  readonly paletteGroups?: readonly CommandPaletteGroup[] | undefined;
  /** The nav item the palette lists as the search source. */
  readonly searchNavId?: string | undefined;
  /** `false` leaves ⌘K (Ctrl+K) to the page, for a shell drawn beside another palette. */
  readonly paletteShortcut?: boolean | undefined;
  /** `null` keeps the sidebar state in memory only. */
  readonly sidebarStorageKey?: string | null | undefined;
  readonly children: ReactNode;
}

export interface ShellPageProps {
  readonly title?: string | undefined;
  readonly count?: string | undefined;
  readonly actions?: ReactNode | undefined;
  readonly surface?: "floor" | "card" | undefined;
}

const ShellPageContext = createContext<((page: ShellPageProps | null) => void) | null>(null);

/** A page states its title, count and actions to the shell's top bar; it renders nothing itself. */
export function ShellPage(props: ShellPageProps): null {
  const setPage = useContext(ShellPageContext);
  const { title, count, actions, surface } = props;
  useLayoutEffect(() => {
    if (setPage === null) return undefined;
    setPage({ title, count, actions, surface });
    return () => setPage(null);
  }, [setPage, title, count, actions, surface]);
  return null;
}

export function AppShell({
  navGroups,
  labels,
  brand,
  renderLink,
  languageSwitcher,
  frameLinks,
  accountMenu,
  legalLinks,
  onNavigate,
  paletteGroups,
  searchNavId = "search",
  paletteShortcut = true,
  sidebarStorageKey,
  children,
}: AppShellProps): React.JSX.Element {
  const [page, setPage] = useState<ShellPageProps | null>(null);
  const activeGroupLabel = navGroups.find((group) =>
    group.items.some((item) => item.active),
  )?.label;
  const hasFooter =
    languageSwitcher !== undefined ||
    frameLinks !== undefined ||
    accountMenu !== undefined ||
    legalLinks !== undefined;

  return (
    <ShellPageContext.Provider value={setPage}>
      <SidebarFrame
        {...(sidebarStorageKey === undefined || sidebarStorageKey === null
          ? {}
          : { storageKey: sidebarStorageKey })}
        toggleLabel={labels.toggleNavigation}
        mobileTitle={labels.navigation}
        mobileDescription={labels.navigationDescription}
        brand={brand}
        nav={navGroups.map((group) => (
          <NavGroup key={group.id} label={group.label}>
            {group.items.map((item) => (
              <ShellNavRow
                key={item.id}
                item={item}
                renderLink={renderLink}
                opensInBrowser={labels.opensInBrowser}
              />
            ))}
          </NavGroup>
        ))}
        footer={
          hasFooter ? (
            <>
              {accountMenu}
              {frameLinks}
              {languageSwitcher}
              {legalLinks}
            </>
          ) : undefined
        }
      >
        <TopBar
          leading={<SidebarTrigger label={labels.toggleNavigation} />}
          title={page?.title}
          section={activeGroupLabel}
          count={page?.count}
          action={page?.actions}
        />
        <PageBody surface={page?.surface ?? "card"}>{children}</PageBody>
        <ShellPalette
          labels={labels}
          navGroups={navGroups}
          searchNavId={searchNavId}
          extraGroups={paletteGroups}
          onNavigate={onNavigate}
          shortcut={paletteShortcut}
        />
      </SidebarFrame>
    </ShellPageContext.Provider>
  );
}

interface ShellNavRowProps {
  readonly item: AppShellNavItem;
  readonly renderLink: ((props: AppShellLinkProps) => ReactNode) | undefined;
  readonly opensInBrowser: string;
}

function ShellNavRow({ item, renderLink, opensInBrowser }: ShellNavRowProps): React.JSX.Element {
  // A row with `onSelect` is the desktop's: never the router's link, which would navigate.
  const link =
    renderLink !== undefined && item.onSelect === undefined
      ? (props: NavLinkProps) => renderLink(props)
      : undefined;

  return (
    <NavItem
      href={item.href}
      label={item.label}
      icon={item.icon}
      active={item.active}
      badge={item.badgeCount}
      badgeAnnouncement={item.badgeAnnouncement}
      onSelect={item.onSelect}
      trailing={
        item.external === true ? (
          <>
            <ExternalLink aria-hidden="true" className="ml-auto size-3.5 opacity-60" />
            <span className="sr-only">{opensInBrowser}</span>
          </>
        ) : undefined
      }
      renderLink={link}
    />
  );
}
