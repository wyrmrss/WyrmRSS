import { useState } from "react";
import { feedIconUrl } from "../../api/feeds";
import type { FeedId } from "../../types/FeedId";
import { initials } from "../../utils/posts";

interface FeedAvatarProps {
  feed: { id: FeedId; name: string; hasIcon: boolean };
  iconClassName: string;
  initialsClassName: string;
  lazy?: boolean;
}

/** The feed's icon, or its initials when it has none or the icon fails to load. */
export function FeedAvatar({ feed, iconClassName, initialsClassName, lazy = true }: FeedAvatarProps) {
  const iconUrl = feedIconUrl(feed);
  // Remembers the URL that failed, so it doesn't affect other feeds.
  const [failedUrl, setFailedUrl] = useState<string>();

  if (!iconUrl || iconUrl === failedUrl) {
    return <span className={initialsClassName}>{initials(feed.name)}</span>;
  }
  return (
    <img
      className={iconClassName}
      src={iconUrl}
      alt=""
      loading={lazy ? "lazy" : undefined}
      onError={() => setFailedUrl(iconUrl)}
    />
  );
}
