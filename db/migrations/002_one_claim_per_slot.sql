-- A slot may have only one active hold or confirmed booking.
-- Expired active holds are marked released by the booking logic before a new claim.
CREATE UNIQUE INDEX one_live_claim_per_slot
ON holds (slot_id)
WHERE status IN ('active', 'confirmed');
