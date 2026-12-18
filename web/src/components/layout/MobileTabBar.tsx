import { useTranslation } from "react-i18next";
import { TbArchive, TbBookmark, TbHome, TbRadar, TbRss } from "react-icons/tb";
import { MobileTab } from "./MobileTab";

export function MobileTabBar() {
  const { t } = useTranslation();

  return (
    <nav className="mobile-tabbar">
      <MobileTab to="/" icon={<TbHome />} label={t("menu.home")} />
      <MobileTab to="/feeds" icon={<TbRss />} label={t("menu.feeds")} />
      <MobileTab to="/radar" icon={<TbRadar />} label={t("menu.radar")} />
      <MobileTab to="/read-later" icon={<TbBookmark />} label={t("menu.read_later")} />
      <MobileTab to="/archive" icon={<TbArchive />} label={t("menu.archive")} />
    </nav>
  );
}
