import { useTranslation } from "react-i18next";
import { useOutletContext, useParams } from "react-router";
import { useBookmarkedPosts } from "../../hooks/usePosts";
import { useFeeds } from "../../hooks/useFeeds";
import { useDebouncedSearch } from "../../hooks/useDebouncedSearch";
import { useOpenPostFromRoute } from "../../hooks/useOpenPostFromRoute";
import { usePostNavigation } from "../../hooks/usePostNavigation";
import { useFeedMap } from "../../hooks/useFeedMap";
import { useFlattenedPages } from "../../hooks/useFlattenedPages";
import { DensityToggle } from "./DensityToggle";
import { PostItem } from "./PostItem";
import { PostsToolbar } from "./PostsToolbar";
import { VirtualPostList } from "./VirtualPostList";
import type { ReaderOutletContext } from "../../pages/ReaderPage";
import type { Post } from "../../types/Post";
import { postPath } from "../../utils/posts";

const groupDate = (post: Post) => post.created_at;
const pathFor = (post: Post) => postPath(post, undefined, undefined, true);

export function BookmarkedPostList() {
  const { t } = useTranslation();
  const { activePostId, onOpenPost } = useOutletContext<ReaderOutletContext>();

  const { postId } = useParams();

  const { data: feeds } = useFeeds();

  const { search, setSearch, debouncedSearch } = useDebouncedSearch();

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useBookmarkedPosts(debouncedSearch || undefined);

  useOpenPostFromRoute(postId, onOpenPost);

  const feedMap = useFeedMap(feeds);

  const posts = useFlattenedPages(data);

  usePostNavigation({
    items: posts,
    activePostId,
    onOpenPost,
    pathFor,
    hasNextPage,
    fetchNextPage,
  });

  return (
    <div className="pane pane-posts">
      <PostsToolbar value={search} onChange={setSearch} placeholder={t("search.read_later.placeholder")}>
        <DensityToggle />
      </PostsToolbar>
      <VirtualPostList
        items={posts}
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        fetchNextPage={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
        groupDate={groupDate}
        emptyMessage={t("page.read_later.empty")}
        openPostId={activePostId}
        renderItem={(post) => (
          <PostItem
            post={post}
            to={pathFor(post)}
            active={activePostId === post.id}
            feed={feedMap.get(post.feed_id)}
          />
        )}
      />
    </div>
  );
}
