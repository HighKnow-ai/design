import { Check, ChevronsUpDown, CircleUserRound } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu.js";
import { Button } from "../components/ui/button.js";

export interface AccountMenuItem {
  readonly id: string;
  readonly label: string;
  readonly onSelect: () => void;
  readonly icon?: ReactNode;
  /** The row the person is on already, such as the product they use. */
  readonly current?: boolean | undefined;
  readonly disabled?: boolean | undefined;
}

export interface AccountMenuGroup {
  readonly id: string;
  readonly label?: string | undefined;
  readonly items: readonly AccountMenuItem[];
}

export interface AccountMenuProps {
  /** The row's words: the person's name, or the surface's word for the account. */
  readonly label: string;
  /** Account actions and, as a group of its own, the product switcher. */
  readonly groups: readonly AccountMenuGroup[];
  /** An action of the menu is running: the row cannot open it again. */
  readonly busy?: boolean | undefined;
}

/** One row for `AppShell`'s `accountMenu`, so account actions take no room from the navigation. */
export function AccountMenu({ label, groups, busy = false }: AccountMenuProps): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={busy}>
        <Button
          variant="ghost"
          size="sm"
          aria-busy={busy}
          className="w-full justify-start gap-2 px-2 text-muted-foreground"
        >
          <CircleUserRound aria-hidden="true" />
          <span className="min-w-0 truncate">{label}</span>
          <ChevronsUpDown aria-hidden="true" className="ml-auto opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="min-w-52">
        {groups.map((group, index) => (
          <Fragment key={group.id}>
            {index > 0 ? <DropdownMenuSeparator /> : null}
            {group.label !== undefined ? (
              <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
            ) : null}
            {group.items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                disabled={item.disabled === true}
                aria-current={item.current === true ? "true" : undefined}
                onSelect={item.onSelect}
              >
                {item.icon}
                {item.label}
                {item.current === true ? <Check aria-hidden="true" className="ml-auto" /> : null}
              </DropdownMenuItem>
            ))}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
