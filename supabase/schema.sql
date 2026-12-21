-- Jen Voyage — Supabase schema
-- Run this in the Supabase SQL editor at: https://supabase.com/dashboard/project/_/sql

CREATE TABLE enquiries (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Customer
  first_name       TEXT NOT NULL,
  last_name        TEXT,
  email            TEXT NOT NULL,
  phone            TEXT,
  referral         TEXT,

  -- Trip brief (full form payload stored as JSON)
  brief            JSONB NOT NULL,
  destination_name TEXT NOT NULL,

  -- Workflow
  status           TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'generating', 'ai_ready', 'wants_to_proceed', 'published')),

  -- Fast teaser shown to the customer while the full itinerary generates (raw JSON string)
  teaser              TEXT,
  teaser_generated_at TIMESTAMPTZ,

  -- AI output (raw JSON string)
  ai_draft         TEXT,
  ai_generated_at  TIMESTAMPTZ,

  -- Set when the customer clicks "proceed to payment" on the preview
  proceed_requested_at TIMESTAMPTZ,

  -- The customer's required choice, shown before payment, between waiving
  -- their EU 14-day cooling-off/cancellation right (in exchange for
  -- starting work and delivering within 48 hours) or keeping that right
  -- and waiting the full 14 days.
  cancellation_choice    TEXT CHECK (cancellation_choice IN ('waive_48h', 'wait_14_days')),
  cancellation_consent_at TIMESTAMPTZ,

  -- Set when the customer isn't sure and asks Jen to reach out instead —
  -- contacted using the phone/email already given above, not a new address
  unsure_contact_method TEXT CHECK (unsure_contact_method IN ('call', 'whatsapp', 'email')),
  unsure_requested_at   TIMESTAMPTZ,

  -- Jen's customised version (raw JSON string — same schema as ai_draft)
  published_content TEXT,
  published_at      TIMESTAMPTZ,

  -- Personal note from Jen included in the itinerary-ready email, editable
  -- and reused if that email is resent
  personal_message  TEXT,

  -- Set once the 30-day-after-publish purge (see lib/storage.js
  -- purgeExpiredPersonalData) has redacted this enquiry's personal data —
  -- prevents reprocessing and gives an audit trail of when it happened.
  personal_data_purged_at TIMESTAMPTZ,

  -- Set by the Stripe webhook (app/api/stripe/webhook) once Checkout
  -- confirms payment — never by the success page, which isn't a
  -- reliable signal on its own. amount_paid is in pence (Stripe's own unit).
  paid_at           TIMESTAMPTZ,
  stripe_session_id TEXT,
  amount_paid       INTEGER,

  -- Set at "Proceed to payment" if a gift voucher was applied, whether it
  -- covered the full tier price or just part of it (the rest went through
  -- Stripe as normal). Purely for traceability in the admin view — doesn't
  -- affect what paid_at/amount_paid mean. The REFERENCES constraint is
  -- added further down, once the vouchers table itself exists.
  voucher_id UUID
);

CREATE INDEX enquiries_email_idx   ON enquiries (email);
CREATE INDEX enquiries_status_idx  ON enquiries (status);

