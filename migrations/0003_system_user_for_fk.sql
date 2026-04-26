-- 0004 story seeds reference author_id = 1. Ensure a row exists so FOREIGN KEY checks pass on fresh DBs.
INSERT OR IGNORE INTO users (id, email, password_hash, full_name, is_admin, is_diaspora)
VALUES (
  1,
  'content-import@tigriconnect.internal',
  '$2b$10$0000000000000000000000000000000000000000000',
  'Content import',
  0,
  0
);
