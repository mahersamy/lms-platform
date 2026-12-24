CREATE TABLE "academies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(120) NOT NULL,
	"slug" varchar(63) NOT NULL UNIQUE,
	"description" text,
	"logo" text,
	"status" varchar(50) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_academies_status" CHECK ("status" IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'ARCHIVED'))
);
--> statement-breakpoint
CREATE TABLE "academy_memberships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"academy_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" varchar(50) NOT NULL,
	"status" varchar(50) NOT NULL,
	"joined_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_academy_memberships_academy_user" UNIQUE("academy_id","user_id"),
	CONSTRAINT "chk_academy_memberships_role" CHECK ("role" IN ('OWNER', 'ADMIN', 'INSTRUCTOR', 'STUDENT')),
	CONSTRAINT "chk_academy_memberships_status" CHECK ("status" IN ('INVITED', 'ACTIVE', 'SUSPENDED', 'REVOKED'))
);
--> statement-breakpoint
CREATE INDEX "idx_academy_memberships_user_status" ON "academy_memberships" ("user_id","status");--> statement-breakpoint
CREATE INDEX "idx_academy_memberships_academy_status" ON "academy_memberships" ("academy_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "academy_one_active_owner" ON "academy_memberships" ("academy_id") WHERE "role" = 'OWNER' AND "status" = 'ACTIVE';--> statement-breakpoint
ALTER TABLE "academy_memberships" ADD CONSTRAINT "academy_memberships_academy_id_academies_id_fkey" FOREIGN KEY ("academy_id") REFERENCES "academies"("id") ON DELETE CASCADE;