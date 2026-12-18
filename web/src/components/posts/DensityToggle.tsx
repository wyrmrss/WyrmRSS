import { useTranslation } from "react-i18next";
import { TbLayoutList, TbList } from "react-icons/tb";
import { useTheme } from "../../hooks/useTheme";

/** Toolbar shortcut for Settings › Appearance › Post list. */
export function DensityToggle() {
  const { t } = useTranslation();
  const { density, setDensity } = useTheme();
  const card = density === "card";

  return (
    <button
      className="posts-refresh-btn"
      aria-pressed={card}
      onClick={() => setDensity(card ? "title" : "card")}
      title={card ? t("post.list.show_titles_only") : t("post.list.show_cards")}
    >
      {card ? <TbLayoutList /> : <TbList />}
    </button>
  );
}
