ALTER TABLE `bookings` ADD `amount_due` decimal(10,2);--> statement-breakpoint
ALTER TABLE `bookings` ADD `currency` varchar(3) DEFAULT 'USD' NOT NULL;--> statement-breakpoint
ALTER TABLE `bookings` ADD `pay_token` varchar(40);--> statement-breakpoint
ALTER TABLE `bookings` ADD `payment_status` enum('unpaid','paid','refunded') DEFAULT 'unpaid' NOT NULL;--> statement-breakpoint
ALTER TABLE `bookings` ADD `paid_amount` decimal(10,2);--> statement-breakpoint
ALTER TABLE `bookings` ADD `paypal_order_id` varchar(64);--> statement-breakpoint
ALTER TABLE `bookings` ADD `paypal_capture_id` varchar(64);--> statement-breakpoint
ALTER TABLE `bookings` ADD `payer_email` varchar(190);--> statement-breakpoint
ALTER TABLE `bookings` ADD `paid_at` datetime;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_pay_token_idx` UNIQUE(`pay_token`);