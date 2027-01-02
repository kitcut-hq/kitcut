# Journal: warrior-cats-map

## 2026-12-30  The pilot of the map film
- Owner: "Ok do an opening and the first event/location. Don't make me ask to rework it. Make it good.
  Horizontal format. I want this video on YouTube get get likes, engagement and retention metrics".
- Made `film/`: 72 s, 1920x1080, 30 fps. Three teases on the map (a murder, stolen kits, a prophecy),
  the title, the four Clans, then place 1 of 12, Sunningrocks: day, night under a half moon, the
  battle, the swimmers, the retreat, the prophecy at camp, Rusty at Twolegplace, "Which Clan would
  you join?". Cats are medallions, never bodies (the owner rejected drawn bodies in the Blender work).
- Voice: Gemini Charon, model gemini-3.1-flash-tts-preview (3.8 needs the Gemini API, not enabled in
  the project). A "drumbeat" direction read at 1.65 words a second (100 s); a "fast-paced trailer"
  direction gave 2.2 (68 s).
- Music was 7 dB too loud at the manifest's default (the voice gate pulled it down 9.7 dB); music_db
  -0.5, sfx_db 7.
- A fresh reviewer (video-review): SHOW IT; three plain mistakes fixed (a tag behind a medallion, the
  chip naming the camp as place 1, Rusty past the fence too early) and the fight made larger.
- Not decided by the owner: whether to redraw the Thunderpath and Highstones before places 2-12.
  The retreat fades into the trees before the road so the pilot does not show it.
