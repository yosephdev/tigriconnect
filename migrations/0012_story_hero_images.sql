-- Point cultural story hero images to PNG assets in public/static/images/ (served as /static/images/...)
-- Safe to run if 0011 already applied with placeholder .jpg /images/ paths; idempotent for correct URLs
UPDATE stories SET image_url = '/static/images/saint-yared.png'         WHERE id = 1;
UPDATE stories SET image_url = '/static/images/ras-alula.png'           WHERE id = 2;
UPDATE stories SET image_url = '/static/images/old-axum.png'            WHERE id = 3;
UPDATE stories SET image_url = '/static/images/coffee-ceremony.png'     WHERE id = 4;
UPDATE stories SET image_url = '/static/images/emperor-yohannes.png'    WHERE id = 5;
UPDATE stories SET image_url = '/static/images/art-of-tibeb.png'         WHERE id = 6;
UPDATE stories SET image_url = '/static/images/timkat.png'              WHERE id = 7;
UPDATE stories SET image_url = '/static/images/krar-and-masinko.png'   WHERE id = 8;
UPDATE stories SET image_url = '/static/images/geez-script.png'         WHERE id = 9;
UPDATE stories SET image_url = '/static/images/axum.png'                 WHERE id = 10;
