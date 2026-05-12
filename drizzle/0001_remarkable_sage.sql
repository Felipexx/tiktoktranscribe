CREATE TABLE `transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tiktokUrl` varchar(512) NOT NULL,
	`tiktokVideoId` varchar(128) NOT NULL,
	`language` varchar(10) NOT NULL DEFAULT 'pt',
	`transcriptText` text NOT NULL,
	`audioUrl` varchar(512),
	`audioKey` varchar(256),
	`duration` int,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transcriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `transcriptions` ADD CONSTRAINT `transcriptions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;