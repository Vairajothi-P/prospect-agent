ALTER TABLE "email_logs" ADD COLUMN "direction" text DEFAULT 'sent' NOT NULL;--> statement-breakpoint
ALTER TABLE "email_logs" ADD COLUMN "stage" text DEFAULT 'callback' NOT NULL;