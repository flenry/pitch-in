CREATE TABLE "sheets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"manage_token_hash" text NOT NULL,
	"title" text NOT NULL,
	"event_date" date NOT NULL,
	"event_time" time,
	"place" text,
	"note" text,
	"creator_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sheets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "signups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slot_id" uuid NOT NULL,
	"name" text NOT NULL,
	"token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "signups_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sheet_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"label" text NOT NULL,
	"capacity" integer NOT NULL,
	CONSTRAINT "slots_capacity_positive" CHECK ("slots"."capacity" between 1 and 50)
);
--> statement-breakpoint
ALTER TABLE "signups" ADD CONSTRAINT "signups_slot_id_slots_id_fk" FOREIGN KEY ("slot_id") REFERENCES "public"."slots"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slots" ADD CONSTRAINT "slots_sheet_id_sheets_id_fk" FOREIGN KEY ("sheet_id") REFERENCES "public"."sheets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sheets_creator_created_idx" ON "sheets" USING btree ("creator_hash","created_at");--> statement-breakpoint
CREATE INDEX "signups_slot_idx" ON "signups" USING btree ("slot_id");--> statement-breakpoint
CREATE INDEX "slots_sheet_idx" ON "slots" USING btree ("sheet_id");