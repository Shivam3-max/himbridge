CREATE TABLE `account` (
	`id` varchar(64) NOT NULL,
	`account_id` varchar(255) NOT NULL,
	`provider_id` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` datetime(3),
	`refresh_token_expires_at` datetime(3),
	`scope` text,
	`password` text,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `account_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `email_outbox` (
	`id` int AUTO_INCREMENT NOT NULL,
	`to_email` varchar(255) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'logged',
	`error` text,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `email_outbox_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `file` (
	`id` int AUTO_INCREMENT NOT NULL,
	`owner_id` varchar(64) NOT NULL,
	`kind` varchar(16) NOT NULL,
	`ref_id` int,
	`label` varchar(80) NOT NULL DEFAULT '',
	`name` varchar(191) NOT NULL,
	`mime` varchar(128) NOT NULL,
	`size` int NOT NULL,
	`storage_key` varchar(255) NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `file_id` PRIMARY KEY(`id`),
	CONSTRAINT `file_storage_key_unique` UNIQUE(`storage_key`)
);
--> statement-breakpoint
CREATE TABLE `milestone` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`status` varchar(32) NOT NULL,
	`note` text NOT NULL,
	`by_user_id` varchar(64),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `milestone_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notice` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`tag` varchar(30) NOT NULL DEFAULT 'Notice',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `notice_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trade_order` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32),
	`rfq_id` int,
	`quote_id` int,
	`sourcing_id` int,
	`buyer_id` varchar(64) NOT NULL,
	`vendor_id` varchar(64) NOT NULL,
	`logistics_id` varchar(64),
	`title` varchar(255) NOT NULL,
	`quantity` int NOT NULL,
	`unit` varchar(16) NOT NULL DEFAULT 'pcs',
	`unit_price` decimal(14,2) NOT NULL,
	`total` decimal(14,2) NOT NULL,
	`destination` varchar(160) NOT NULL DEFAULT '',
	`incoterm` varchar(8) NOT NULL DEFAULT 'FOB',
	`mode` varchar(80) NOT NULL DEFAULT '',
	`origin_port` varchar(80) NOT NULL DEFAULT '',
	`dest_port` varchar(80) NOT NULL DEFAULT '',
	`status` varchar(32) NOT NULL DEFAULT 'confirmed',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `trade_order_id` PRIMARY KEY(`id`),
	CONSTRAINT `trade_order_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `payment` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`stage` varchar(16) NOT NULL,
	`pct` int NOT NULL,
	`amount` decimal(14,2) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'due',
	`reference` varchar(120) NOT NULL DEFAULT '',
	`confirmed_by_id` varchar(64),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `payment_id` PRIMARY KEY(`id`),
	CONSTRAINT `payment_order_stage_uq` UNIQUE(`order_id`,`stage`)
);
--> statement-breakpoint
CREATE TABLE `product` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` varchar(64) NOT NULL,
	`niche` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`hs_code` varchar(20) NOT NULL DEFAULT '',
	`moq` int NOT NULL,
	`unit` varchar(16) NOT NULL DEFAULT 'pcs',
	`price_min` decimal(14,2) NOT NULL,
	`price_max` decimal(14,2) NOT NULL,
	`lead_days` int NOT NULL,
	`material` varchar(120) NOT NULL DEFAULT '',
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `product_id` PRIMARY KEY(`id`),
	CONSTRAINT `product_price_range` CHECK(`price_max` >= `price_min`)
);
--> statement-breakpoint
CREATE TABLE `quote` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rfq_id` int NOT NULL,
	`vendor_id` varchar(64) NOT NULL,
	`unit_price` decimal(14,2) NOT NULL,
	`lead_days` int NOT NULL,
	`note` text NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'submitted',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `quote_id` PRIMARY KEY(`id`),
	CONSTRAINT `quote_rfq_vendor_uq` UNIQUE(`rfq_id`,`vendor_id`)
);
--> statement-breakpoint
CREATE TABLE `rfq` (
	`id` int AUTO_INCREMENT NOT NULL,
	`buyer_id` varchar(64) NOT NULL,
	`niche` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`details` text NOT NULL,
	`quantity` int NOT NULL,
	`unit` varchar(16) NOT NULL DEFAULT 'pcs',
	`destination` varchar(160) NOT NULL,
	`target_price` decimal(14,2),
	`incoterm` varchar(8) NOT NULL DEFAULT 'FOB',
	`deliver_by` date,
	`samples_needed` boolean NOT NULL DEFAULT false,
	`status` varchar(32) NOT NULL DEFAULT 'open',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `rfq_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_request` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`service` varchar(64) NOT NULL,
	`note` text NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'new',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `service_request_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(64) NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`token` varchar(255) NOT NULL,
	`ip_address` varchar(64),
	`user_agent` text,
	`user_id` varchar(64) NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `session_id` PRIMARY KEY(`id`),
	CONSTRAINT `session_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `sourcing_item` (
	`id` int AUTO_INCREMENT NOT NULL,
	`request_id` int NOT NULL,
	`position` int NOT NULL DEFAULT 0,
	`name` varchar(191) NOT NULL,
	`spec` text NOT NULL,
	`reference_url` varchar(500) NOT NULL DEFAULT '',
	`quantity` int NOT NULL,
	`unit` varchar(16) NOT NULL DEFAULT 'pcs',
	`current_price` decimal(14,2),
	`target_price` decimal(14,2),
	`retail_price` decimal(14,2),
	CONSTRAINT `sourcing_item_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sourcing_message` (
	`id` int AUTO_INCREMENT NOT NULL,
	`request_id` int NOT NULL,
	`author_id` varchar(64),
	`body` text NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `sourcing_message_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sourcing_offer` (
	`id` int AUTO_INCREMENT NOT NULL,
	`request_id` int NOT NULL,
	`vendor_id` varchar(64) NOT NULL,
	`moq` int NOT NULL,
	`lead_days` int NOT NULL,
	`sample_price` decimal(14,2),
	`sample_days` int,
	`note` text NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'submitted',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `sourcing_offer_id` PRIMARY KEY(`id`),
	CONSTRAINT `sourcing_offer_req_vendor_uq` UNIQUE(`request_id`,`vendor_id`)
);
--> statement-breakpoint
CREATE TABLE `sourcing_offer_line` (
	`offer_id` int NOT NULL,
	`item_id` int NOT NULL,
	`unit_price` decimal(14,2) NOT NULL,
	CONSTRAINT `sourcing_offer_line_offer_id_item_id_pk` PRIMARY KEY(`offer_id`,`item_id`)
);
--> statement-breakpoint
CREATE TABLE `sourcing_request` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32),
	`buyer_id` varchar(64) NOT NULL,
	`kind` varchar(16) NOT NULL,
	`niche` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`brief` text NOT NULL,
	`store_url` varchar(500) NOT NULL DEFAULT '',
	`destination` varchar(160) NOT NULL,
	`deliver_by` date,
	`shipping` varchar(32) NOT NULL DEFAULT 'advise',
	`terms` varchar(16) NOT NULL DEFAULT 'DDP',
	`reorder` varchar(32) NOT NULL DEFAULT 'one_off',
	`samples_needed` boolean NOT NULL DEFAULT true,
	`private_label` boolean NOT NULL DEFAULT false,
	`custom_packaging` boolean NOT NULL DEFAULT false,
	`stage` varchar(16) NOT NULL DEFAULT 'submitted',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `sourcing_request_id` PRIMARY KEY(`id`),
	CONSTRAINT `sourcing_request_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` varchar(64) NOT NULL,
	`name` varchar(191) NOT NULL,
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`image` text,
	`role` varchar(16) NOT NULL DEFAULT 'buyer',
	`company` varchar(191) NOT NULL DEFAULT '',
	`country` varchar(80) NOT NULL DEFAULT '',
	`phone` varchar(40) NOT NULL DEFAULT '',
	`buyer_type` varchar(32) NOT NULL DEFAULT '',
	`buyer_note` text NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `vendor_compliance` (
	`vendor_id` varchar(64) NOT NULL,
	`item_key` varchar(64) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'missing',
	`reference` varchar(120) NOT NULL DEFAULT '',
	`expires_on` date,
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `vendor_compliance_vendor_id_item_key_pk` PRIMARY KEY(`vendor_id`,`item_key`)
);
--> statement-breakpoint
CREATE TABLE `vendor_profile` (
	`user_id` varchar(64) NOT NULL,
	`cluster` varchar(120) NOT NULL DEFAULT '',
	`niche` varchar(64) NOT NULL,
	`certifications` varchar(300) NOT NULL DEFAULT '',
	`capacity` varchar(120) NOT NULL DEFAULT '',
	`years` int NOT NULL DEFAULT 0,
	`about` text NOT NULL,
	`verification` varchar(16) NOT NULL DEFAULT 'pending',
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `vendor_profile_user_id` PRIMARY KEY(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` varchar(64) NOT NULL,
	`identifier` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `verification_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `account` ADD CONSTRAINT `account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `file` ADD CONSTRAINT `file_owner_id_user_id_fk` FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `milestone` ADD CONSTRAINT `milestone_order_id_trade_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `trade_order`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `milestone` ADD CONSTRAINT `milestone_by_user_id_user_id_fk` FOREIGN KEY (`by_user_id`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trade_order` ADD CONSTRAINT `trade_order_rfq_id_rfq_id_fk` FOREIGN KEY (`rfq_id`) REFERENCES `rfq`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trade_order` ADD CONSTRAINT `trade_order_quote_id_quote_id_fk` FOREIGN KEY (`quote_id`) REFERENCES `quote`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trade_order` ADD CONSTRAINT `trade_order_sourcing_id_sourcing_request_id_fk` FOREIGN KEY (`sourcing_id`) REFERENCES `sourcing_request`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trade_order` ADD CONSTRAINT `trade_order_buyer_id_user_id_fk` FOREIGN KEY (`buyer_id`) REFERENCES `user`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trade_order` ADD CONSTRAINT `trade_order_vendor_id_user_id_fk` FOREIGN KEY (`vendor_id`) REFERENCES `user`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trade_order` ADD CONSTRAINT `trade_order_logistics_id_user_id_fk` FOREIGN KEY (`logistics_id`) REFERENCES `user`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payment` ADD CONSTRAINT `payment_order_id_trade_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `trade_order`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payment` ADD CONSTRAINT `payment_confirmed_by_id_user_id_fk` FOREIGN KEY (`confirmed_by_id`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product` ADD CONSTRAINT `product_vendor_id_user_id_fk` FOREIGN KEY (`vendor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `quote` ADD CONSTRAINT `quote_rfq_id_rfq_id_fk` FOREIGN KEY (`rfq_id`) REFERENCES `rfq`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `quote` ADD CONSTRAINT `quote_vendor_id_user_id_fk` FOREIGN KEY (`vendor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `rfq` ADD CONSTRAINT `rfq_buyer_id_user_id_fk` FOREIGN KEY (`buyer_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `service_request` ADD CONSTRAINT `service_request_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `session` ADD CONSTRAINT `session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_item` ADD CONSTRAINT `sourcing_item_request_id_sourcing_request_id_fk` FOREIGN KEY (`request_id`) REFERENCES `sourcing_request`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_message` ADD CONSTRAINT `sourcing_message_request_id_sourcing_request_id_fk` FOREIGN KEY (`request_id`) REFERENCES `sourcing_request`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_message` ADD CONSTRAINT `sourcing_message_author_id_user_id_fk` FOREIGN KEY (`author_id`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_offer` ADD CONSTRAINT `sourcing_offer_request_id_sourcing_request_id_fk` FOREIGN KEY (`request_id`) REFERENCES `sourcing_request`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_offer` ADD CONSTRAINT `sourcing_offer_vendor_id_user_id_fk` FOREIGN KEY (`vendor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_offer_line` ADD CONSTRAINT `sourcing_offer_line_offer_id_sourcing_offer_id_fk` FOREIGN KEY (`offer_id`) REFERENCES `sourcing_offer`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_offer_line` ADD CONSTRAINT `sourcing_offer_line_item_id_sourcing_item_id_fk` FOREIGN KEY (`item_id`) REFERENCES `sourcing_item`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_request` ADD CONSTRAINT `sourcing_request_buyer_id_user_id_fk` FOREIGN KEY (`buyer_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vendor_compliance` ADD CONSTRAINT `vendor_compliance_vendor_id_user_id_fk` FOREIGN KEY (`vendor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vendor_profile` ADD CONSTRAINT `vendor_profile_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `account_user_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `file_kind_ref_idx` ON `file` (`kind`,`ref_id`);--> statement-breakpoint
CREATE INDEX `file_owner_idx` ON `file` (`owner_id`);--> statement-breakpoint
CREATE INDEX `milestone_order_idx` ON `milestone` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_buyer_idx` ON `trade_order` (`buyer_id`);--> statement-breakpoint
CREATE INDEX `order_vendor_idx` ON `trade_order` (`vendor_id`);--> statement-breakpoint
CREATE INDEX `order_logistics_idx` ON `trade_order` (`logistics_id`);--> statement-breakpoint
CREATE INDEX `product_vendor_idx` ON `product` (`vendor_id`);--> statement-breakpoint
CREATE INDEX `product_niche_idx` ON `product` (`niche`);--> statement-breakpoint
CREATE INDEX `rfq_buyer_idx` ON `rfq` (`buyer_id`);--> statement-breakpoint
CREATE INDEX `rfq_status_idx` ON `rfq` (`status`);--> statement-breakpoint
CREATE INDEX `service_request_user_idx` ON `service_request` (`user_id`);--> statement-breakpoint
CREATE INDEX `service_request_status_idx` ON `service_request` (`status`);--> statement-breakpoint
CREATE INDEX `session_user_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE INDEX `sourcing_item_req_idx` ON `sourcing_item` (`request_id`);--> statement-breakpoint
CREATE INDEX `sourcing_message_req_idx` ON `sourcing_message` (`request_id`);--> statement-breakpoint
CREATE INDEX `sourcing_buyer_idx` ON `sourcing_request` (`buyer_id`);--> statement-breakpoint
CREATE INDEX `sourcing_stage_idx` ON `sourcing_request` (`stage`);--> statement-breakpoint
CREATE INDEX `user_role_idx` ON `user` (`role`);--> statement-breakpoint
CREATE INDEX `vendor_verification_idx` ON `vendor_profile` (`verification`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);