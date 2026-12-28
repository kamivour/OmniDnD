# OmniDnD — Changelog

What changed, newest first. Times are local (UTC+7).

Entries before 2026-11-02 02:30 were recorded later; their times were not saved.

## 2026-12-29 04:24 — Easier import, level up and spell picking

- The Campaigns page has an Import character button. The one in Settings still works.
- Home has a Level up button next to Took a hit. The form opens right there. In XP campaigns the button appears only when you have enough XP.
- Long spell lists in the level-up form, such as Spells to prepare, have a search box.
- Checks pass.

## 2026-12-29 02:58 — Injuries

- Home, Combat and Explore now have an Injuries list. Tap Add injury, then the row your d20 landed on; tap Healed when it is cured. Resting does not remove an injury.
- A Horrible scar marks Persuasion “Dis.” and Intimidation “Adv.” in Skills, and a Limp lowers your speed by 5. Other injuries show their rule for you to apply.
- Update the app for everyone who opens the character, including the DM: an older version cannot read a character with an injury.
- Checks pass.

## 2026-12-28 22:36 — Spell text shows your modifier

- Spell descriptions now show your current number after “your spellcasting modifier”, for example “1d4 + your spellcasting modifier (+5) HP”. It follows your sheet, and each spell uses the class or feat it comes from.
- This works in every spell card on a character, Manage spells, the party view and the printed sheet, including custom spells that use the same words.
- The Compendium and level-up choices keep the plain wording.
- Checks pass.

## 2026-12-28 22:27 — Public character links leave nothing behind

- Opening a public character link no longer creates local storage on the visitor’s device. The sheet itself looks the same.
- Nothing changes for your own characters or for the party screens.
- Checks pass.

## 2026-12-28 19:34 — Feats can be changed after level-up

- Until now nobody, player or DM, could change a feat once the level-up was saved. The Features screen now ends with **Manage feats**: add, change or remove one. It is also under Sheet, Edit character, Feats.
- The DM uses the same panel through **Edit as DM**, then sends the changes. An extra feat from a race or the DM does not use up an ability score improvement.
- Adding or changing needs Feats turned on in Campaign settings; the panel links there when it is off.
- Removing an older feat may leave armor or skill proficiencies behind, because the app did not record them then. The log says when to check. Players and the DM both need this version.
- Unit, type and lint checks pass. One older browser check on public character links fails, and failed before this change.

## 2026-12-27 10:55 — Party members can see each other's Wishlist

- Fixed: another player's Wishlist, Backstory and traits always looked empty in the party view. The online database was removing them on every upload.
- To turn the fix on, run 20261227120000_party_story.sql once in the Supabase SQL Editor. No app update is needed.
- After that, each player opens the app and syncs once; then check a friend's Wishlist. Notes, quests, NPCs, places and session notes stay private.
- Checks pass.

## 2026-12-23 18:21 — Item bonuses are finished (M62 T7)

- Equipped gear now changes the sheet by itself, attuned if the item needs it. Existing characters get this after the update, with no action.
- Check each character: if you made up for a missing bonus another way, such as a higher base score, it now counts twice. Remove that fix. Manual overrides still win over item bonuses.
- Choose a base item for each Weapon, +1 or similar item in Inventory, or its attack or AC stays off the sheet.
- Next: your checks in MANUAL_QA under M62. Checks pass.

## 2026-12-23 18:12 — See item bonuses in Inventory (M62 T6)

- Each item with bonuses lists them in Inventory, with Active, Needs equip or Needs attunement next to them.
- Magic weapons and armor such as Weapon, +1 have a Base item list. Choose one, and the attack or AC joins the sheet. Items already in your bag wait for your choice.
- Next: the final check of the milestone. Checks pass.

## 2026-12-23 17:58 — Give your own items bonuses (M62 T5)

- The custom item form has a Bonuses section: AC, saves, checks, attack, damage, spell attack and DC, speed, ability scores and damage resistances.
- The bonuses count while the item is equipped, and attuned if you ticked that. Edit an old custom item to add its bonus, then remove any manual fix you made for it.
- Next: Inventory shows each item's bonuses, whether they are active, and "Choose base". Checks pass.

## 2026-12-23 17:48 — Magic weapons and armor use their base item (M62 T4)

- Magic items with one possible base now give a real attack or AC: Dagger of Venom, Elven Chain, magic staffs (as quarterstaffs) and others.
- If you equipped a second plain armor to stand in for a magic one, unequip the plain one.
- Items that fit several bases, such as Weapon +1, get their "Choose base" button in the next step. Checks pass.

## 2026-12-23 17:36 — Catalogue items carry their bonuses (M62 T3)

- 86 magic items now change your sheet by themselves, such as Cloak of Protection, Amulet of Health, giant strength belts, resistance rings and Tasha's spellcasting focuses.
- Check characters you already have: if you typed in an item's bonus by hand before, remove your manual fix or it counts twice.
- Effects you switch on, or that work only in some situations, stay as notes for you to apply. Checks pass.

## 2026-12-23 17:36 — Item bonuses reach the sheet (M62 T2)

- The sheet can now add bonuses from items you have equipped (and attuned to, if the item asks for it). Each number's breakdown names the item.
- If you take off an item that raised your Constitution, your current HP drops to the new maximum. Undo brings it back.
- Next: the bonuses for each catalogue item. Checks pass.

## 2026-12-23 17:19 — Plan: item bonuses on the sheet

- Next up: equipped magic items will change your sheet by themselves, for example +1 AC and saves from a Cloak of Protection.
- Magic weapons and armor will ask which base they are, and custom items will get a list of bonuses.
- Nothing in the app has changed yet. Checks not needed.

## 2026-12-23 12:11 — Campaign day is ready to try

- Shared campaigns now keep everyone on one day. Things to judge by hand are in the M61 list of MANUAL_QA.
- Checked with a pretend server only, not a real Supabase project with two accounts.
- Checks pass, except the older test for signed-out Bench links, which also failed before this work.

## 2026-12-23 12:08 — One campaign day for the whole party

- The Party screen shows the campaign day. The DM moves it, answers suggestions and can undo a change; a New day? badge shows when suggestions wait.
- Players suggest a day, agree with someone else's, or cancel. The Game clock card and the New day? step after a long rest suggest too.
- Run the campaign day migration in Supabase first. Without it, a shared campaign cannot start a common day.
- Checks pass.

## 2026-12-23 11:50 — Characters follow the campaign day

- Behind the scenes: when the DM moves the day, each player's app moves that player's characters on its next sync, also after being offline.
- A suggestion made offline is sent later. A day change the server refuses is dropped with a message.
- Next: the buttons for all this on the Party screen.
- Checks pass.

## 2026-12-23 11:50 — Server table for the campaign day

- New Supabase migration 20261223120000_campaign_day.sql: run it once in the SQL Editor before using a shared campaign day.
- Until then the app keeps working; each player changes their own day as before.
- Only the DM and co-DMs can change the day. Players can only suggest one.
- Checks pass.

## 2026-12-23 11:45 — Rules for the shared campaign day

- Behind the scenes only: the app can now move a character to the campaign day, and take a day back with its ended effects and charges.
- If you changed something after the day moved, your change stays and the log names what was not restored.
- Next: the server table and syncing. Nothing new to see yet.
- Checks pass.

## 2026-12-23 11:44 — “New day?” after a long rest

- The Game clock has “+1 day” and “Choose a day”. The preview names what ends before you confirm.
- After a long rest the app asks “New day?”. Say no to stay on the same day; the new day is its own step in Undo.
- Next: the shared campaign day that the DM moves for everyone.
- Checks pass.

## 2026-12-23 11:44 — Game time in days

- Game time is now just “Day 5”: no hours to keep track of.
- Short and long rests restore everything at once but never change the day. Items that recharge at dawn wait for a new day.
- Checks pass.

## 2026-12-23 11:14 — Plan for one campaign day

- Planned: the app will show only "Day 12", without hours, and a shared campaign will have one day that the DM sets.
- Players suggest a day; the DM accepts, picks another day, or rejects.
- Next: the day-only clock. Nothing has changed in the app yet.

## 2026-12-22 19:53 — Long spell descriptions scroll while picking

- When you hover a spell name in Manage spells or level up, a long description now scrolls with the mouse wheel instead of being cut off.
- Checks pass.

## 2026-12-22 19:53 — Hit points get their own step in the character builder

- Step by step creation now has a Hit points step after Abilities. Choices holds only skills, starting gear and spells.
- A character you were building may open one step earlier than before; press Next to continue.
- Checks pass.

## 2026-12-22 18:44 — Party assets ready for a live check

- Shared vehicles, treasury and loot are built and pass all browser checks on phone and desktop.
- Before using them online, apply the new migration 20261222120000_party_assets.sql to Supabase.
- Manual QA lists seven checks, including two phones damaging the same boat at once.
- Checks pass, except one older link test that already failed before this work.

## 2026-12-22 18:31 — DM lock for party assets (M60 T7)

- The DM can lock party assets so only the DM and co-DMs change them, and unlock them again.
- A player's change sent while assets are locked shows in the history as not applied.
- The DM can remove a vehicle or unclaimed loot, and undo the removal from the history.
- Checks pass.

## 2026-12-22 18:29 — Shared treasury and loot (M60 T6)

- Party assets now have a Treasury. Put in and Take out move coins between your character's purse and the pool, and both sides are logged. The DM can add or remove coins directly.
- Loot lists items nobody has claimed. Claiming a catalogue item, like Potion of Healing, adds it to your inventory; Return frees it again but leaves your inventory as it is.
- Undo your own last coin move to get the coins back on both sides.
- Checks pass.

## 2026-12-22 18:23 — Shared vehicles on the Party screen (M60 T5)

- Shared campaigns now have Party assets on the Party screen. Add the party's boat or wagon with AC, HP and damage threshold, then log Damage and Repair.
- Damage below the threshold shows as no damage before you log it; Log anyway still records the hit.
- History shows who changed what. You can undo your own last change; the DM can undo any change that nothing later depends on.
- Checks pass.

## 2026-12-22 18:16 — Party assets sync (M60 T4)

- Changes to shared assets wait on the device when offline and go out on the next sync, in the order you made them.
- Every member's app replays the same changes in the same order, so everyone sees the same boat HP and treasury.
- The migration file now also turns on live updates for asset changes; apply the latest version of 20261222120000_party_assets.sql.
- Checks pass.

## 2026-12-22 18:11 — Server table for party assets (M60 T3)

- New Supabase migration 20261222120000_party_assets.sql: add it to your project before using party assets online.
- Members and the DM can add changes as themselves and read their own campaign's changes; nobody can edit or delete them.
- Checks pass.

## 2026-12-22 18:11 — Party assets rules engine (M60 T2)

- The rules for shared assets are in place: a vehicle ignores damage below its threshold, the treasury never goes below zero, and the first claim on loot wins.
- Two players damaging the boat at the same moment both count; nothing is overwritten.
- Undo: players undo their own last change, the DM any change, unless a later change touched the same thing.
- Checks pass.

## 2026-12-22 18:07 — Party assets design approved

- The party assets mockups are approved. Damage below a vehicle's threshold can still be logged and shows as no damage.
- Building the shared boat, treasury and loot comes next.
- Checks pass.

## 2026-12-22 13:55 — Guild dues done; party assets mockups ready

- Recurring costs are finished. Manual QA lists four things to judge, including whether a 30-day month suits your table.
- Mockups for party assets (shared boat HP, treasury, loot, history) are in docs/mockups/party-assets.html for your review before any code.
- Checks pass.

## 2026-12-22 13:45 — Guild Membership dues and duplicate item note

- The Guild Membership feature now says the dues are 5 gp a month.
- A custom item named like a feature (for example a homemade "Guild Membership") shows a note under Custom items: it may duplicate the feature, and the dues can go under Recurring costs.
- Checks pass.

## 2026-12-22 13:42 — Recurring costs on Inventory, reminders on Home

- Inventory has a new Recurring costs section: add dues, rent or wages with a cost and a period. A character with Guild Membership is offered "Guild dues: 5 gp a month" with one tap.
- When the game clock reaches a due date, Home and To do show Costs due with Pay and Skip. Pay takes the coins; Skip moves the date without paying. Nothing is paid on its own.
- Check that the reminder appears after you advance the clock past the due date, and that Undo puts it back.
- Checks pass.

## 2026-12-22 13:33 — Recurring costs in the rules engine (M59 T1–T2)

- The app can now track recurring costs such as guild dues: a name, a coin cost, and a period of a day, a week or a month (30 days).
- Paying takes the coins from your purse and moves the due date one period; skipping moves it without paying. Both are logged and can be undone.
- Missed payments add up into one reminder with a count. The screens for this come next.
- Checks pass.

## 2026-12-22 11:00 — Artificer replicas stop triggering book warnings

- A magic item made with Replicate Magic Item, such as a Bag of Holding, no longer shows "which the campaign no longer allows" when the DMG is off. The infusion makes it, not the book.
- Items added by hand from a book the campaign does not use still show the warning.
- Checks pass.

## 2026-12-22 09:42 — DM can rest and level a party character

- While editing a player's character as DM, Long Rest, Short Rest, Level up, Advance time and the coin form now show their preview and can be applied. Before, they said "view only".
- Outside DM editing, someone else's character is still view only.
- Checks pass.

## 2026-12-22 00:21 — Combat around "I got hit" is done

- M46 is finished: Took a hit, follow-ups, what effects change, and combat starting from a hit or initiative.
- Please try the eight M46 items in the manual QA list, especially the resistance numbers and the 0 HP preview.
- Checks pass.

## 2026-12-22 00:09 — Combat starts from a hit or initiative

- Logging a hit outside combat now starts combat too. Untick **This starts a fight** for a trap or a fall.
- Combat and the desktop Initiative popup take your d20 roll. The app adds your bonus, starts combat and shows your initiative for the fight. The roll is optional.
- Turn controls work as before, and Undo takes back the start.
- Checks pass.

## 2026-12-22 00:02 — Effects show what they change

- Each effect under **Effects on you** now lists what it changes: conditions with a short summary, bonuses such as +2 AC, and damage defenses.
- How it ends stays beside it, and End still removes it in one tap. Undo brings it back on Home, Combat and the Sheet.
- Checks pass.

## 2026-12-21 23:57 — Follow-ups after a hit

- A hit logged with a source (a creature, a note or a spell name) now asks, under the top bar, whether it left a condition. Pick one and tap Record condition, or Dismiss. Nothing is added until you confirm.
- The question stays after a reload until you answer it. A spell source with a known effect suggests that effect.
- The preview in Took a hit shows the concentration DC from damage after resistances, and what happens at 0 HP.
- Checks pass.

## 2026-12-21 23:49 — Took a hit

- New **Took a hit** button on Home and Combat. Enter one or more amounts with damage types, a critical flag and an optional source.
- The app applies your recorded resistances, immunities and vulnerabilities (traits, Resistant Armor, effects on you) before temporary HP, and shows the result before you log it.
- Untick a defense when it does not fit this hit, such as a magic weapon. Plain Damage still works as before.
- Checks pass.

## 2026-12-21 23:23 — DM changes and undo requests ready for a live test

- DM edits (M57) and undo requests (M58) are built and checked in the browser at phone and desktop widths.
- Before real use, the Supabase project needs the four new migrations (co-DMs, DM switch, DM changes, undo requests).
- Still to do: a live test with DM, co-DM and player accounts on a throwaway Supabase project. Manual QA lists what to try.
- Checks pass.

## 2026-12-21 22:03 — Accepted undos apply on the player's app

- When the DM accepts an undo request, the player's app reverses those changes on its next sync, as one log entry with the DM's reply.
- If anything changed the same values afterwards, nothing is reversed. The player and the DM both see "Could not undo: changed since", and the DM fixes it by hand.
- DM history shows each change's undo state too.
- Checks pass.

## 2026-12-21 21:57 — The DM reviews undo requests

- The DM and co-DMs see "N undo requests waiting" on the Party screen, with the changes, the player's reason and an optional reply.
- Accept or Reject decides the request once; the player sees the decision and reply in the log after syncing.
- Edit as DM no longer shows for a character whose player left the campaign.
- Checks pass.

## 2026-12-21 21:53 — Ask the DM to undo a change

- In the character log's From DM view, you can pick one or more changes from the same group, write a reason and tap Ask to undo.
- Each DM change shows where its request stands: requested, accepted, rejected with the DM's reply, undone, or could not undo.
- A change with an open request cannot be picked again; after a rejection you may ask again.
- Checks pass.

## 2026-12-21 21:45 — Server keeps undo requests for DM changes

- The server can now hold a player's request to undo DM changes, with a required reason.
- Only the character's owner can ask, and only for applied changes from one group. Only the DM or a co-DM can accept or reject, once.
- After a rejection the player may ask again. Nobody can change or delete these records.
- Checks pass. A Supabase project needs the new migration.

## 2026-12-21 21:38 — DM history on each party character

- The DM and co-DMs see a DM history tab on each party character. It lists every group of changes they sent, newest first, with the note and who sent it.
- Each change shows Waiting, Applied or Failed; failed ones show the reason. States update after the player's app syncs.
- Find lists DM history for the DM.
- Checks pass.

## 2026-12-21 21:32 — Players see what the DM changed

- Home shows "The DM changed N things" with who made each change, their note and the values before and after. It stays until you tap Seen.
- The character log has a From DM filter, and DM changes in the full log say who made them.
- Undo no longer reaches past a DM change; it says "The latest change was made by the DM". Asking the DM to undo comes in M58.
- Checks pass.

## 2026-12-21 21:25 — Players' apps apply the DM's changes

- When a player's app syncs, it applies the DM's waiting changes in the order they were sent. The log shows who made each one and the note.
- A change the rules block, or one for the Journal, is skipped and marked failed with the reason; the rest of the group still applies.
- A player with two devices gets each change once.
- Checks pass. Next: the player's badge, the From DM log filter and Undo stopping at DM changes.

## 2026-12-21 21:23 — The DM can edit a member's character

- On a member's character, the DM and co-DMs now see Edit as DM. The full screens open under a banner "Editing <name>'s character" with the count of unsent changes.
- Nothing reaches the player until Send changes. Undo takes back unsent changes, Discard drops them all, and unsent changes survive closing the app. Sending needs a connection and takes an optional note.
- Backstory, Wishlist and Journal stay read-only for the DM.
- Checks pass. The player's app applying the changes comes next.

## 2026-12-21 21:13 — Server keeps a locked record of DM changes

- The server now keeps every change the DM or a co-DM sends to a member's character, in order, with an optional note.
- Only the character's owner, the DM and co-DMs can read these records. Nobody can change or delete them, not even the DM.
- Each change gets one result, applied or failed, so a player with two devices never gets it twice.
- Checks pass. A Supabase project needs the new migration before DM changes work there.

## 2026-12-21 21:06 — Co-DMs and the DM changes switch