-- Magic link tokens (single-use, 7-day expiry)
CREATE TABLE magic_links (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT NOT NULL,
  token       TEXT NOT NULL UNIQUE,
  -- Which trip this link should open on arrival — a customer can have
  -- several enquiries under one email, so the email address alone isn't
  -- enough to know which itinerary to show. Nullable: the customer's own
  -- "send me a login link" flow doesn't know which trip they mean either,
  -- and just falls back to listing all of them.
  enquiry_id  UUID REFERENCES enquiries(id),
  expires_at  TIMESTAMPTZ NOT NULL,
  used_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX magic_links_token_idx ON magic_links (token);

-- Reusable itinerary templates, saved by Jen from a published enquiry so a
-- similar future trip can start from a fleshed-out draft instead of blank.
CREATE TABLE itinerary_templates (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  destination_name TEXT,
  content          TEXT NOT NULL,  -- raw JSON string — same schema as ai_draft/published_content
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Admin MFA — a singleton row (there's only one admin). totp_secret is only
-- ever written once enrollment is confirmed (the in-progress, unconfirmed
-- secret during setup lives only in a short-lived signed cookie, never
-- persisted). backup_codes holds hashed (not plaintext) one-time codes,
-- each with a used_at that gets stamped the first time it's redeemed.
-- Lost access to both the authenticator and the backup codes? Recovery is
-- `DELETE FROM admin_mfa;` directly in Supabase — the next login prompts
-- fresh enrollment, same as the very first setup.
CREATE TABLE admin_mfa (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  totp_secret  TEXT,
  backup_codes JSONB NOT NULL DEFAULT '[]',  -- [{ hash, used_at }]
  enabled_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Customer-submitted reviews, shown on /reviews once Jen approves them —
-- public submission but moderated, so nothing fake or abusive goes live
-- unreviewed. Not linked to an enquiry: review submission has no login, so
-- there's nothing reliable to key it to.
CREATE TABLE reviews (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  name             TEXT NOT NULL,
  quote            TEXT NOT NULL,
  rating           INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  trip             TEXT,  -- optional free text, e.g. "Thailand, family of four, 10 nights"
  approved_at      TIMESTAMPTZ
);

CREATE INDEX reviews_approved_idx ON reviews (approved_at);

-- "Deal Check" submissions — a free public lead-magnet page where someone
-- can ask Jen to sanity-check a deal they've already been offered by
-- another provider. No file upload (just free text + an optional link to
-- the deal), reviewed manually by Jen in /admin/deal-checks, not an
-- automated/AI response.
CREATE TABLE deal_checks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  description TEXT NOT NULL,
  link        TEXT,
  handled_at  TIMESTAMPTZ,

  -- Details of the deal they're asking about, as submitted on the public
  -- form — free text for the cost (e.g. "£2,400"), same convention as the
  -- itinerary editor's own cost fields, since customers write it however
  -- their quote showed it rather than a strict currency/number type.
  quoted_total_cost  TEXT,
  adults             INTEGER,
  children_under_16  INTEGER,
  transfer_included  BOOLEAN NOT NULL DEFAULT false,

  -- Jen's response — built in /admin/deal-checks/[id], same shape as the
  -- itinerary editor's accommodation-options pattern (a label + URL per
  -- suggested alternative, tagged flight/hotel/other). response_token is
  -- an unguessable public id (not a login token — no session, just a
  -- direct read, same trust model as a shared itinerary PDF link) that
  -- resolves to /deal-check/view/[token] once published.
  response_links   JSONB NOT NULL DEFAULT '[]',  -- [{ type, label, url, price }]
  response_message TEXT,
  -- Free text like the itinerary editor's own cost fields (e.g. "£450"),
  -- not auto-summed from response_links — Jen enters these herself since
  -- there's no party-size data here to divide a total by.
  response_total_cost      TEXT,
  response_per_person_cost TEXT,
  response_amount_saved    TEXT,
  -- Jen's explicit verdict — nullable so a draft-saved-but-not-decided
  -- response doesn't silently default to either answer.
  response_verdict TEXT CHECK (response_verdict IN ('deal', 'not_a_deal')),
  response_token   TEXT UNIQUE,
  published_at     TIMESTAMPTZ
);

CREATE INDEX deal_checks_response_token_idx ON deal_checks (response_token);

CREATE INDEX deal_checks_handled_idx ON deal_checks (handled_at);

-- Gift vouchers — bought on /gift-voucher (Stripe Checkout, same as a trip
-- payment) or issued manually by Jen for free (e.g. a goodwill gesture),
-- then redeemed at "Proceed to payment" against any tier. code is the
-- human-typeable string the recipient enters; amount_gbp is a flat pound
-- value, no pence precision needed since tier prices are whole pounds.
-- Fully consumed on redemption — no partial balance/change tracking, same
-- as how a physical gift voucher usually works.
CREATE TABLE vouchers (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  code                TEXT NOT NULL UNIQUE,
  amount_gbp          INTEGER NOT NULL CHECK (amount_gbp > 0),
  purchaser_name      TEXT NOT NULL,
  purchaser_email     TEXT NOT NULL,
  recipient_name      TEXT,
  message             TEXT,
  -- NULL stripe_session_id + paid_at set at creation means a manually
  -- issued (free) voucher; otherwise paid_at is only set by the webhook,
  -- same rule as enquiries.paid_at.
  stripe_session_id   TEXT,
  paid_at             TIMESTAMPTZ,
  expires_at          TIMESTAMPTZ NOT NULL,
  redeemed_at         TIMESTAMPTZ,
  redeemed_enquiry_id UUID REFERENCES enquiries(id)
);

CREATE INDEX vouchers_code_idx ON vouchers (code);

ALTER TABLE enquiries ADD CONSTRAINT enquiries_voucher_id_fkey FOREIGN KEY (voucher_id) REFERENCES vouchers(id);

-- Revoke anonymous access — all DB access goes through the service role key on the server
REVOKE ALL ON enquiries           FROM anon, authenticated;
REVOKE ALL ON magic_links         FROM anon, authenticated;
REVOKE ALL ON itinerary_templates FROM anon, authenticated;
REVOKE ALL ON reviews             FROM anon, authenticated;
REVOKE ALL ON admin_mfa           FROM anon, authenticated;
REVOKE ALL ON deal_checks         FROM anon, authenticated;
REVOKE ALL ON vouchers            FROM anon, authenticated;

-- Enable RLS with no policies — hard default-deny for anon/authenticated.
-- The server-side service role key bypasses RLS entirely, so the app is
-- unaffected; this only protects against future accidental exposure
-- (e.g. a client-side Supabase call, or a grant added later).
ALTER TABLE enquiries           ENABLE ROW LEVEL SECURITY;
ALTER TABLE magic_links          ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_templates  ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews              ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_mfa            ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_checks          ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers             ENABLE ROW LEVEL SECURITY;
