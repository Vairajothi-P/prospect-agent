CREATE TABLE "buying_signals" (
	"id" text PRIMARY KEY NOT NULL,
	"prospect_id" text NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"signal_date" text NOT NULL,
	"weight" text DEFAULT 'medium' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "company_profiles" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"website" text DEFAULT '' NOT NULL,
	"target_industries" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"target_locations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"target_customer_types" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_records" (
	"crm_record_id" text PRIMARY KEY NOT NULL,
	"prospect_id" text,
	"entity_type" text DEFAULT 'Lead' NOT NULL,
	"lead_name" text NOT NULL,
	"full_name" text NOT NULL,
	"first_name" text DEFAULT '' NOT NULL,
	"last_name" text DEFAULT '' NOT NULL,
	"company_name" text NOT NULL,
	"company" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"designation" text DEFAULT '' NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"linkedin_url" text DEFAULT '' NOT NULL,
	"lead_score" integer DEFAULT 90 NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"lead_source" text DEFAULT 'PiBi Prospect AI' NOT NULL,
	"signals_summary" text DEFAULT '' NOT NULL,
	"assigned_owner" text DEFAULT 'Inbound SDR Team' NOT NULL,
	"status" text DEFAULT 'New' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" text,
	"to_email" text NOT NULL,
	"from_email" text DEFAULT '' NOT NULL,
	"subject" text DEFAULT '' NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"message_id" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'sent' NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "marketing_stage_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" text NOT NULL,
	"stage" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "marketing_stage_leads" (
	"id" text PRIMARY KEY NOT NULL,
	"prospect_id" text,
	"full_name" text NOT NULL,
	"title" text DEFAULT 'Decision Maker' NOT NULL,
	"company_name" text NOT NULL,
	"industry" text DEFAULT '' NOT NULL,
	"lead_source" text DEFAULT 'PiBi Prospect AI' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"is_unlocked" boolean DEFAULT false NOT NULL,
	"icp_score" integer DEFAULT 85 NOT NULL,
	"stage" text DEFAULT 'new_leads' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"quote_amount" text DEFAULT '' NOT NULL,
	"callback_at" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"company_profile_id" integer,
	"name" text NOT NULL,
	"category" text DEFAULT 'B2B Solution' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"target_industries" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"target_roles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prospects" (
	"id" text PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"full_name" text NOT NULL,
	"title" text NOT NULL,
	"seniority" text DEFAULT 'director' NOT NULL,
	"department" text DEFAULT 'executive' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"country" text DEFAULT 'India' NOT NULL,
	"linkedin_url" text DEFAULT '' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"lead_source" text DEFAULT '' NOT NULL,
	"intent_signal" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'New' NOT NULL,
	"company_id" text DEFAULT '' NOT NULL,
	"company_name" text NOT NULL,
	"company_domain" text DEFAULT '' NOT NULL,
	"company_website" text DEFAULT '' NOT NULL,
	"company_industry" text DEFAULT '' NOT NULL,
	"company_size" text DEFAULT '11-50' NOT NULL,
	"company_headcount" integer DEFAULT 0 NOT NULL,
	"company_headquarters" text DEFAULT '' NOT NULL,
	"tech_stack" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"funding" jsonb,
	"work_email" text DEFAULT '' NOT NULL,
	"email_status" text DEFAULT 'verified' NOT NULL,
	"deliverability_score" integer DEFAULT 92 NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"phone_type" text DEFAULT 'Direct Mobile' NOT NULL,
	"phone_status" text DEFAULT 'valid' NOT NULL,
	"is_unlocked" boolean DEFAULT false NOT NULL,
	"enriched_at" timestamp with time zone,
	"is_synced" boolean DEFAULT false NOT NULL,
	"synced_lead_id" text,
	"synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "buying_signals" ADD CONSTRAINT "buying_signals_prospect_id_prospects_id_fk" FOREIGN KEY ("prospect_id") REFERENCES "public"."prospects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_records" ADD CONSTRAINT "crm_records_prospect_id_prospects_id_fk" FOREIGN KEY ("prospect_id") REFERENCES "public"."prospects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_logs" ADD CONSTRAINT "email_logs_lead_id_marketing_stage_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."marketing_stage_leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketing_stage_history" ADD CONSTRAINT "marketing_stage_history_lead_id_marketing_stage_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."marketing_stage_leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketing_stage_leads" ADD CONSTRAINT "marketing_stage_leads_prospect_id_prospects_id_fk" FOREIGN KEY ("prospect_id") REFERENCES "public"."prospects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_company_profile_id_company_profiles_id_fk" FOREIGN KEY ("company_profile_id") REFERENCES "public"."company_profiles"("id") ON DELETE cascade ON UPDATE no action;