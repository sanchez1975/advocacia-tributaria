CREATE TABLE `emailTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `contacts` ADD `origin` enum('google','linkedin','indicacao','redes-sociais','outro') DEFAULT 'outro';--> statement-breakpoint
ALTER TABLE `contacts` ADD `scheduledAt` timestamp;--> statement-breakpoint
ALTER TABLE `contacts` ADD `googleCalendarEventId` varchar(255);