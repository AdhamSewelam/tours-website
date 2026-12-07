CREATE TABLE `faqs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`i18n` json NOT NULL,
	`sort` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `faqs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`cover_url` varchar(500) NOT NULL DEFAULT '',
	`i18n` json NOT NULL,
	`status` enum('draft','published') NOT NULL DEFAULT 'draft',
	`published_at` datetime,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `posts_id` PRIMARY KEY(`id`),
	CONSTRAINT `posts_slug_uq` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `experiences` ADD `price_from` decimal(10,2);--> statement-breakpoint
ALTER TABLE `experiences` ADD `highlights` json;--> statement-breakpoint
ALTER TABLE `experiences` ADD `photos` json;--> statement-breakpoint
ALTER TABLE `packages` ADD `excluded` json;--> statement-breakpoint
ALTER TABLE `packages` ADD `itinerary` json;--> statement-breakpoint
ALTER TABLE `packages` ADD `photos` json;--> statement-breakpoint
CREATE INDEX `posts_status_idx` ON `posts` (`status`,`published_at`);