ALTER TABLE "pending_user_verifications" ADD COLUMN "is_solo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "is_solo" boolean DEFAULT false NOT NULL;