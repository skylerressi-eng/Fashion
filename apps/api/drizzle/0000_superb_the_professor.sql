CREATE TABLE "avatars" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"face_texture_enc" "bytea",
	"face_texture_iv" "bytea",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "brands" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"country" text NOT NULL,
	"founded_year" integer NOT NULL,
	"tier" text NOT NULL,
	"price_tier" text NOT NULL,
	"style_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"website" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fit_pieces" (
	"id" serial PRIMARY KEY NOT NULL,
	"fit_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"item_id" text NOT NULL,
	"variant_id" text NOT NULL,
	"slot" text NOT NULL,
	"size" text NOT NULL,
	"fit_style" text,
	"styling" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "item_variants" (
	"id" text PRIMARY KEY NOT NULL,
	"item_id" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"color_name" text NOT NULL,
	"color_hex" text NOT NULL,
	"accent_hex" text,
	"color_family" text NOT NULL,
	"images" text[] DEFAULT '{}'::text[] NOT NULL,
	"sizes" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" text PRIMARY KEY NOT NULL,
	"brand_id" text NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"subcategory" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price_cents" integer NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"fit_type" text NOT NULL,
	"size_system" text NOT NULL,
	"style_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"occasion_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"season_tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"materials" text[] DEFAULT '{}'::text[] NOT NULL,
	"buy_url" text NOT NULL,
	"model_url" text,
	"template_key" text NOT NULL,
	"popularity" integer DEFAULT 0 NOT NULL,
	"release_date" date NOT NULL,
	"attributes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"color_families" text[] DEFAULT '{}'::text[] NOT NULL,
	"sizes_in_stock" text[] DEFAULT '{}'::text[] NOT NULL,
	"source" text DEFAULT 'seed' NOT NULL,
	"discontinued" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "style_tags" (
	"slug" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"group_name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text,
	"password_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "avatars" ADD CONSTRAINT "avatars_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fit_pieces" ADD CONSTRAINT "fit_pieces_fit_id_fits_id_fk" FOREIGN KEY ("fit_id") REFERENCES "public"."fits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fit_pieces" ADD CONSTRAINT "fit_pieces_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fit_pieces" ADD CONSTRAINT "fit_pieces_variant_id_item_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."item_variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fits" ADD CONSTRAINT "fits_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_variants" ADD CONSTRAINT "item_variants_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fit_pieces_fit_idx" ON "fit_pieces" USING btree ("fit_id");--> statement-breakpoint
CREATE INDEX "fits_user_idx" ON "fits" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "variants_item_idx" ON "item_variants" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "items_brand_idx" ON "items" USING btree ("brand_id");--> statement-breakpoint
CREATE INDEX "items_category_idx" ON "items" USING btree ("category","subcategory");--> statement-breakpoint
CREATE INDEX "items_price_idx" ON "items" USING btree ("price_cents");--> statement-breakpoint
CREATE INDEX "items_popularity_idx" ON "items" USING btree ("popularity");--> statement-breakpoint
CREATE INDEX "items_release_idx" ON "items" USING btree ("release_date");--> statement-breakpoint
CREATE INDEX "items_style_tags_gin" ON "items" USING gin ("style_tags");--> statement-breakpoint
CREATE INDEX "items_occasion_tags_gin" ON "items" USING gin ("occasion_tags");--> statement-breakpoint
CREATE INDEX "items_color_families_gin" ON "items" USING gin ("color_families");--> statement-breakpoint
CREATE INDEX "items_sizes_in_stock_gin" ON "items" USING gin ("sizes_in_stock");