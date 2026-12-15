PRAGMA foreign_keys=ON;
--> statement-breakpoint
CREATE TABLE `admin_users` (
  `id` text PRIMARY KEY NOT NULL,
  `email` text NOT NULL,
  `password_hash` text NOT NULL,
  `display_name` text NOT NULL,
  `is_active` integer DEFAULT true NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_single_active_unique` ON `admin_users` (`is_active`) WHERE `is_active` = 1;
--> statement-breakpoint
CREATE TABLE `admin_sessions` (
  `id` text PRIMARY KEY NOT NULL,
  `admin_user_id` text NOT NULL,
  `token_hash` text NOT NULL,
  `expires_at` integer NOT NULL,
  `last_seen_at` integer DEFAULT (unixepoch()) NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  FOREIGN KEY (`admin_user_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_sessions_token_hash_unique` ON `admin_sessions` (`token_hash`);
--> statement-breakpoint
CREATE INDEX `admin_sessions_user_id_idx` ON `admin_sessions` (`admin_user_id`);
--> statement-breakpoint
CREATE INDEX `admin_sessions_expires_at_idx` ON `admin_sessions` (`expires_at`);
--> statement-breakpoint
CREATE TABLE `services` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `event` text NOT NULL,
  `image` text NOT NULL,
  `intro` text NOT NULL,
  `description` text NOT NULL,
  `action` text NOT NULL,
  `price` integer DEFAULT 0 NOT NULL,
  `visible` integer DEFAULT true NOT NULL,
  `position` integer DEFAULT 0 NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `services_visible_position_idx` ON `services` (`visible`, `position`);
--> statement-breakpoint
CREATE TABLE `quote_requests` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `phone` text NOT NULL,
  `service_id` text,
  `service_name` text NOT NULL,
  `event_date` text NOT NULL,
  `place` text NOT NULL,
  `guests` integer NOT NULL,
  `budget` text,
  `notes` text,
  `status` text DEFAULT 'Novo' NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL,
  FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `quote_requests_status_created_idx` ON `quote_requests` (`status`, `created_at`);
--> statement-breakpoint
CREATE INDEX `quote_requests_event_date_idx` ON `quote_requests` (`event_date`);
--> statement-breakpoint
CREATE TABLE `calendar_events` (
  `id` text PRIMARY KEY NOT NULL,
  `request_id` text,
  `title` text NOT NULL,
  `detail` text DEFAULT '' NOT NULL,
  `date` text NOT NULL,
  `location` text,
  `status` text DEFAULT 'Novo' NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL,
  FOREIGN KEY (`request_id`) REFERENCES `quote_requests`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `calendar_events_date_idx` ON `calendar_events` (`date`);
--> statement-breakpoint
CREATE INDEX `calendar_events_status_date_idx` ON `calendar_events` (`status`, `date`);
--> statement-breakpoint
CREATE INDEX `calendar_events_request_id_idx` ON `calendar_events` (`request_id`);
--> statement-breakpoint
CREATE TABLE `gallery_items` (
  `id` text PRIMARY KEY NOT NULL,
  `title` text NOT NULL,
  `category` text NOT NULL,
  `image_url` text NOT NULL,
  `description` text DEFAULT '' NOT NULL,
  `featured` integer DEFAULT false NOT NULL,
  `position` integer DEFAULT 0 NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `gallery_items_featured_position_idx` ON `gallery_items` (`featured`, `position`);
--> statement-breakpoint
CREATE INDEX `gallery_items_category_idx` ON `gallery_items` (`category`);
--> statement-breakpoint
CREATE TABLE `site_settings` (
  `key` text PRIMARY KEY NOT NULL,
  `value` text NOT NULL,
  `updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
