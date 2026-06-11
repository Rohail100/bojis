ALTER TABLE `products` RENAME COLUMN "images_key" TO "image_keys";--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `image_key`;