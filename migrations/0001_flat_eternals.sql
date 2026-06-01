CREATE TABLE `settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`headline` text DEFAULT '' NOT NULL,
	`subheadline` text DEFAULT '' NOT NULL,
	`cta_text` text DEFAULT 'Shop Now' NOT NULL,
	`cta_link` text DEFAULT '/products' NOT NULL,
	`image_key` text,
	`social_facebook` text DEFAULT '',
	`social_instagram` text DEFAULT '',
	`social_whatsapp` text DEFAULT '',
	`updated_at` text NOT NULL
);
