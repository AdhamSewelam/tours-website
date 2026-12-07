CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`item` varchar(160) NOT NULL,
	`name` varchar(160) NOT NULL,
	`contact` varchar(190) NOT NULL,
	`travel_date` date,
	`guests` int NOT NULL DEFAULT 1,
	`message` text,
	`locale` varchar(5) NOT NULL DEFAULT 'en',
	`status` enum('new','contacted','confirmed','cancelled') NOT NULL DEFAULT 'new',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `content` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(80) NOT NULL,
	`locale` varchar(5) NOT NULL,
	`value` text NOT NULL,
	CONSTRAINT `content_id` PRIMARY KEY(`id`),
	CONSTRAINT `content_key_locale_uq` UNIQUE(`key`,`locale`)
);
--> statement-breakpoint
CREATE TABLE `experiences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(80) NOT NULL,
	`image_url` varchar(500) NOT NULL DEFAULT '',
	`badge` enum('none','complimentary','free','optional','tbc') NOT NULL DEFAULT 'none',
	`link_target` varchar(80) NOT NULL DEFAULT '#complimentary',
	`i18n` json NOT NULL,
	`sort` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `experiences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `extras` (
	`id` int AUTO_INCREMENT NOT NULL,
	`icon` varchar(30) NOT NULL DEFAULT 'gift',
	`badge` enum('complimentary','free') NOT NULL DEFAULT 'free',
	`i18n` json NOT NULL,
	`sort` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `extras_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gallery` (
	`id` int AUTO_INCREMENT NOT NULL,
	`image_url` varchar(500) NOT NULL,
	`size` enum('normal','large','tall','wide') NOT NULL DEFAULT 'normal',
	`i18n` json NOT NULL,
	`sort` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `gallery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(80) NOT NULL,
	`image_url` varchar(500) NOT NULL DEFAULT '',
	`price_from` decimal(10,2),
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`price_is_example` boolean NOT NULL DEFAULT true,
	`featured` boolean NOT NULL DEFAULT false,
	`tag` enum('none','new','placeholder','popular') NOT NULL DEFAULT 'none',
	`inclusions` json NOT NULL,
	`i18n` json NOT NULL,
	`sort` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` varchar(80) NOT NULL,
	`value` text NOT NULL,
	CONSTRAINT `settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(190) NOT NULL,
	`password_hash` varchar(100) NOT NULL,
	`role` enum('admin','editor') NOT NULL DEFAULT 'editor',
	`active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_uq` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `bookings_status_idx` ON `bookings` (`status`);--> statement-breakpoint
CREATE INDEX `bookings_created_idx` ON `bookings` (`created_at`);