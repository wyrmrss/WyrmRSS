-- Icons are served only as raster images, so drop the others.
-- Feeds get a new icon on the next poll.
DELETE FROM feed_icons
WHERE content_type IS NOT NULL
    AND lower(content_type) NOT IN (
        'image/png',
        'image/jpeg',
        'image/gif',
        'image/x-icon',
        'image/vnd.microsoft.icon',
        'image/webp'
    );
