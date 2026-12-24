# Task 2: Booking Engine Bug Fixes

> **For your certificate you only need the steps in START-HERE.md.** This file describes the full project. It is optional.

**Field:** Full Stack Development · **Level:** Foundation · **Time:** about 12 hours
**Organisation:** Khelbaadi Turfs (fictional)

> Data notice: all data is synthetic and created for Torodo. Khelbaadi Turfs, its venues, customers, phone numbers and prices are made up.

---

## The situation

Khelbaadi Turfs (fictional) runs three turf venues in Indore: two box-cricket boxes at Vijay Nagar, a cricket box and a 5-a-side football pitch at Rau, and a rooftop football pitch at Palasia. Until now, customers booked by phone. A freelancer built a small booking website: a customer picks a one-hour slot, **holds** it for 10 minutes, then **confirms** it.

The site had a soft launch on two Saturdays, 28 November and 5 December 2026. It went badly. Two groups turned up for the same slot. Weekend prices were wrong. Customers could not type their phone number with +91. The freelancer has left. You have the code, the written rules, the complaints, and a recording of every request made on both days.

**Your job:** find and fix the bugs, prove every fix with a test, and show that your server answers the recorded traffic exactly as the rules say. The winter season starts on 15 December.

## What is in this kit

Copy everything inside `starter/` (including the hidden `.github` folder) into a new GitHub repository. That is your project. It uses **no npm packages**: only Node.js and its built-in SQLite.

