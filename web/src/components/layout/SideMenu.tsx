import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useTheme, PALETTES } from "../../hooks/useTheme";
import type { AccentKey } from "../../hooks/useTheme";
import { FeedList } from "../feeds/FeedList";

export function SideMenu() {
  const { t } = useTranslation();
  const { theme, toggleTheme, accent, setAccent } = useTheme();

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <img
          className="sidebar-logo"
          src={theme === "light" ? "/l-o-dark.svg" : "/l-o-light.svg"}
          alt="Wyrm-RSS"
        />
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `sidebar-nav-item${isActive ? " active" : ""}`}
        >
          {t("menu.home")}
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) => `sidebar-nav-item${isActive ? " active" : ""}`}
        >
          {t("menu.settings")}
        </NavLink>
        <NavLink
          to="/read-later"
          end
          className={({ isActive }) => `sidebar-nav-item${isActive ? " active" : ""}`}
        >
          {t("menu.read_later")}
        </NavLink>
        <NavLink
          to="/archive"
          end
          className={({ isActive }) => `sidebar-nav-item${isActive ? " active" : ""}`}
        >
          {t("menu.archive")}
        </NavLink>
        <NavLink
          to="/radar"
          end
          className={({ isActive }) => `sidebar-nav-item${isActive ? " active" : ""}`}
        >
          {t("menu.radar")}
        </NavLink>
      </nav>

      <FeedList />

      <div className="sidebar-footer">
        <div className="accent-picker">
          {(Object.keys(PALETTES) as AccentKey[]).map((key) => (
            <button
              key={key}
              className={`accent-dot${accent === key ? " active" : ""}`}
              style={{ "--dot-color": PALETTES[key][theme] } as React.CSSProperties}
              onClick={() => setAccent(key)}
              title={t(`theme.accent.${key}`)}
            />
          ))}
        </div>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          title={theme === "dark" ? t("theme.switch_to_light") : t("theme.switch_to_dark")}
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>
      </div>
    </div>
  );
}