- In a shared campaign's Party section, the DM can make a player a co-DM or remove them. A co-DM can step down on their own. Co-DMs see the DM overview but cannot manage the campaign.
- A new switch, on by default, lets the DM decide whether the DM and co-DMs may change members' characters. Players see a short notice about it on the Party section and when bringing a character.
- Changing characters as the DM comes next.
- Checks pass. The live check with real accounts still needs a throwaway Supabase project.

## 2026-12-21 20:59 — Backstory, Wishlist and Inspiration count finished

- Backstory, Wishlist and the Inspiration count are checked on phone and desktop widths.
- Manual QA has six M56 items to try by hand: the Story step, the Sheet preview, the Wishlist and a stacking campaign.
- Next: the DM and co-DMs can change party characters (M57).
- Checks pass.

## 2026-12-21 20:42 — Inspiration can stack as a house rule

- Campaign settings has a new optional rule, Inspiration stacks, with an optional cap. It is off by default, which keeps the 2014 rule: you have Inspiration or you do not.
- With it on, the Sheet shows a − / + counter instead of the checkbox, and the party overview shows the number.
- Turning the rule off never removes points a character already holds; they can still spend them.
- Checks pass.

## 2026-12-21 20:35 — Wishlist for side notes

- A new Wishlist screen (More menu on phones) holds quick notes: goals, items you want, ideas for the DM. Tag a line, tick it done, edit or remove it.
- Plan this in the Compendium now adds to the Wishlist; plans you saved before show up there too, and the Journal no longer has a Plans tab.
- Party members can now read your backstory, traits and Wishlist. Your notes, quests, NPCs, places and session notes stay private.
- Checks pass.

## 2026-12-21 20:26 — Backstory on the Sheet and on paper

- The Sheet's Identity card shows the first lines of your backstory with a Read more link, or Add backstory when it is empty.
- The party viewer's Sheet links to a character's Backstory tab.
- Printing adds a Backstory and traits page; untick Backstory page to leave it out.
- Checks pass.

## 2026-12-21 20:22 — Write a backstory while creating a character

- New characters get an optional Story step just before Review: a backstory box, plus personality, ideals, bonds and flaws folded below.
- Press Skip for now if you have no story yet; you can write it later on the Backstory screen.
- On the one-page form the Story section sits at the bottom.
- Checks pass.

## 2026-12-21 20:15 — Backstory has its own screen

- A new Backstory screen (More menu on phones, side menu on desktop) shows your story, traits, relationships and appearance.
- Journal now opens on your general notes; quests, NPCs, places and session notes are unchanged.
- Party members can read a character's backstory in the party viewer.
- Checks pass.

## 2026-12-21 19:57 — Plan: backstory, wishlist, Inspiration count and DM edits

- Planned only; nothing is built yet. The plan has three new milestones: M56, M57 and M58.
- M56: an optional Story step when creating a character, a Backstory screen linked from the Sheet, a Wishlist for side notes, and Inspiration as a number when the campaign allows it.
- M57 and M58: the DM and co-DMs can change party characters, and every change is recorded where nobody can edit it. Players can ask to undo a DM change with a reason.
- Read the plan in PLAN.md before work starts.

## 2026-12-06 19:49 — Say where Tasha's fighting styles are

- Blessed Warrior, Blind Fighting, Interception and the other Tasha's styles were already there, but only for campaigns with "Tasha's optional class features" turned on.
- When a campaign hides them, the Fighting Style pick now names them and links to Campaign settings with what to turn on.
- Checks pass.

## 2026-12-03 12:20 — Smoother scrolling on phones for painted themes

- On phones and tablets, painted themes (Planes of existence, Places, Prism, Tidewater, Mount Celestia, Bloom) now show a photo of their background instead of drawing the full scene, so scrolling should stay smooth on weaker phones.
- The background looks the same; desktop is unchanged.
- Check on a weak phone that scrolling a long spell list feels smooth in Fire, Shadowfell or Underdark.
- Checks pass.

## 2026-12-03 11:40 — Smoother scrolling in the theme picker

- Theme previews in Settings now use small photos of each background instead of painting every full scene, so scrolling past them on a phone should no longer stutter.
- Prism and Mount Celestia have new descriptions in the picker.
- Check on a phone that scrolling through Settings → Theme feels smooth.
- Checks pass.

## 2026-12-03 05:02 — Prism is back; every theme is reworked

- Prism is offered in Settings again, now as holographic glass with a rainbow-edged card style and a crystal frame.
- No themes are hidden now: all eleven reworked themes can be picked.
- Check the rainbow card edges feel calm, not loud.
- Checks pass.

## 2026-12-03 04:58 — Prism: glass frame

- On wide screens, Prism frames the page with a beaded glass rod, prisms that spill small rainbows, crystal points, glass orbs, cubes, a diamond and glints, with crystal clusters on a glass ledge.
- At full effects the glass bobs and tilts, the diamond turns, glints flare, rainbows shimmer and soft coloured bokeh drifts.
- Checks pass.

## 2026-12-03 04:48 — Prism: holographic look

- Prism (still hidden) now shows iridescent ribbons of light and faceted glass shards in deep indigo.
- Headings use a geometric sans over a clean rounded body font. Cards are frosted glass with a rainbow edge and a foil shine under the pointer, and the main button is iridescent.
- Checks pass.

## 2026-12-03 04:30 — Mount Celestia is back

- Mount Celestia is offered in Settings again, now as a radiant mountain in the clouds with a column and laurel frame.
- Check that text stays easy to read in bright light.
- Next: Prism.
- Checks pass.

## 2026-12-03 04:24 — Mount Celestia: column and laurel frame

- On wide screens, Mount Celestia frames the page with marble columns wound with laurel, a sun disc, doves, clouds, a gold wreath, a lyre, plumes, and a flaming urn on marble steps.
- At full effects the sun turns slowly, doves and clouds bob, the urn's fire flickers, gold glints rise, and rays and mist move over the mountain without hiding it.
- Checks pass.

## 2026-12-03 04:11 — Mount Celestia: radiant look

- Mount Celestia (still hidden) now shows a terraced mountain in light above a sea of clouds, with marble columns at the edges.
- Headings use classical capitals over a calm book font; cards look like marble with a gilded edge, and the main button is gold leaf.
- Check that pale text on the light background stays easy to read.
- Checks pass.

## 2026-12-03 04:05 — Mechanus is back

- Mechanus is offered in Settings again, now as a clockwork hall with a gear and pendulum frame.
- Check that the deco headings stay easy to read.
- Next: Mount Celestia.
- Checks pass.

## 2026-12-03 04:04 — Mechanus: gear and pendulum frame

- On wide screens, Mechanus frames the page with a riveted piston rod, brass and steel gears, pendulums, gauges, a spring, gearboxes and a valve on a floor plate.
- At full effects gears turn in exact ticks, neighbours the other way, and pendulums swing. The background gears are dimmer so the frame stands out.
- Checks pass.

## 2026-12-03 04:02 — Mechanus: clockwork look

- Mechanus (still hidden) now shows a machine hall of great brass and steel gears, girders, hanging lamps and a pressure gauge.
- Headings are geometric deco capitals over an engineered semi-condensed body. Cards are brushed steel with brass corner brackets and machined chamfers; buttons click down.
- Checks pass.

## 2026-12-03 03:58 — Astral Sea is back

- Astral Sea is offered in Settings again, now as the silver void with a silver cord frame.
- Check that the wide-set headings and light body text read well.
- Next: Mechanus.
- Checks pass.

## 2026-12-03 03:57 — Astral Sea: silver cord frame

- On wide screens, Astral Sea frames the page with a braided silver cord, four-pointed stars, ringed planets, a crescent moonlet, a comet, drifting rocks and an astrolabe on a floating isle.
- At full effects the painted nebula stays visible under shimmering currents, stars twinkle, the astrolabe turns and shooting stars cross the window.
- Checks pass.

## 2026-12-03 03:53 — Astral Sea: silver void look

- Astral Sea (still hidden) now shows a violet and indigo nebula with silver currents, drifting islands, a dead god's stone hand and constellations.
- Headings are wide classical capitals over an airy geometric body. Cards are dark glass edged in silver with a star at each corner, and the main button is polished silver.
- Checks pass.

## 2026-12-03 03:49 — Underdark is back

- Underdark is offered in Settings again, now as faerzress caverns with a dripstone and fungus frame.
- Check that the rounded body font stays comfortable on long spell text.
- Next: Astral Sea.
- Checks pass.

## 2026-12-03 03:49 — Underdark: dripstone and fungus frame

- On wide screens, Underdark frames the page with a dripstone column veined with faerzress, stalactites, a spider on its thread, a web, amethyst and glowing mushrooms.
- At full effects the painted cavern stays visible under pulsing faerzress light, glowing things breathe, the spider dangles and motes drift up.
- Checks pass.

## 2026-12-03 03:45 — Underdark: faerzress cavern look

- Underdark (still hidden) now shows a vast cavern veined with violet faerzress, a still lake, a hidden city's spires, amethyst crystals and glowing mushrooms.
- Headings are angular calligraphy; body text is a rounded sans. Cards are chipped stone with fungus light along the bottom, and the main button is a glowing crystal.
- Checks pass.

## 2026-12-03 03:40 — Shadowfell is back

- Shadowfell is offered in Settings again, now in ink and gloom with a raven and wraith frame.
- Check that HP, danger and spell types still stand out against the greys.
- Next: Underdark.
- Checks pass.

## 2026-12-03 03:40 — Shadowfell: raven and wraith frame

- On wide screens, Shadowfell frames the page with an ink-brushed dead trunk, ravens, hooded wraiths, cracked mirrors, grey feathers, an hourglass and withered lilies in the mist.
- At full effects fog now rolls over the painted scene instead of hiding it, wraiths drift, mirrors glint and feathers fall.
- Checks pass.

## 2026-12-03 03:34 — Shadowfell: ink and gloom look

- Shadowfell (still hidden) now shows a drained land of fog, leaning ruins, ink-drawn dead trees and crows under a pale lost sun.
- Headings use an old printed face and body text a book serif. Cards have gloom creeping in from their edges, and colour is kept for what matters.
- Checks pass.

## 2026-12-03 03:26 — Nine Hells is back

- Nine Hells is offered in Settings again, now as an infernal contract with a chain and contract frame.
- Check that the blackletter headings stay easy to read.
- Next: Shadowfell.
- Checks pass.

## 2026-12-03 03:25 — Nine Hells: chain and contract frame

- On wide screens, Nine Hells frames the page with hanging chains, signed contracts sealed in wax, glowing sigils, imps, and brass spikes on a fire grate.
- At full effects sigils turn and pulse, imps bob, cinders rise, and a huge summoning circle turns over spired citadels in the background.
- Checks pass.

## 2026-12-03 03:21 — Nine Hells: infernal contract look

- Nine Hells (still hidden) now shows the red wastes of Avernus under a faint summoning circle, with iron spires and hanging chains.
- Headings are Gothic blackletter signed in red ink; body text is a clerk's serif. Cards are brass-riveted plates with notched corners, and the main button presses down like a stamp.
- Checks pass.

## 2026-12-03 03:15 — Fire is back

- Elemental Plane of Fire is offered in Settings again, now as an obsidian forge with a basalt and lava frame.
- Check that long spell text stays comfortable in the condensed body font.
- Next: Nine Hells.
- Checks pass.

## 2026-12-03 03:14 — Fire: basalt and lava frame

- On wide screens, Fire frames the page with basalt columns split by lava, dripping lava, flames, fire salamanders, obsidian shards and braziers on cracked crust.
- At full effects flames dance, lava seams pulse and sparks shoot up the sides.
- Checks pass.

## 2026-12-03 03:09 — Fire: obsidian forge look

- Elemental Plane of Fire (still hidden while reworked) now has a painted forge of basalt columns and lava seams, heavy carved headings over a condensed body font, and chipped obsidian cards lit from below; the main action flares when pressed.
- Checks pass.

## 2026-12-03 03:05 — Icewind Dale is back

- Icewind Dale is in the theme picker again (Places), fully reworked: aurora valley, uncial headings, cut-ice cards with frost, birches, icicles and a wolf.
- Numbers in all reworked themes now stay full height, so HP and slot counts read clearly.
- Next: Elemental Plane of Fire.
- Checks pass.

## 2026-12-03 03:04 — Icewind Dale: birch and icicle frame

- On wide screens, Icewind Dale frames the page with birch trunks hung with icicles, snowy pine boughs, a snowy owl, snow crystals, a wolf and a glowing rune stone.
- At full effects crystals turn, runes pulse and big flakes drift down.
- Checks pass.

## 2026-12-03 03:01 — Icewind Dale: aurora and ice look

- Icewind Dale (still hidden while reworked) now has a painted aurora over snowy peaks and pines, carved uncial headings, and cut-ice cards with frost in their corners.
- Checks pass.

## 2026-12-03 02:57 — Feywild is back

- Feywild is in the theme picker again (Planes of existence), fully reworked: twilight glade, italic headings, leaf-shaped shimmering cards, wisteria, butterflies and fireflies.
- Nothing moves when Theme effects is Off. Next: Icewind Dale.
- Checks pass.

## 2026-12-03 02:55 — Feywild: wisteria and butterfly frame

- On wide screens, Feywild grows a twisting vine hung with wisteria, with butterflies, bluebells and glowing mushrooms in the ferns.
- At full effects the wisteria sways, wings beat, mushrooms breathe light and fireflies wander.
- Checks pass.

## 2026-12-03 02:53 — Feywild: twilight glade look

- Feywild (still hidden while reworked) now has a painted twilight glade with wisteria trees and glowing mushrooms, elegant italic headings over a soft rounded body font, and leaf-shaped cards with a shimmering edge.
- Checks pass.

## 2026-12-03 02:47 — Barovia is back

- Barovia is in the theme picker again (Places), fully reworked: castle and blood moon, gothic fonts, iron-framed cards, candles and bats.
- The moon sits high so it never shines behind text. Nothing moves when Theme effects is Off.
- Please try it on the spell list and say whether the book font reads well. Next: Feywild.
- Checks pass.

## 2026-12-03 02:45 — Barovia: iron and candle frame

- On wide screens, Barovia frames the page with wrought-iron bars, hanging lanterns, bare branches, crows, roses, gravestones and candles.
- At full effects the flames flicker, the lanterns swing and bats cross the sky now and then. The moving background now matches the still scene.
- Checks pass.

## 2026-12-03 02:41 — Barovia: gothic look

- Barovia (still hidden while reworked) now has a painted castle under a blood moon, blackletter headings over a book font, and scooped iron-framed cards with gilt corner filigree.
- Buttons glow like candlelight on hover; the main action is gilded.
- Checks pass.

## 2026-12-03 02:31 — Theme rework: groundwork

- Started reworking the 11 hidden themes, in this order: Barovia, Feywild, Icewind Dale, Fire, then the rest.
- The Bloom side frame now works for any theme, so each reworked theme can add its own margin art. Bloom looks the same as before.
- Checks pass.

## 2026-12-02 20:52 — Bloom themes: hand font everywhere, softer corners

- All text in Bloom Day and Bloom Night now uses the hand-drawn font with a soft pastel shadow, not only headings.
- Tall buttons and cards (like the theme picker) get soft rounded corners instead of a full pill, so text no longer touches the outline. Short buttons stay pill-shaped.
- In the theme picker, the other themes' previews show their own font and colours again.
- Please check dense screens (spells, combat) still read comfortably. Checks pass.

## 2026-12-02 14:34 — Bloom themes finished

- Bloom Day and Bloom Night are done: both checked on phone and desktop on the sheet, spells, combat and Compendium screens.
- Animations stay smooth on a computer, and nothing moves when Theme effects is Off.
- Please try the new look-and-feel checklist in Manual QA and say what you would change.
- Checks pass.

## 2026-12-02 14:22 — Bloom themes: garden frame

- On wide screens, Bloom now grows vines, flowers and grass down both side margins of Campaigns, Compendium, Reference and Settings.
- At full effects the flowers sway; petals drift down in Bloom Day and sparkles twinkle in Bloom Night.
- Phones and character screens have no spare margin, so they show no frame.
- Checks pass.

## 2026-12-02 14:14 — Bloom themes: flower art

- Drew a set of sticker flowers for the Bloom garden frame: daisy, pompom, star flower, eight-petal flower, leaf and vine.
- Nothing shows in the app yet. The next step puts them along the sides of wide screens.
- Checks pass.

## 2026-12-02 11:12 — Bloom themes: moving swirl background

- With full effects on, the Bloom swirls now drift and curl slowly. Moving the pointer leaves a soft glow, and tapping opens a gentle ring.
- With effects off or lite, you still see the same swirls as a still picture.
- Check that text stays easy to read while the swirls move, in both themes.
- Checks pass.

## 2026-12-02 11:07 — Bloom themes: hand-drawn title and headings

- The OmniDnD title and page headings in Bloom themes are now chunky outlined letters, like stickers. The title has a small gold sparkle.
- With full effects on, the title sways gently and the sparkle twinkles. Otherwise it stays still.
- Check that the big headings are easy to read on your phone in both themes.
- Checks pass.

## 2026-12-02 11:00 — Bloom themes: sticker buttons and cards

- In Bloom Day and Bloom Night, buttons and cards now have a thick outline and a small raised shadow, like stickers. Buttons sink a little when you press them.
- Buttons and rows inside a card stay thin, so busy screens stay calm. Spell rows sit on solid paper instead of over the swirls.
- Check that Combat and Spells still feel easy to scan on your phone.
- Checks pass.

## 2026-12-02 10:50 — Bloom Day and Bloom Night themes (first look)

- Two new themes in Settings → Theme, under Garden: Bloom Day (sunny cream with pastel swirls) and Bloom Night (deep plum with dusky swirls).
- Headings use a hand-drawn font. The outlined title, sticker-style buttons and the flower frame come next.
- Check the swirls behind the cards look soft, not busy, on your phone.
- Checks pass.

## 2026-11-30 15:48 — Infusions in the Compendium

- New Infusions tab in the Compendium, grouped by Artificer level. Each page shows the minimum level, what item it goes on, and whether it needs attunement.
- Replicate Magic Item recipes link to the magic item they make, and that item's page links back to the recipe.
- The common-item Replicate pick is now called "Common item" in the picker too. Find "infusion" or "homunculus" to jump to the tab.
- Checks pass.

## 2026-11-30 15:17 — Clearer Verify messages

