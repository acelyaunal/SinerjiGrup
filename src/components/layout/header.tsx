import { Wordmark } from "./wordmark";
import { ButtonLink } from "@/components/ui/button";
import { SiteLink } from "@/components/ui/site-link";
import { Container } from "./container";
import { DesktopNavigation, type NavItem } from "./navigation";
import { StickyHeader } from "./sticky-header";
import { MobileNavigation } from "./mobile-navigation";

export function Header({ brandHref, items, action, sticky = false, skipTo = "#main-content" }: {
  brandHref: string;
  items: readonly NavItem[];
  skipTo?: string | false;
  action?: NavItem;
  sticky?: boolean;
}) {
  const content = (
    <>
      {skipTo && <a className="sg-skip" href={skipTo}>Ana içeriğe geç</a>}
      <Container className="sg-header-inner">
        <SiteLink className="sg-wordmark" href={brandHref}><Wordmark compact /></SiteLink>
        <DesktopNavigation items={items} />
        {action && <ButtonLink className="sg-header-action" href={action.href}>{action.label}<span aria-hidden="true">↗</span></ButtonLink>}
        <MobileNavigation items={items} action={action} />
      </Container>
    </>
  );
  return sticky ? <StickyHeader>{content}</StickyHeader> : <header className="sg-header">{content}</header>;
}
