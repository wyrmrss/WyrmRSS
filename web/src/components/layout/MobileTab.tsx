import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

interface Props {
  to: string;
  icon: ReactNode;
  label: string;
}

function isTabActive(to: string, pathname: string): boolean {
  // Opened posts count as Home.
  if (to === "/") return pathname === "/" || pathname.startsWith("/posts/");
  return pathname.startsWith(to);
}

export function MobileTab({ to, icon, label }: Props) {
  const { pathname } = useLocation();
  const isActive = isTabActive(to, pathname);

  return (
    <Link
      to={to}
      className={`mobile-tab${isActive ? " active" : ""}`}
      aria-current={isActive ? "page" : undefined}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