- Each Verify finding now says what is wrong, names the skills or items involved, and ends with a "Fix:" step that tells you where to change it.
- Extra Expertise now lists the skills, for example "Insight has Expertise, but no class you have gives it".
- Fixed: you could not untick Expertise on a skill that came from a race trait or feature (for example a cleric's Insight). The box is no longer locked.
- Checks pass.

## 2026-11-30 14:55 — Trace where expertise comes from

- Tapping a skill now shows where its expertise comes from: the feature, the Bard or Rogue class, or "entered by hand, no class grants it".
- A party member's View only sheet has a Verify character button. It lists rule problems but cannot change anything.
- View only sheets show weapon and tool names (Battleaxe, Brewer's Supplies) instead of internal ids.
- Checks pass.

## 2026-11-29 12:30 — Conditions and effects, finished

- The Compendium now has a Conditions tab with a page for each condition and common effect: what it does, how it ends, and what removes it.
- Effect names in spell cards, Compendium text, monster stat blocks and on Home are underlined. Tap one to read its page.
- Please look at the underlines in all three themes and on a phone.
- Checks pass.

## 2026-11-29 12:20 — Conditions and effects: Home links

- On Home, condition names and active effects like Bless or Shield of Faith are now links to their effect page.
- Exhaustion is a link too. Nothing about your character changes when you open one.
- Effects you typed yourself stay plain text.
- Checks pass.

## 2026-11-29 12:17 — Conditions and effects: linked names

- Effect names like restrained, prone or charmed are now underlined in spell cards, Compendium text and monster stat blocks.
- Tap one to read what it does and how it ends. Close the sheet to return to the spell.
- Only the first mention in a card is underlined. In the Compendium the page opens in place.
- Checks pass.

## 2026-11-29 12:09 — Conditions and effects: Compendium tab

- The Compendium has a Conditions tab with all 43 effects. Filter by Harmful, Helpful or Mixed.
- Each page says what the effect does, how it ends, which spells remove it and which spells cause it.
- Conditions and effects also show up in Find. Underlined names inside spell text come next.
- Checks pass.

## 2026-11-29 12:03 — Conditions and effects: data

- 43 conditions and effects now exist as data: the 15 conditions, combat states like Dodging and Dying, and spell effects like Hasted.
- Each says how it ends and what removes it. Nothing shows in the Compendium yet; that comes next.
- Checks pass.

## 2026-11-29 11:56 — Plans: conditions and effects, DM tools later

- Next up is M51: a Conditions tab in the Compendium with harmful and helpful effects, how each ends, and what removes it.
- Effect names in spell and monster text will be underlined and open that page.
- DM tools are now written as milestones M52–M55, to start only when you say so.
- Checks pass.

## 2026-11-28 15:49 — DM tools research written down

- New research note on DM tools: free and open-source tools that exist, what maps, tokens and sound would cost in storage and speed, and suggested phases.
- Your answers are in: table play with the map on a TV and players on phones, DM screens for laptop and tablet, cloud first with an end-of-campaign export and clear, 0 USD.
- Nothing is built yet. Two questions are open: whether fog on phones only needs to stop casual peeking, and whether a card on file is acceptable for extra storage.
- Checks pass.

## 2026-11-26 22:31 — Alignment as a 3×3 grid

- New character now shows alignment as a 3×3 grid: Lawful to Chaotic across, Good to Evil down. Tap a cell to pick it.
- Alignment stays optional: "Clear alignment" removes a pick. The sheet editor still takes free text.
- Checks pass.

## 2026-11-26 21:49 — Cleaner monster pack text

- Rebuild your monster pack to get the fixes: lost actions, cut trait names, glued words and misread spell save DCs are repaired, and no creature in the pack is flagged any more.
- Creatures with several forms, such as the yuan-ti malison, name each action after its form. Junk lines are gone from lore such as the Shrieker's.
- If the reader loses text in a future pack, that creature shows "Check against the book".
- Some lore still holds stray stat lines; these wait for the page review (Q56). Checks pass.

## 2026-11-26 11:47 — Click to pin works

- "Click to pin" at the bottom of a hover preview is now a real button. Clicking it pins the details in the side panel.
- Clicking the row itself still pins too, and Enter still pins from the keyboard.
- Closing the pinned details puts focus back on the row you opened.
- Checks pass.

## 2026-11-26 11:37 — Monsters in the Compendium: done

- Monsters in the Compendium are finished. The Monsters tab works on phones and computers, in light and dark themes, with the full pack loaded.
- Inside a campaign the list follows the campaign's monster books; "Show all books" shows the rest.
- A wrong file in Settings > Monster pack gives a clear message and leaves your current pack alone.
- Still to do: 289 monster details need a check against the printed page (see the review list). New manual checks are in MANUAL_QA. Checks pass.

## 2026-11-26 11:05 — Monsters tab in the Compendium

- The Compendium has a Monsters tab. Search by name and filter by challenge, type, size, book, legendary or NPC; sort by name or challenge.
- Opening a monster shows its stat block, every book and page it appears in, and the lore from your pack. Inside a character with the encounter tracker running, "Add to encounter" puts it straight into the fight.
- Without a pack you see the free SRD monsters and a link to import yours in Settings.
- Please check: a few pack monsters with a damaged type line sit under "Other" for now. Checks pass.

## 2026-11-26 10:43 — Monster pack import

- Settings has a new Monster pack section. Import the pack file made from your own monster books, see how many monsters each book adds, or remove it.
- The pack stays on this device. It is never synced, shared or put in backups.
- Campaign setup now lists Volo's, Mordenkainen's Tome of Foes and Monsters of the Multiverse. The encounter tracker only offers monsters from books the campaign uses; the Monster Manual is always on.
- Checks pass.

## 2026-11-26 10:11 — Monster books: review queue set aside

- Monster checks are closed for now. Every indexed creature has a stat block.
- 289 findings still need someone to read the printed page, mostly lost size and type lines. They are listed in the private review pages.
- Until those are checked, a creature with flagged stats will be marked "Check against the book" in the app.
- Checks pass.

## 2026-11-25 03:22 — Monster books: stat checks and review

- Check stat blocks from all four books for missing fields and numbers that disagree.
- Open a private review page to compare flagged entries with their printed pages.
- Every indexed stat block is accounted for. Required fields still need review before T3 passes.

## 2026-11-25 02:35 — Monster books: stat blocks and lore

- Second step of monsters in the Compendium: the script now turns the extracted text into full stat blocks, with names, lore and the family each creature belongs to.
- On the Monster Manual it matches the free SRD data on 98% of the fields it reads. Damaged or merged blocks are flagged for the review step.
- Nothing changes in the app yet. Next: check every block with stat math and clear the review list. Checks pass.

## 2026-11-25 00:52 — Monster books: text extraction

- First step of monsters in the Compendium: a script reads the four monster book PDFs and saves their text in reading order, on this computer only.
- It also lists the creatures each book's index names, so the next step can check that no stat block is missed.
- Nothing changes in the app yet. Next: turn the text into stat blocks. Checks pass.

## 2026-11-24 13:56 — Character viewing links

- Share a character from its Sheet or its card, including on the Bench.
- Open a link without signing in to read the sheet, spells, equipment, features and companions.
- Update the published copy or revoke its link. Checks pass.

## 2026-11-24 13:14 — Verify character

- Open Verify character on the Sheet to review saved stats, choices, spells and resources.
- See what is missing, above a limit or needs a ruling, then open the relevant screen.
- Try an older save with extra proficiencies. The report shows what the base list and saved features contribute. Checks pass.

## 2026-11-23 13:53 — Party reader ready for review

- Browse another member’s character on phone or desktop, including its cached details offline.
- Open details update when the shared character syncs. A removed character takes you back to the Party page.
- Check the viewer with two accounts when a test campaign is available. Checks pass.

## 2026-11-23 13:44 — Party features and companions

- Open a feature to read what it does, how many uses remain and when it recharges.
- Open a companion for its HP, attacks, traits, action costs and remaining time. Checks pass.

## 2026-11-23 13:41 — Party inventory

- Search a teammate’s equipment, including depleted items and gear inside bags.
- Open any item for its rules, weapon properties and the charges on that particular copy. Checks pass.

## 2026-11-23 13:39 — Party spellbook

- See regular spell slots, Pact Magic and free casts on a teammate’s Spells page.
- Search and open spells for their rules and casting details, including spells in an unprepared Wizard spellbook. Checks pass.

## 2026-11-23 13:36 — Compact party character sheet

- Open a teammate’s character to see its portrait, HP, AC and a compact read-only Sheet.
- Use Find to jump between sections. Open an attack to see its details on phone or desktop. Checks pass.

## 2026-11-23 13:12 — Party character viewer plan

- Review the phone and desktop layouts for viewing a fellow campaign member’s character.
- Check the proposed spell slots, item and spell descriptions, and companion stat blocks. Checks pass.

## 2026-11-23 12:58 — Took a hit design preview

- Try the combat mockup to enter mixed damage, preview HP and record a concentration save or condition.
- Compare the phone and desktop layouts and review the flow before implementation. Checks pass.

## 2026-11-23 12:57 — Creation cards verified

- Checked icon readability, keyboard selection and the draft flow on phone and desktop.
- Artificer stayed available when changing Point Buy to Rolled on Cloudflare and in local checks of old and new campaign records. Checks pass.

## 2026-11-23 12:56 — Creation progress and review

- Back and Next stay within reach while you scroll through creation choices.
- Check the current step and review the class icon and subclass before saving. Checks pass.

## 2026-11-23 12:46 — Searchable origin cards

- Pick a race or background from cards with icons. Search by name while keeping your current choice visible.
- Check that the skills, languages and origin choices still appear after picking. Checks pass.

## 2026-11-23 12:44 — Subclass selection cards

- Choose a subclass using the same cards during creation, Level up or To do.
- Check the class symbol, each subclass’s own icon and the Decide later option. Checks pass.

## 2026-11-23 12:40 — Class selection cards

- Pick a class from icon cards in Step by step or One page. Arrow keys move between choices.
- Check that a draft keeps its selection and that enabled campaign books still control which classes appear. Checks pass.

## 2026-11-23 12:36 — Class and subclass icons

- Look for the Paladin hammer and shield, Barbarian axe, Monk fist, Ranger bow, Rogue dagger and Wizard spellbook.
- Compendium subclasses show distinct motifs. Uploaded portraits and The Fool’s artwork take priority on character screens. Checks pass.

## 2026-11-23 12:33 — Creation card mockups

- Compare all 13 class icons at the two sizes used in the app.
- Review the proposed class and subclass cards on phone and desktop in the design guide. Checks pass.

## 2026-11-23 12:31 — Homunculus Servant

- Infuse a gem or crystal to create a Homunculus with stats calculated from your Artificer.
- Manage its HP and spend a bonus action to command it from Companions. Check that its infusion slot frees when it is destroyed. Checks pass.

## 2026-11-23 12:25 — Artificer replica items

- Apply learned Replicate Magic Item recipes to mundane gear. Each replica uses an active infusion slot.
- Check that ending Bag of Holding returns the base bag and moves its contents to Carried. Checks pass.

## 2026-11-23 12:20 — Guardian and Infiltrator Arcane Armor

- Configure an Armorer’s suit in Features and change its model during a rest.
- Check the new attack in Combat, plus Defensive Field for Guardian or movement and Stealth for Infiltrator. Checks pass.

## 2026-11-23 12:14 — Alchemist Experimental Elixirs

- Roll elixirs during Long Rest or brew a chosen elixir with a spell slot.
- Drink an elixir from Features or Inventory. Check its effect and the temporary HP from Restorative Reagents. Checks pass.

## 2026-11-23 03:17 — Artificer stored spells and Arcane Firearm

- Artificer 11 can store a spell in a weapon or focus from Features or the long-rest review.
- Use the stored spell without a slot. The app tracks your action and concentration when you hold the item.
- Artillerist can mark a wand, staff or rod and choose it when casting. Check for the extra damage die. Checks pass.

## 2026-11-23 03:10 — Monk Dedicated Weapon

- Enable Tasha’s Optional Class Features and choose a proficient weapon during a Monk’s rest.
- Check the weapon’s attack and damage in Combat. The choice stays until you designate another weapon. Checks pass.

## 2026-11-23 03:05 — Divine Soul, psionic dice and spell schools

- Divine Soul can choose an affinity spell in To do and replace it with a Cleric spell when leveling.
- Psi Warrior and Soulknife can spend their own dice and recover one through their bonus action.
- Eldritch Knight and Arcane Trickster show their outside-school spell allowance. Check that earlier picks stay saved. Checks pass.

## 2026-11-23 02:59 — Bladesong and Champion weapon rolls

- Use Bladesong to see the active AC, movement and concentration bonuses. Roll Acrobatics with advantage while the song lasts.
- Check that the song ends when you equip a shield, make a two-handed weapon attack, become incapacitated or run out of time.
- Champion weapon rolls show their expanded critical range. Checks pass.

## 2026-11-23 02:54 — Wizard spellbook choices and Star Map

- A Wizard with Cantrip Formulas can replace one cantrip during Long Rest.
- Spell Mastery and Signature Spells use spells from your spellbook. Review the free cast option on the spell’s normal row.
- Stars Druid can cast Guiding Bolt from Star Map or spend a spell slot. Both choices use the same spell row. Checks pass.

## 2026-11-23 02:46 — Magical Secrets, Mystic Arcanum and Arcane Recovery

- Lore Bard can choose two bonus spells at level 6 in To do. Regular Magical Secrets reserve picks at Bard levels 10, 14 and 18.
- Warlock picks one Mystic Arcanum spell at each unlocked tier and casts each once per long rest.
- Wizard can choose which expended slots to restore in Short Rest. Check the recovery budget and Undo. Checks pass.

## 2026-11-23 01:19 — 2014 class rules audit

- Look for Bladesinging, Circle of Dreams, Circle of the Shepherd, Druid Grove and Find Greater Steed.
- Rune Knights can pick runes, Arcane Archers can pick shots, and Pact of the Tome offers its three cantrips.
- Enable Tasha’s Optional Class Features to try the expanded spell lists and eligible cantrip swaps at level-up.
- Check the class audit for features that still need manual tracking. Checks pass.

## 2026-11-22 18:45 — Artificer rules audit

- Look for Thorn Whip, Skywrite and six other restored Artificer spells. You can swap one Artificer cantrip when leveling up.
- Battle Ready can use INT with magic weapons. Tool Expertise and several Alchemist and Battle Smith uses now show on the sheet.
- Spell casting shows the Artificer focus requirement. See the audit for features still tracked at the table. Checks pass.

## 2026-11-22 18:30 — Vortex Warp from Strixhaven

- Enable Strixhaven in Campaign settings to use Vortex Warp, a level 2 spell for Artificers, Sorcerers and Wizards.
- For an Artificer at level 5 or higher, check Spells → Manage. Checks pass.

## 2026-11-22 18:28 — Add items directly to magic containers

- Open Put in… on a Bag of Holding, Handy Haversack or Portable Hole. Add a catalogue item or create a custom item with the container selected.
- Try adding water by the liter or record borrowed gear in Notes. The container fill updates and Undo removes the added record. Checks pass.

## 2026-11-22 11:05 — Learn and replace Artificer infusions

- Check how many choices are open and see already-known infusions like Enhanced Weapon in the same list.
- Learn from both lists during Level up or in To do. Replicate Magic Item also lists eligible common items from your campaign books.
- Replace one known infusion when gaining an Artificer level. Its tracked item infusion ends and Undo restores it. Checks pass.

## 2026-11-22 10:20 — Group Artificer infusion choices

- Pick standard infusions or choose a specific item under Replicate Magic Item.
- Each selected recipe uses one Infusions Known slot. The picker and rest review show both groups. Checks pass.

## 2026-11-22 10:14 — Prepare spells while leveling up

- Fill open preparation slots during Level up or later under Spells → Manage.
- Check Artillerist at level 5. Scorching Ray and Shatter are always prepared and use none of your preparation slots.
- Battle Smith now gains Warding Bond at level 5. Checks pass.

## 2026-11-22 10:13 — Find Rhythm-Maker’s Drum

- Search Equipment for “Rhythm-Maker’s Drum” or “rhythm makers drum” to find all three variants.
- Open the +1 drum to check its Uncommon tier and Bard attunement. Checks pass.

## 2026-11-22 09:38 — Xanathar’s and Tasha’s magic items

- Browse both books’ magic-item lists in Equipment, with rarity variants and links to the book entries.
- Try searching for Clockwork Amulet, Moon Sickle or Spellwrought Tattoo. Items show their attunement requirements and applicable base gear. Checks pass.

## 2026-11-22 09:17 — Amulet of the Devout

- Find the +1, +2 and +3 Amulets of the Devout under Equipment in Compendium.
- Each shows its rarity, attunement requirement and extra Channel Divinity use. Checks pass.

## 2026-11-22 04:05 — Compendium redesign

- Check damage, range, properties and armor stats on equipment. Preview the base of a magic item such as Flame Tongue.
- Equipment and Feats have recognizable art or icons. Rarity colors match across filters, results and details.
- Browse all seven tabs with clearer details, compact filters and a taller phone sheet. Checks pass.

## 2026-11-22 03:34 — Compendium redesign plan

- The plan spells out what equipment details will show, using Trident of Fish Command as the first example.
- Review the proposed item art, feat icons, rarity colors and layouts before implementation. Checks pass.

## 2026-11-22 03:13 — Scroll the full spell review

- The casting class, search and spell lists scroll together. Undo and Done stay visible.
- Choose Replace to bring the search box back into view and type a spell name. Checks pass.

## 2026-11-22 03:10 — More room to prepare spells after a long rest

- On desktop, Manage spells opens wider and shows selected and available spells side by side.
- Scroll the spell list with Undo and Done still in view. Checks pass.

## 2026-11-22 02:48 — Artificer infusion recipes

- Choose from 49 named Replicate Magic Item recipes as your Artificer reaches levels 2, 6, 10 and 14.
- In To do, search available recipes and expand Already known to see past picks. Each named recipe takes one slot.
- Resistant Armor now supports force and psychic damage. Checks pass.

## 2026-11-21 19:57 — Complete missing fighting style and subclass choices

- Blessed Warrior and Druidic Warrior now let you choose two cantrips in To do. Champion gets its second style, and Archery adds its attack bonus.
- Glory's Inspiring Smite and Conquest's Guided Strike appear in Combat. Twilight Sanctuary spends Channel Divinity, and Cleric/Paladin multiclass characters share one pool.
- Land Druids can pick a terrain, Arcane Tricksters get Mage Hand, and Swords Bards can pick their style. Check your choices in To do.
- Warlock patrons and Divine Soul have expanded spell choices. Checks pass.

## 2026-11-21 18:46 — Phone navigation and cleanup finished

- All of M44 is done: six-button phone bar, grouped More menu, hidden Game Clock, tidier Details, compact spell filters and magic containers.
- Please try the checklist in the manual QA list on your phone, in a light and a dark theme.
- Checks pass.

## 2026-11-21 18:11 — Magic containers and item units

- Bag of Holding, Handy Haversack and Portable Hole show how full they are, with a Put in… button to move items inside.
- Items inside them no longer count toward carried weight; the weight breakdown lists them separately.
- Overfilling one, or putting one magic bag inside another, warns you and asks you to check with your DM. Nothing is destroyed automatically.
- Custom items can have a unit (for example "liter of water"); weight is then per unit.
- Checks pass.

## 2026-11-21 17:57 — Compact spell filters and Sort

- The spellbook top now has one row: search, a Filter button and a Sort menu.
- Filter opens a panel (a sheet on phones). Active filters show as small chips you can tap to remove.
- Sort by Name, School or Castable shows one list with slot pips above it; Level keeps the old sections.
- Checks pass.

## 2026-11-21 17:43 — No empty Details button on phones

- The panel button next to Find is gone on phones and tablets. Tap a spell, resource or action to open its details.
- On wide screens the button stays, and an empty panel now explains what to click.
- Checks pass.

## 2026-11-21 17:40 — Game clock hidden by default

- The Game clock card no longer sits at the top of Home and Explore, so resources show sooner on phones.
- Turn it back on in Settings → Game clock → Show game clock (per device).
- Rests, spell durations and the log still keep time either way.
- Checks pass.

## 2026-11-21 17:36 — Tidier More menu and sidebar

- More and the desktop sidebar now show main screens first (Features, Companions, Explore), then a line, then Journal, Reference and Settings.
- Inventory moved up next to Combat in the sidebar.
- Checks pass.

## 2026-11-21 17:32 — Sheet in the phone bar

- The phone bar now has six buttons: Home, Sheet, Spells, Inv, Combat and More.
- More stays highlighted while you are on one of its screens, such as Journal.
- Check the labels are readable on your phone.
- Checks pass.

## 2026-11-21 17:27 — Bench for spare characters

- On Campaigns, **Move** a character to the **Bench** to keep it out of every campaign. The Bench is always last, stays on this device and is never shared.
- Move a character from the Bench into any campaign when you need it. Undo management works.
- Find "bench" or "archive" to get there.
- Checks pass.

## 2026-11-21 17:23 — Update now banner

- When a new version is out, a banner says so with **Update now**. Before, phones that kept the app open could stay on an old version for days.
- The app checks when it opens, when you switch back to it, and every 30 minutes. It never reloads on its own.
- Friends on an old version see the banner once their device loads this version; closing the app fully and reopening it once gets them there.
- Checks pass.

## 2026-11-21 16:02 — Compendium finished

- The Compendium is complete: spells, classes, subclasses, races, backgrounds, feats and equipment, with equipment grouped by tier (Mundane, Common, Uncommon, Rare and up) and filtered by type (weapons, armor, wondrous items and more).
- The Compendium reads offline once the app has loaded.
- Please try it on your phone and check the list in Manual QA for M45.
- Checks pass.

## 2026-11-21 15:56 — Plan this

- Inside a character, every compendium entry has a **Plan this** button. It adds the entry to a new **Plans** tab in the Journal.
- Plans are reminders only: nothing is learned, prepared or bought. Remove a plan from the Journal or tap **Planned** again; Undo works too.
- Find "plans" or "wishlist" to jump straight to the tab.
- Checks pass.

## 2026-11-21 15:50 — Compendium details

- Each Compendium entry now shows its key facts: hit die, saves and features by level for classes; casting time, range, components, duration and class lists for spells; prerequisites for feats; damage, AC, cost and weight for equipment.
- Classes list their subclasses, and subclasses list their always-prepared spells. Tap one to open it.
- Opened from a character, the Compendium shows only your campaign's books. Tick **Show all books** to see everything.
- Checks pass.

## 2026-11-21 15:41 — Compendium screen

- New **Compendium** screen: open it from the book icon in the top bar, from Reference, or search Find for "library".
- Tabs for spells, classes, subclasses, races, backgrounds, feats and equipment, with search and filters. Equipment filters by tier and type; spells by level, school and class.
- Tap an entry to read it in a sheet on phones or a side panel on desktop. Back closes it and keeps your filters.
- Checks pass.

## 2026-11-21 15:32 — Compendium groundwork

- Started the Compendium: a read-only library of spells, classes, subclasses, races, backgrounds, feats and equipment.
- Equipment sorts by tier (mundane, common, uncommon, rare, very rare, legendary, artifact) and by type (weapons, armor, gear, tools, potions, rings, wands, wondrous items and more).
- Nothing to see on screen yet; the Compendium screen comes next.
- Checks pass.

## 2026-11-19 11:58 — One Share button on the campaign card

- Each campaign card on Campaigns now has a **Share** button next to Campaign settings. It shares the campaign and gives one invite link to copy.
- The two invite buttons that did the same thing are now one: **Copy invite link**.
- Campaign settings → Party keeps members, the DM seat, join requests and Leave.
- Checks pass.

## 2026-11-19 11:14 — Export without history, class icons

- Export now asks: with or without the history log. Each choice shows the file size. A file without history keeps current HP and resources but has nothing to undo.
- The "not saved a backup file yet" banner is gone from Campaigns. Settings → Backups still shows it.
- Characters without a picture now show their class icon (lyre for bards, holy symbol for clerics, and so on) instead of a diamond. Check the icons look right to you.
- Checks pass.

## 2026-11-19 02:46 — Profile screen and pictures

- A round picture button in the top bar opens your new Profile: picture, display name, password, sync and sign-out now live there. Settings links to it.
- Choose a picture or take a photo; the app crops it to a small square. Without one you get a plain mask.
- Party member lists and the DM seat show each player's picture.
- Run `20261119140000_profile_avatars.sql` in the Supabase SQL Editor before saving pictures. Checks pass.

## 2026-11-19 02:27 — Unique display names

- Creating an account now asks for a display name. It says "Available" or "That name is taken" while you type; names are 3 to 24 characters.
- Signed-in accounts with no name, or a name that no longer fits, get a prompt to choose one. Only saving a name or signing out closes it.
- Run `20261119130000_display_names.sql` in the Supabase SQL Editor. If two accounts already share a name, it stops and lists them; ask those players to rename, then run it again.
- Checks pass.

## 2026-11-19 02:17 — Choose the DM seat

- When joining from an invite, choose Player or DM. If someone already holds the DM seat, DM is locked and shows who holds it.
- Party screens and shared campaign cards show who is DM. Any member can take an empty seat, and the DM can step down.
- Run the new `supabase/migrations/20261119120000_dm_seat.sql` in the Supabase SQL Editor. Until then, joining works as a player only.
- Checks pass.

## 2026-11-19 02:06 — Copy or move characters between campaigns

- On Campaigns, each of your characters now has Move. Copy also lets you pick which campaign the copy goes into.
- The Party screen has an Add my character button to copy or move one of your characters in.
- The app warns when the new campaign's books or rules do not allow some of the character's choices; they stay until you replace them. Moving out of a shared campaign removes it for members after sync.
- Checks pass. One older Find check ("long rest") already failed before this change.

## 2026-11-19 01:50 — Choose which characters a campaign shows

- After joining, a new Bring a character step lists your characters. Copy one, move one, or create a new one there. Nothing joins until you pick.
- Requests by campaign ID no longer ask for a character up front.
- Sharing a campaign now lists your characters in it. Untick any you want kept private; they move to a "(private)" copy of the campaign with the same rules.
- Checks pass.

## 2026-11-19 01:35 — Found why characters were pushed into campaigns

- Joining a campaign never uploads your characters, whether or not you have any. That part works.
- Sharing a campaign shows every character already in it to all members, without asking first. The same happens when the owner's other device has its own sample characters under the old fixed campaign ID.
- Next: joining and sharing will list your characters and ask which ones to bring.
- Checks pass.

## 2026-11-19 01:31 — One clear save and sync status

- The bar now shows one status instead of "Saved locally" plus a sync chip: "Synced", "Saved on this device, syncing soon", "Sync paused: choose versions", or "Not signed in: only on this device" with a Sign in link.
- When sync pauses, Choose opens Settings at a highlighted Sync choices box that says why, shows when each copy changed, and what each option keeps.
- Without an account the status reads "Saved on this device", so a phone never looks synced when it is not.
- Checks pass.

## 2026-11-19 01:11 — Sample character no longer clashes across devices

- "Try the sample character" on the Campaigns screen now makes a new campaign and character each time, so two devices or two friends on the same account no longer fight over one copy in sync.
- Samples you already have keep their data and history.
- Checks pass.

## 2026-11-19 01:05 — Clearer account errors

- Signup, sign-in and Forgot password now say what went wrong in plain words, such as "too many emails in the last hour" or "email or password is not right".
- The hosting guide now says to turn **Confirm email** off, so friends are signed in right after creating an account. Do this in the Supabase dashboard: Authentication → Sign In / Providers → Email.
- Accounts made earlier and never confirmed still cannot sign in; the guide shows how to confirm them.
- Checks pass.

## 2026-11-19 00:54 — Plan for phone layout cleanup and a new Combat direction

- New plan (M44): Sheet moves into the phone bar, More is grouped into main and secondary screens, the Game Clock is hidden behind a Settings switch, the empty Details button goes, and spell filters fold into one Filter button with Sort.
- Bag of Holding and similar bags will hold items without adding weight, with capacity warnings and custom items such as liters of water.
- Email confirmation is being turned off so friends can sign up; "Saved locally" will be replaced by a status that says whether the character is synced.
- Combat around "I got hit" is sketched for later (M46) and needs your design review first. Checks pass.

## 2026-11-19 00:33 — Plan for friend-testing fixes and a Compendium

- New plan (M43) covers signup that is blocked by the email limit, required unique display names, a Profile button with an avatar, a sync chip that explains itself, and joining shared campaigns with an explicit Copy or Move and one DM seat.
- A Compendium (M45) for browsing spells, classes, subclasses, races, backgrounds and feats is planned after the icon work.
- Class icons in the plan now use a warhammer and shield for Paladin, a bow for Ranger, a dagger for Rogue and a flute for Bard.
- Nothing is built yet. To fix signup now, choose custom email or turn off email confirmation in Supabase (see Q50). Checks pass.

## 2026-11-18 23:19 — Retry loading picks up app updates

- If the app is stuck on "Local storage unavailable", Retry loading now switches to a newer app version first, then loads again.
- Damaged workspace Undo history with repeated steps no longer locks the app either.
- Phones still on the old version need the app fully closed and opened again once to get this fix.
- Checks pass.

## 2026-11-18 23:06 — App no longer locks on damaged Undo history

- Fixed "Local storage unavailable — Saved management undo history is invalid". The app now opens and keeps every character.
- Long rests save and back up again.
- Workspace Undo (adding, copying or deleting characters, campaign and settings changes) starts fresh when its old history was damaged. Character Undo is not affected.
- Checks pass.

## 2026-11-18 01:14 — Choose companion forms and compute summon stats

- Choose Flamethrower, Force Ballista or Protector when adding a cannon, with size and legs. Activation, two-cannon commands and detonation can be undone.
- Spell summons now have their own forms and compute upcast stats. Older records offer Edit → Configure companion form without restoring HP or resetting their timer.
- Added Chain familiars, Find Steed forms and eligible SRD Ranger beasts; corrected Ranger and Steel Defender values. Check these choices; creation costs still use Features/Spells. Checks pass.

## 2026-11-18 00:32 — Plan creation cards and recognizable icons

- Planned class, subclass, race and background cards, starting with icon and layout mockups. Paladin's proposed symbol is a shield and sword; implementation is still pending.
- Hosting guidance now points to the existing Cloudflare site and Supabase setup. The Artificer investigation records the private campaign and immediate Rolled switch; campaign data is still needed. Checks pass.

## 2026-11-17 15:55 — Put desktop combat statistics first

- On desktop, the Sheet now starts with Combat Statistics below its title and section buttons.
- Phone and tablet section order stays the same. Check that HP, AC and weapon attacks are easy to find. Checks pass.

## 2026-11-17 15:51 — Check known infusion limits

- Infusion choices now follow your Artificer level. At level 2, choose four known infusions; later-level options stay unavailable until eligible.
- Creation and level-up also enforce the known limit. Existing saved choices stay intact; check learning, reload and Undo. Checks pass.

## 2026-11-17 15:30 — Assign Artificer equipment infusions

- Choose eligible inventory items for known infusions after a long rest, or review them from Features and Inventory. Bonuses update automatically; changes survive reload and Undo.
- Infusions persist between rests. Required attunement and the active limit are checked; replacing the oldest asks for confirmation.
- Rolled scores keep Artificer available when Tasha’s class options are enabled. Replicas, Homunculus, special effects and Armorer’s extra slots still need table tracking. Checks pass.

## 2026-11-17 14:37 — Fix campaign join database update

- The campaign join approval update now runs successfully.
- Copy the updated migration into Supabase SQL Editor and run the full file again. Checks pass.

## 2026-11-17 14:12 — Campaign sharing and join requests

- Share an invite link or request access with a campaign ID; the owner or DM approves requests.
- Bring an existing character as a copy, keeping the original. Other players open a separate view-only reader; journals stay private.
- Apply the new database migration, then check sharing with two accounts on phone and desktop. Checks pass.

## 2026-11-17 10:48 — Protect expertise when changing saved skills

- Changing a saved proficiency now explains when existing expertise still needs it. Change that expertise pick first, then replace the skill.
- Other sources of the same proficiency still count; saved picks are never removed automatically. Check the message and Undo when changing your choices. Checks pass.

## 2026-11-17 10:48 — Keep Steady Aim through Dash

- Steady Aim now keeps speed at zero for the turn, even after Dash or a reload, without recording movement you did not take.
- Check the movement display, End Turn and Undo on your rogue. Checks pass.

## 2026-11-17 10:47 — Finish multiclass improvements after taking a feat

- To do now offers the remaining ability improvement on the class that earned it, even after another class took a feat.
- Check a multiclass character's remaining choices and Undo. Checks pass.

## 2026-11-17 10:23 — Class armor proficiency fix

- Characters made with a blank build no longer lose their class armor and weapon proficiencies. A cleric in scale mail no longer gets the "No proficiency" warning.
- Existing characters are fixed automatically with no re-import needed.
- Check: a multiclass character gets full armor from their first class and only the multiclass armor from later classes.
- Checks pass.

## 2026-11-17 10:11 — Change saved picks

- To do now has a "Saved choices" list. It shows the spells and proficiencies you already picked for feats and traits, such as Fey Touched, Magic Initiate or Skill Versatility, and each one has a Change button.
- Feature cards with saved picks have a "Change picks" link that opens the right form in To do.
- Check: change a pick, then confirm the sheet and Spellbook show the new choice.
- Checks pass.

## 2026-11-17 02:03 — Divine Strike, Potent Spellcasting, Empowered Evocation

- Clerics with Divine Strike see the extra damage on every weapon attack, marked once per turn. War uses the weapon's type; Nature lists cold, fire or lightning.
- Potent Spellcasting (cleric cantrips) and Empowered Evocation (wizard evocation spells) now show their bonus when you cast.
- Spells without damage dice in the app, like Magic Missile, show no bonus yet.
- Checks pass.

## 2026-11-17 01:58 — Dual Wielder and Soul of Artifice bonuses

- Dual Wielder now adds +1 AC when two melee weapons are equipped and no shield is.
- An artificer at level 20 gets +1 to every saving throw for each attuned item (Soul of Artifice).
- Tap AC or a save to see where the bonus comes from.
- Checks pass.

## 2026-11-17 01:51 — Reminders for passive class features

- The sheet now shows Danger Sense and Evasion under your DEX save, Feral Instinct beside initiative, and Reliable Talent under skills.
- Aura of Courage lists you as immune to frightened, and marking yourself frightened warns you (unless you are unconscious).
- These are reminders only; roll and apply results yourself.
- Checks pass.

## 2026-11-17 01:45 — Healer and Inspiring Leader buttons

- Healer now has a Use button that shows d6 + 4 plus the target's Hit Dice, and warns if you carry no healer's kit.
- Inspiring Leader's Use button gives you level + CHA temporary HP; if you already have more, you keep yours.
- Healer's kit uses are not counted, so track them yourself.
- Checks pass.

## 2026-11-17 01:38 — Ritual Caster rituals

- Ritual Caster now asks in To do for a class and two level 1 ritual spells from its list.
- The Spellbook lists them under Ritual Caster; they cast only as rituals, with no slot used.
- Rituals you copy into the book later are not tracked yet, so note them yourself.
- Checks pass.

## 2026-11-17 01:33 — Feat picks for styles, invocations and elements

- Fighting Initiate, Eldritch Adept and Elemental Adept now ask for their pick in To do.
- A fighter with Fighting Initiate gets two different styles; a warlock with Eldritch Adept gets one extra invocation.
- Elemental Adept spells of your chosen type say they ignore resistance and count 1s as 2s. The app does not check invocation prerequisites, so check them yourself.
- Checks pass.

## 2026-11-17 01:26 — Prodigy and Skill Expert picks

- Prodigy now asks in To do for one skill, one tool, one language and one expertise.
- The expertise can be the skill you just picked in the same form.
- Skill Expert also asks for its expertise pick, next to its skill and ability increase.
- Checks pass.

## 2026-11-17 01:21 — Tasha class options you can use

- Rangers can use Favored Foe from Features: it spends a use, shows the bonus die and ends concentration on a spell.
- Rogues get Steady Aim as a bonus action. It warns if you already moved and sets your speed to 0 for the turn.
- Clerics and paladins can use Harness Divine Power. It spends Channel Divinity and gives back your highest allowed expended slot. Monks can use Quickened Healing for 2 ki; roll the shown die and add the healing yourself.
- Checks pass.

## 2026-11-17 01:09 — Great Weapon Master and Sharpshooter

- With Great Weapon Master, heavy melee weapons you are proficient with show a second line in Combat: 5 less to hit, 10 more damage.
- Sharpshooter does the same for ranged weapons you are proficient with.
- You still choose per attack at the table. Open the weapon card to read the full line on a phone.
- Checks pass.

## 2026-11-17 01:03 — Artificer attunement limit

- Artificers can now attune to 4 items at level 10, 5 at level 14 and 6 at level 18. Inventory shows the new limit, for example "0/4 attuned".
- Other characters keep the usual limit of 3.
- Checks pass.

## 2026-11-17 00:58 — Draconic ancestry

- Dragonborn and Draconic Sorcerers now pick their dragon on the To do screen.
- Dragonborn get the matching resistance, and Breath Weapon shows its save DC, area, save type and damage dice. It recharges on a short rest.
- From sorcerer level 6, spells of your dragon's damage type show the Elemental Affinity bonus when you cast them. Using Elemental Affinity spends 1 sorcery point for the resistance.
- Checks pass.

## 2026-11-17 00:43 — Critical dice and Relentless Endurance

- Half-orcs and barbarians from level 9 see a "Critical hit: also roll…" line on melee weapon cards. Savage Attacks and Brutal Critical add up.
- At 0 HP, half-orcs get a "Use Relentless Endurance" button on the death-save card. It puts you back at 1 HP once per long rest.
- Halfling Lucky and the Lucky feat already worked; nothing changed there.
- Checks pass.

## 2026-11-17 00:31 — Sorcerer Flexible Casting

- Sorcerers from level 2 get a Flexible Casting box on Spells and in the Combat Bonus tab. Turn a slot into sorcery points, or spend points to make a slot up to level 5.
- Created slots join your normal slots and fade on a long rest.
- If converting would push points over your maximum, the app warns first; extra points are lost.
- Checks pass.

## 2026-11-17 00:23 — Divine Smite and Eldritch Smite

- Paladins see a Divine Smite box under Weapons in Combat: pick a slot, tick "undead or fiend" if it applies, and the app spends the slot and tells you the dice to roll.
- Warlocks with Eldritch Smite get the same box, using pact slots only.
- At paladin level 11, melee weapons show the extra 1d8 radiant from Improved Divine Smite.
- Please check the dice for each slot level (2d8 at level 1, up to 5d8, plus 1d8 against undead or fiends). Checks pass.

## 2026-11-17 00:13 — Extra Attack count in Combat

- Characters with Extra Attack (fighter, barbarian, paladin, ranger, monk, Valor and Swords bards, Armorer and Battle Smith, Thirsting Blade) now see how many attacks their Attack action gives. Fighters get 3 at level 11 and 4 at level 20.
- The second attack in the same action no longer asks to confirm; the Action chip shows "1 attack left". Grapple and shove each use one of the attacks.
- Action Surge gives a fresh action straight away.
- Please check a fighter at levels 5, 11 and 20. Checks pass.

## 2026-11-16 23:57 — Proficiencies from race and subclass

- Race traits and subclass features now add their proficiencies by themselves: Keen Senses, Dwarven Combat Training, Elf Weapon Training, War and Valor armor, Hexblade weapons and more.
- Traits that let you choose (Half-Elf Skill Versatility, Human extra language, Lore and Knowledge bonus skills, Custom Lineage, Deft Explorer) ask on the To do list.
- Check: if you ticked those skills by hand in the editor before, pick the same ones in To do; nothing is counted twice.
- Checks pass.

## 2026-11-16 22:59 — Spells from feats and racial traits

- Magic Initiate, Fey Touched, Shadow Touched, Artificer Initiate, Spell Sniper and similar feats now ask for their spells on the To do list. Racial spells (High Elf cantrip, Tiefling, Drow, Forest Gnome and others) are added on their own.
- These spells appear in the Spellbook and Combat marked with the feat or trait name, using its own save DC and attack bonus.
- A new **Free** option casts the spell without a slot once per long rest (or short rest, or at will, as the feat says). Rests bring it back.
- Check: Magic Initiate's spell can also use your slots. Ritual Caster is still text only.
- Checks pass.

## 2026-11-16 15:07 — Tasha fighting styles and the Oathbreaker

- Fighters, paladins and rangers now see Tasha's fighting styles (Blind Fighting, Interception, Blessed Warrior and others) on the To do list, but only when the campaign turns on Tasha's optional class features. Each class gets only the styles it may take.
- New paladin oath: Oathbreaker, from the Dungeon Master's Guide. Turn on the DMG book in Campaign settings to see it; its oath spells are always prepared.
- Check: Oath of the Crown is not included because its book is not supported. Xanathar's and Tasha's oaths appear only when those books are on.
- Checks pass.

## 2026-11-16 14:45 — Character import moved to Settings

- The Import button is gone from All campaigns. To add a character from a file, open Settings and use **Import character** under "Character files".
- Export buttons stay on each character on All campaigns; Settings also has **Export character**.
- Import still takes only .json files made by OmniDnD's Export, and shows a preview before saving.
- Checks pass.

## 2026-11-16 14:02 — Domain and oath spells are always prepared

- Clerics, paladins, druids, rangers, artificers and some sorcerers now get their subclass spells (for example Light Domain's Burning Hands and Faerie Fire) automatically when they reach the right level.
- These spells show on the Spells screen marked "Always", can be cast without warnings, and never use up prepared or known picks. Manage spells lists them by name.
- Circle of the Land and warlock patron spells are not added yet: Land needs a land choice, and patron spells only widen the list you pick from.
- Checks pass.

## 2026-11-16 13:25 — Midnight title uses the app lettering

- In the Midnight theme, the OmniDnD title now uses the same carved lettering as Dark and Parchment instead of the plain phone font.
- Headings and text in Midnight still use the phone font, as before.
- Checks pass.

## 2026-11-16 13:12 — Spell types tucked away in Manage spells

- The long list of "Edit tags for ..." buttons is gone from Manage spells. It is now one closed line, "Change spell types (optional)".
- Open it to change how a spell is coloured and filtered, for example marking a spell as Buff instead of Healing. Most players never need this.
- Checks pass.

## 2026-11-16 13:07 — Fix "Saved data is invalid" after party sync

- Phones that synced a party campaign could stop loading with "Saved data is invalid: changedAt: Invalid ISO datetime". The server sends times in a slightly different format, and the app now accepts it.
- Nothing was lost: after this update, affected phones load normally again. Just reload the page.
- Checks pass.

## 2026-11-16 03:03 — Use only part of an expansion book

- When you turn on Xanathar's or Tasha's in campaign settings, you can pick which parts the table uses: classes, subclasses and origins; feats; spells; magic items.
- Character choices (new character, level up, spells, items) only offer the parts you picked. The rules search still shows the whole book.
- Books and parts are now add-only: once a campaign is saved you can turn more on, but not turn any off. Choose carefully when you create a campaign.
- Checks pass.

## 2026-11-16 02:10 — Shorter skills list and sheet section buttons

- Each skill on the sheet and Explore now takes one line: a small mark shows Proficient (●), Expertise (◆) or Jack of All Trades (◐), with a key above the list. On wide screens skills sit in two columns.
- The character sheet has buttons at the top (All, Basics, Skills, Proficiencies, Combat, Spells) to show only that part. Your choice is remembered on this device.
- Please check the marks are easy to tell apart on your phone.
- Checks pass.

## 2026-11-16 01:57 — Try the sample character from New character

- The New character page now offers "Try the sample character". It adds a fresh copy of The Fool to the campaign you are in and opens it.
- You can add it more than once; each copy is separate. Shared party campaigns do not show the offer.
- Checks pass.

## 2026-11-14 14:00 — Custom origin moves every racial increase

- With Tasha's custom origin on, each of your race's increases can go to any ability, one per ability. A Hill Dwarf's +2 CON and +1 WIS can become, say, +2 INT and +1 DEX; a Human keeps all six +1s.
- You can now do this while creating a character, not only on the sheet. When the rule is off, creation says where to turn it on.
- Characters that already used the old +2/+1 spread keep it.
- Checks pass.

## 2026-11-14 13:42 — Number fields take digits only

- Ability scores, level and other number fields now ignore letters such as "e", so a stray key can no longer block saving.
- Fields that can go negative still accept a minus sign; fields with decimals still accept a point.
- Checks pass.

## 2026-11-14 13:36 — Why there is no feat choice

- When feats are off for a campaign, the Ability score improvement card now says so and links to Campaign settings.
- Feats are an optional rule, so new campaigns still start with them off. Turn them on if your DM allows feats.
- Checks pass.

## 2026-11-14 13:30 — Racial and class bonuses now count on the sheet

- Hill Dwarf and Draconic Bloodline sorcerers now get +1 max HP per level. Draconic sorcerers also get AC 13 + DEX without armor.
- Fast Movement, Unarmored Movement, Aura of Protection, Defense style, Medium Armor Master, Diamond Soul, Slippery Mind and several subclass initiative and speed features now change the numbers by themselves.
- If you added any of these by hand as an adjustment, remove it so it is not counted twice.
- Checks pass.

## 2026-11-13 15:26 — Dark is the first theme on new devices

- A device opening OmniDnD for the first time now starts on Dark, even if the device is set to light mode.
- Devices that already picked a theme keep it. System is still in the picker for anyone who wants it.
- Checks pass.

## 2026-11-13 15:22 — Auto theme effects move on every computer

- Theme effects set to Auto now move on any computer, even when Windows animation effects are turned off. Phones stay still.
- To keep themes still on a computer, choose Off, or turn on Always reduce motion.
- Checks pass.

## 2026-11-13 12:58 — Fewer themes for now

- The theme picker now shows only System, Dark, Parchment, Midnight and Tidewater. The other themes are hidden while they are reworked.
- If a device was using a hidden theme, it goes back to System.
- Checks pass.

## 2026-11-13 12:49 — Living backgrounds for the D&D place themes

- Fire, Nine Hells, Icewind Dale, Feywild, Shadowfell, Underdark, Astral Sea, Mechanus, Barovia and Mount Celestia now have moving scenes on computers, like Tidewater. Each one reacts to the mouse and does something when you click.
- If nothing moves, set Theme effects to Full in Settings (Windows animation settings can keep Auto still).
- Dark, Parchment and Midnight stay plain on purpose, for easy reading.
- Checks pass.

## 2026-11-13 12:23 — Theme effects Full now always moves

- If Windows (or your phone) has animation effects turned off, themes used to stay completely still, even on Full. Choosing Full in Settings now shows the moving effects anyway.
- At Auto, Settings now says when your system is keeping theme effects still, and suggests Full.
- Always reduce motion in Settings still turns every effect off.
- Checks pass.

## 2026-11-13 11:51 — Living backgrounds for Tidewater and Prism

- On a computer with effects at Auto or Full, Tidewater now shows real moving pool light on a sea floor. Your mouse carries a soft lamp, and clicks send rings across the water.
- Prism now shows coloured light drifting behind ribbed glass, with rainbow edges and a glow that follows the mouse.
- The Tidewater title now has two rolling waves, a white crest and a passing glint. Phones and Off still show the still versions.
- Next: tell me if this is the right look before the other themes get the same treatment. Checks pass.

## 2026-11-13 04:22 — Themes milestone complete

- All 15 themes were checked on the Sheet, Spells and Combat screens on a phone and a computer. Moving effects stay off on phones and run smoothly on computers.
- A new Themes section in the manual QA list covers what needs a person's eye: readability, bright light, and how the effects feel.
- Next: try the themes on your own phone and computer and tick the QA list.
- Checks pass.
- Checks pass.

## 2026-11-13 03:51 — Astral Sea, Mechanus, Barovia and Mount Celestia themes

- Four more themes: Astral Sea, Mechanus, Barovia and Mount Celestia, a warm white and gold light theme.
- On a computer: stars twinkle in the Astral Sea title, a gear ticks beside Mechanus, candlelight flickers on Barovia and light sweeps across Mount Celestia.
- Behind the page drift stars, slow gears, low mist or soft rays; phones stay still.
- Checks pass.
- Checks pass.

## 2026-11-13 03:43 — Feywild, Shadowfell and Underdark themes

- Three more themes in Settings: Feywild, Shadowfell and Underdark.
- On a computer the Feywild title shimmers with sparkles, a shadow drifts across the Shadowfell title, and the Underdark title glows violet.
- Glowing motes, grey wisps or rising spores float behind the page on computers; phones stay still.
- Checks pass.
- Checks pass.

## 2026-11-13 03:37 — Fire, Nine Hells and Icewind Dale themes

- Three new themes in Settings: Elemental Plane of Fire, Nine Hells and Icewind Dale.
- On a computer the title burns, glows red or frosts over, and embers, ash or snow drift behind the page.
- On a phone the title and background stay still to save battery.
- Checks pass.
- Checks pass.

## 2026-11-13 03:29 — Tidewater water theme

- New Tidewater theme: clear sea-glass cards over deep water with soft pool-light lines, and a wave rolling through the OmniDnD title.
- Every tap on a button or card sends a quick ripple, on phones too. Theme effects Off removes it.
- On a computer the pool light drifts slowly. Check the ripple feels quick and not distracting.
- Checks pass.
- Checks pass.

## 2026-11-13 03:20 — Prism glass theme

- New Prism theme in Settings: frosted see-through cards and top bars over soft pink, indigo and cyan light.
- On a computer at full effects the light drifts slowly, the title shimmers and cards catch a soft shine under the mouse. Phones get the still version.
- Pop-ups and menus stay solid so text over them stays easy to read. Check the bars look frosted, not muddy, on your screen.
- Checks pass.
- Checks pass.

## 2026-11-13 03:14 — Theme effects groundwork

- The OmniDnD title is ready for per-theme effects; nothing looks different yet.
- Moving backgrounds will only show with full effects, and pause when the tab is hidden.
- Checks pass.

## 2026-11-13 03:08 — Midnight theme

- New Midnight theme in Settings: true black with bright system colours, like a phone's own dark mode.
- It uses your device's own font and rounder corners. On OLED phones the black background saves battery.
- Checks pass.

## 2026-11-13 03:05 — Theme picker

- Settings now shows each theme as a small preview card in its own colours, grouped by kind.
- Typing a theme name or "dark mode" in Find jumps to the picker.
- Only Dark and Parchment exist so far; the new themes arrive in the next steps.
- Checks pass.

## 2026-11-13 02:53 — Theme groundwork

- Settings has a new Theme effects choice: Auto (moving effects on computers, still on phones), Full or Off. Nothing moves yet; the new themes come next.
- The phone's browser bar now takes the theme's background colour.
- Every theme is now checked automatically for readable text.
- Checks pass.

## 2026-11-13 02:32 — Themes plan

- Planned new themes: Midnight (true black), Prism (glass), Tidewater (water) and 10 themes for D&D places such as Icewind Dale, the Nine Hells and the Feywild.
- Each theme gives the OmniDnD title its own effect. Desktops get the full animation; phones get a calm, still version, and a setting can turn effects off.
- Please check the theme list and names in PLAN.md (M39) before building starts.
- Checks pass.

## 2026-11-13 00:40 — Delete campaign

- Each campaign card now has a Delete button next to Campaign settings. It asks first, then removes the campaign and all its characters from this browser.
- Undo management brings everything back, including each character's history.
- A campaign shared with a party can't be deleted until you leave the party or stop sharing.
- Checks pass.

## 2026-11-12 11:09 — Companion icons

- Each companion now shows a small picture next to its name, such as a dog for a Mastiff, a bird for an Owl and sparkles for a Fey Spirit. You see it on the Companions screen and in the encounter tracker.
- The picture is chosen from the companion's name and kind. Anything without a match, a horse for example, gets a paw print.
- Checks pass.

## 2026-11-12 02:40 — Rules corrections for added subclasses and spells

- Checked the added PHB, Tasha’s and Xanathar’s features and spells against the 2014 books and fixed about 80 summaries (for example Soulknife dice, Storm Herald auras, Wall of Light, Tenser’s Transformation).
- Some limits changed: Fathomless Plunge and Cloak of Flies now recharge on a short rest; Talisman invocations use proficiency-bonus uses; Create Homunculus takes 1 hour to cast; Grasping Vine uses a DEX save.
- Worth a look: the Enchantment wizard, Soulknife and Celestial warlock cards.
Checks pass.

## 2026-11-12 00:42 — Xanathar’s subclasses, part 2

- Added the last 13 Xanathar’s subclasses: Conquest and Redemption paladins, Horizon Walker, Monster Slayer, four rogue archetypes, three sorcerer origins, Celestial and Hexblade.
- Hard-to-model pools (Healing Light) are described in text and tracked by hand.
- Next: full browser check.
Checks pass.

## 2026-11-12 00:40 — Xanathar’s subclasses, part 1

- Added 13 Xanathar’s subclasses: three barbarian paths, three bard colleges, Forge and Grave clerics, Arcane Archer, Samurai and three monk ways.
- Each has features and a guidance card. Shared pools like ki and Channel Divinity are linked.
- Next: the other 13 Xanathar’s subclasses.
Checks pass.

## 2026-11-12 00:38 — Xanathar’s spells

- Added 89 Xanathar’s spells, from cantrips like Frostbite and Thunderclap to 9th-level Psychic Scream, with classes, damage and upcast.
- Spells with a choice of damage type (Chaos Bolt, Dragon’s Breath) describe it in the text.
- Next: Xanathar’s subclasses.
Checks pass.

## 2026-11-12 00:31 — Xanathar’s options

- Added 12 Xanathar’s racial feats (Dragon Fear, Fey Teleportation, Orcish Fury, Prodigy and more) and 14 warlock invocations (Eldritch Smite, Grasp of Hadar, Tomb of Levistus and more).
- Race and level requirements are in the text; the app does not block a pick.
- Next: Xanathar’s spells.
Checks pass.

## 2026-11-12 00:29 — Tasha’s subclasses, part 2

- Added the other 11 Tasha’s subclasses: Glory and Watchers Paladin, Fey Wanderer and Swarmkeeper Ranger, Phantom and Soulknife Rogue, Aberrant Mind and Clockwork Soul Sorcerer, Fathomless and Genie Warlock, Order of Scribes Wizard.
- Channel Divinity and sorcery-point features draw from their shared pools. Psionic dice and soul trinkets are tracked by hand.
- Next: Xanathar’s options.
Checks pass.

## 2026-11-12 00:28 — Tasha’s subclasses, part 1

- Added 12 Tasha’s subclasses: Beast and Wild Magic Barbarian, Creation and Eloquence Bard, Order and Peace Cleric, Spores, Stars and Wildfire Druid, Rune Knight, Mercy and Astral Self Monk.
- Features that spend Ki, Channel Divinity, Wild Shape or Bardic Inspiration draw from those pools. Wildfire Spirit and rune choices are text only; track them by hand.
- Next: the remaining Tasha’s subclasses.
Checks pass.

## 2026-11-12 00:22 — Tasha’s spells

- Added 20 Tasha’s spells: two cantrips, Mind Whip, Spirit Shroud, Intellect Fortress, Wrath of Nature, Blade of Disaster and more.
- The ten Summon spells open a ready-made creature on Companions. Its attack follows your spell attack; stats are for the base slot level, so raise HP and damage yourself when upcast.
- Next: Tasha’s subclasses.
Checks pass.

## 2026-11-12 00:17 — Tasha’s options

- Added Custom Lineage, seven Tasha’s feats, seven maneuvers, two metamagic options, eight invocations and Pact of the Talisman.
- Rangers can take Primal Companion (Land, Sea or Sky) in place of Ranger’s Companion; its stats scale on the Companions screen. Warlocks now pick their pact boon from a list.
- Check the companion numbers against your book. Next: Tasha’s spells.
Checks pass.

## 2026-11-12 00:10 — PHB spells

- Added 39 Player’s Handbook spells the SRD lacks (smites, Hex, Hunger of Hadar, auras, Tsunami, Power Word Heal and more), on the right class lists.
- Hex shows its extra 1d6 necrotic when you cast it. Hunter’s Mark now says it adds 1d6 on weapon hits.
- Check that rider damage is applied by you when you hit. Next: Tasha’s options.
Checks pass.

## 2026-11-12 00:06 — PHB caster subclasses

- Added College of Valor, six cleric domains, Circle of the Moon, Wild Magic, Archfey, Great Old One and the seven wizard schools.
- Domain Channel Divinity options spend the shared Channel Divinity uses. Moon druid forms spend Wild Shape uses.
- Check that domain and patron spell lists are text only: add those spells by hand. Next: PHB spells missing from the SRD.
Checks pass.

## 2026-11-12 00:00 — PHB martial subclasses

- Added Totem Warrior, Battle Master, Eldritch Knight, Way of Shadow, Way of the Four Elements, Oath of the Ancients, Oath of Vengeance, Assassin and Arcane Trickster.
- Eldritch Knight and Arcane Trickster now get spell slots and a spell list at level 3. Battle Master maneuvers, elemental disciplines and totem animals are picks at level-up.
- Check that school limits (abjuration/evocation, enchantment/illusion) are your call; the app does not block other spells. Next: PHB caster subclasses.

Checks pass.

## 2026-11-11 23:52 — PHB races and Beast Master

- New races: Wood Elf, Drow, Mountain Dwarf, Stout Halfling, Forest Gnome and Variant Human, each with guide cards.
- Rangers can pick Beast Master at level 3. Its Ranger's Companion feature has a Stats button that opens the companion form.
- Variant Human's skill and feat, and racial spells like Drow Magic, are added by hand in the sheet editor for now.
- Checks pass.

## 2026-11-11 23:09 — Stats button fixes

- Steel Defender now has its Stats button on the Features page and a row on the Combat bonus tab.
- On phones, summon spells keep their full name in the list; tap the spell to find Creature stats at the top of its preview.
- The sign-in card on Campaigns has a single frame now.
- Checks pass.

## 2026-11-11 14:48 — M26 gate

- Ten manual checks for this round of fixes are in MANUAL_QA.md. Please try them at phone and desktop width.
- The welcome tour test now matches the new sign-in step.
- Checks pass.

## 2026-11-11 14:13 — Stats button for summons
- Steel Defender, Eldritch Cannon, Find Familiar, Find Steed and Conjure spells now show a small Stats button beside Use or Cast.
- It opens that creature on Companions, or the add form pre-filled if you have none yet.
- Check it on a Conjure spell: the form opens so you pick a creature.
- Checks pass.

## 2026-11-11 14:07 — All PHB backgrounds
- New character offers every PHB background, the five variants (Spy, Gladiator, Guild Merchant, Knight, Pirate) and Custom.
- Backgrounds with open choices show pickers for languages, tools and skills; leave them blank to fill in on the sheet later.
- Check the wording of the new features in Features. Guild Merchant takes a second language instead of the navigator's-tools option.
- Checks pass.

## 2026-11-11 13:57 — Clearer labels and subclass cards
- Field labels and section headings are bigger and bolder.
- Subclass is now a list of cards with an icon, short pitch and difficulty, in creation, level-up and To do.
- Check both themes at phone width.
- Checks pass.

## 2026-11-11 13:52 — Cautions stand out
- Guide weaknesses, unfinished-step lists and level-up exceptions now show in orange with a warning icon.
- Blocking level-up errors are red.
- Check the colours in both themes.
- Checks pass.

## 2026-11-11 13:49 — Sign in from the Campaigns page
- A sign-in and Create account card now sits on the Campaigns page while you are signed out.
- Hide it with the X; Settings still has the account controls.
- The welcome tour has a new step for it.
- Checks pass.

## 2026-11-11 13:41 — New devices start empty
- A fresh install no longer shows The Fool.
- The Campaigns page has a Try the sample character button to add it.
- Devices that already have the Fool keep it.
- Checks pass.

## 2026-11-11 13:35 — Pending spells show the right list

- Pending on a spell row opens Manage spells showing only that kind of pick (cantrips, or spells above cantrips).
- A Show all button brings back the full list.
- Checks pass.

## 2026-11-11 13:35 — True Neutral

- The alignment list now says True Neutral. Older characters saved as Neutral show the new name.
- Checks pass.

## 2026-11-11 13:35 — Easier typing in New character

- You can clear the Level box with Backspace and type a new number; it is checked when you leave the field.
- Enter in an ability score or HP roll moves to the next box instead of doing nothing.
- Checks pass.

## 2026-11-10 01:05 — Faster start and smaller updates

- The app's main file shrank from about 3 MB to under 300 kB. Each screen now loads the first time you open it, so first start is quicker.
- Libraries and rules data are kept in their own files. After an app update, your device downloads only the changed screens, not the rules data again.
- Works offline as before: every file is still saved on install. Watch for a brief blank screen area the first time you open a screen.
- Checks pass.

## 2026-11-09 23:25 — DM party overview

- As DM, the Party view is now a table: HP, AC, passives, saves, slots, conditions, languages, death saves, Inspiration and To do. Tap a title to sort.
- Pick the columns you want under Columns; the choice stays on your device. On a phone the table scrolls sideways with names pinned.
- Players still see cards. Nobody can edit from this view.
- Checks pass.

## 2026-11-09 23:14 — Shared campaigns done

- Roles, invites, party sync, view-only characters and the Party view are finished. Signed-out use is unchanged.
- Before trying it live, run supabase/migrations/20261109170000_party.sql in your Supabase project. Test the checks only on a throwaway project.
- Next: DM party overview.
- Checks pass.

## 2026-11-09 23:10 — Party view

- Shared campaigns now have a Party link on their card. It shows one card per player character: HP, AC, passive Perception, spell save DC, slots left, concentration and conditions.
- Tap a card to open that character, view only. Cards update after each player syncs.
- A short Party tips tour runs the first time you open the view.
- Checks pass.

## 2026-11-09 23:08 — View-only party characters

- Another player's character opens with a "View only" bar. Nothing on it changes the character; "Duplicate to play" makes your own copy to play with.
- Party characters have no Delete button on the Campaigns page.
- Next: the party view with a card per character.
- Checks pass.

## 2026-11-09 23:05 — Share and join campaigns

- Campaign settings has a Party section: share the campaign, make a 7-day invite link, see members, hand over DM, remove someone or leave. Shared campaigns show a "Shared" tag.
- Opening an invite link shows the campaign and lets you join. Party characters now sync both ways and arrive read-only.
- Check: it needs the party migration run in Supabase and two accounts to try.
- Next: view-only character screens, then the party view.
- Checks pass.

## 2026-11-09 15:54 — Shared campaign database

- The database for shared campaigns is written: members, invites that last 7 days, and party characters only their owner can change. Nothing in the app uses it yet.
- Before sharing works online, run supabase/migrations/20261109170000_party.sql once (see HOSTING.md).
- Next: Share with party and invite links.
- Checks pass.

## 2026-11-09 15:50 — Roles

- A new campaign now asks if you are the DM or a player. A new character asks who plays it; the DM option shows only in a DM campaign.
- Change the role later in Campaign Setup. Tick "Don't ask again" or use Settings → Tutorial to turn the questions off. Existing campaigns count as Player.
- Next: the shared-campaign database.
- Checks pass.

## 2026-11-09 15:35 — Tutorial finished

- The tutorial is complete: Welcome, Your character, and tips for Combat, Spells and Inventory. Skip and Replay work everywhere.
- Seven short checks are in the manual QA list. Please try the tour on your phone.
- Next: roles and shared campaigns.
- Checks pass.

## 2026-11-09 15:32 — Screen tips

- The first time you open Combat, Spells or Inventory, a short tip points at the main controls. Turn tips off in Settings → Tutorial.
- Rest and level-up are dialogs, not screens, so they have no tip yet.
- Next: the tutorial gate and manual checks.
- Checks pass.

## 2026-11-09 15:27 — Character tour

- The first time you open a character, a five-card tour points at the top numbers, the menus, To do, History with Undo, and Sheet → Edit.
- Replay it from Settings → Tutorial. Skip is remembered on this device.
- Check that each card sits clear of what it highlights on your phone. Next: short tips on Combat, Spells, Rest and Inventory.
- Checks pass.

## 2026-11-09 16:05 — Welcome tour

- On the first visit to the campaign list on a device, a short tour points at Campaigns, New campaign, New character, Find and Settings. Skip it at any time.
- Settings → Tutorial has the screen-tips switch, Replay and Reset tips. Search "tour" or "help" to reach it.
- Check the wording on your phone. Next: the tour for the character screens.
- Checks pass.

## 2026-11-09 15:45 — Tour engine

- The spotlight card for the tutorial is built: it dims the page, highlights one element, and has Back, Next and Skip tutorial.
- No tour text yet, so nothing shows. Next: the Welcome tour and Settings → Tutorial.
- Checks pass.

## 2026-11-09 15:30 — Accounts finished

- Accounts are complete: sign in, automatic sync, merging, password help, display name and delete account.
- Try the new Phase 7 checks in the manual QA list with two devices.
- Next: the tutorial.
- Checks pass.

## 2026-11-09 15:25 — Automatic merge

- If you change one thing on your phone and another on your laptop, the two versions now combine on their own. No question asked.
- If both devices changed the same thing (for example hit points), the app still asks which to keep.
- Checks pass.

## 2026-11-09 15:20 — Sync status chip

- Signed-in accounts show a small chip in the top bar: Synced, Syncing, Offline, Sync problem, or Needs your choice. Tap it to open Account settings.
- Guests see nothing new. Check it at phone width: only the icon shows until a choice is needed.
- Checks pass.

## 2026-11-09 15:15 — Automatic sync

- When signed in, your campaigns and characters now sync on their own: at sign-in, on opening the app, when you return to the tab or get back online, and a few seconds after you change something.
- If the cloud is unreachable it retries quietly. Sync now still works. If the same item changed in both places, it still asks you which to keep.
- Next: a sync status chip in the top bar.
- Checks pass.

## 2026-11-09 15:10 — Delete account

- Settings → Account has Delete account. Type DELETE to confirm; your cloud account and cloud copies are removed.
- Campaigns and characters stay on this device. Before it works online, run supabase/migrations/20261109160000_delete_account.sql once (see HOSTING.md).
- Next: automatic sync.
- Checks pass.

## 2026-11-09 15:02 — Password help

- Settings → Account has Forgot password (emails a reset link) and Change password for signed-in accounts.
- In Supabase, add your site address plus /reset-password under Redirect URLs (see HOSTING.md) or the email link will not open the app.
- Next: delete account.
- Checks pass.

## 2026-11-09 14:56 — Display name for accounts

- Signed-in accounts can set a display name in Settings → Account. Your party will see it later; your email is never shown.
- Before this works online, run the new file supabase/migrations/20261109150000_profiles.sql once in the Supabase SQL Editor (see HOSTING.md).
- Next: password reset.
- Checks pass.

## 2026-11-09 14:51 — DM is view only too

- The DM can view and duplicate players' characters but not change them; only the owner ever changes a character.
- The plan has no open questions left. Nothing is built yet.

## 2026-11-09 14:47 — Plan updated with your answers

- Tutorial shows on the first visit on each device. Party characters are view only; others can only duplicate them. One DM per campaign.
- The first DM milestone is just the party overview; other DM ideas wait in the backlog.
- One new question (Q39): can the DM change players' characters? Until you answer, the DM can only view them, like everyone else.

## 2026-11-09 14:34 — Plan for accounts, party play and tutorial

- New plan in docs/PLAN.md: M22 finishes accounts (automatic sync, password reset, display name), M23 adds a skippable tutorial, M24 adds DM or player roles and shared campaigns, M25 adds DM tools.
- Please review the seven open questions (Q32–Q38) at the end of the plan; each has a default the plan uses until you answer.
- Nothing is built yet; work starts after the testing phase.

## 2026-11-09 14:28 — Find the Edit button

- Searching Find for "edit", "fix", "override" or "correct" now points to Sheet.
- On Sheet, the Edit button lets you correct any computed number (Computed overrides) or change build choices.
- Checks pass.

## 2026-11-09 14:27 — Read a spell before picking it

- When you level up or use Manage spells, hover a spell name (desktop) or tap it (phone) to read its card before you tick it.
- Ticking still uses the checkbox beside the name, so reading a spell never picks it.
- Escape closes just the spell card and leaves the pick list open.
- Checks pass.

## 2026-11-09 14:03 — Pending spell picks on Spells

- If you skip a cantrip or spell pick at level up, a Pending button now waits on the Spells screen: cantrips under Cantrips, other spells under Level 1.
- Tap it to open Manage spells for that class and finish the pick later.
- The buttons hide while you search or filter.
- Checks pass.

## 2026-11-09 13:58 — Softer Parchment theme

- Parchment is less bright: the paper is a calmer tan and text colors are darker, so words are easier to read.
- The Theme choices in Settings now show a sun, moon or screen icon for a quick glance.
- Please try Parchment in a bright room and on your phone.
- Checks pass.

## 2026-11-09 00:46 — M21 done

- From the Dashboard, Find reaches Jump, Print, Shatter, Long rest and a map tool in two steps, by keyboard or touch.
- Please run the new M21 list in MANUAL_QA.md, especially on a phone.
- Checks pass.

## 2026-11-09 00:44 — Related links

- Small "Related" rows now sit on Skills (jump and carry), Movement and body (Athletics, falling table) and the spell cast sheet (focus and gear in Inventory).
- They only suggest. Nothing moves until you tap one.
- Checks pass.

## 2026-11-09 00:39 — Find

- New search icon beside Undo (and in the top bar outside a character). Ctrl+K or / also opens it.
- Type "jump", "pdf", a spell, a rule, "long rest" or "map" and press Enter. It goes there and flashes the section.
- On a phone the top bar now shows icons only, so it fits.
- Checks pass.

## 2026-11-09 00:10 — Tools list finished

- Credits now thanks awesome-dnd, where many tool ideas came from.
- A new command, npm run check:tools, reports tool links that no longer work. Run it by hand now and then.
- Please run the five M20 checks in MANUAL_QA, mainly on your phone. Next: Find and Related links.
- Checks pass.

## 2026-11-09 00:06 — Tools page

- Reference now has a Tools button. It lists outside tools by goal, such as maps, tokens, minis and audio.
- Filter by free only, platform, or hide AI tools, or search. Each card opens the site in a new tab.
- Check it on your phone: find a free map maker with AI hidden.
- Checks pass.

## 2026-11-09 00:03 — Tools list written

- 61 outside tools are now in the list: virtual tabletops, map makers, generators, tokens, minis, AI art and 3D, audio, builders, prep and other game systems.
- Summaries are in our own words. Nothing shows on screen yet; the Tools page comes next.
- Checks pass.

## 2026-11-08 23:59 — Tools directory data format

- The tools list now has a data format and a check that stops duplicate names or links.
- Nothing shows on screen yet; the full list and the page come next.
- Checks pass.

## 2026-11-08 18:05 — Material note on the cast sheet

- Casting a spell now shows a line about its material: "Material covered by your Flute", a warning when no focus or pouch is carried, or the gold cost and whether it is used up.
- It only warns. You can always cast.
- M19 is complete; manual checks are in MANUAL_QA.
- Checks pass.

## 2026-11-08 18:02 — Spell materials and focus in the engine

- The app can tell if a spell needs a costly material, whether it is used up, and whether your focus, instrument, holy symbol or component pouch covers it.
- Nothing shows on the cast screen yet; that is next.
- Checks pass.

## 2026-11-08 17:59 — Travel and falling tables

- Reference > Quick tables now has Travel pace, Forced march and Falling.
- Wording is short and our own. Check that the numbers match your book.
- Checks pass.

## 2026-11-08 17:57 — Movement and body on Explore

- Explore has a new "Movement and body" card: jump distances, lift limit, breath, choking rounds, days without food, climb and swim speed.
- Tap a number to see how it was worked out. An active Jump spell triples the jumps.
- Check it at phone width.
- Checks pass.

## 2026-11-08 17:55 — Body numbers in the engine

- The app can now work out jump distance, how much you can lift, how long you can hold your breath, days without food, and climb and swim speed.
- Remarkable Athlete, the Jump spell and the Athlete feat change the jump numbers. Step of the Wind shows as a reminder only.
- Nothing shows on screen yet; the Explore panel comes next.
- Checks pass.

## 2026-11-08 17:33 — Plan for M19 to M21

- Next three milestones are written as short task lists in PROGRESS: M19 jump, carry, breath, travel and spell focus checks; M20 tools directory; M21 Find search.
- Check the task lists and say if anything is missing or in the wrong order.
- Checks pass.

## 2026-11-08 17:31 — Review fixes for creation and print

- New character: a restored draft now shows "Picked up where you left off" with a Start over button. Old drafts can no longer break the page.
- Print view: tick or untick the Features and Spells pages before printing. The PDF is named after the character, and skills show a * / ** legend.
- Opening the print link for a deleted character now says "Character not found" instead of crashing.
- Checks pass.

## 2026-11-08 10:23 — Print sheet

- The Sheet screen has a Print button. It opens a paper copy of the character: abilities, skills, attacks, inventory, features and spells.
- Press Print / Save as PDF to use your browser's print dialog. The paper stays light even in the dark theme.
- Check the printed PDF against the sheet, on desktop and phone.
- Checks pass.

## 2026-11-08 10:21 — Character creation gate

- A half-built New character form now comes back after a reload, until you create the character or close the tab.
- Manual checks for the whole creation flow are listed in MANUAL_QA.
- Checks pass.

## 2026-11-08 10:17 — To do list

- A To do badge appears in the top bar, and a note on Home, whenever a character has choices left: subclass, ability increase or feat, fighting style, expertise, invocations and so on.
- Open the list to make each choice there. Spell picks link to the Spellbook. Preparing spells is optional and can be hidden.
- Check that the list clears as you choose.
- Checks pass.

## 2026-11-08 10:11 — To do list engine

- The app can now work out what a character still has to decide: subclass, ability score or feat, fighting style, expertise, invocations, and spell picks.
- Nothing shows on screen yet. The To do badge and list come next.
- Checks pass.

## 2026-11-08 10:06 — Level choices at creation

- Starting above level 1 adds a Levels step (a Level choices section on One page) for each level that gives a subclass or an ability score increase or feat.
- Subclass cards show strengths and weaknesses. Anything you skip stays open for the To do list coming next.
- Fighting styles, expertise and per-level spells are not asked here yet; spells still come from Class choices.
- Checks pass.

## 2026-11-08 09:59 — Suggestions while building

- Under Abilities, a "Suggested scores" button fills a sensible spread for your class (not shown when you roll scores). You can change every number afterward.
- Class skills and starting spells that suit your class carry a "Recommended" note with the reason.
- A "Good together" box points out race, class and background pairings that work well.
- Checks pass.

## 2026-11-08 09:57 — Choice cards

- Picking a race, class or background now shows a short guide: what it is, how hard it is to play, its strengths and its weaknesses.
- "Compare" lists every option with a one-line pitch, and you can pick from there. Turn it all off in Settings under Beginner hints.
- Subclass cards come with the level choices later in this milestone.
- Checks pass.

## 2026-11-08 09:55 — Step-by-step new character

- New character can now be built one step at a time: Name, Race, Class, Background, Level, Abilities, Choices, Review. Back and Next move between steps, and each step tells you what is missing.
- Review shows the computed sheet before you press Create. Switch to One page any time; nothing you typed is lost.
- Not yet: race and class cards, suggestions and reload-safe drafts come in the next tasks.
- Checks pass.

## 2026-11-08 09:47 — Creation settings

- Settings now has a "New characters" choice (Step by step or One page) and a "Show beginner hints" switch.
- Both are saved on this device. Nothing uses them yet; the step-by-step screen comes next.
- Checks pass.

## 2026-11-08 09:44 — Beginner guidance written

- Every class, subclass, race and background now has a short guide: pitch, difficulty, strengths, weaknesses, and pairings that work well.
- Nothing shows in the app yet; the creation screens will use it next.
- Checks pass.

## 2026-11-08 09:21 — Plan: easier character creation and printing

- Next milestone (M17): new characters can be made step by step or on one page, your pick, with beginner hints for every class, subclass, race and background.
- Hints show strengths, weaknesses, difficulty and suggested scores, skills and spells; they never choose for you and can be turned off.
- Also in M17: after a level-up, a To do badge lists anything still to decide (new spells, prepared spells, subclass, ASI) and clears itself when done.
- After that (M18): print the sheet or save it as PDF from the browser, offline.
- Shared campaign view, spell import and session recaps are parked for later. Checks pass.

## 2026-11-08 04:40 — Milestone 16 complete

- Dice roller, Parchment theme, backups, first Xanathar and Tasha content, Markdown journal and portraits are all in.
- Please run the new Phase 4 list in MANUAL_QA, mainly the offline reload and Parchment readability.
- All planned milestones are done. Next: your manual QA and picking backlog items. Checks pass.

## 2026-11-08 04:12 — Rules review answers

- Settled: potions take an action, and Ranger companions follow the 2014 book. A level 20 Barbarian keeps 6 Rage uses.
- At 0 HP, only damage left after temporary HP counts toward instant death, and damage that temp HP absorb still adds a death-save failure. The old "ask your DM" note is gone.
- The other open rulings keep their defaults. Next: the final M16 check. Checks pass.

## 2026-11-08 03:59 — Character portraits

- In Edit character you can add a portrait from a picture file. It is cropped square and shrunk on your device; the original is not kept.
- The portrait shows on the sheet, the top bar and the campaign list. Remove it to go back to the icon. Backups include it.
- Next: rules review with you. Checks pass.

## 2026-11-08 03:32 — Formatted journal text

- Journal notes, backstory, quest, NPC and location text now show **bold**, *italic*, lists, headings, quotes and web links.
- Typed HTML never runs; it shows as plain text. Only http and https links open. Saved text is unchanged.
- Next: portrait upload. Checks pass.

## 2026-11-08 03:22 — Search follows campaign books

- Rules search inside a character now hides books the campaign does not use. Core Player's Handbook entries always show.
- Xanathar and Tasha entries show up in search with their book name. Search from the main Reference page still shows everything.
- Next: formatted notes in the Journal. Checks pass.

## 2026-11-08 03:17 — Xanathar and Tasha content

- New subclasses: Cavalier, Gloom Stalker, War Magic (Xanathar) and Twilight Domain, Psi Warrior (Tasha). Eight spells and eleven feats from both books are added too.
- All text is in our own words and marked unreviewed. Check the summaries against your books, especially numbers and limits.
- This is a first slice, not every subclass. Say which ones your table needs. Next: only show each campaign's books in lists. Checks pass.

## 2026-11-08 03:02 — Backups

- Settings has a **Backups** section. **Export all data** saves every campaign and character to one file; **Restore from file** shows what is inside before it replaces anything.
- Automatic recovery points (before an import, reset, long rest or restore) are listed there too. A restore always keeps the previous data as a recovery point.
- A reminder appears in Settings and on Campaigns when there is no backup file, or it is over 14 days old. Check the wording and that restore feels safe.
- Next: Xanathar's and Tasha's packs. Checks pass.

## 2026-11-08 02:57 — Parchment theme

- Settings has a **Theme** choice: System, Dark or Parchment, a warm light paper look. System uses Parchment when your device is set to light.
- The choice is saved on this device only. Check that text and the spell colors read well on Parchment, at phone and desktop width.
- Next: backups screen. Checks pass.

## 2026-11-08 02:52 — Optional dice roller

- Settings has a new **Show dice roller** switch, off by default and stored on this device. When on, a dice button opens a tray with d4 to d100, advantage or disadvantage, your own expression like 2d6+3, and a roll history.
- Roll buttons appear on attacks (Hit, Dmg), saves and skills. Results are only shown; you still enter damage and outcomes yourself.
- Check the buttons are easy to tap at phone width. Next: Parchment theme. Checks pass.

## 2026-11-08 02:35 — Ally/enemy tracker on the Combat screen

- Combat now has a **Start tracker** panel: you and your companions, plus goblins or any creature from the list, or a quick custom one. Enter each d20 and the order sorts itself.
- **Next turn** walks the order. Tap a row for damage, heal, temp HP, conditions, Defeated and the statblock. Reaching 0 HP only shows a warning.
- Check at phone width that the rows are easy to read and tap. Start Turn and End Turn still work when no tracker is open.
- Milestone 15 is complete. Next: milestone 16. Checks pass.

## 2026-11-08 02:20 — Ally/enemy tracker: the rules behind it

- A fight can now hold you, your companions, allies and enemies, with initiative order, rounds and turns. Nothing shows in the app yet.
- Enemies can be added from the creature list or typed in; groups are numbered (Goblin 1, Goblin 2). Hit points are the average or a number you enter.
- Next turn passes six seconds each round and restores your actions on your turn. Reaching 0 HP only warns; you mark who is defeated.
- Next: the Combat screen for it. Checks pass.

## 2026-11-07 20:55 — M14 gate: multiclass and every class to level 5

- Checked a Fighter 2 / Wizard 3 and a Warlock / Sorcerer built level by level, and every class taken from level 1 to 5, each with Undo.
- A multiclass is refused when the ability minimum is not met.
- A guided new character is still there after reloading the page.
- Milestone 14 is complete. Next: milestone 15.

Checks pass.

## 2026-11-07 20:50 — Guided character builder

- New character has a "Guided build" box. Tick it to pick class skills, starting equipment, instruments (Bard) and cantrips and spells, with the counts shown.
- Class armor, weapon and tool proficiencies are added for you. Armor and shield from the kit start equipped. Prepared casters (Cleric, Druid, Paladin, Wizard, Artificer) prepare on the sheet.
- Leave the box off for the old quick, blank create.
- Check that your class's kit options match your book. Checks pass.

## 2026-11-07 20:40 — Companion templates

- The Add companion picker now has Ranger's companion beasts, Steel Defender, Eldritch Cannon and Find Familiar forms, grouped by source.
- Their AC, HP and attacks follow your level, Intelligence and proficiency bonus. A Ranger's companion has the higher of its normal HP or 4 × ranger level.
- Adding a second ranger companion or cannon warns; the Artillerist's second cannon at level 15 stays manual. Checks pass.

## 2026-11-07 20:33 — Artificer

- Artificer is a new class (Tasha's, your own-words summaries): spells from level 1, infusions you pick at level-up, and Alchemist, Armorer, Artillerist and Battle Smith specialists.
- Slots, prepared spells and multiclass rules follow the Tasha table. Tasha's source must be on in the campaign.
- Summaries are unreviewed: check infusion and specialist wording. Checks pass.

## 2026-11-07 20:27 — Tasha options

- With Tasha's optional class features on, classes gain them by level (Deft Explorer, Steady Aim, Ki-Fueled Attack and more). Ranger versions replace Natural Explorer, Favored Enemy and Primeval Awareness.
- Seven Tasha fighting styles can be picked at level-up.
- With custom origin on, the sheet editor can swap your race's ability bonuses for +2/+1 or +1/+1/+1. Undo reverses it.
- Turning a rule off keeps your choices and lists them in the campaign warning. Checks pass.

## 2026-11-07 20:16 — Feats

- With feats on in a campaign, level up can take any of 42 PHB feats instead of an ability score improvement.
- Feats apply their numbers: +1 ability, Resilient save, Skilled skills, armor training, Alert initiative, Mobile speed and Tough HP. The rest show as reminders.
- Feat requirements are shown in the text but not enforced.
- Checks pass.

## 2026-11-07 20:12 — Full caster classes

- Bard, Cleric, Druid, Sorcerer, Warlock and Wizard now work to level 20: slots, Warlock Pact Magic, Sorcery Points, Channel Divinity and Wild Shape.
- New pools you can spend and track: Divine Intervention, Mystic Arcanum and Signature Spell.
- Sorcerer slot conversion and Mystic Arcanum casting are tracked by hand for now; Fighting Style, Metamagic and Invocation picks are not in the level-up wizard yet.
- Checks pass.

## 2026-11-07 20:05 — Martial and half-caster classes

- Barbarian, Fighter, Monk, Paladin, Ranger and Rogue now show their level-based numbers: Rage damage, Sneak Attack dice, Martial Arts die, Unarmored Movement, Lay on Hands pool, Divine Sense uses.
- Barbarian and Monk Unarmored Defense now counts in armor class (Monk loses it with a shield).
- Check a Monk or Barbarian without armor. Rage stays at 6 uses past level 17 (no unlimited). Checks pass.

## 2026-11-07 19:51 — Level-up wizard

- Level up now lets you start a new class, pick a subclass, raise ability scores or take a feat, and choose new spells, all in one step you can undo.
- Anything you skip says "Decide later" and can be set afterward. Check the Spells section on a caster and a multiclass level.
- Class-specific picks (expertise, fighting styles, invocations) come with the class tasks next. Checks pass.

## 2026-11-07 19:15 — Spells on level-up

- A level-up can now add the new cantrips and spells the class table gives, copy spells into a Wizard's spellbook, and swap one known spell for another.
- Picks beyond the class table are refused; prepared spell counts follow the new level on their own.
- No screen yet: the level-up wizard comes next. Checks pass.

## 2026-11-07 18:24 — Level choices in the engine

- A level-up can now carry a subclass, an ability score improvement (+2, or +1/+1, never above 20), a feat when the campaign allows feats, expertise, and picked options such as a Fighting Style.
- Fighter and Rogue get their extra improvement levels; everything undoes in one step.
- No screen yet: the level-up wizard comes later in M14. Checks pass.

## 2026-11-07 03:26 — Multiclass rules in the engine

- Levelling up a class you do not have now adds it at level 1, only when the campaign allows multiclassing.
- It checks the 13+ ability minimums for your current classes and the new one, and grants the smaller multiclass proficiency set (including the skill or instrument pick for Bard, Rogue and Ranger).
- There is no screen for this yet; the level-up wizard comes later in M14. Checks pass.

## 2026-11-07 02:37 — SRD creatures in Reference search

- Reference search now finds all 334 SRD creatures (goblin, mage, adult black dragon…). Open "Show statblock" for AC, HP, abilities, traits, actions and legendary actions.
- Flavor text and pictures are left out. Creatures with several AC options list the extras in the AC note.
- Next: multiclass rules in the engine. Checks pass.

## 2026-11-07 02:24 — Artificer subclasses decided

- M14 will add the Artificer with Battle Smith and Artillerist; Alchemist and Armorer come later with the Tasha pack.
- The fight-tracker question (per character or shared) stays open; you will decide before M15.
- Next: M14 starts with the SRD creatures. Checks pass.

## 2026-11-07 00:08 — Plan for the remaining milestones

- Journal, Companions and Reference rechecked; all work as planned.
- Progress now lists every task left: the full level-up wizard and all SRD classes (M14), the ally/enemy tracker (M15), then the dice roller, Parchment theme, backups and Xanathar's/Tasha's packs (M16).
- Two new questions in Decisions: should the fight tracker be per character or shared, and which Artificer subclasses come first.
- Next: bundling the SRD creatures for companions and the tracker. Checks pass.

## 2026-11-07 00:04 — Edit companions

- Each companion now has an Edit button. You can change its stats, speeds, ability scores, attacks, limited uses, traits and notes.
- Custom companions can have attacks and limited uses from the start, and notes now show on the card.
- Number boxes reject typos like "4x" and say which field is wrong.
- Checks pass.

## 2026-11-06 23:50 — M13 complete

- Reference now has seven short rules tables: actions, cover, exhaustion, death saves, DCs, advantage and rests. Tap a title to open it.
- Check that the wording matches how your table plays these rules.
- Next: M14 (level-up wizard, more classes).
- Checks pass.

## 2026-11-06 23:40 — Rules search

- The Reference page has a search box. Type a name to find conditions, spells, items, features, classes or races.
- Conditions show their full rules text; other results show the kind and source book.
- Next: quick tables and short rules summaries.
- Checks pass.

## 2026-11-06 23:15 — M12 complete

- Journal and Companions both work on phone and desktop, with Undo and reload keeping changes.
- Please try the four M12 items in the manual QA list.
- Next: M13.
- Checks pass.

## 2026-11-06 23:05 — Companions screen

- The Companions page now works: add a pet, mount or summon (or start from Mastiff or Riding horse), with its own HP, conditions and uses.
- In combat, each companion gets Command buttons that spend your Action, Bonus Action or Reaction. Initiative can be entered per companion.
- Check: the card layout on a phone and whether commanding feels right. SRD creature list and Artificer templates are not in yet (Q30).
- Checks pass.

## 2026-11-06 22:40 — Companions engine

- Pets, mounts, familiars, summons and sidekicks can now be saved with a character, each with its own HP, conditions and uses.
- Their numbers can follow the owner (level, proficiency, ability), and timed summons expire on the game clock.
- Commanding one spends your action, bonus action or reaction. Nothing is visible yet: the Companions screen comes next.
- Checks pass.

## 2026-11-06 19:32 — Journal fixes

- The "Relationships & Allies" card title now shows a plain "&" instead of "&amp;".
- New session notes default to today's date in your time zone, not UTC.
- The quest checkbox is easier to tap on a phone. Journal text keeps any Markdown you type but shows it unformatted for now.
- Checks pass.

## 2026-11-06 19:13 — Journal screen

- You can now view and edit your character's personality traits, ideals, bonds, flaws, relationships, backstory, appearance, and freeform notes.
- Track active and completed quests with notes, record NPCs and landmarks in the world, and write dated session logs.
- All additions and updates support exact Undo and persist across reloads.
- Checks pass.

## 2026-11-06 19:08 — Journal engine commands and schema

- The character journal now supports narrative traits, freeform notes, open and completed quests, NPCs, locations, and dated session notes.
- All journal changes are logged through engine commands and can be undone.
- Checks pass.

## 2026-11-06 18:56 — Campaign setup milestone done

- Campaign books and optional rules are finished and verified on phone and desktop: rest variants, variant encumbrance and the potion house rule apply in play.
- Exact Undo restores prior state, and saved campaign rules survive a reload.
- Five hands-on checks for campaign setup and rule variants are in the manual QA list.
- Checks pass.

## 2026-11-06 16:49 — Campaign rules now apply in play

- Gritty and epic rests change how long short and long rests take on the clock.
- With variant encumbrance, carried weight lowers your speed and, when heavily loaded, adds disadvantage reminders for STR, DEX and CON rolls. Encumbrance Off hides load warnings.
- With the potion house rule, drinking a potion yourself in combat costs a bonus action; giving one to someone is still an action. Custom items can be marked as potions.
- Checks pass.

## 2026-11-06 13:12 — Pick books and optional rules per campaign

- Campaign settings now have checkboxes for each book (the Player's Handbook is always on) and for optional rules like feats, multiclassing and potions as a bonus action.
- You can also pick encumbrance (off, standard, variant) and rest length (standard, gritty, epic). These take effect in play in the next update.
- Turning a book on never turns on its rules; turning one off keeps what characters already have and lists it.
- Checks pass.

## 2026-11-06 13:07 — Campaign books and optional rules (behind the scenes)

- Campaigns can now store which books they use and which optional rules are on. Nothing changes on screen yet; the settings toggles come next.
- Removing a book later will never delete a character's spells, items or features from it. The app lists them and asks first.
- Checks pass.

## 2026-11-06 13:03 — Effects and conditions milestone done

- Effects on you and condition reminders are finished and checked on phone and desktop: Undo puts everything back exactly, and a reload keeps your effects.
- Five new hands-on checks are in the manual QA list, mainly comparing condition notes with your Player's Handbook.
- Next: Campaign Setup, where each campaign picks its books and optional rules. Checks pass.

## 2026-11-06 12:59 — What conditions do to your rolls

- Combat, Dashboard and Exploration show **Roll reminders** when you have a condition or exhaustion: advantage, disadvantage or automatic failure on attacks, checks and saves. The app never rolls or changes numbers for you.
- Save tiles on Home are tagged Auto-fail, Advantage or Disadvantage, and each condition shows a short note on what it does. Exhaustion lists every level you have.
- Check: situational lines such as prone (within 5 ft or farther) read clearly. Next: the M10 final check. Checks pass.

## 2026-11-06 12:39 — Add and edit effects on you

- Combat, Dashboard and Exploration now have **Add effect** and **Edit** for effects on you: set how long it lasts, when it ends (your next turn, a rest), conditions, bonuses to AC, saves and more, and damage resistances.
- The Sheet and the damage pad list resistances from active effects as reminders; you still enter damage after resistance yourself.
- Check: the editor feels quick enough at the table on your phone. Next: what each condition does to your rolls. Checks pass.

## 2026-11-06 12:29 — Effects that end on their own

- Behind the scenes, effects on you can now end at the start or end of your next turn, or when you finish a short or long rest. Ending combat clears turn-timed ones.
- Effects can also record resistances or immunities, and can be edited without removing them.
- Next: the editor to use this from Combat, Dashboard and Exploration. Checks pass.

## 2026-11-06 12:21 — Accounts ready; how to go online

- Accounts are finished on the app side. Your current version stays guest-only and works exactly as before.
- New guide, docs/HOSTING.md: create the free account database, add two settings, build and publish. GitHub Pages needs a small path change first unless you use a custom domain.
- Next: effects editor and conditions (M10). Checks pass.

## 2026-11-06 12:20 — Optional sign-in

- Settings gains an Account section with sign-in, Create account, Sync now and a "which version to keep" choice when needed.
- It only appears once the app is set up with an account server; the version you run now looks and works the same.
- Next: hosting steps and the accounts check. Checks pass.

## 2026-11-06 12:01 — Sync between devices (behind the scenes)

- Added the logic that moves campaigns and characters between this device and a future account, including deletions.
- If the same character changed on two devices, the app will ask which version to keep. It never overwrites quietly.
- Not visible yet; the sign-in screen comes next. Checks pass.

## 2026-11-06 11:58 — Account database rules

- Added the cloud database setup for future accounts: each person can only see and change their own campaigns and characters.
- Nothing is online yet; the app still works without an account.
- Next: an optional sign-in screen. Checks pass.

## 2026-11-06 11:53 — Groundwork for accounts

- The app now notes when each campaign and character last changed, and remembers deletions, so a future account can sync them between devices.
- Nothing changes for you: no sign-in, no new screens. Existing saves are upgraded on the next load.
- Next: the account database rules. Checks pass.

## 2026-11-06 11:36 — Class feature uses; M9 done

- Fighters, Barbarians, Monks, Clerics, Druids, Paladins, Rogues, Sorcerers, Warlocks and Wizards now count their limited features (Second Wind, Action Surge, Rage, Ki, Channel Divinity and more) from class level.
- Inventory and feature changes stay in step across Home, Sheet and Features, also offline and after Undo.
- Watch: a level 20 Barbarian shows 6 Rages, not unlimited (Q29). Lay on Hands points and Metamagic stay manual.
- Next: groundwork for optional accounts. Checks pass.

## 2026-11-06 11:26 — Features screen

- The Features page now lists everything your race, class, subclass, background and build give you, grouped by origin.
- Each card shows where it came from, its action cost, uses with − / + pips, a Use button and a favorite star for Home.
- Bonuses the app already applies are marked "Already counted on your sheet." Long rules text folds behind Show full text.
- Next: the M9 check-through. Checks pass.

## 2026-11-06 11:20 — Create your own items

- Inventory has a Create item button: name, type, rarity, weight, cost, a short description, charges and healing for consumables.
- Custom weapons and armor are based on a catalogue item, so they attack and protect like it and keep your proficiency.
- Custom items are saved with the character and travel with export/import. Edit or delete them under Custom items.
- Next: Features screen. Checks pass.

## 2026-11-06 11:03 — Use potions and consumables

- Potions, acid, oil, scrolls and other consumables now have Use controls in Inventory and in the Combat Items tab.
- Healing potions ask for your dice roll and heal you; in combat, drinking or giving one spends your action. Tick "An ally gives it to me" when someone else feeds it to you, which also works at 0 HP.
- Throws and other effects are still resolved at the table. Next: custom items. Checks pass.

## 2026-11-06 10:54 — Track item charges

- SRD magic items (wands, staffs, rings and more) can be added from the catalogue. Charged items show a counter with Use 1 and Set.
- At dawn or a rest, items that refill fully do so on their own; dice regains ask you to enter your roll, and you can Skip.
- Check the Inventory screen with a wand or staff. Next: consumables and potions. Checks pass.

## 2026-11-06 10:38 — Plan optional accounts

- New milestone MA after Inventory and Features: optional sign-in so each friend keeps their own campaigns and characters, with cloud sync.
- Guest mode, offline use and file export/import stay. Going online waits until you choose hosting; Supabase is the default plan.
- Work resumes on item charges. Checks pass.

## 2026-11-06 10:27 — Record and review attunement bonds

- Inventory shows recorded bonds and lets you mark or end them with shared Undo. New bonds respect the three-item limit and duplicate-copy restriction.
- Depleted and legacy records stay visible for review; missing requirements prompt a DM ruling. Rest timing and magical benefits remain manual.
- Check warnings, empty-item records and Undo on your devices. Work pauses for your review; charges are next. Checks pass.

## 2026-11-06 03:17 — Currency adjustments and carried weight

- Add or spend actual coins with a preview, saved history and Undo. Other denominations stay separate.
- Inventory computes value, coin weight and carried weight, including purchase bundles, and identifies missing weights beside shared carrying capacity.
- Check coin previews and load warnings against your table's rules. Attunement and charges are next. Checks pass.

## 2026-11-06 03:00 — Reject incomplete item files safely

- Character files must include recorded resources for every owned item. Invalid imports and failed loads leave saved data intact.
- Valid legacy item records still support editing, reload and Undo. Check error wording when importing edited files. Currency and carried weight are next. Checks pass.

## 2026-11-06 02:53 — Add and organize catalogue items

- Search the catalogue and record separate item copies with quantities, notes and containers. Purchase bundles suggest an initial count.
- Edit or remove a record with shared Undo; removing a container moves direct contents to Carried and keeps nested contents linked.
- Check Cancel, source warnings and container choices on your devices. Import validation, currency and carried weight are next. Checks pass.

## 2026-11-05 22:16 — Live item quantities and equipment

- Inventory shows each owned item, its notes and container. Adjust quantities and equipped gear without losing empty item records.
- Armor and weapons update shared AC, speed and attacks; armor proficiency and casting warnings keep DM exceptions explicit.
- Check duplicate items, outfit changes and Undo on phone and desktop. Adding catalogue items and editing notes are next. Checks pass.

## 2026-11-05 17:16 — Inventory and Features plan

- M9 starts with owned item quantities, equipment and container groups, keeping AC and attacks shared across screens.
- Currency, charges, consumables, portable custom items and Features follow as separate tasks. Review this order in PROGRESS. Checks pass.

## 2026-11-05 17:08 — Phase 1 complete

- Phase 1 now covers combat, spells, rests, character editing, Exploration, automatic backups and confirmed Reset across phone and desktop.
- Offline navigation, saved changes and Undo pass review; updates preserve open drafts.
- Check installation, keyboard flow, motion, Reset scope and full-session pace using MANUAL_QA. Inventory and Features are next. Checks pass.

## 2026-11-05 16:56 — Review and reset current resources

- Settings previews HP/resource recovery and removal of combat, conditions and effects before you confirm Reset.
- Build choices, belongings, money, time and history stay. A local backup and shared Undo preserve the previous character.
- Check Reset's scope on your own character, including Inspiration and item charges staying recorded. Phase 1 review is next. Checks pass.

## 2026-11-05 16:45 — Automatic local recovery points

- Imports and completed Long Rests now keep automatic workspace backups, covering every campaign and character. The latest 10 stay on this device.
- Failed saves preserve the original recovery point for Retry. Reset's backup support is ready; its Settings control is next.
- Check the import preview wording. Backup browsing and restore controls come in Phase 4. Checks pass.

## 2026-11-05 16:30 — Control review and clear saving states

- Settings visibly pauses preference controls during a save instead of silently ignoring changes.
- Reviewed Phase 1 controls and verified every standard combat action, including logged Undo and manual outcomes.
- Check the saving message and return focus on your device. Automatic backups are next. Checks pass.

## 2026-11-05 10:51 — Keyboard controls and readable states

- HP keypad buttons respect Enter and Space without applying changes early.
- Inputs keep clear focus rings; Escape closes desktop details after nested dialogs and previews finish.
- Damage text and used controls stay readable, with visible state labels.
- Check keyboard flow, focus and colors on your devices. Dead-button review is next. Checks pass.

## 2026-11-05 10:33 — Installable app and offline play

- Install OmniDnD from your browser and reopen character pages offline after an online visit. Local changes, reload and Undo keep working.
- Updates wait until all app windows close, preserving an open session and unsaved drafts.
- Check the installed icon, fonts, navigation and offline feel on your devices. Keyboard and contrast are next. Checks pass.

## 2026-11-05 10:18 — Full Phase 1 acceptance check

- Verified The Fool's full session from fresh resources through combat, reactions, rests and manual corrections.
- Shared values, required reloads and exact Undo stay consistent across Home, Spells, Combat, Explore and Sheet.
- Review the M7 manual checklist on your own character. Installation and offline use are next. Checks pass.

## 2026-11-05 10:07 — Exploration and M7 complete

- Explore brings utility spells, rituals, skills, passives and active effects together for the current character.
- The Dashboard clock and shared casting controls keep time, slots, preparation and effects consistent across screens.
- Check phone spacing, ritual availability and skill breakdowns on your own character. M8 hardening is next. Checks pass.

## 2026-11-05 03:53 — Minimal level-up and advancement previews

- Advance a recorded class using a roll or its average; review HP, Hit Dice, spell limits and changed resources before applying.
- Milestone campaigns hide XP. XP campaigns show readiness against the next recorded level, including a noted threshold override.
- Check the preview, campaign-method warning and Undo on your own character. Existing spending and game time stay recorded. Exploration is next. Checks pass.

## 2026-11-04 23:22 — Ability entry by campaign method

- Edit rolled bases, assign the standard array or check a point-buy purchase against 27 points. The budget stays visible while editing.
- Preview scores and modifiers with bonus sources listed separately. Saved edits keep current resources, locked HP entries and noted overrides.
- Check Save/Cancel and your campaign's method, including retained older scores. Minimal level-up is next. Checks pass.

## 2026-11-04 22:58 — Sheet Edit mode and noted overrides

- Edit identity, race, subclass, proficiencies and languages; save choices together or cancel the draft.
- Select a computed value, add a note and inspect its ✎ breakdown. Overrides carry through other screens and character export.
- Correct remaining resources without freezing future spending. Check retained grants, Reset and Undo. Ability entry is next. Checks pass.

## 2026-11-04 22:09 — Compact character header and one Undo

- Every character screen, including Spells, shares a compact status row with the latest change. Tap it for full history.
- One Undo follows character and workspace changes, including inside spell management and long history.
- Check phone spacing and whether the latest-change wording makes Undo clear. Sheet Edit mode is next. Checks pass.

## 2026-11-04 16:58 — Shorter docs and companion roadmap

- Project notes and QA lists are shorter, with a clear style for future updates.
- D80 and Q21 stay unchanged. Review D80 as Q22 at project end.
- M12 now plans creature companions, owner-derived stats and companion actions; Artificer support depends on M14. Checks pass.

## 2026-11-04 11:22 — Live Character Sheet and computed breakdowns

- Sheet shows saved abilities, saves, skills, proficiencies, defenses, attacks and casting values.
- Inspect number breakdowns and try ordinary Inspiration. Check other characters as well as The Fool.
- M7 continues with Edit mode and overrides. Checks pass.

## 2026-11-04 10:55 — Manual game clock and M6 complete

- Advance game time from Dashboard using presets or a custom duration. Due effects expire and changes support Undo.
- Check rest previews, the repeat-rest warning, Hit Dice recovery and manual slot corrections.
- M6 is complete; Character Sheet is next. Checks pass.

## 2026-11-04 03:39 — Live Dashboard and favorite actions

- Dashboard shows current resources, effects, conditions, ability summaries and recent history.
- Choose favorite spells, features and items. Check their descriptions, available actions and resource corrections.
- Standalone time controls are next. Checks pass.

## 2026-11-03 22:38 — Rest game-clock verification

- Short Rest adds one game hour and Long Rest adds eight, including midnight crossings and effect expiry.
- Check Cancel, refresh and Undo with timed effects. Checks pass.

## 2026-11-03 22:36 — Long Rest with recovery preview

- Long Rest previews recovery, Hit Dice, exhaustion, temporary HP and elapsed time before applying.
- Check the repeat-rest warning and recovery limits. Prepared casters can review spells after resting.
- Try refresh and Undo after a rest. Checks pass.

## 2026-11-03 22:20 — Short Rest with rolls and preview

- Add Hit Dice one at a time; CON and projected healing are computed. Song of Rest is offered when eligible.
- Review recovery and effect expiry before applying. Check Cancel, different die pools and Undo.
- Checks pass.

## 2026-11-03 22:04 — Combat milestone complete

- End Combat settles the final six seconds and returns surviving effects to game-time timers.
- Check resources stay intact, due effects end and Undo restores the previous fight.
- M5 is complete; rests are next. Checks pass.

## 2026-11-03 21:03 — Live effects and saved Combat history

- Effects show remaining rounds or game time, with End controls. Full history includes saved commands and Undo.
- Check timer readability, concentration links and ending individual effects. Checks pass.

## 2026-11-03 20:48 — Bonus-action spell flow verified

- Combat applies the 2014 bonus-action-spell restriction in either casting order. Show all keeps exceptions reachable.
- Check warning Cancel, overrides and one-action cantrips. Ordinary bonus-action features remain separate.
- Checks pass.

## 2026-11-03 20:32 — Reactions verified and boundary fixes

- Off-turn reaction spells, Cutting Words, opportunity attacks and Readied responses share one reaction pool.
- Try a second reaction, Cancel or override it, then start your next turn. Check depleted feature uses.
- Checks pass.

## 2026-11-03 15:55 — Live HP, concentration checks, and death saves

- HUD and Combat share damage, healing, temporary HP, concentration checks and death-save controls.
- Check separate damage instances, natural 1/20 outcomes and Undo. Open rulings remain for project-end review.
- Checks pass.

## 2026-11-03 10:49 — Live Combat actions, spells, and weapons

- Combat shows equipped weapons, selected spells, standard actions and owned features with current numbers.
- Check action costs, Dash, shared uses and self versus ally Invisibility. Targets and DM outcomes stay manual.
- Checks pass.

## 2026-11-03 10:19 — Live turn controls and movement

- Start and end turns, toggle economy and adjust movement. Later turns advance six seconds and restore turn resources.
- Check off-turn warnings, movement limits and Undo. Checks pass.

## 2026-11-03 03:02 — Combat starts from saved character state

- Start Combat opens a saved fight with the character’s current resources and computed initiative.
- Check starting, refreshing and Undo. Turn controls and actions are next. Checks pass.

## 2026-11-03 02:59 — Manage spells live; M4 complete

- Manage known and prepared spells by class, replace selections and change spell type tags.
- Check class limits, retained conflicts and Undo without changing play resources.
- M4 is complete; Combat is next. Checks pass.

## 2026-11-03 02:39 — Spell filters and saved favorites

- Search and combine spell filters, including school, casting time and favorites. Stars save across screens.
- Check combined filters, Clear and favorites after refresh or Undo. Checks pass.

## 2026-11-03 02:22 — Casting, healing, and rituals are live

- Cast from rows or previews, choose higher slots and enter rolled healing. Eligible rituals spend time instead of slots.
- Check self versus other targets, concentration changes, warning Cancel and Undo.
- Checks pass.

## 2026-11-02 21:42 — Live spell previews and accessible slot choices

- Spell previews show the selected class’s casting values and usable slot choices, including higher levels.
- Check phone previews, pinned details and characters with many slot levels. Checks pass.

## 2026-11-02 21:23 — Saved Spellbook groups and slot controls

- Spellbook shows selected spells, current casting values and saved slot pools. Slot adjustments agree with the HUD.
- Check empty spellbooks, slot corrections and Undo. Checks pass.

## 2026-11-02 15:55 — Settings live; M3 complete

- Save automation and reduced-motion preferences. Import and export characters from Settings.
- Check Assisted versus Manual warnings and motion comfort. Character reset remains scheduled for M8.
- M3 is complete; live Spellbook is next. Checks pass.

## 2026-11-02 15:44 — Reference, bookmarks, and Credits

- Reference offers edition-labeled links, shared personal bookmarks and source credits.
- Check bookmark editing, destination labels and the Credits page. Checks pass.

## 2026-11-02 15:32 — Campaign rules save and guide new characters

- Campaigns save leveling, HP and ability methods. New characters follow those choices.
- Check method descriptions and older entries: changing a method preserves existing choices and HP rolls.
- Checks pass.

## 2026-11-02 15:02 — Live Campaigns hub and character management

- Create characters in multiple campaigns, copy or delete them, and import or export character files.
- Check import previews, conflicting copies and management Undo. New characters keep optional choices unselected.
- Checks pass.

## 2026-11-02 14:26 — Local saving and undo survive refresh

- Character changes and Undo survive refresh. Save status explains retries, damaged records and conflicting windows.
- Check the messages are understandable and refresh returns the expected character. Checks pass.

## 2026-11-02 03:33 — Live HUD and command store

- HUD shows saved HP, slots and class resources, with adjustments, conditions, exhaustion and number breakdowns.
- Try temporary-HP replacement, Cancel and Undo. Saving across refresh is next.
- Checks pass.

## 2026-11-02 03:20 — All screens have routes

- Navigation reaches Companions, Credits and every planned screen. Future screens show their phase or milestone.
- Check navigation labels and placeholder messages. Checks pass.

## 2026-11-02 03:18 — Responsive shell and shared Details

- Desktop navigation collapses; selected details remain available across screens. Tablets use a drawer and phones use sheets.
- Check available space and readability with Details open at phone, tablet and desktop widths.
- Checks pass.

## 2026-11-02 02:59 — Changelog and git history

- Each finished task now has a dated entry describing what changed.
- Check this page for progress and manual follow-up. Checks pass.

## 2026-11-02 02:33 — M2 done: rules engine passes the full test scenario

- The rules engine covers the acceptance scenario: spells, combat, effects, rests, corrections and Undo.
- M2 is complete; live screens are next. Review the 2014 rulings against TEST_CHARACTER. Checks pass.

## 2026-11-02 02:30 — M2: The Fool's sheet values checked

- The Fool’s computed sheet values, Song of Rest and level-up results match the expected character.
- Compare the expected values in TEST_CHARACTER; live Sheet display comes later. Checks pass.

## 2026-11-02 — M2: every game action as an engine command

- Spells, damage, healing, turns, game time, rests and minimal level-up use logged, undoable commands.
- Check warnings and explicit overrides against the table’s rulings. Checks pass.

## 2026-11-02 — M2: command runner with undo

- Commands check requirements, explain blocks or warnings, and keep a reversible history.
- Check the warning choices and Undo behavior when live controls arrive. Checks pass.

## 2026-11-02 — M2: character sheet calculations

- Character numbers are computed from choices, including skills, HP, attacks, casting and resources.
- Each number retains its calculation parts for later explanations. Checks pass.

## 2026-11-02 — M2: The Fool's content

- The Fool’s non-SRD background, features, spells and marked cards have original summaries.
- Review the short spell and feature descriptions for rules accuracy. Checks pass.

## 2026-11-02 — M2: SRD import

- The bundled 2014 SRD supplies spells, features, classes, races, items and conditions.
- Check source labels when reviewing reference entries. Checks pass.

## 2026-11-02 — M2: data shapes and seed character

- Characters and campaigns have validated saved records, with The Fool and campaign #273 as the seed.
- Game time is independent of real time. Checks pass.

## 2026-11-02 — M1 signed off

- You approved the Dashboard, Spellbook and Combat key frames.
- The rules engine is next. Checks pass.

## 2026-11-01 — M1: low HP rolls setting

- Campaigns can allow negative HP gains or require at least one HP per level.
- Check which low-roll rule your table uses. Checks pass.

## 2026-11-01 — M1: review round 1

- Campaign frames, grouped resources, separate concentration, spell types and Combat without turn order are visible.
- Check the revised layout and labels. Checks pass.

## 2026-11-01 — M1: key frames

- Sample Dashboard, Spellbook and Combat screens are available on phone and desktop.
- Review their look and readability; live behavior comes later. Checks pass.

## 2026-11-01 — M0: project setup

- The app skeleton has its dark theme, typography and responsive foundation.
- Check readability on phone and desktop. Checks pass.

## 2026-11-01 — Planning

- Project docs describe the 2014 rules, public content policy and campaign choices.
- Review the plan and The Fool’s acceptance values. Checks pass.
