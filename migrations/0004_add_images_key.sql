ALTER TABLE products ADD COLUMN images_key text NOT NULL DEFAULT '[]';
UPDATE products SET images_key = CASE WHEN image_key IS NOT NULL AND image_key != '' THEN '["' || image_key || '"]' ELSE '[]' END;
