import { useTranslation } from "react-i18next";
import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { TbChevronLeft, TbSettings } from "react-icons/tb";
import { MobileTabBar } from "../components/layout/MobileTabBar";
import { DemoBanner } from "../components/layout/DemoBanner";
import { DemoInstallHint } from "../components/layout/DemoInstallHint";
import { ServerStatusBanner } from "../components/layout/ServerStatusBanner";
import { FeedAvatar } from "../components/feeds/FeedAvatar";
import { useScreenTitle } from "../hooks/useScreenTitle";

export function MobileLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  // The reader covers the screen on post routes (ReaderPage).
  const { postId } = useParams();
  const navigate = useNavigate();
  const { title, subtitle, feed } = useScreenTitle();
  const onSettings = pathname.startsWith("/settings");

  // Back to wherever the feed was opened from (Feeds, Radar…). A deep link
  // has no such entry, so swap it for the Feeds list rather than leaving the app.
  function goBack() {
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else navigate("/feeds", { replace: true });
  }

  return (
    <div className="layout layout--mobile">
      <header className="mobile-topbar">
        {feed && (
          <button className="mobile-topbar-btn" onClick={goBack} aria-label={t("common.back")}>
            <TbChevronLeft />
          </button>
        )}
        {feed && (
          <FeedAvatar
            feed={feed}
            iconClassName="mobile-topbar-icon"
            initialsClassName="mobile-topbar-icon mobile-topbar-initials"
            lazy={false}
          />
        )}
        <div className="mobile-topbar-heading">
          <h1 className="mobile-topbar-title">{title}</h1>
          {subtitle && <span className="mobile-topbar-subtitle">{subtitle}</span>}
        </div>
        <Link
          to="/settings"
          className={`mobile-topbar-btn${onSettings ? " active" : ""}`}
          aria-label={t("menu.settings")}
          aria-current={onSettings ? "page" : undefined}
        >
          <TbSettings />
        </Link>
      </header>
      {postId === undefined && <DemoBanner />}
      <DemoInstallHint mobile />
      <ServerStatusBanner />
      <div className="layout-mobile-content">
        <Outlet />
      </div>
      <MobileTabBar />
    </div>
  );
}