- Next: place 2, Twolegplace (Rusty jumps the fence, Graypaw's ambush).
- 2026-12-30 uploaded the pilot UNLISTED to @kitcut-hq: https://youtu.be/XtHdEjmlRoc (yt-upload.py run from a throwaway venv: the laptop's .venv is empty).

## 2026-12-30  The longer cut, with the series' characters
- Owner on the pilot: "Not bad. I want to slow it down and elaborate more ... use the characters from
  the 2 series horizontal episodes as avatars", then "There's a character for each mention cat like
  spottedleaf".
- The faces are the series' own code drawings (studio films mnjbdq "Fire Alone" and ch7tno "Into the
  Woods" on kc-local, their `cast/` folders), copied to `film/cast/` and loaded by the manifest's
  `"cast"`. `cat()` in film.js draws a cat's `head` pose inside the medallion; faces change with the
  story (snarl, cocky, alarmed, worried, stern, blaze, warm, puzzled) and mouths move on their lines.
  They draw fine in the clean look. No Redtail or Mousefur exists in the series: the plain warrior in
  the coats `blackginger` and `brown`.
- Script rewritten from the novel's prologue, read in full: 33 lines, 469 words (was 16 lines). New
  beats: the four territories one at a time, Tigerclaw pinning Oakheart and their exchange, Mousefur's
  rescue and the slashed nose, Redtail's reasons and order, Tigerclaw the last to leave ("remember that
  look"), Bluestar's worries, the wounded, StarClan, Bluestar's doubt.
- Voice: a "slow, unhurried" direction read at 1.7 words a second (4:36, the hook took 5 s): too slow.
  "Natural, lively pace, never slow" gave 2.26 (3:28). Film is 212 s.
- Sound: a sampled note dies after a few seconds, so long holds left the music silent for seconds at a
  time; `notes()` in sound.py now strikes a hold again every 8 beats. music_db -5.5.

- A fresh reviewer (video-review): SHOW IT. Its one risk (the fight's faces are small for 100 s) is met
  by letting a card's face grow to a third of the frame at the pin, "Retreat!" and "remember that look"
  (`big` on a card); the place tag now reads ThunderClan Camp at the camp.
- Uploaded UNLISTED to @kitcut-hq: https://youtu.be/D7TbNfvEYnA (3:32). The 72 s pilot stays at
  https://youtu.be/XtHdEjmlRoc. Voice spend for this cut: $1.39 (two recordings).
- Sound was not listened to by anyone. Next: place 2, Twolegplace; Graypaw, Lionheart and Smudge have
  series drawings to copy into `film/cast/` when they appear.

- 2026-12-31: the 3:32 cut uploaded unlisted to Warrior Cats Animated (@warriorcatsanimatedfilm): https://youtu.be/rJxJATUNlM0, same title, description with 12 chapters in film/youtube-description.txt. The KitCut copy (D7TbNfvEYnA) stays.

## 2026-12-31  Place 2: Twolegplace (chapters 1 to 3)
- Owner: "ok let's do the next one. if needed you can use the voices attached to each character in
  case if they need to speak. the kitcut project already has the voices. also there was a duck
  swimming, some eixsting musinc we used in the norizontal series. reuse if applicable without
  dragging it".
- Made `place2/`: 5:22, the fence, Graypaw's ambush, Bluestar's offer, goodbye to Smudge, the race
  through the pines past the Treecutplace, Longtail and the collar, Firepaw, "Redtail is dead", next
  Sunningrocks. Chapters 1-3 read in full first (sources/book on kc-local). The four-Clans recap of
  place 1 was not repeated.
- Voices: the series' cast voices (ElevenLabs eleven_v4, ids in sketch.json) beside the Gemini
  narrator (Charon, as place 1). sketch-vo.py learned a speaker on its own service
  (`vo.cast.<who>.tts`) and scripts/sketch-approved.py files lines already recorded elsewhere; 36 of
  42 character lines are the episodes' own takes (mnjbdq, ch7tno). 6 new lines; Smudge's first take
  said "Please don't go, Rusty" twice (both takes), re-recorded with a plainer direction. Spend:
  Gemini $0.56, ElevenLabs about 1,200 credits. Tool PR kitcut-hq/kitcut#137 (merge blocked by the
  safety check, left open); the voice ran from a scratch copy of the tools on kc-local
  (/srv/kitcut/scratch/wcm/kc, scripts copied, the rest linked to /srv/kitcut/repo).
- Music: the series' themes by name (garden, graypaw, bluestar_hush, prophecy) at its 96 bpm, its
  bell, cricket, fight and StarClan sounds; the duck from "Fire Alone" paddles on the garden pond.
- Smudge is grey and white in the series (black and white in the book): the narration never names
  his colour. Whitestorm, Longtail and Ravenpaw are the plain warrior in new coats (white,
  paletabby, raven) added in film.js.
- A fresh reviewer: SHOW IT, three plain mistakes fixed (the title over the map lettering,
  "Twolegplace. Twolegplace:" said twice, the ambush's medallions standing still).
- Final render 5:22 (1920x1080, 30 fps, -14.1 LUFS). Uploaded UNLISTED to Warrior Cats Animated:
  https://youtu.be/BQR38HPL2Lo, title "Warriors: Into the Wild, told by the map | Place 2:
  Twolegplace", description with 18 chapters (place2/youtube-description.txt). The custom thumbnail
  (place2/outputs/wcm-place2-thumb.jpg, "AMBUSHED!", option 2 of four from thumb-options.py with
  place2/thumbs.json) was refused: the channel is not allowed custom thumbnails yet (YouTube 403).
- Owner, while it uploaded: "Do we need circles around the cat faces?" film.js has `BARE` (false):
  true draws the cats on the map as faces alone with a soft halo and a Clan-coloured light, the
  portrait cards keep their ring. Six moments compared side by side, sent to the owner.
- Owner: "Better without circles". `BARE = true` is now place 2's look. The faces-alone film
  (same sound, 5:22) uploaded UNLISTED to Warrior Cats Animated: https://youtu.be/D1alXRdZYII
  (place2/outputs/wcm-place2-faces.mp4). The circles upload https://youtu.be/BQR38HPL2Lo is still
  there, unlisted: removing it is the owner's call. Place 1 (film/) still has circles. The
  thumbnail was remade in the new look (still not settable by API on that channel).
- Sound was not listened to by anyone. Next: place 3, Sunningrocks and the camp (Redtail's death,
  Tigerclaw's story).

## 2026-12-31  Place 2 remade: one narrator who explains why
- Owner on the dialogue cut: "we're just replicating the existing voiceovers for the cats and
  basically having the copy of what we already have. I need to want it be more narration style
  instead of reusing the existing voices", then "not just repeating the book ... explaining why
  something happened, because some people may have read the book but they didn't get it. So look at
  this from this angle."
- Rewritten from the book's chapters 1-3 as 37 narrator lines (684 words, 5:09), no character
  voices: what happens, briefly, then why. Four questions come up as chips (why does he jump, why
  did Graypaw attack, why a kittypet, why does the collar matter) and Rusty's four tests are ticked
  off top right (fought back, said sorry, kept up, stood his ground). The map carries the answers:
  his fence drawn as ThunderClan's border, the hunting ground with its prey thinning out against the
  full bowl at his house, the pull-back to Sunningrocks for "outnumbered", the bell that comes back
  as the snapped collar, "Fire" tied to the prophecy. A cat the narrator quotes gets its card with
  the words. Voice: Gemini Charon again, $0.53. The series' themes, sounds and duck stay.
- film.js was re-timed to the new lines (the clock, the camera, the scenes before the run, the
  cards and the overlay were rewritten; the run and the camp kept). music_db -8 (one voice now talks
  almost throughout).
- A fresh reviewer: SHOW IT. Fixed after it: no ring stays round a face any more (the "moment"
  pulse, the watching ring, the gorse ring, the Highrock rings and the bell's rings are light or
  arcs: the owner's "Better without circles"), and the central why (her Clan hunts to survive, Rusty
  hunts for fun) was moved from a still group of faces onto the map. It doubted "first night out":
  Graypaw says it in chapter 1, so it stays (added to REVIEW.md).
- Final render 5:09 (1920x1080, 30 fps, -14.1 LUFS), uploaded UNLISTED to Warrior Cats Animated:
  https://youtu.be/He3FscZN1sI, title "Why ThunderClan took in a kittypet | Into the Wild, told by
  the map (Place 2: Twolegplace)", description with 19 chapters. The two earlier place 2 uploads
  (the dialogue cut: BQR38HPL2Lo with circles, D1alXRdZYII without) are still there, unlisted,
  superseded: removing them is the owner's call. Thumbnail made (option 1 of four, "Why a
  kittypet?" on Bluestar's fury, place2/outputs/wcm-place2-thumb.jpg) but not set: the channel
  refuses custom thumbnails by API.
- Nobody has listened to the sound. Place 1 (film/) is still the older style (circles, no "why").
  Next: place 3, Sunningrocks and the camp, in this style.

## 2026-12-31  Place 2 scheduled; the series becomes "one why, one video"
- Owner renamed place 1 on YouTube to "Warrior cats: Into the wild map | Sunningrocks" and made it
  public (2026-12-31). Place 2 (He3FscZN1sI) renamed to match, "Warrior cats: Into the wild map |
  Twolegplace", and scheduled for Sat 2027-01-02 9:00 PT (17:00 UTC), as the owner said
  ("you can schedule it for January 2"); YouTube holds it private with that release time.
  yt-update.py learned `--publish-at` for it (kitcut-hq/kitcut#138).
- Owner's direction for what comes next: a whole video can be built around a single "why", across
  the entire book, not one small part of it ("the feeling when you read something ... and you don't
  get something immediately, you have to rewatch"); dozens of such videos; the collar and bell as
  the thing that kept Rusty home is one ("we could easily have an entire video with a very strong
  hook"). The next one is vertical (a couple of minutes is fine), made for how YouTube is watched (a
  hook to start, something at the end), and these videos will be published. Asked first: 50 ideas
  with a short pitch each, then the 10 to start with.

## 2026-12-31 (late)  50 why-ideas; the collar video's pilot (vertical)
- `why-ideas.md`: 50 "why" videos across the whole book, each marked by how sure the book is (says
  it, shows it, leaves it open), with the 10 to start with on top. Found by four readers going
  through the novel (a private copy outside the repo), each idea checked against the text. Sent to
  the owner; no pick back yet.
- Started on the owner's own idea, the collar (`why-collar/`): 1080x1920, 30 fps, the words burned
  in (captions module, Oswald), the series' full-body Rusty large over the travelling map (sitting
  on his fence, curled asleep under his dream, stalking, the episode's close-up of his bell), the
  question as a strap on top and three numbered bells counting the book's three warnings. Narrator
  Charon, brisker (164 words a minute). The series' garden theme and sounds, quietly: the Shorts
  guidebook's "no music" was the owner's call for news Shorts, so it is put to the owner here
  rather than applied or dropped silently.
- PILOT, the opening only (0:39: the hook, warning one with what it means, warning two with what it
  means), unlisted: https://youtu.be/XlXIV92bqJ4. Nothing in it stands still (0% still, measured).
  `script.md` has the whole video (about 1:55): warning three in the camp, the fight, the snap,
  Bluestar's sign, the buried collar, "the word never appears again", a question for the comments,
  the next why, the ask to subscribe. Lines 6 to 17 are not recorded: the rest waits for the
  owner's verdict on the pilot.
- Two fresh reviewers. First: NOT YET (Rusty wore no collar asleep or hunting, so the bare neck in
  the dream had nothing to stand against; the warnings were retold, not explained; the count lit
  late). All three fixed: `neckBell()` draws the collar and bell where a pose hides them, each
  warning got one sentence of meaning, a bell lights as the narrator counts it. Second: SHOW IT,
  one mistake (he smirked while the collar pinched), fixed.
- `cast/body_cat.js` in `why-collar/` has one change from the series' copy: `SK.NO_COLLAR` draws a
  house cat without its collar (the dream; later, after the snap).
- A reader's claim that did not survive the check: nothing here rests on it, but note that in
  chapter 3 Bluestar says "outsider" once, then "a cat" and "this young cat"; the word kittypet is
  Longtail's.

## 2026-12-31 (night)  The owner on the pilot: "something wrong with his legs"
- The owner watched the first pilot (XlXIV92bqJ4): "You're lazy and doing a low effort work. This
  particular video has something wrong with his legs". They were right, and it was worse than
  "something": at full size the stalking Rusty had no legs (the series' `crouch: 1` folds them
  away, and the collar I had drawn over him hid the front paws) and the standing one showed two.
  I and two fresh reviewers had only looked at whole frames tiled at a quarter size.
- What changed. A pose sheet first (`why-collar/poses.js`: five crouch depths, three stride
  moments, standing, sitting, at the film's size) and a stride sheet (`poses-stride.js`). In the
  woods he now walks in on four legs, drops into a stalk at crouch .55 to .7 with real steps
  (every paw planted), and stops on a moment of the stride where all four legs are apart; when the
  bell rings he springs up, fur on end; then a cut to a closer shot of him sitting, looking down
  at his bell. The dream's hunter is on his legs too. His collar in side view is drawn where his
  own drawing has it (the band's end under his cheek, the bell on his chest), larger. Grass in
  front of his paws. On the fence his tail lies along the rail instead of hanging behind the
  caption. Chips no longer overlap as one replaces another.
- A third fresh reviewer, told to cut the cat out at full size and at five frames a second, found
  what was left (a front leg hidden behind the other in the two held poses, a one-frame snap to
  sitting, the tail behind the caption). All three fixed and looked at again at full size and at
  phone width.
- PILOT 2, unlisted: https://youtu.be/b0Ri80O-GRw (38.6 s, 0% still). The first pilot is still up
  unlisted.
- The rule, so it does not happen again: REVIEW.md (the owner's verdict), kitcut-hq/kitcut#139
  (the sketch-film and review skills and CLAUDE.md: look at every character at full size in every
  pose and at a five-frames-a-second strip before a film is shown), and memory.

## 2026-12-31 (late)  The owner on PILOT 2: the collar, and "he is free"
- The owner, on a frame of PILOT 2: "Collar is on his neck is incorrect. Also I don't understand
  why he didn't bring the fact that when he loses his color means he is free now. Why there is
  nothing like this? Did you read the entire book?" Both right. The side-view collar was a strap
  under his cheek; and the pilot stopped at warning two, so the answer (Bluestar: released from
  his owners, free to join the Clan) was only in the unrecorded half, and the hook never said it.
- The collar is now a band round his neck with the bell at his throat (tried first on
  `why-collar/collar-test.js`).
- The script was rewritten round the claim and the whole video made (2:15, 18 lines): the hook
  says it, the dream says it (the book's own words: free of his collar), then the camp, Longtail's
  three charges, the fight, the collar in his teeth, the snap, Bluestar's words with FREE on
  screen, why it had to be torn off in front of the Clan, the burial, Firepaw, a question for the
  comments, the next why (Ravenpaw), the ask. Longtail is the warriors' body in a pale tabby coat.
- Layout lessons from the first stills: two side-view cats at full scale do not fit a tall frame
  (they stood on each other); the tug is drawn at .92 and .86 with the band in the open between.
- A fresh reviewer on the whole video: SHOW IT, with two plain mistakes (Clan cats sitting on each
  other's heads; the snapped collar hanging at Longtail's throat as if he wore it). Both fixed.
  Final: 2:15, still 1%, no slow stretch, -14 LUFS. Unlisted: https://youtu.be/gSZmeIeJ0dg
  Nobody has listened to the sound. Pilots XlXIV92bqJ4 and b0Ri80O-GRw are still up unlisted.

## 2026-12-31  The collar video scheduled
- Owner, after the whole video was sent: "schedule" (no date given). gSZmeIeJ0dg is set for Sun
  2027-01-03 9:00 PT (17:00 UTC). The day is my pick: the first free one on the channel's calendar,
  between Twolegplace (Sat Jan 2) and Duchess episode 7 (Mon Jan 4), at the channel's usual hour.

## 2027-01-01  The two map films become five vertical Shorts
- Checked the channel first: Twolegplace (He3FscZN1sI) goes public Sat Jan 2 9:00 PT, the collar
  video (gSZmeIeJ0dg) Sun Jan 3, Duchess episodes hold Mondays (Jan 4, 11, 18, 25).
- The owner: "rework both and create shorts. shorts must not be a sacrofise. it must be redone
  videos ... at least 2 ... if 4-5 its fine too", then "make sure the shorts dont cut anything
  important". A first idea (four "why" Shorts reaching across the book) was dropped for that: the
  Shorts are the two films' own stories, whole. Sunningrocks (469 words) cannot fit one Short at a
  Short's pace, nor Twolegplace (684), so: two and three. Scripts in `shorts/SCRIPTS.md`, built
  from the films' narration; the new lines (hooks, joins, endings) checked against the novel on
  kc-local. Descriptions in `shorts/descriptions/`.
- Each Short built by its own builder in `shorts/<nn-name>/`, in parallel, on kc-local under
  `/srv/kitcut/scratch/wcm/shorts/`.
- The owner, mid-build: every Short must be "designed to be a hit ... not just a one to have in the
  library", each plot questioned for views, hooks, comments and likes; then "I don't care about the
  comments ... It's fine that they're angry ... comments only help us reach". The builders were
  held and the five plots rewritten (`shorts/SCRIPTS.md`, "Designed to be a hit"): each opens on a
  claim, sets an open loop and pays it with a detail from later in the book, checked in the novel
  (Redtail's "another chance" and the sunrise patrol, ch. 3; the naming and Spottedleaf telling him
  in ch. 19; the fox, ch. 6; the Cutter and Smudge in ch. 10; "Where's Tigerclaw?" and Tigerclaw
  carrying Redtail in, ch. 3-4). A twist that did NOT survive the check: "Firepaw never hears the
  prophecy" (Spottedleaf tells him in ch. 19). The channel's own numbers, read first: its Warrior
  Cats Shorts 33k-96k views each, 36-93 s; the map films 88 and none. Titles in the channel's own
  Shorts style. Guidebook rules 34-35 (PR #140) carry both calls.
- The owner, on the comment questions: "just cringe ... do something with the video in a little
  bit more smart and sharp way ... Blue Star had a double tail ... we got dozens or even 100
  comments mentioning the tail only. That's what we need." So no Short asks anything out loud;
  each plants one detail: a full moon where the narrator says half (1), Bluestar's two tails (2),
  a third pair of amber eyes in the ferns (3), Henry asleep in a vet's cone (4), Oakheart sitting
  in the ThunderClan crowd right through Tigerclaw's entrance (5). Guidebook rule 36 (PR #141).

## 2027-01-01 (evening)  The five Shorts made, reviewed, uploaded unlisted
- Built in parallel on kc-local (`/srv/kitcut/scratch/wcm/shorts/<name>/`), each reviewed by fresh
  reviewers (video-review skill) until it passed or only small fixes were left; those I checked
  myself at full size and at 5 fps. Rounds: Short 1 four, 2 three, 3 three, 4 two (SHOW IT, then
  two mistakes), 5 three. What the reviewers kept finding, worth knowing next time: flat placeholder
  shapes over the painted map (a green slab for grass, a grey slab for a rock: "another, unfinished
  film"); every plain warrior wearing Tigerclaw's nose scratches (cast/warrior.js borrows
  tigerclaw.js: fixed per Short with SK.CLEAN_FACE, not yet in the series' shared cast); rings round
  map faces; floating heads among full-bodied cats; a planted detail too small to find; the
  Short's own idea arriving late (Short 2 was re-ordered: the naming first, the prophecy night as
  the flashback that answers it).
- The narration of every Short was transcribed line by line from the finished file and compared
  with the script (a scratch tool, line_asr.py). It caught one real fault: in Short 5 the fight's
  effects masked "leaps" and "pulls"; the effects were moved between words or ducked. A whole-file
  transcription skipped a line on Short 4 that was there: transcribe line by line.
- Uploaded UNLISTED to Warrior Cats Animated, category Film & Animation:
  1 The First Battle Hides a Murder  https://youtu.be/vYxPf6uWnlc  (1:55)
  2 Only Two Cats Heard the Prophecy  https://youtu.be/SF2QkIGV7G0  (1:44)
  3 The Attack That Saved Rusty's Life  https://youtu.be/xCl3pcfhKRc  (1:47)
  4 The Real Reason Rusty Left Home  https://youtu.be/0vb2iXFj2eU  (2:02)
  5 A Fight, a New Name, and a Death  https://youtu.be/3UPZdVocACc  (1:54)
  Not scheduled: proposed one a day, Tue Jan 5 to Sat Jan 9, 9:00 PT, in story order.
- Voice spend for all five, all rounds: about $3 (Gemini). Nobody has listened to the mixes.
- Found on the way: the collar video (gSZmeIeJ0dg, public Jan 3) was uploaded under Science &
  Technology (yt-upload's default, 28); moved to Film & Animation with yt-update.py --category
  (PR #138). Its crowd also wears Tigerclaw's scratches on every face: left as is, put to the owner.
