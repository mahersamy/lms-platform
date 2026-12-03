CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" varchar(255) NOT NULL,
  "status" varchar(50) NOT NULL,
  "email_verified_at" timestamp with time zone,
  "suspension_reason" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "authentication_identities" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "provider" varchar(50) NOT NULL,
  "provider_subject" varchar(255) NOT NULL,
  "password_hash" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "uq_auth_identities_provider_subject" UNIQUE("provider", "provider_subject"),
  CONSTRAINT "chk_auth_identities_provider_password_hash" CHECK ((provider = 'EMAIL_PASSWORD' AND password_hash IS NOT NULL) OR (provider <> 'EMAIL_PASSWORD' AND password_hash IS NULL))
);
--> statement-breakpoint
ALTER TABLE "authentication_identities"
  ADD CONSTRAINT "authentication_identities_user_id_users_id_fk"
  FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
  ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_auth_identities_user_id"
  ON "authentication_identities" USING btree ("user_id");
