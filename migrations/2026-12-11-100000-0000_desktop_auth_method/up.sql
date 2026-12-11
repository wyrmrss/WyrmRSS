-- Only the desktop app (SQLite) creates desktop sessions.
-- Added so the enum matches AuthMethod in Rust.
ALTER TYPE auth_method
    ADD VALUE IF NOT EXISTS 'desktop';

