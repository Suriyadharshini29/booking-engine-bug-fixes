# Bug log

| # | Complaint(s) | What the customer saw | Root cause (file and function) | Change made | Test / proof |
|---|---|---|---|---|---|
| 1 | C1 | Two customers could both receive a successful hold for the same slot. | `src/holds.js`, `createHold()`: availability was checked in JavaScript, but the database had no rule preventing a second insert. | Added migration `002_one_claim_per_slot.sql` with a partial unique index for active holds and confirmed bookings. The insert now maps a uniqueness conflict to `409 SLOT_TAKEN`. | `test/holds.test.js`: “twenty people press Hold on the same slot at the same moment: exactly one wins”. |
| 2 | C2 | The 11 pm Vijay Nagar Friday/Saturday slot was missing. | `src/slots.js`, `openHours()`: normal closing time was used even on late-close days. | Use `lateClose.closes` on configured weekdays. | `test/slots.test.js`: Saturday late-slot test; `test/my-rules.test.js`: Friday versus Thursday 23:00 test. |
| 3 | C3 | A 5 pm box-cricket slot was charged the off-peak rate. | `src/pricing.js`, `priceFor()`: peak pricing boundary was incorrect. | Apply peak pricing starting at 17:00. | `test/pricing.test.js`: weekday peak-boundary test. |
| 4 | C4 | Monday and Saturday prices were inconsistent on a US server; a special date missed its surcharge. | `src/pricing.js`, `priceFor()`: weekend detection depended on the machine timezone and special-date objects were not matched by their date field. | Use the IST weekday helper and match special-date entries by `date`; apply surcharge only once. | `test/pricing.test.js`: Monday, Saturday, weekday special-date and overlapping weekend tests; both replay files. |
| 5 | C5 | A valid Indian mobile number with `+91` was rejected. | `src/phone.js`, `normalisePhone()`: the function validated the raw input without removing allowed prefixes and separators. | Strip spaces/hyphens and supported country/leading-zero prefixes, then validate and store 10 digits. | `test/holds.test.js` phone normalization test; `test/my-rules.test.js` 91-prefix test. |
| 6 | C6, C7 | Expired holds continued to block slots and count against a customer's hold limit. | `src/slots.js`, `gridFor()`, and `src/holds.js`, `createHold()`: active status was treated as live even after `expires_at`. | Exclude expired holds from the grid and mark expired active holds released before checking limits or inserting a new hold. | `test/holds.test.js`: expired hold frees slot; `test/my-rules.test.js`: expired hold frees phone hold limit. |
| 7 | C8 | A hold could be confirmed after expiry, and tapping Confirm twice could create different booking references. | `src/holds.js`, `confirmHold()`: expiry was not checked and an existing booking was not returned on retry. | Return `410 HOLD_EXPIRED` at/after expiry and return the existing booking for an already-confirmed hold. | `test/holds.test.js`: expiry and idempotent confirmation tests. |
| 8 | C9 | The booking page displayed paise as though they were rupees. | `public/format.js`, `formatRupees()`: the stored paise amount was formatted without dividing by 100. | Convert paise to rupees before formatting with Indian grouping. | `test/format.test.js`: paise and Indian grouping tests. |
| 9 | C10 | Slots that had already started could appear bookable when the server ran in another timezone. | `src/slots.js`, `isBookable()`: local machine time was used for an IST booking rule. | Use the provided IST conversion helpers for slot start and current date comparisons. | `test/slots.test.js` notice tests and timezone replay. |

## Database migration

Added `db/migrations/002_one_claim_per_slot.sql`. The original `001_create_tables.sql` is unchanged.

## Test results

- Before fixes: **22 passed, 17 failed** (39 provided tests).
- After fixes: **44 passed, 0 failed** (39 provided tests plus 5 new tests in `test/my-rules.test.js`).

## Recorded traffic replays

- `2026-11-28`: all 497 responses match the expected answers; fingerprint `43ce276db1`.
- `2026-12-05`: 499 requests replayed; fingerprint `c81cc53bd3`.

## Screenshots to capture before submission

The screenshots must be captured from the running browser, not recreated. Save these three files in `docs/`:

- `screenshot-before.png`: run the original starter project and show the missing 23:00 slot / incorrect 17:00 price.
- `screenshot-after.png`: run this fixed project and show the corrected 23:00 slot and ₹1,600 18:00 price.
- `screenshot-booking.png`: fixed project at `/?pitch=VN-C1&date=2026-12-19`, showing Saturday 19 December, 23:00 at ₹1,200 and 18:00 at ₹1,600.

## One thing I learned

A JavaScript availability check alone cannot prevent two simultaneous bookings. The database must enforce uniqueness. I also learned that expiry, money and dates must be interpreted consistently using the business timezone and units.
