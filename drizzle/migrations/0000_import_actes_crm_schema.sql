CREATE SEQUENCE IF NOT EXISTS public.support_ticket_seq START 1000;
CREATE TABLE public.app_settings ("key" text NOT NULL PRIMARY KEY, "value" numeric NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL, "text_value" text);
CREATE TABLE public.bot_texts ("key" text NOT NULL PRIMARY KEY, "msg_key" text NOT NULL, "kind" text DEFAULT 'text' NOT NULL, "section" text DEFAULT 'رسائل أخرى' NOT NULL, "place" text, "sort" integer DEFAULT 0 NOT NULL, "original" text NOT NULL, "value" text, "btn_id" text, "btn_desc" text, "desc_value" text, "updated_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.bot_steps ("id" text DEFAULT substr(md5((random())::text), 1, 8) NOT NULL PRIMARY KEY, "trigger_key" text, "trigger_id" text, "trigger_title" text, "section" text, "body" text DEFAULT '' NOT NULL, "kind" text DEFAULT 'buttons' NOT NULL, "list_button" text, "options" jsonb DEFAULT '[]'::jsonb NOT NULL, "active" boolean DEFAULT true NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.catalog_categories ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "name" text NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.catalog_items ("key" text NOT NULL PRIMARY KEY, "kind" text DEFAULT 'item' NOT NULL, "category" text DEFAULT 'other' NOT NULL, "category_title" text, "name" text NOT NULL, "unit" text, "price" numeric, "label" text, "pdf_url" text, "specs" jsonb DEFAULT '{}'::jsonb NOT NULL, "active" boolean DEFAULT true NOT NULL, "sort" integer DEFAULT 0 NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL, "auto_rules" jsonb DEFAULT '[]'::jsonb NOT NULL);
CREATE TABLE public.catalogs ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "title" text NOT NULL, "description" text DEFAULT '' NOT NULL, "keywords" text DEFAULT '' NOT NULL, "category_id" uuid REFERENCES public.catalog_categories(id) ON DELETE SET NULL, "language" text DEFAULT 'ar' NOT NULL, "file_path" text NOT NULL, "cover_path" text, "page_count" integer DEFAULT 0 NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.catalog_chunks ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "catalog_id" uuid NOT NULL REFERENCES public.catalogs(id) ON DELETE CASCADE, "page" integer DEFAULT 1 NOT NULL, "content" text NOT NULL, fts tsvector GENERATED ALWAYS AS (to_tsvector('simple', coalesce(content,''))) STORED, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.catalog_profiles ("catalog_id" uuid NOT NULL PRIMARY KEY REFERENCES public.catalogs(id) ON DELETE CASCADE, "summary_ar" text DEFAULT '' NOT NULL, "summary_en" text DEFAULT '' NOT NULL, "specs" jsonb DEFAULT '{}'::jsonb NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.preset_reports ("preset_title" text NOT NULL, "kind" text NOT NULL, "path" text NOT NULL, "file_name" text NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL, PRIMARY KEY (preset_title, kind));
CREATE TABLE public.customers ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "phone" text NOT NULL, "name" text, "city" text, "notes" text, "system" text, "last_message" text, "stage" text DEFAULT 'new' NOT NULL, "unread" integer DEFAULT 0 NOT NULL, "last_at" timestamptz DEFAULT now() NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL, "bot_paused" boolean DEFAULT false NOT NULL, "deleted_at" timestamptz, "blocked" boolean DEFAULT false NOT NULL, "hidden_before" timestamptz);
CREATE TABLE public.messages ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "customer_id" uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE, "direction" text DEFAULT 'customer' NOT NULL, "kind" text DEFAULT 'text' NOT NULL, "text" text DEFAULT '' NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL, "file_name" text, "media_id" text, "media_url" text, "mime" text);
CREATE TABLE public.quotes ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "quote_no" text DEFAULT ('ACTES-Q-'::text || to_char(now(), 'YYMMDD-HH24MISS'::text)) NOT NULL, "customer_id" uuid REFERENCES public.customers(id) ON DELETE SET NULL, "customer_name" text, "phone" text, "city" text, "items" jsonb DEFAULT '[]'::jsonb NOT NULL, "total" numeric DEFAULT 0 NOT NULL, "notes" text, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.orders ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "customer_id" uuid REFERENCES public.customers(id) ON DELETE SET NULL, "phone" text NOT NULL, "name" text, "city" text, "amount" text, "details" text, "invoice_no" text, "method" text, "status" text DEFAULT 'pending' NOT NULL, "decided_at" timestamptz, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.orders_legacy ("id" text NOT NULL PRIMARY KEY, "payload" jsonb DEFAULT '{}'::jsonb NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.support_tickets ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "ticket_no" text DEFAULT ('ACTES-SUP-'::text || (nextval('public.support_ticket_seq'::regclass))::text) NOT NULL, "customer_id" uuid REFERENCES public.customers(id) ON DELETE SET NULL, "phone" text NOT NULL, "name" text, "city" text, "device" text, "issue_type" text, "description" text, "media_id" text, "media_type" text, "status" text DEFAULT 'open' NOT NULL, "assigned_to" text, "resolved_at" timestamptz, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.report_requests ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "customer_id" uuid REFERENCES public.customers(id) ON DELETE SET NULL, "phone" text NOT NULL, "name" text, "system_label" text, "kind" text DEFAULT 'pvsyst' NOT NULL, "status" text DEFAULT 'pending' NOT NULL, "sent_at" timestamptz, "created_at" timestamptz DEFAULT now() NOT NULL, "file_path" text, "file_name" text, "city" text, "lat" double precision, "lon" double precision, "tilt" double precision, "azimuth" text, "loads" jsonb);
CREATE TABLE public.notifications ("id" text NOT NULL PRIMARY KEY, "payload" jsonb DEFAULT '{}'::jsonb NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.bot_button_locks ("context_id" text NOT NULL PRIMARY KEY, "choice" text, "phone" text, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.acts_engineers ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "kind" text DEFAULT 'engineer' NOT NULL, "status" text DEFAULT 'pending' NOT NULL, "reject_reason" text, "name" text NOT NULL, "phone" text NOT NULL, "email" text, "photo_url" text, "specialty" text NOT NULL, "university" text, "grad_year" integer, "qualifications" text, "skills" text[] DEFAULT '{}' NOT NULL, "tools" text[] DEFAULT '{}' NOT NULL, "services" text[] DEFAULT '{}' NOT NULL, "years_exp" integer DEFAULT 0 NOT NULL, "projects" jsonb DEFAULT '[]'::jsonb NOT NULL, "governorate" text, "city" text, "bio" text, "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.acts_service_requests ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "engineer_id" uuid REFERENCES public.acts_engineers(id) ON DELETE SET NULL, "customer_id" uuid REFERENCES public.customers(id) ON DELETE SET NULL, "name" text, "phone" text NOT NULL, "service" text NOT NULL, "governorate" text, "city" text, "location" text, "description" text DEFAULT '' NOT NULL, "attachments" jsonb DEFAULT '[]'::jsonb NOT NULL, "status" text DEFAULT 'new' NOT NULL, "admin_notes" text, "review_token" text DEFAULT replace((gen_random_uuid())::text, '-'::text, ''::text) NOT NULL, "completed_at" timestamptz, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.acts_reviews ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "request_id" uuid NOT NULL REFERENCES public.acts_service_requests(id) ON DELETE CASCADE, "engineer_id" uuid NOT NULL REFERENCES public.acts_engineers(id) ON DELETE CASCADE, "rating" integer NOT NULL, "quality" integer NOT NULL, "punctuality" integer NOT NULL, "professionalism" integer NOT NULL, "responsiveness" integer NOT NULL, "comment" text, "reviewer_name" text, "hidden" boolean DEFAULT false NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL);
CREATE TABLE public.acts_review_reports ("id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY, "review_id" uuid NOT NULL REFERENCES public.acts_reviews(id) ON DELETE CASCADE, "reason" text NOT NULL, "resolved" boolean DEFAULT false NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL);

GRANT ALL ON public.app_settings, public.bot_texts, public.bot_steps, public.catalog_categories, public.catalog_items, public.catalogs, public.catalog_chunks, public.catalog_profiles, public.preset_reports, public.customers, public.messages, public.quotes, public.orders, public.orders_legacy, public.support_tickets, public.report_requests, public.notifications, public.bot_button_locks, public.acts_engineers, public.acts_service_requests, public.acts_reviews, public.acts_review_reports TO service_role;
GRANT USAGE ON SEQUENCE public.support_ticket_seq TO service_role;

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_texts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preset_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders_legacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_button_locks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acts_engineers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acts_service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acts_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acts_review_reports ENABLE ROW LEVEL SECURITY;

CREATE INDEX ON public.catalogs (category_id);
CREATE INDEX ON public.catalog_chunks (catalog_id);
CREATE INDEX catalog_chunks_fts_idx ON public.catalog_chunks USING gin (fts);
CREATE INDEX ON public.customers (phone);
CREATE INDEX ON public.messages (customer_id, created_at);
CREATE INDEX ON public.quotes (customer_id);
CREATE INDEX ON public.orders (customer_id);
CREATE INDEX ON public.support_tickets (customer_id);
CREATE INDEX ON public.report_requests (customer_id);
CREATE INDEX ON public.acts_service_requests (engineer_id);
CREATE INDEX ON public.acts_service_requests (customer_id);
CREATE UNIQUE INDEX acts_service_requests_review_token_key ON public.acts_service_requests (review_token);
CREATE UNIQUE INDEX acts_reviews_request_id_key ON public.acts_reviews (request_id);
CREATE INDEX ON public.acts_reviews (engineer_id);
CREATE INDEX ON public.acts_review_reports (review_id);

CREATE OR REPLACE FUNCTION public.acts_review_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.acts_service_requests r WHERE r.id = NEW.request_id AND r.status = 'done') THEN
    RAISE EXCEPTION 'review allowed only after the request is done';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER acts_review_guard BEFORE INSERT ON public.acts_reviews FOR EACH ROW EXECUTE FUNCTION public.acts_review_guard();

CREATE OR REPLACE FUNCTION public.search_catalog_chunks(q text, lim integer DEFAULT 8)
RETURNS TABLE(catalog_id uuid, title text, page integer, content text, score real)
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT c.catalog_id, k.title, c.page, c.content,
    ts_rank(c.fts, websearch_to_tsquery('simple', q)) AS score
  FROM public.catalog_chunks c JOIN public.catalogs k ON k.id = c.catalog_id
  WHERE c.fts @@ websearch_to_tsquery('simple', q) OR c.content ILIKE '%' || q || '%'
  ORDER BY score DESC
  LIMIT lim
$$;
REVOKE EXECUTE ON FUNCTION public.search_catalog_chunks(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_catalog_chunks(text, integer) TO service_role;
REVOKE EXECUTE ON FUNCTION public.acts_review_guard() FROM PUBLIC, anon, authenticated;