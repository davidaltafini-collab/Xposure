-- Migration to add stripePaymentLink and published fields to Event table
-- Run this migration BEFORE deploying the new code

-- Add new columns
ALTER TABLE "Event" 
  ADD COLUMN IF NOT EXISTS "stripePaymentLink" TEXT,
  ADD COLUMN IF NOT EXISTS "published" BOOLEAN NOT NULL DEFAULT false;

-- For existing events, you may want to set a default Stripe payment link
-- UPDATE "Event" SET "stripePaymentLink" = 'YOUR_DEFAULT_STRIPE_LINK' WHERE "stripePaymentLink" IS NULL;

-- Create index on published field for better query performance
CREATE INDEX IF NOT EXISTS "Event_published_idx" ON "Event"("published");

-- Note: After running this migration:
-- 1. Update all existing events with their Stripe payment links
-- 2. Mark events as published if they should be visible to the public
-- 3. Run: npx prisma generate
-- 4. Deploy the new code
