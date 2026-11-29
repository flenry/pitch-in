# Pitch in

Ad-free volunteer sign-up sheets for school parents, class reps and club organisers. An organiser makes a sheet with named slots in under a minute and shares one link; parents claim a slot by typing their name. No accounts, no app, no ads.

Live: https://pitch-in.cedr1c.dev

## Goals

- **G1 Create a sheet.** An organiser creates a sheet (event title, date, optional time, place and note, and one or more named slots with a number of places each) and receives a share link for parents and a private organiser link.
- **G2 Claim a slot.** A parent opens the share link, sees every slot with the places left and the first names already signed up, and claims a place by typing a name. They receive a private link to their own sign-up.
- **G3 Never overbook.** A full slot cannot be claimed, including when several parents claim the last place at the same moment.
- **G4 Change of plans.** From their private link, a parent can swap to another slot that has room, or cancel, freeing the place for others.
- **G5 Organise.** The organiser link shows who is in each slot and lets the organiser remove a sign-up. Organiser and personal links cannot be guessed from the share link.
- **G6 Remember the date.** Anyone with the share link can add the event to their calendar (.ics).
- **G7 Open to anyone, protected from floods.** Anyone can create sheets without an account; one visitor cannot create more than 10 sheets an hour.

## Acceptance checks

- G1: On the home page, fill in a title, a date and two slots ("Bake stall", 2 places; "Tidy up", 1 place) and press **Create sheet**. The organiser page opens and shows a share link and an organiser link; opening the share link shows the sheet with both slots.
- G2: On the share link, press **Sign up** on "Bake stall", enter "Amira", confirm. The personal page says Amira is signed up for "Bake stall"; the share page now shows "Bake stall" with 1 place left and Amira's name.
- G3: Fill "Tidy up" (1 place), then try to claim it again: the page says the slot is full and nobody is added. An automated test fires 10 simultaneous claims at a 3-place slot against a real Postgres: exactly 3 succeed.
- G4: From Amira's personal link, swap to "Tidy up" when it has room: she moves and "Bake stall" regains a place. Cancel: her name disappears and the place is free again.
- G5: The organiser link lists every sign-up per slot and **Remove** deletes one. A wrong or retired organiser or personal link returns HTTP 404 with the "This link doesn’t lead anywhere" page and no names, with or without JavaScript.
- Accessibility (all goals): every screen of the core journey passes the hosted gate in light and dark, at rest and focused: text at least 4.5:1, controls at least 44px.
- G6: The share page has **Add to calendar**; it downloads a valid `text/calendar` file with the event title and date.
- G7: The 11th sheet created within an hour from one address is refused with a clear message; an automated test covers the limit.

## Core journey

Organiser creates a sheet with two slots → opens the share link → a parent signs up for a slot → the slot shows one fewer place and the parent's name → the parent swaps slots, then cancels → the organiser link shows the current list. (`tests/e2e/core-journey.spec.ts`, runs against the candidate release and the live site.)

## First-release scope

In: everything above, mobile-first pages, dark theme, works without JavaScript for signing up.

Not in the first release: email reminders and thank-you notes (they need an email service), accounts, editing a sheet after creation, recurring slots, payments.

Privacy: the share page shows the names parents type and nothing else. No emails or phone numbers are collected. Organiser and personal links are long random secrets, stored only as hashes.

## Reuse decisions

- Reused: the factory Next.js + Postgres starter, the copied UI module (button, tokens), the pinned factory CI workflow, `factory provision` for the VM, DNS and domain, and `factory notify` for the portfolio handoff.
- Created in the product: sheets, slots and sign-ups (product-specific). Candidates to move into the factory if a second product needs them: the hashed secret-link helper and the per-address rate limit.
