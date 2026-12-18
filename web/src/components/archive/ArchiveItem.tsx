import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { TbArchiveOff } from "react-icons/tb";
import type { PostArchive } from "../../types/PostArchive";
import { useUnarchivePost } from "../../hooks/usePostMutations";

interface Props {
  archive: PostArchive;
  active: boolean;
}

export const ArchiveItem = memo(function ArchiveItem({ archive, active }: Props) {
  const { t } = useTranslation();
  const { mutate: unarchive } = useUnarchivePost();

  function handleUnarchive(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    unarchive(archive.id);
  }

  return (
    <Link
      to={`/archive/${archive.id}`}
      className={`post-item${active ? " active" : ""}`}
    >
      <span className="post-item-title">{archive.title ?? t("archive.row.untitled")}</span>
      <button
        className="post-item-archive"
        onClick={handleUnarchive}
        aria-label={t("archive.row.unarchive")}
        title={t("archive.row.unarchive")}
      >
        <TbArchiveOff />
      </button>
    </Link>
  );
});
