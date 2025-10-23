CREATE TABLE `openProjectConfig` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`apiToken` varchar(255) NOT NULL,
	`baseUrl` varchar(255) NOT NULL DEFAULT 'https://projetos.pontoid.com.br',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `openProjectConfig_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `timeEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`workDate` timestamp NOT NULL,
	`startTime` timestamp NOT NULL,
	`endTime` timestamp NOT NULL,
	`hours` varchar(20) NOT NULL,
	`projectId` int,
	`projectName` varchar(255),
	`workPackageId` int,
	`workPackageTitle` varchar(500),
	`activityId` int,
	`activityName` varchar(255),
	`comment` text,
	`clientId` int,
	`clientName` varchar(255),
	`status` enum('pending','sent','error') NOT NULL DEFAULT 'pending',
	`openProjectId` int,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `timeEntries_id` PRIMARY KEY(`id`)
);