| File or folder | What it is |
| --- | --- |
| `docs/booking-rules.md` | The owner's rules (the specification). Read it fully before you change code. |
| `docs/complaints.md` | Ten messages from the soft launch: what customers and desk staff saw. |
| `src/` | The server. `app.js`, `http.js`, `db.js`, `ist.js`, `clock.js`, `venues.js`, `routes.js` work. Some of `slots.js`, `pricing.js`, `phone.js` and `holds.js` do not. |
| `public/` | The booking page (`index.html`, `app.js`, `style.css`) and `format.js`, its money and time helpers. |
| `db/migrations/001_create_tables.sql` | The first database schema. It has already run on the live database: do not edit it. |
| `data/venues.json` | Three venues, five pitches, opening hours (with Vijay Nagar's late Friday/Saturday closing). |
| `data/special-dates.json` | Seven festival and event dates that carry the weekend surcharge. |
| `data/replay-2026-11-28.jsonl` | **Self-check day.** 497 recorded requests from 28 November. Every line says what the correct response is. |
| `data/replay-2026-12-05.jsonl` | **Proof day.** 499 recorded requests from 5 December, **without** the correct answers. The reviewer has them. |
| `tools/replay.js` | Sends a recorded day to your server, in order, with the clock set to each request's time. Prints a summary and writes it to `replay-output/`. Do not change it. |
| `test/slots.test.js`, `test/pricing.test.js`, `test/holds.test.js`, `test/format.test.js` | 38 provided tests. Do not change them. |
| `test/my-rules.test.js` | Your tests go here (one example is included). |
| `test/helpers/server.js` | Starts a test server with an empty database and a fake clock, in the `America/Los_Angeles` time zone. |
| `.github/workflows/test.yml` | GitHub Actions: runs all tests and both replays on every push. |
| `BUGLOG.md` | Template for your bug log. |

## What you need (all free)

- **Node.js 22 LTS, version 22.13 or newer** (`node --version`). It includes SQLite (`node:sqlite`). You do not run `npm install`.
- Git and a free GitHub account.
- A code editor such as VS Code, and a web browser.

Useful commands (run them in the project folder):

| Command | What it does |
| --- | --- |
| `npm test` | Runs every test in `test/`. |
| `npm run replay -- data/replay-2026-11-28.jsonl` | Replays the self-check day and lists every response that differs from the correct one. |
| `npm run demo` | Starts the site at http://localhost:3000 with the clock set to Friday 18 Dec 2026, 4:30 pm IST. |
| `npm start` | Starts the site with the real clock. |
| `npm run demo -- --tz=Asia/Tokyo` | The demo, as if the computer were set to another time zone. |

You may see "ExperimentalWarning: SQLite is an experimental feature" on some Node versions. It is safe to ignore.

## Steps

1. **Set up.** Create a public GitHub repository and copy in the contents of `starter/`. Run `npm test`. 17 of the 39 tests fail. Run the self-check replay and read the first differences.
2. **Read the rules and the complaints.** Read `docs/booking-rules.md` from top to bottom. For each complaint in `docs/complaints.md`, write down which rule was broken.
3. **Fix one bug at a time.** Pick one failing test. Find the root cause, fix it, and run `npm test` again. Start a row in `BUGLOG.md` straight away, while you remember the details. There are about nine separate bugs, in the server **and** in the booking page.
4. **Think about time zones.** The tests run as if the server were in California. Your code must give the same answers on any computer. Use the helpers in `src/ist.js`.
5. **Stop double bookings properly.** Make the database itself refuse a second hold on a slot (rules, section 8). Do it with a **new** migration file in `db/migrations/`; never edit `001_create_tables.sql`.
6. **Write your own tests.** Add at least **5** tests to `test/my-rules.test.js` for rules that the provided tests do not cover. Give each test a name that says which rule it checks.
7. **Replay both days.** Run `npm run replay -- data/replay-2026-11-28.jsonl` until it prints `Every response matches what was expected.` Then run `npm run replay -- data/replay-2026-12-05.jsonl`. Commit both files in `replay-output/`.
8. **Check the page.** Run `npm run demo` and open http://localhost:3000/?pitch=VN-C1&date=2026-12-19. Hold and confirm one slot. Save a screenshot of the slot list as `docs/screenshot-booking.png`.
9. **Finish `BUGLOG.md`.** One row per bug (complaint, symptom, root cause with file and function, fix, test that proves it), the migration you added, both replay results, and one thing you learned.

## Deliverables

A public GitHub repository with:

- your fixed code, with all provided tests passing, and a green **tests** run on the latest commit;
- a new migration file in `db/migrations/` (and `001_create_tables.sql` unchanged);
- `test/my-rules.test.js` with at least 5 of your own tests;
- `replay-output/2026-11-28-summary.txt` and `replay-output/2026-12-05-summary.txt`;
- `docs/screenshot-booking.png`;
- a completed `BUGLOG.md`.

## How to submit

Submit **one link**: your public GitHub repository, for example `https://github.com/your-name/khelbaadi-booking`. Open it in a private browser window first to check that it is public. Do not upload files anywhere; Torodo only accepts links.

## Acceptance criteria (what the reviewer checks)

1. The repository is public and the latest commit on the default branch has a green **tests** workflow run (all tests, both replays, committed summaries match).
2. The provided tests, `tools/replay.js`, `test/helpers/server.js`, everything in `data/` and `db/migrations/001_create_tables.sql` are unchanged from the kit.
3. `replay-output/2026-12-05-summary.txt` matches the reviewer's answer key exactly, including the fingerprint line.
4. A new migration file adds a database-level rule (for example a primary key or unique index) that makes two claims on one slot impossible, and the hold code no longer waits (`await`) between checking a slot and claiming it.
5. `test/my-rules.test.js` has at least 5 real tests of rules the provided tests do not cover.
6. `BUGLOG.md` explains at least 7 distinct bugs with file, cause and fix, and `docs/screenshot-booking.png` shows Saturday 19 December at Vijay Nagar with an 11 pm slot at ₹1,200 and 6 pm at ₹1,600.

## Check yourself before you submit

- Does the self-check replay end with `Every response matches what was expected.` and the line `fingerprint 43ce276db1`?
- Start the demo as if the server were in Japan: `npm run demo -- --tz=Asia/Tokyo`. Open http://localhost:3000/?pitch=VN-C1&date=2026-12-18. Is the 5 pm slot `closed` and the 6 pm slot `free`, exactly as with your normal time zone? Why does this matter for a server in a cloud data centre?
- If two people press Hold on the same slot in the same millisecond, which line of code stops the second one: JavaScript or the database? Why is that the safer place?
- What happens to a hold at exactly 10 minutes and 0 seconds? Which rule says so?
- Why must confirming the same hold twice return the same booking reference?
- Is your repository public, with a green tick on the latest commit?

## Rules for this task

- Do not change the provided tests, `tools/replay.js`, `test/helpers/server.js`, the files in `data/` or `001_create_tables.sql`. If a provided test looks wrong to you, explain why in `BUGLOG.md` instead.
- Do not add npm packages. The CI workflow does not install any.
- Do not hard-code answers for the recorded days. The reviewer reads your code, and the rules must work for every day.

> Data notice: all data is synthetic and created for Torodo. Khelbaadi Turfs (fictional), its venues, customers and phone numbers are invented. The phone numbers were generated at random and do not belong to anyone you should contact.
