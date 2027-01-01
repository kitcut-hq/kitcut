# Sketch Studio

One prompt in, and Claude writes, reviews and scores a **short hand-drawn (or painted, or collage) film** on
the kitcut sketch engine, narrated, 5 s to 8 minutes. It's a JSON API for an app backend, plus a page with
one prompt box. The public one runs on an Azure VM (`kitcut-studio-1`, since 2026-09-28;
`studio/deploy/README.md`), is reachable from outside through a Cloudflare named tunnel
(studio.kitcut.ai), and **makes several films at once**, each in a sandbox of its own. The
Windows commands below still run a studio on a laptop, for development -- never with the tunnel.

```powershell
pip install -r requirements-studio.txt       # once: the Claude Agent SDK (bundles Claude Code), pymongo, pywin32
# .env: ANTHROPIC_API_KEY=sk-ant-api...  MONGODB_URI=mongodb+srv://...  (STUDIO_TOKEN is made on first start)
git tag -f studio-stable HEAD                                            # choose the code to ship
powershell -ExecutionPolicy Bypass -File studio\serve.ps1 -Release       # snapshot + test it, (re)start the server on it
powershell -ExecutionPolicy Bypass -File studio\serve.ps1                # server + tunnel; prints the public URL
powershell -ExecutionPolicy Bypass -File studio\serve.ps1 -Restart       # restart the server only (drains first), same URL
powershell -ExecutionPolicy Bypass -File studio\serve.ps1 -Dev           # run this working tree instead of the release
powershell -ExecutionPolicy Bypass -File studio\serve.ps1 -Stop
python studio/agent.py --costs                  # what the runs have cost (from MongoDB)
python studio/agent.py --smoke [--auth api]   # one-turn check: key source, model, cost
python studio/agent.py "a paper plane delivers a coffee" [--auth api]   # one film from the command line
python studio/test_guard.py                     # the permission model, no API calls
python studio/test_sched.py                     # the scheduler's pools
python studio/test_isolation.py                 # names, the gate, secrets, the offline renderer, process kill
python studio/test_direction.py                 # one cached prompt per look, a film's choices, the recent note
python studio/test_server.py                    # the API end to end, 3 films at once, Claude stubbed out, no cost
python studio/test_media.py                     # the copy online, against a stand-in for Azure
python studio/test_delete_film.py               # a film deleted for good, against stand-ins: no network
python studio/test_share.py                     # a film's share page words and picture, Claude stubbed
python studio/test_outro.py                     # the Free plan's mark and closing, on a right-to-left film too
python studio/test_voroom.py                    # the voice's room, and vo.json "dry": a voice with none
python studio/test_paintref.py                  # a painting made from a project's picture ("ref": "pic_<name>")
python studio/test_characters.py                # painted characters and places in the cast, kept paintings, @name in a prompt
python studio/test_assets.py                    # one scene or character: its versions, pictures, going back to one
python studio/test_edits.py                     # an edit of one (edits.py), with a stand-in for Claude
```

`serve.ps1` writes the tunnel URL to `STUDIO_HOME\url.txt` and to MongoDB `kitcut.studio_hosts`.
A quick tunnel gets a **new random URL each time the tunnel starts**, and it has no uptime
guarantee (on 2026-09-27 one kept running while its host name stopped resolving, and the site
said "offline" until the tunnel was restarted). A **named tunnel** keeps one address: set
`STUDIO_TUNNEL` (the tunnel's UUID; its credentials in `~\.cloudflared\<uuid>.json`) and
`STUDIO_TUNNEL_HOST` (e.g. `studio.kitcut.ai`) in `.env`, and `serve.ps1` runs it instead. The
machine must stay on and awake.

## Where things live

`STUDIO_HOME` (default `C:\instafill\kitcut-studio`, next to this checkout; it must be on the
same drive):

```
releases\<sha12>\  current        the code the server runs (release.py), read-only
projects\studio-<stamp>-<rand6>\  one film each: its sandbox (below)
claude\<film-id>\                 Claude Code's config folder for that film's session (its transcript)
uploads\<sha20(client)>\          pictures and voice notes waiting for a film (uploads.py)
library\<sha20(client)>\          a signed-in person's cast and film memory (library.py, below)
outbox.jsonl  server.log  url.txt
```

Films made before the studio had a home (`projects\studio-<stamp>` in this checkout) are still
served from there, read-only.

## Releases: films never run on half-edited code

The server runs from a **release**: `git archive` of a commit (tag `studio-stable` by default)
unpacked into `releases\<sha12>` by `release.py`, which then runs the quick tests inside it and
makes it `current`. A release holds committed files only (no `.env`, no `projects\`, nobody's
uncommitted edits), so developers and their Claude sessions can edit this working tree freely:
nothing reaches a film being made until the next `serve.ps1 -Release`. Two things stay shared
with the working tree: `models\` (a junction: the soundfont cache) and the `.venv`. Every film,
and its record, names the release that made it.

A restart **drains**: the old server takes no new films (503 "restarting"), finishes the ones being
made, and leaves the queued ones for the new server, which picks them up. A server that starts
also finds what a crash left: queued films are made, films caught mixing or rendering are finished,
and films Claude was still writing are marked `interrupted`.

## Many films at once

Each film is a folder of its own (`film.py`), and nothing it does reaches outside it:

| | |
|---|---|
| **Claude** | its working directory is the film's folder; it may Read only there (not `temp\`, `studio.json`), and Write/Edit only `film.js`, `score.json`, `sfx.json`, `vo.json`, `paint.json` (painted and collage films) and its own engine copy, `engine\engine.js`, `engine\props.js` and its capabilities' modules -- a collage film's `engine\collage.js` (`film.engine_files`, `guard.py`). Paths are checked on their real path, so neither `..\` nor a link leads out. |
| **No shell** | Claude has no Bash. It drives the pipeline through the studio's own tools (`tools.py`, an in-process MCP server): `check`, `voice`, `paint`, `stills`, `sound`. Each runs one kitcut script on the film's manifest, and nothing else. |
| **Its files** | pinned and checked after every write and before every tool (`validate.py`): a painting's or an instrument's name can never name a path (the scripts refuse them too), and there are caps on lines, paintings, sounds and sizes. |
| **Secrets** | read into memory at start and taken out of the environment (`procs.py`). Claude Code gets only its auth; each step only what it needs (the voice the Google keys and ElevenLabs' for the backup voice, the painter OpenRouter's; the render and the mix none). |
| **The renderer** | the page a film's code runs in is served under a random key with a Content-Security-Policy that lets it reach only its own server, and Edge runs offline: no network, no other render, not this server. |
| **Processes** | every step runs in a Windows Job Object: a timeout or a cancel kills the step and all it started (Edge, ffmpeg) at once, and if the server dies, they die with it. |
| **Claude Code** | a config folder per film (`STUDIO_HOME\claude\<id>`), `setting_sources=[]`, `strict_mcp_config`, no claude.ai connectors. |

They share the machine through the scheduler (`sched.py`), first come, first served:

| Pool | Size | Who |
|---|---|---|
| `claude` | 3 (`STUDIO_PARALLEL`) | a film's Claude phase; the others queue (`STUDIO_MAX_QUEUE`, 5) |
| `browser` | 4 | review stills take 1, the final render 3 |
| `cpu` | 2 | the voice (Whisper, on the CPU: the GPU stays the renderer's) and the mix |

Time a film spends waiting for the machine does not count against its Claude time (20 minutes up
to 15 s of film, more for a longer one -- 136 minutes at 8 minutes: `film.limits()`). The page says what a film is waiting
for ("Waiting for the renderer: 1 film ahead"). A film sent with `X-Priority: 1` (the site's
plans with priority) joins every queue ahead of the films without it, first come first served
among its own.

## The public site

The public site is https://kitcut.ai (create.kitcut.ai redirects there), from
[kitcut-hq/sketch-studio](https://github.com/kitcut-hq/sketch-studio) on our Azure VM (app `kitcut`, Instafill/vm-stack):
- It serves a copy of `index.html`, and beside it `people-row.js` (the People row the page draws with, `/people-row.js`); keep both the same as the site's.
  - The page carries the site's sign-in UI and its credit line: what a film costs (one credit a
    second) and what is left this cycle, under the length slider.
  - Both appear only where `/api/me` answers, which is on the site and not here. On this
    server (token filled in) and through the bare tunnel (token form), the page works as it
    always has, and the slider is just a length from 5 to 60 s. On the site it runs to the
    plan's longest film (Pro: 8:00; `max_length` in the site's `lib/plans.js`, within `LENGTHS`
    here), and the rest of the track up to 8:00 is drawn but locked.
- It looks the tunnel URL up in `kitcut.studio_hosts`, so a restart needs no redeploy.
- **Anyone may watch there, but making (or stopping) a film needs an account** (Google, or a
  one-time link by email, sent through SendGrid from `hello@kitcut.ai`).
  - The site owns the accounts (MongoDB `kitcut.users`); this server knows nothing of them.
  - It forwards the page's calls with the token added server-side, plus `X-Client-Ip`.
  - For a film request, `X-Client-Ip` is the workspace the film belongs to: `o:<workspace id>`
    (a person's personal workspace has the person's id, and was sent as `u:<userId>` before
    workspaces; `clients.py` treats the two as one owner). The per-client limits below are per
    workspace, and `studio_runs.client` records whose film it was.
  - `X-Member: u:<userId>` says who asked. The film's record and `studio_runs` keep it as
    `member`, and uploads are that person's own (`server.uploader_of`).
  - A film request's `voice` is the narrator the person picked, `{source: "kitcut", voice}`.
    The voice is pinned in `vo.json` (`Film.vo_pins`), and Claude still directs how it is read
    (`docs/reference.md`, "Workspaces, and the narrator a person picks").
  - **ElevenLabs voices named in the prompt** (2026-11-19). A prompt that says "ElevenLabs" and
    gives voice ids ("Rusty: ElevenLabs S0ypc51SmsvcKXTWvjqJ, Smudge: mrQhZWGbb2k9qWJb5qeA") is read
    in those voices with the studio's own ElevenLabs key, never the site's relay
    (`film.prompt_voices`, kept in the record as `el_voices`). An id is a 20-character token with a
    digit or both cases in it; up to 12 are taken, once each. The model is the newest
    (`film.EL_MODEL`, `eleven_v4`) unless the prompt names another ElevenLabs model. `vo_pins` pins
    `tts`, `model`, `takes` 1 and `jobs` 2; Claude casts the ids itself (the narrator's in `voice`,
    each speaking character's in `cast` under a lower-case name, and `who` on their lines), told so
    by `agent.voice_note`. `validate._vo` takes only those ids and lets any character be cast by
    name. A character the project has as an actor (`actor-pack.py`, an animal too: `"body":
    "animal"`, drawn after its cast picture with `"reference"`, put in with `actor_put.py`) is cast
    under the actor's name and its mouth follows its voice; a painted character without one is only
    seen. The takes are KitCut's money: `sketch-vo.py studio_spend` logs each at list price in
    `audio/vo/spend.jsonl`, counted in the film's cost and the day's budget. A person's own
    ElevenLabs narrator (the site's voice setting) wins: such a film ignores the prompt's ids. The
    idea and the documents attached with it (a script with its cast) are read. The same change lets
    a project's actors speak their own lines: `validate` refused them before, although `actors.md`
    asks for it.
  - For other calls it is the visitor's IP.
  - The sign-up wall and the credits live in the site's `api/studio.js` and `lib/credits.js`,
    not here. The site holds a film's seconds before forwarding it, and settles them from this
    server's `studio_runs` record of the run: `done` is charged; `failed`, `interrupted` and
    `cancelled` are given back. **Keep those `state` names stable.** See that repo's README.
- `serve.ps1 -Stop` marks the studio offline there.

Limits on everything that reaches the studio, checked and taken together under one lock:
- **A day's spend:** `STUDIO_DAILY_USD`, default $100, counting a reserve for every film still
  being made: at least `STUDIO_RESERVE_USD` ($1.50), more for a longer film ($0.35 + $0.06 a
  second).
- **Lengths:** 5-480 s in 5 s steps. Who may ask for what (over a minute is Pro) is the site's
  business; so are its plans and credits.
- **One film in the making per client**, or as many as its plan allows (the site sends
  `X-At-Once: 2` for Pro, trusted like `X-Priority`; never more than `STUDIO_AT_ONCE_MAX`,
  default 2), and `STUDIO_PER_CLIENT_DAILY` (default 5) a day. Two films from one account each
  take a Claude slot. The same upload sent with both goes to the first; the second is told to
  add it again.

Past a limit, the request gets a 429 with a plain-English reason.

## The API (for the app backend)

Send the token (`STUDIO_TOKEN` in `.env`) with every call except `/api/health`. Any of these
works: `Authorization: Bearer <token>`, `X-Studio-Token: <token>`, or `?token=<token>`.

```bash
BASE=https://<name>.trycloudflare.com
curl -s -X POST $BASE/api/films -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" -d '{"prompt": "a paper plane delivers a coffee", "seconds": 10}'
# 202 {"id": "studio-20260925-131102-k3f9qa", "status": "queued|running", "position": 0, "status_url": "..."}

curl -s "$BASE/api/films/studio-20260925-131102-k3f9qa?since=0" -H "Authorization: Bearer $TOKEN"
# {"status": "queued|running|done|error|cancelled|lost", "stage": "queue|claude|sound|render|cast|online",
#  "wait": "Waiting for the renderer -- 1 film ahead", "position" (queued), "elapsed_s", "cost_usd",
#  "events": [...new since `since`], "next": <pass as since next time>,
#  when done: "video_url", "poster_url", "seconds", "stages", "tokens", "turns"; on error: "error"}

curl -s -X POST $BASE/api/films/<id>/cancel -H "Authorization: Bearer $TOKEN" -H "X-Client-Ip: <the same client>"
curl -s -o film.mp4 "<video_url from the status>"    # signed for 12 h: no token needed
curl -s $BASE/api/costs -H "Authorization: Bearer $TOKEN"     # spend totals and the latest runs
curl -s $BASE/api/films -H "Authorization: Bearer $TOKEN"     # finished films, newest first
curl -s $BASE/api/health                                      # running, queued, the pools, the release
```

**Poll the status, every 2-5 s.** There is no push, because quick tunnels do not carry
server-sent events. A 10 s film takes about 8-12 minutes, a minute-long one about half an hour,
most of it Claude (the site's `estimateMinutes`). A prompt may be up to 30,000 characters (`server.PROMPT_MAX`; it was 12,000 until 2026-10-09); a longer one is refused, never trimmed.
`GET /api/limits` (no token) lists the limits a person can meet, with no money in it: the
site's docs (kitcut.ai/docs) are built from it, so a change to a limit here means rebuilding
them (`npm run docs` in sketch-studio).

**Pictures and voice notes** (`uploads.py`). The page uploads each one as it is attached
(`POST /api/uploads`, the raw bytes), and a film request names them (`"attachments": [ids]`); a
film may then have no typed words at all. The kind is read off the file's first bytes (JPEG, PNG,
WebP pictures; WebM, Ogg, MP4, WAV, MP3 recordings), a picture must open in Pillow, a recording
may last 3 minutes. A voice note is written out in the background -- Gemini 3.1 Flash Lite on
Vertex, then Whisper large-v3-turbo on the CPU if that fails (`STUDIO_STT` overrides; measured by
`scripts/stt-compare.py`) -- and `GET /api/uploads/<id>` returns its words; a note with no speech
comes back empty without asking any engine, because every model tried invented words for
silence. Only the person who uploaded it (`X-Member`, else `X-Client-Ip`) can see or use an upload; what no film takes is
deleted after a day. A film copies its attachments into `inputs/` (Claude reads them, never
writes), pictures join the manifest's `images` as `upload1...`, and the first message lists them
with the instruction to look at each and say what it took it to be; a film nobody typed a word for
gets its title from Claude (`name_film`). Pictures film.js never draws leave the manifest before
the final render, so they never reach the film's files.

**A Short** (`film.FRAMES`, `film.CAPS["captions"]`, 2026-10-08). `"frame": "9:16"` (or
`"1:1"`; `"16:9"` is the default and is never recorded) makes a film from an idea in that frame:
the manifest's `frame`, the record's `frame`, and a paragraph in the first message
(`film.frame_note`) that replaces the brief's 1920x1080 -- the canvas, the box to keep to, and for
a tall film what a phone's own buttons cover (`film.TALL_COVERED`: the bottom fifth and a strip
down the right of the lower half). The system prompt is not touched, so every 16:9 film's prompt
is byte for byte what it was. `"captions": true` adds the `captions` capability: the engine
module `sketch/captions.js` draws the narration's words into the picture a card at a time, from
the voice timeline, in a band that depends on the frame's shape (`film.caption_band`, which
`studio/test_shorts.py` holds equal to the module's own `SK.captionBox`). The band is told with the
narration's first recording (`film.caption_note`, in the `voice` tool's answer), never in the first
message: a film with no narration has no captions, so its frame keeps no band clear (2026-12-04).
Claude keeps its own words out of the band and draws no captions of its own; a Short's picture runs
under the card, and a wide or square film keeps the band clear of what matters.

A tall film uses its whole height by default (2026-12-04): from the top safe line (y -850) to the
phone's title line (y 576) no scene leaves an empty band taller than `film.TALL_GAP` (300) -- above
it, below it or between its parts -- its parts laid along the height (one above another, a picture
as wide as the frame allows), its own parts reaching the title line (never a thin strip put there),
the picture or ground running on under the buttons; pictures may grow, the type never does
(no bigger than the words need), unless the person's idea asks for another layout. A narrated
Short's words stop at the caption band's top instead. Its `stills` measure the tallest empty band
in that height (`motion.ink_gap`: a row is drawn when it holds edges or colour away from the
ground's commonest one, a faint texture not) and name the frames over `TALL_GAP`
(`Tools.unspread`); a template keeps its own layout and a round its film's, so neither is told.
How it got here (bakeoff shorts-spread): the first full-frame line (2026-12-03) still had a
music-only ad end every beat at 54-74 % of the height, held above a caption band it never had;
"fill the frame" then scaled it 1.5x (studio-20261204-131116-cy7lpg); "spread or centre" centred
it; "a justified column" put the words high over a thin bar at the title line. Claude's
stills, strips and motion sheets show the cards, and so does the review. A YouTube Short needs both: YouTube shows
no soft subtitle track. From this machine: `python studio/agent.py "..." --frame 9:16 --captions`;
from the site: `npm run film -- make ... --short`. Not yet on the site's idea box.

A 9:16 film from an idea also opens as a feed needs it to (2026-10-09; `docs/shorts-guidebook.md`
is the rulebook and says why). Its first word comes 0.1 s in, not 0.5 (`film.vo_lead`,
`film.TALL_LEAD`: the lead in `vo.json` and in the pins `guard.pin_vo` puts back, so a film made
before this gets it with its next version). And the video's first frame is the film's own frame 0:
`Film.create` writes `"cover": false` into the manifest, because the renderer's cover frame is the
film's ending and a Shorts feed shows frame 0 before anything plays. The first message says both.

**No music** (`"music": false`; `agent.py --no-music`; the site's `npm run film -- make ...
--no-music`). The manifest gets `audio.music: false`, which `sketch-audio.py` obeys whatever the
score holds: no score event is played, and no pitched cue either (`_sketchaudio.TONAL_FX`: a
sampled note, a chime). The record says `"music": "none"` and the first message tells Claude to
leave the score empty. For a film from an idea in any frame; a template keeps its own sound.

**People** (`film.CAPS["people"]`). `"people": [{"upload": id, "name": "Alex"}]` (up to
`film.MAX_PEOPLE`, image uploads, one photo per person) and `"character_style"` (`"auto"` or a
style in `config/heads/looks.json` `"studio"`) put real people in the film as drawn characters
who talk. Their photos land in `inputs/person<i>`, the manifest's `heads` as `p1...`, and the
film gets the `people` capability (the `heads` engine module, `people.md` in the brief); drawing
them (`head-rig.py`, about $0.11 a person, `rigs/spend.jsonl`) starts with the film and the
picture tools wait for `rigs/ready.json`. The site asks the person to confirm permission before it
sends them. See "Talking heads" in `docs/reference.md`.

`GET /api/uploads` lists the asker's uploads no film has taken yet, newest first, each with
`expires_in` seconds (the assistants' `list_uploads`).

**Link-only films.** `"listed": false` in the film request keeps the film out of the gallery
(`GET /api/films`); the site also keeps it out of its sitemap and marks its page noindex. Its page
and link still work. `POST /api/films/<id>/listed {"listed": true|false}` lets the film's own
client switch it. `hidden` stays the operator's switch, separate from this. Films the site makes
for an assistant (its MCP server) come with `X-Source: mcp` and `X-App: <Claude|ChatGPT|...>`,
trusted like `X-Priority`, and are link-only unless the person asked for public; the record
keeps `source`, `app` and `listed`.

**Copies online** (`media.py`). A finished film's `film.mp4`, poster, link-preview card and
subtitles are copied to Azure blob storage (account `kitcutst`, container `films`, anonymous read,
`<id>/<file>`) as its last stage, "online", with a container SAS on the stored access policy
`studio-upload` (`STUDIO_MEDIA_BASE`, `STUDIO_MEDIA_SAS` in `.env`). The record keeps the URLs as
`media`; status and the gallery then hand those out instead of signed tunnel URLs, so a film plays
while this machine is off. A copy that fails leaves the film as it was. `python studio/media.py
--backfill` copies earlier films; `--film <id>` one; `--delete <id>` removes one. Never use the
container `media`: the catalog site's `upload-media.py` prunes it of anything not its own.

The copies can go to Cloudflare R2 instead, which charges nothing for downloads: set
`STUDIO_MEDIA_BASE` to the bucket's public address and folder (`https://media.kitcut.ai/films`),
`STUDIO_R2_ENDPOINT` to its S3 address (`https://<account>.r2.cloudflarestorage.com/<bucket>`) and
`STUDIO_R2_KEY_ID` / `STUDIO_R2_SECRET` to an R2 token that may write objects; the three win over
the SAS. Records keep the URLs they were given, so earlier films play from Azure until they are
moved: `media.py --move-from <old base> --blobs <names>` copies the files (again and again:
what is already there at the same size is skipped), then `--move-records <old base>` points
every record at the new place, the ones only the database still has included; both take
`--dry-run`. While the old place is kept, `STUDIO_MEDIA_OLD_BASE` names it: nothing is written
there, but a film deleted for good is removed there too, so its old address stops playing.

**Publishing to YouTube** (`youtube.py`). The public site holds each person's channel grants and
opens a resumable upload session with YouTube for the film. The studio gets only that session's
address:

```bash
curl -s -X POST $BASE/api/films/<id>/youtube -H "Authorization: Bearer $TOKEN" -H "X-Client-Ip: u:<account>" \
     -H "Content-Type: application/json" -d '{"to": "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&upload_id=...", "key": "<post id>"}'
# 202 {"key", "film", "state": "sending", "sent": 0, "size"}
curl -s $BASE/api/films/<id>/youtube/<post id> -H "Authorization: Bearer $TOKEN" -H "X-Client-Ip: u:<account>"
# {"state": "sending|done|failed", "sent", "size", "video": {"id", "privacy", "upload"}, "error"}
```

- **Who may send.** Only the film's own client, and only a finished film. The address must be
  YouTube's upload endpoint.
- **How it sends.** `outputs/film.mp4` goes up in 8 MiB pieces. After a dropped connection or a
  5xx, the studio asks the session how far it got and carries on from there.
- **Asking twice** with one key sends once.
- **Sends are kept in memory.** After a restart the site asks again, and the send picks up from
  what YouTube already has. The studio never holds a Google token.

**The title and description** (`ytdraft.py`) are written from the film, in the channel's voice.
The site reads the channel's latest uploads with its grant and sends them; the studio adds what
the film is (the narration with its times, who it is for, the pages its facts came from, what
Claude said it made) and asks Claude once:

```bash
curl -s -X POST $BASE/api/films/<id>/youtube/draft -H "Authorization: Bearer $TOKEN" -H "X-Client-Ip: u:<account>"      -H "Content-Type: application/json" -d '{"channel": {"id": "UC...", "title": "...", "handle": "@..."}, "recent": [{"title", "description", "tags"}]}'
# 202 {"state": "writing"}, or 200 with the draft when it is already written
curl -s $BASE/api/films/<id>/youtube/draft/<channel id> -H "Authorization: Bearer $TOKEN" -H "X-Client-Ip: u:<account>"
# {"state": "writing|done|failed", "title", "description", "tags", "language", "error"}
```

Only links it was given survive, chapters must fit the film, and a draft that pastes the prompt
back is refused. Try one by hand with `python studio/ytdraft.py --film <id> --sample-from @handle`
(`--plan` prints the ask and its price). Details: `docs/reference.md`.

**The thumbnail** (`thumbs.py`, `scripts/_thumb.py`): four options with a few big words on each,
offered in the publish dialog. A film that shows pictures (cut-outs, photographs) gets posters
composed from them -- one picture large on the film's own page, another behind it, the words beside
or above, by a template that varies with the film and the option; its writer answers four
`{at, hero, with, words}`, naming the pictures (`ytdraft.ASK_POSTERS`). What follows is the other
case, a film that draws everything itself, whose options are moments of it (and what a poster
falls back to). The same Claude call chooses them: it
sees a sheet of the film's clean moments with their times (made first, ~12 stills; no Free-plan
mark) and answers four `{at, words, layout, place}` -- headline, card, panel, headline, the first
the video's main message. Once the draft is written, the job makes the options the way YouTube
thumbnails are made: the settled frame near each moment with the film's own titles and labels left
out of it, its subject (the pictures it drew there, else saliency) pushed in on one side, the words
large on the other, drawn by the film itself in its own look (its title type and outline, colours,
labels and logo, read off it by `sketch/thumb.js`) in one browser run; options 1 and 3 carry its
logo. Then checks (legible at 168 px wide, 4.5:1 contrast, clear of YouTube's duration stamp). An
option that fails falls back (a glow of the film's paper, one of its cards, the frame alone) before
anyone sees it; options saved under an older design (`_thumb.DESIGN`) are made again. The first of
the four is the video's punch line -- a short title of 2-5 words -- very large on a dark box of the
film's colours over the frame as the film drew it (`layout_punch`, config `punch.options`; the
Yandex video's thumbnail, `docs/reference.md` "The punch line"); every option of a Short is one, at
its own 1080x1920 frame. The second is the video's title in a box of the film's accent on a whole
frame of the film (`layout_title`, config `title.options`); a title too long to read on a thumbnail
leaves it as its moment's own words. The other options' words are a short question the film answers
or a short quote of its narration, both kinds among them, and a title box carries its option's own
question or quote (`docs/reference.md` "A question or a quote"). Every worded layout tries a punch
before it gives up its words. The draft's
answer carries them:

```bash
# ... "thumbs": {"state": "making"} while they are made (~10-15 s), then
# ... "thumbs": {"state": "done", "v": "<draft key>", "options": [{"n", "path", "layout", "words", "at", "t"}]}
curl -s $BASE/files/<id>/youtube/<channel id>/thumb-1.jpg -H "Authorization: Bearer $TOKEN" > thumb-1.jpg
```

The site shows them through its own owner-only relay and, once YouTube has the video, sets the
one picked with `thumbnails.set` on its own grant; a failure (most often an unverified channel)
never fails the publish. They cost no model time beyond the draft's (+~$0.01): CPU and a browser,
at most `STUDIO_THUMB_JOBS` (2) at once. Try them by hand with `python studio/ytdraft.py --film <id>
--thumbs`, or on hand-written concepts with `python scripts/thumb-options.py --film <folder>`.

**The share page** (`share.py`): when a film is done, the studio also writes what its public page on
kitcut.ai shows -- a title (at most 70 characters), a one-line description (at most 155), its
language, and a picture in the film's own look (the thumbnail machinery above, two concepts instead
of four; `outputs/share.jpg` 1200x628 and `outputs/thumb.jpg` 1280x720, copied online beside the
film under names carrying a hash of the pictures, so a remade picture gets a new URL). It lands on the record as `share` (only that field is written) and in `GET /api/films/{id}`.
It runs in the background and never fails the film; about $0.05-0.13 on the key. Earlier films:
`python studio/share.py --missing --dry-run` prices it, without it does it (`ops.sh share` on the
VM). A film's own frame as the thumbnail instead of the drawn one: `python studio/share.py --film
<id> --frame 2` (`ops.sh share <id> --frame 2`; `off` puts the drawn one back). Details:
`docs/reference.md` "Share title and image".

## What it costs, and where that is recorded

Every run is a document in **MongoDB `kitcut.studio_runs`**. That's the database kitcut-web uses:
- `MONGODB_URI` is the Atlas `appmakers` cluster.
- The database name is always `kitcut`, as in kitcut-web's `lib/db.ts`.
- `store.py` documents every field.

When each document is written:
- **When the film is asked for** (`state: queued`), so it counts toward the day's limits at once.
- **When Claude starts** (`running`), **every ~5 s while it works** (the cost so far), when the
  studio takes over (`finishing`), and **once at the end** (`done | failed | cancelled`, or
  `interrupted` after a restart).

What each document holds: `cost_usd` (Claude + voice + paintings), `claude_cost_usd`,
`tts_cost_usd`, `image_cost_usd`, `tokens`, `turns`, `seconds`, `stages` (incl. `waited`, the
time spent queued for the machine), `calls` (one entry per Claude API response), `release`,
`engine_changed` (lines Claude changed in its engine copy; the diff is in the film's
`outputs\engine.diff`), `prompt` and `client`.

The Claude cost is the SDK's own figure, cross-checked by pricing the token counts at Opus 5.5
rates ($4 / $20 per million in / out; cache writes $5 (5 min) or $8 (1 h); cache reads $0.20).
The system prompt depends only on the look, so films made close together share Claude's prompt
cache. If the database can't be reached, the final record goes to `STUDIO_HOME\outbox.jsonl`,
and `python studio/agent.py --sync` sends it later. The authoritative bill is still the
Anthropic Console.

## How a long film is made: in scenes

Past `STUDIO_SCENES_OVER_S` seconds (unset: never), a film is not one conversation that grows
with it -- the 8-minute film llwtme reached 371k tokens and wrote its whole picture in one
57k-token reply, which cannot be written at all past ~18 minutes (docs/known-issues.md KI-034).
`scenes.py` makes it in passes, each a fresh conversation (`agent.make_scenes`):

- **director** -- the narration, recorded; `film.js` as the shared look (no draw); the plan,
  `scenes.json` (12-75 s scenes covering every line, `validate._scenes`); scene 1 as the pilot.
- **scene k** -- may write only `scenes/<id>.js` (the guard is given the file); is told the look,
  its own lines with their words' times, its neighbours' plans and summaries, and shown the last
  frames of the scene before; `stills` and `motion` look only at its own stretch.
- **editor** -- contact sheets of every boundary, the plan with what each scene became; fixes
  continuity, writes score.json and sfx.json.

Each pass's state and cost go to studio.json (`scenes`, never readable by Claude) as it ends. A
stall is picked up in the pass's own session; a pass gets 2 fresh tries; a stopping server leaves
the film in `claude` and the next leader carries it on from the pass under way (up to 3 times);
`resume.py` does the same by hand. Every opening is bounded -- a scene's is ~1.4k characters at
8, 16 and 30 minutes alike (`test_scenes.py`). The system prompt is today's with `prompts/scenes.md`
appended after its references, so it shares the cache with every other film up to there.
`ops.sh claude-log <film>` shows a line per pass. The design and what is still to measure:
docs/studio-scenes-plan.md.

## How a film is made

1. `server.py` (aiohttp, 127.0.0.1 only) admits the request, makes the film's folder
   (`film.py`: the manifest from `template/sketch.json`, the engine copy, an empty narration)
   and starts it; it waits for a Claude slot.
2. `agent.py` runs Claude (**Opus 5.5 by default**, `MODEL`; Opus 5.6 or Fable 5.2 when a paid
   plan picks one; at effort `EFFORT` = xhigh) through the
   **Claude Agent SDK**, which is Claude Code's agent loop as a library. The system prompt is
   `prompt.md` and the look's `looks/<look>.md`, with the engine, the cast, the two example films
   (`examples/`) and the sound notation read fresh from the code (written to a file: at ~130 KB
   it is too long for a Windows command line). The **collage** look (`looks/collage.md`) also
   carries `sketch/collage.js` and the example `config/sketch/collage-example/film.js` (~195 KB
   in all). It is the same for every film of a look, so it stays cached.

   **A look is a recipe of capabilities** (`film.CAPS`, `film.RECIPES`). A capability is one
   kind of material and everything the studio does for it: engine modules (copied into the
   film's `engine\` and named in its manifest's `"modules"`, so sketch-render loads them),
   fonts, the pictures it may paint (pins, cap and image keys in `paint.json`), the prompt
   references only its looks' briefs use (`fills`), and the choices `Film.direction()` records.
   Drawn is `grounds`; painted is `paintings` (Muse scenes, `limits()["images"]`); collage is
   `cutouts` (`"cutout": true` images, painted on a transparent background by the pinned
   `cutouts` model, `limits()["cutouts"]` of them) plus `collage` (`sketch/collage.js` and the
   print faces, `film.COLLAGE_FONTS`). Drawn and collage also have `lines3` (`sketch/space.js` and
   `sketch/lines3.js`: line-drawn 3D, its header in the prompt; not painted, where a filled flat
   object over a painting looks pasted on). A film's capabilities are fixed in its record when it is
   made (`Film.caps`); granting one to another look is a brief change, proven with
   `bakeoff.py` first. The film's length, the prompt and what recent films chose come in the first
   message.

   **Who it is for, and one bar.** Before anything else Claude decides from the prompt who the
   film is for and its mood (never assuming children unless the prompt says so), writes it as
   film.js's first line -- `// For: <who it is for>; <its mood>`, read back as
   `direction.audience` -- and holds the whole film to one bar: professionally made for that
   audience. The review looks at the sheet against that line before any detail.

   **The brief carries no style.** Every sentence of `prompt.md` and `looks/*.md` is one of
   three kinds: *capability* -- what exists and how to call it (grounds, styles, props, fonts,
   instruments, voices, sound generators), described by what each thing is, never what it is
   for; *craft* -- faults in any style (text cut off, overlaps, a blank frame 0, a dead stretch,
   a scene waiting empty for its subject, levels); or *the bar* above. Nothing says what a film
   should look or sound like; that is the person's to say in the prompt, or Claude's to choose.
   The brief used to prescribe -- "characters give a film its charm... an object with a face",
   "a place, not a page", "pop/boing on appearances", a subject beside every menu entry -- and
   34 of 46 films drew faces or the cartoon kid, an 8-minute documentary about Dell and HP among
   them (studio-20260927-171047-mgkibw). A protective style rule ("watercolour is for children
   only", a checker refusing faces on serious films) is the same mistake pointing the other
   way. Measure a change to the brief with `bakeoff.py` (below) before it ships.

   **Films that don't all look alike.** Every film starts from the same instructions, so the
   prompt makes Claude choose a direction first -- what fills the frame, the ground
   (`SK.setGround`), the voice and its direction, an ensemble and a tempo, for a painted film the
   painting style -- from menus of choices tested together (`config/sketch/grounds/` renders
   every ground). The first message then lists what the last eight finished films chose
   (`recent_films`, counts only, never their prompts; never the audience), and Claude chooses
   freshly unless the prompt calls for a repeat. What each film chose is kept as `direction` in
   its record and in Mongo.
   **The real thing, from the web.** A film about something that exists -- a company, a product,
   a person, an event -- is watched by people who know it, so Claude looks it up first
   (WebSearch, WebFetch) and shows it as it is. Three studio tools, all `scripts/web-grab.py`,
   bring it in beside the manifest: `picture` (a logo or photo by its URL -- SVG and ICO too --
   as `web/<name>.png|jpg`, drawn with `SK.image('web_<name>', ...)`), `page` (a browser's
   photograph of a web page, as `web/<name>.jpg`), and `font` (a Google Fonts family, whole
   files, as `web/fonts/*.ttf` in the manifest's fonts). Up to 12 pictures and 3 families a
   film (`tools.MAX_WEB_*`); unused pictures leave before the final render; where each came from
   is in `web/sources.json`. Until 2026-09-28 the studio had no web at all (the sandbox was made
   while it ran on the laptop): a customer's Instafill.ai announcement
   (studio-20260928-135513-pizula) got an invented logo, an invented UI in a comic font and no
   facts, and said so. **Only the public internet is reached**: `scripts/_web.py` checks every
   connection and redirect as it is made (no private, loopback, link-local -- the cloud's
   metadata service -- shared or Azure host address), guard.py holds WebFetch to the same rule,
   and the VM's network rule denies outbound to the VNet (`deploy/vm.sh network`). A search is
   priced at $0.01 (`WEB_SEARCH_USD`, `tokens.web_search`).
3. Claude writes the narration and records it (`voice`), writes `film.js` (for a painted film,
   the paintings first), renders review stills and looks at the sheet, runs `motion` -- the film a few
   times a second: the whole of it a frame a second on sheets, its cuts, any stretch where nothing
   moves for 4 s, and what the drawing code shows for a moment only (`motion.py`, "A second pair
   of eyes" below) -- looks inside the seconds with `strip`, fixes what it sees, writes the score
   and the cues, and checks the soundtrack (`sound`). It is told its working time
   (`film.limits`). **When the time runs out,** a film that is whole and passes the checks is
   finished anyway (`overtime` on its record); one whose picture is written gets one short last
   turn in the same session to write what is missing (`wrap_up`, 4 minutes); only then does it
   fail.
   **The length is a target, not a wall** (`film.may_run_to`, `tools.fit_length`, 2026-10-09).
   The film is written to the length asked for, and the narration's word budget is unchanged
   (`agent.narration_words`). But after every recording, and once more before the final mix, the
   studio makes the film as long as its narration needs: a last word that ends within 0.8 s of
   the end (under the closing fade) or past it lengthens the film to 1.5 s after that word
   (`TAIL_S`), however long that is (until 2026-11-26 it stopped a quarter over what was asked;
   the owner: "remove those limits"). Only a vertical film asked for inside YouTube's three
   minutes stays inside them (`film.may_run_to` returns 180 for it, None for every other). A
   narration recorded shorter again brings the film back; it never goes below what was asked.
   Only past that allowance is Claude told to cut words. The manifest's `duration` is what
   changes; the record keeps `length` (what was asked: credits, limits) and gets `runs` (what it
   became). `SK.film` plays to the manifest's length whatever `duration` film.js names
   (`SK.LENGTH`, set by the page: `sketch/engine.js`), so the fade-out follows the real end. A
   template's film keeps its template's length. A line may ask for quiet before it
   (`{"text": ..., "pause": 1.5}`: `sketch-vo.py`; any length since 2026-11-26), which is how a gag
   gets a beat without words, and a film may have a narration line for every 3 s (it was every
   5: `film.limits`). Before this, the length was fixed: Leo episode 11 (odoais) went out with
   its last line faded under its last word and 59 lines merged into 48 with no pause anywhere
   (docs/known-issues.md, KI-062).
   **A length left to Claude** (`"auto_length": true`, kitcut.ai's "Let Claude choose the
   length" on paid plans; 2026-10-16): `seconds` is then the longest the film may be, which the
   site holds in credits. The film is laid out at that and recorded with `auto_length` and
   `length_max`; the first thing `make_film` does is one short turn of Claude, with no tools
   (`agent.pick_length`: the idea, what came with it, the project's brief, the range), that
   answers with a length. `Film.relength` lays the film out again at it (the manifest, the
   paintings' cap, scenes past `STUDIO_SCENES_OVER_S`), the record's and the run's `length`
   become it (`length_picked`), and the site gives back the rest of what it held at once. No
   answer in `PICK_TIMEOUT_S`: `PICK_FALLBACK_S`, or the longest when that is less. Everything
   after is made for the length picked, as for one the person chose; the turn's cost goes into
   Claude's (`length_pick_usd`). `python studio/test_autolength.py` covers it.
4. The studio reads the finished film once more itself, and Claude gets one bounded turn to fix
   what must be fixed ("A second pair of eyes" below).
5. The studio then mixes the soundtrack and renders the video (three browsers at once), and the
   MP4 lands in the film's `outputs\film.mp4`.

### A second pair of eyes (`motion.py`, `sketch/probe.js`, `review.py`)

A film's author checks it against what it meant to draw, and misses what it did not mean. Three
two-minute episodes shipped on 2026-10-07 with 4-8 glitches each that last between a tenth of a
second and a second (docs/known-issues.md, KI-059): the author had looked at twelve frames. Three
things now look at every film, and each was measured on a bench of those glitches before it was
wired in (`python studio/defects.py --score`; the labels are `bakeoff/defects.json`, the film
folders stay out of the repo).

- **The whole film, a frame a second.** `motion` tiles the frames it already renders onto sheets
  of 20 (`outputs/review/film-01.jpg` ...), each frame with its time and the words being said in
  that second (`motion.sheets`), in the film's own shape. `strip` shows up to six moments as eight
  frames a tenth of a second apart (`outputs/review/strip-N.jpg`). The review step of every look
  is written round them: read the whole film against the narration, then strip every moment
  somebody goes into, out of or behind something, turns round, or changes place.
- **What the drawing code shows.** The same browser run plays the film once more every 0.1 s
  without painting it (`sketch-render.py --stills ... --probe 0.1`, `sketch/probe.js`): each call
  made through a cast object (`SK.cast.duchess.sit(...)`) is a named scope, and the canvas calls
  inside it are counted instead of drawn -- where it drew, under what transform, through what
  clip. A muted frame costs about 10 ms; a film that will not fit 30 s is read at a coarser step,
  whole. `motion.events()` turns the report into sentences: the same character on screen twice for
  a moment (two functions of one cast member that otherwise take turns), a body cut by the edge of
  what it is inside (more than 30% of it hidden by the clip it was called in: a cat inside her
  carrier loses 25% and looks right, one too big for its door 49-60%), going into or out of a
  thing, squashed through flat (the ratio of its transform's two scales under 0.6, and changing),
  a jump across the frame, and a colour laid over the whole frame that comes or goes (kept only
  when the pixels move with it: `motion.shown`). Nothing is asked of how a film is written: a set
  fills the frame, furniture never leaves its place in the world and is there as long as its set,
  a carrier has others drawn inside it; what is left is somebody. These are pointers for a closer
  look, never verdicts: a door turns through flat too, and a cat may be half hidden on purpose.
  What a film draws with its own local functions has no name and is not reported.
- **The reader** (`review.py`). After the author's last turn the studio lays the film out the
  same way and a fresh Claude, with no tools and nothing of the author's conversation, reads it
  against a fixed list of glitch kinds (`prompts/review.md`: through, squash, double, poke, idle,
  untold, wash, stray, text, apart, float, cutoff, continuity, misread, rule, camera -- never taste). Two calls: the whole film, with
  the narration's times and the machine's notes; then close-ups of the moments it and the machine
  asked for. A finding is a `must` only when a viewer would call it a mistake at normal speed;
  one about framing or continuity never is (`SOFT`), and a body through a wall, squashed or twice
  on screen for 0.3 s or more always is, whatever the reader called it (`HARD`: a reader told to
  be sure reported a dog's head in a wall as "could be better", and the fix turn left it).
  When there are any, Claude's own session gets one turn of `FIX_S` (6 minutes, effort high, the
  tools `check`, `stills` and `strip` only) to fix exactly those. The fix is then judged: the
  film must still run, the narration's words must not have moved (vo.json is put back), and the
  frames that changed more than 2 s away from every finding are shown to the reader side by side
  with what they were; a fix that broke something is thrown away (`temp/before-review`) and the
  film goes out as its author finished it. What it found and what came of it is kept under
  `review` on the film's record (`outcome`: clean, fixed, or kept as it was and why), its cost in
  `review_cost_usd`, its time in `stages.review`.

**What its owner sent a film back for (2026-10-09, KI-062).** Leo episode 11 was read "clean" and
came back the same evening: a boy seen from behind with his head floating over his shoulders, a
city drawn on the sea, a phone message too small to read, a phone hanging under a hand. None of
it moves, so nothing above was looking for it. Three additions:

- **Two more measurements in the probe.** `g`: a figure drawn in two pieces. A figure is what one
  cast call draws (not a place) or one `SK.at(...)` group of the film's own code; the boxes of
  the solid marks drawn inside it (each cut to the clip in force, so a wash's texture counts as
  its shape) are projected on the vertical, and a band of nothing that leaves an upper and a
  lower piece, each of four marks or more and 12% of the figure's height or more, one above the
  other, is a gap. `motion.events` tells it as `apart` when it lasts 1.5 s (`APART_S`: a boiling
  line opens a gap for a moment; a sun's rays did, for 0.75 s at a time). `x`: words set small.
  `SK.txt` is wrapped (it draws a string a character at a time), and the type size is taken as it
  lands on the frame, under the camera's zoom; under 3% of the frame's height (`SMALL`, 32 px of
  1080) for 1.5 s it is told as `small`, the six smallest. On episode 11 as it went out: the head
  (1:14 to 1:22 and 1:30) and the message ("Why are you not home yet?", 28 px beside 44 px
  lines). Both are measurements that point; they are in the author's `motion` and in the
  reader's notes, and `apart` gets a close-up.
- **Two more kinds for the reader** (`prompts/review.md`): `apart` (a body in pieces: always a
  must when it lasts, `HARD`) and `float` (what should stand on the ground or be held does not:
  buildings on water, a post through the road, a phone beside a hand). Words the story needs
  that cannot be read are a must.
- **The fix turn takes small things too** (`review.to_fix`, `EASY`): after the musts, up to three
  "could be better" findings of the kinds `text`, `float` and `stray`, each one local change. It
  gets two minutes more for each thing past the second, to fifteen (`fix_s`). Episode 11 had three
  such findings on its list and no fix turn.
- **A measured gap stands by itself** (`review.measured`). The reader sees frames at a fifth of
  their size: the head, 12 px off the shoulders on a 1080 px frame, is under three pixels there,
  and the reader left it out with the machine's note and a close-up in front of it. An `apart`
  measured for 3 s or more that the reader did not report goes to the fix turn as a must, said
  as a measurement ("look at a still at full size; join them, or leave them if they are meant").

Episode 11 as it went out, read again with all of this (2026-10-09, one reading): two musts (the
phone hanging under the hand, the message nobody can read) and the measured head, where the
reading that shipped had none. Still not found: the city on the sea, which a reader takes for a
far shore. What stands where is the brief's to get right, not the reader's to catch.

**The camera changing for no reason (2026-11-30).** Warrior Cats episode 2 came back from its
owner for "constant random camera changing" in scenes where nothing changes. Its code kept one
shot per spoken line: 96 cuts in seven minutes, shots of 1.2-2.4 s through a conversation where
the four cats sit still, and 15 cuts from a close-up to the same close-up nudged (x1.05-x1.19,
under a third of the view). Nothing above looked at the camera itself. Three additions:

- **A rule for the author** (`prompt.md`, "The camera cuts for a reason", and the editor's first
  step): a cut shows something new or plainly closer or wider; a reframe is a move, never a cut;
  a still conversation holds a shot for a few lines; few framings, never a nudged copy of one.
- **Two measurements in the probe** (`motion._camera`, from each probe frame's camera): a *snap*
  is the view leaping in one step by 3% or more and four times its neighbouring steps (an eased
  push changes alike every step). `reframe`: a snap under x1.25 and under 0.3 of the view with the
  same people on screen either side, a jump cut. `choppy`: five snaps or more at under 3 s a shot
  on average while nobody on screen moves a quarter of the view (a chase is cut fast on purpose).
  On episode 2's own code they find 11 reframes (3:08-5:17) and 5 choppy stretches; on a push, a
  cut to another cat, a shot every 4 s and a chase, nothing (`test_review.py`, "camera").
- **A kind for the reader** (`prompts/review.md`): `camera`, and the fix turn takes it like
  `text` and `float` (`EASY`); a reframe gets a close-up (`STRIP_KINDS`).

**What the frame cuts and what it covers (2026-12-02).** The owner's framing guidelines ask for
every frame composed on purpose. The directing round taught the author the rules (`prompt.md`,
"Where the frame cuts") and measured two of them; this round adds the rest that boxes can measure.
Every one is a measurement in frame fractions, turned into a sentence by `motion.py`; none fails a
film, and nothing reframes a shot by itself (it would fight the author's camera at the thresholds).

- **What the edge cuts** (`edge`, probe.js `e` and the cast's boxes). Words cut by the frame at any
  size; a thing that shows only a sliver (`EDGE_SLIVER`, under 15% of it) or is nicked (over
  `EDGE_NICK`, 85%); a standing figure cut by the bottom edge through 55-97% of its height
  (`EDGE_LEGS`: its legs) or at the neck. Held 1.2 s (`EDGE_S`). Umbrella (the directing bakeoff)
  cut its girl at the knees and "MARKET DAY" short of its first letters. Up to three go to the
  fix turn as measured cutoffs (`review.MAX_EDGES`), in the reader's words when it saw them too.
- **A camera move faster than the film** (`fast`, `sh` and `d`): over 0.3 s within one shot,
  zoom faster than `FAST_ZOOM` or a pan faster than `FAST_PAN`. Star's push that doubled the
  picture in 0.6 s over a bedtime line. Up to two reach the fix turn as `camera`.
- **The shot list as data** (`studio/shots.py`). The `// Shots:` block the author writes under
  `// For:` is parsed: times (`0.0-3.1`, `0:18-0:20.5`, `25-end`), words, feeling, the first size
  word (wide, medium -- a two-shot is one --, close, insert). Two tags may end a line: `@name`, the
  shot's subject, and `[meant]`, which sets the shot's framing events (edge, overtext, text,
  headroom, room) aside as kind `meant`: listed to the author and by `review.py --machine`, never
  read nor sent to the fix turn. `shot`: a shot planned close whose subject is wide throughout,
  or planned wide and filling the frame throughout (`SIZE_CLOSE` 1.6 frame heights or under 40%
  shown is close, `SIZE_WIDE` under 0.5 whole on the frame is wide); a push in that gets there,
  or one step off, is not told.
- **Words over a face** (`overtext`, probe.js `tx`: every piece of words, any size, with the cast
  call that drew it and when in the frame it was drawn). Where the face is:
  - **in the film's own pictures** (a painted film's people, a collage's cut-outs): sketch-render
    `--probe` looks for faces in each picture the film drew (`scripts/_faces.py`: YuNet,
    head-rig.py's model, on the clean picture before any words are laid on it) and saves them as
    `report.faces`; probe.js `pp` says where each draw of a picture lands on the frame and which part
    of it was drawn, and `motion.py` puts each face there, through the camera. A face is brows to
    chin round YuNet's five landmarks (its own box runs to the hairline); one counts with half of it
    on the frame, its eyes, and its brows (`FACE_SHOWS`, `FACE_CUT`): a face the frame's top cuts
    at the eyes is an edge's business. Words drawn before the picture are under it, not over it;
  - **a head the engine lays out** (`fg`): an actor pack's head, or the face `SK.head` says it drew
    (brow to chin, not `SK.headBox`, which runs to a photo's shoulders), less its last sixth, where
    a name plate sits;
  - and, as a guess, **a figure the cast draws**: the top `FACE_PART` (30%) of its opaque marks,
    never in a box more than `FACE_WIDE` (2.5) times wider than tall (a band across the frame is a
    sky or a shelf). A guess is told to the author only, as `text` ("over the top of the queen,
    where its head would be"): a member's calls hold its props too (the queen's came with her
    carrier), and every face it raised on the November films was wrong.
  Words lie over a face when `OVER_MIN` (20%) of their box is on it with their middle there, or
  when they cover `FACE_COVER` (15%) of the face (a banner run across a cheek); held 1.2 s. Not
  counted: the narration's own captions (`cap`), words a figure draws itself, a sound word beside a
  face. Over the rest of a body it is `text`, told to the author only (a label meant for it, as
  often as not). A measured face (`overtext`) reaches the fix turn as a must
  (`review.FACES_TO_FIX`): see below.
- **Room round a figure** (`headroom`, `room`). Headroom: a figure whole on the frame, a quarter of
  it tall or more, with less than 2% of the frame above it (`HEAD_MIN`); or the only figure, cut by
  the bottom edge and half the frame tall or more, whose top sits below 35% of the frame
  (`HEAD_MAX`). A figure on its way somewhere (`MOVING`) is exempt. Walking room: a figure moving
  steadily one way within one shot (`ROOM_SPEED`, 5% of the view a second, for `ROOM_S` 1.5 s)
  with under 5% of the frame ahead of it and over 30% behind, unless it crosses that edge within
  a second (an exit). Room towards a gaze is not measured: the probe does not know which way a
  figure faces. Both are told to the author only.
- **Words covered, run off their card, or on other words** (`covered`, `straddle`; probe.js `sf`).
  Every call of one of SK's own functions is a thing, and what it paints opaque itself -- fills
  and pictures, not lines, words or light (a glow is a gradient), a picture only where it is
  opaque, a collage canvas inside its shadow margin -- is its surface, named for the call the film
  made (`SK.sheet`, not the `SK.place` inside it); the film's own fills, in a group (`SK.layer`,
  `SK.at` ...) or outside any, are each a surface of their own. What a cast member draws is a
  figure, the face check's, never a surface. The probe keeps the surfaces near words, with when
  each was drawn and the things it was drawn inside; the words (`tx`) carry the same, and how they
  are drawn: type (measured to its line, `INK`, not the descenders' room under it), a collage
  label with a ground of its own (a tape), or a stamp's ink -- a label's box is where it is opaque,
  not its whole canvas, which ran a big figure twice its height onto the line under it.
  `covered`: something drawn after the words lies over a letter of them (`COVER_CH`, 35% of a
  letter's width, by `COVER_H`, 30% of their height), unless everything over them hides them
  whole (`PUT_AWAY`, 90%: a slip inside its envelope, under its label); or type lies on them, or a
  stamp's ink covers them whole -- a stamp over words that still show is fine (the owner, 2026-12-04). `straddle`: words lie partly on a card, strip, tape or picture drawn before them
  and partly off it, a letter or more on each side; the topmost one under them that holds them
  whole is their backing, and what lies under it does not count. A label with its own ground never
  straddles, and neither the drawn look's own fills (`DRAWN_FILLS`: `SK.wash` under every shape; a
  comic's "KRCH!" by a door is drawn half over it) nor the fills of a figure the film draws in an
  `SK.at` group are cards or covers (`NOT_GROUND`): a count written on a palm on purpose ran past one
  finger's fill (dnufdq). Never compared: words with the thing
  that drew them or holds them (a card's title, a tape's word), the narration's captions, the same
  words twice (a shadow). Held 1.2 s. The tax film of the motion-copy bakeoff (2026-12-04) typed
  "25-30%" with its "2" on a red strip of the same red, and its plain twin stamped "NOT FOR
  FREELANCERS" half off the payslip. Both reach the fix turn as `text` (`review.COVERED_TO_FIX`):
  covered a must, straddle a could-be-better it takes, up to `MAX_COVERED` (3).
- **Room between things** (`crowded`; probe.js `ly`, every 4th step). Two pieces side by side or
  stacked closer than a fifth of the smaller one (`GAP_ROOM`); a thing closer than 0.3 of its size
  (words 0.2) to an edge of the card, meter, strip or border holding it (`PAD_ROOM`); a whole piece
  held by nothing closer than 2.5% of the frame to its edge (`EDGE_ROOM`). A piece is words, a
  picture, what an SK call drew, something with words drawn just after it, or a meter of outlines;
  scenery the film fills, a figure's parts, the drawn look's fills, a pattern's tiles, outlines on
  their own, a photo in its frame, a pill round its words, what lies over a picture, what is
  fitted centred, what is moving, and anything held under 0.8 s are never measured. One finding per
  thing; the same kind crowded at once, or the same edge one after another, is one. The owner on
  the framing bakeoff's money Short ("the problem is the distance between all of them") and the
  heist film k3a7z3 (tags 6 px apart, stars 13 px off their meter's edge, name cards 15 px off the
  frame's border; all four told). A must for the fix turn (`review.CROWDED_TO_FIX`), up to
  `MAX_CROWDED` (3); prompt.md "Lay the frame out" gives the numbers.
  Calibrated 2026-12-07 on the 67 films of the covered words' calibration, the two tax films and
  the framing bakeoff's interview, tax, money and umbrella pairs, frame by frame: it fires on 26 of
  the 67; of what it tells about half is real (cards and pills stacked almost touching, a day
  planner's rows 8 px apart, labels and strips against the frame's edge, a disclaimer 5 px off the
  bottom), a quarter borderline (a kicker label set right on its headline, a subtitle pill under a
  title), a quarter not (phone screens a film draws in its own code, pictures on a wanted poster).
- **Who a figure is.** A cast member's calls (its whole box, as the shared checks use), an actor or
  a head the engine draws for a film's own code (`fg`), and a tall cut-out picture of the film's own
  (`im`; not a page from `pics`). For the new checks a cast call is measured round its opaque marks
  only (`solid`): a call's box bounds its glow, its ground shadow and its curves' handles, and a
  sitting cat's ran four times her width. A person a film draws with its own local functions has no
  name and no box (star's brothers, the explainers): docs/known-issues.md KI-071.

Calibration (2026-12-02, `review.py --folder --machine`, no Claude call): the four films of
`studio/bakeoff/directing.json`, The Last Star, and 26 films of November with cast members, heads
or actors. The kinds that were there before are unchanged on every one. The new ones, checked by
eye, frame by frame: with a call's whole box they raised 34 (14 faces, 17 bodies, 3 headroom) and
not one was a fault; round the opaque marks, with the words' middle on the head, 15 -- 3 faces
(none real: a portrait's name plate over a cat's crown, a name tag on a chest, "The End" over a
star), 10 bodies (labels on posters and suitcases, as meant), 1 headroom (umbrella's girl low
under the falling umbrella, the shot's point) and 1 walking room (Warrior Cats: Graypaw walking
into the right edge, a real one). No film of November has a shot list yet (directing shipped that
day), and the bakeoff's drawn films draw their people in their own code, so `shot` has not met a
film it could measure. Hence: all of it is told to the author only, and the reader is told none
of it but `edge`, as before. `[meant]` and the shot list cost nothing where they are absent.

Words over a face, again (2026-12-03): the November films had no face covered, and the reader's own
findings showed why the check never met one: of nine films whose reader had found a title on a face,
seven were painted, their people inside paintings no drawing call names. So faces are looked for
in the film's own pictures (`scripts/_faces.py`), and a cast figure's head, only ever a guess,
went to the author. Rerun from saved probe reports on 65 films -- the 31 above, 25 painted and
collage films of 2026-11/12, and the nine, each in the version the reader saw -- it raised three:
two real (mzbcel: a "CARE ROUTINE" card over a hairdresser's nose and mouth for 2.4 s, which the
reader had missed; okirkk: a title's second line across a mother's eyes) and one borderline
(zaet6m: a message bubble across a round-headed boy's chin, his mouth clear). It missed what YuNet
cannot see (a tiger's face; one of two round heads in omq5q7) and titles over a forehead or hair,
which are not counted. Each fix of the rules is in `_faces.py` and `motion.py`: YuNet's box runs
to the hairline (brows to mouth is the face); a face whose eyes or brows the frame has cut is an
edge's; a score under 0.7 was a bottle, a string of lights, an emu. `FACES_TO_FIX` is on.

Words covered or run off their card (2026-12-04), calibrated on the same 65 films and three more
(68 re-probed with `review.folder_events`, none made to show the fault) and on the two tax films of
the motion-copy bakeoff. The first version raised 33 findings on 10 films; each false kind became a
rule above: a label's own pill is its backing (name tabs on portraits), outlined words read on
anything ("THEY FORGOT", "TY!", a shirt's print), a tile of a pattern is no card (a striped wall, a
brick wall, bunting), a pile of drawn books hides its own spines, a label is measured by its ink
(a big figure's canvas ran onto the line under it), and type by its font's metrics. Then the owner's
two rules: a figure the film draws itself is no card ("7 / 21" written on a palm, "placed on the
hand by design"), and a stamp may lie over words that still show. The last version raises 2 films,
both real: dg7vsy's "24/7 PRACA OD ZARAZ" running past its own pill, and a4ucu2's neon "TURBO SERWIS"
chopped by counters, a card and a handle laid over it (its first moment, 0:05-0:07, is doubtful:
the card hides the sign there). On the tax films: "25-30%" on the strip, "NOT FOR FREELANCERS" half
off the payslip and "DUE" over the envelope's corner. Missed: "STAWKA x100" a few pixels past its
highlight. Not recorded, so not told apart: two fills of one colour meeting (a card's header made
of a rounded fill and a square one). `COVERED_TO_FIX` is on.

A film whose drawing is wrapped by hand after it was made (episode 2's living opening calls the
episode through `SK.drawInto`) is invisible to the probe: it reported 1,048 empty frames. To read
such a film's camera, probe a copy without the wrapper (`review.py --folder`).

It never fails a film: a reader that raises or runs out of time (`CALL_S`, 5 minutes a call)
leaves the film as it was. It does not run on a film that was
read before (one carried on after a restart), on a film remade from a template (a remake of a film
a person approved, whose flips and wipes are meant: not measured yet), or when Claude is stood in
for by a test. A film made in scenes has no one session to fix it in once it is whole, so it is
read before its last pass and the editor is told what was found (`review.for_editor`): the editor
is its fix turn.

`python studio/review.py --film <id>` (on the VM: `ops.sh review <id>`) reads a finished film the
same way and prints what it finds, changing nothing; `--machine` prints only the drawing code's
moments, with no Claude call.

Measured (2026-10-07, `defects.py`, 27 known glitches in six film versions and three fixed
ones): `motion` as it was named 1; the drawing code 11, of the 12 that are of a kind it can see
(it misses legs drawn over a box's front: a matter of draw order, not of a clip); the reader 25
on its first run and 21 on its second, with the final wording. On the three fixed films the
second run raised two must-fixes, both about framing (a crown on a name plate), the kinds that
are now never a must (`review.SOFT`); under the final rules, none. Five of the 27 labels are the
reader's own finds in two films a person had just fixed and believed clean (a one-frame sliver,
legs over a box, a shout under the meter, a caption in red on a red door, twice). What it
misses, run to run: a story point that is only implied ("she ignores the cushion"), and now
and then one of several glitches in a crowded film. A reading takes 3-5 minutes on a quiet
machine (two calls, 7-12 close-ups; 154-477 s on a busy laptop).

**The live preview** (`tools.PREVIEW`, for a film sent with `X-Preview: 1`): while Claude works,
the film's page shows the film itself instead of a sheet of stills. After the narration is
recorded, `sketch-render.py --preview narration` writes `outputs\review\preview.html` -- the
narration over the bare ground, with its words under it -- in the background, so Claude's turn does
not wait; after every review sheet (`stills`, which then passes `--preview`) it is the picture as it
stands. Each is a `"preview"` event (`kind`: `narration`/`film`), signed like a sheet. It is never
part of the film: no music yet (written last), a failure only logged. The site sends the header with
every film once its making page plays the preview (sketch-studio `live-preview`, a POC until it
merges); a film without it is made as before. Why, in numbers: docs/reference.md ("A preview to
watch while the film is made").

**Free-plan films** (the site sends `X-Branding: 1`; `branding` on the record) carry a small
"made with kitcut.ai" in the corner and end with a 3-second closing: the last frame as a tilted
snapshot beside the logo and kitcut.ai, with a chime and "Make yours at KitCut AI" (one recording,
`brand/closing.wav`). `studio/outro.js` draws both; `agent.brand` adds them to the manifest as a
`tail` at the final render only, so Claude's review stills never show them. So Claude is told
instead (`film.mark_note`, in the first message, and in each scene's and the editor's for a film
made in scenes): the corner `film.MARK_BOX` (x 1660-1920, y 950-1080) is taken, nothing to be
read goes there. Before that, i4d52n ran its race timer under the mark.

**A finished film without them** (`unbrand.py`, `POST /api/films/<id>/unbrand`, 2026-10-05): when
its maker moves to a paid plan the site asks for the same film with no mark and no closing, at the
plan's frame rate (`X-Fps`, `X-Priority`). No Claude and no voice: a render, minutes of machine.
- **The film is never at risk.** It is made a second time BESIDE the first: `sketch.clean.json`
  (the manifest with no `tail`, the new `fps`, and `"work": "temp/unbrand"`, so the tools read the
  film's own files and write into `temp/unbrand/`), the film's own `audio/mix_pre.wav` cut at the
  film's end and mastered again (`sketch-audio.py --from-mix`), then `sketch-render.py` on the
  server's pools. It goes online under the next revision's names (`media.blob_of`), and only then
  takes the old film's place: files, then the record (`branding` false, `fps`, `media`,
  `media_rev`, `unbrand: {state: "done", before: {...}}`). It never goes through
  `agent.make_film`, whose failure path marks a film failed and takes its files off its page.
- **What it leaves alone:** the film's `state`, `finished`, `seconds`, costs, log, share page and
  `sketch.json` (the YouTube draft and thumbnails are keyed on its bytes; `agent.debrand` drops
  the `tail` if the film is ever finished again by hand).
- **A failure** leaves the film exactly as it was and says why in `unbrand` (`{"state":
  "failed", "error"}`); it can be asked for again. The film's status carries `branded` and
  `unbrand` (queued, running, done, failed).
- **One at a time,** and a server that is stopping puts its job back in the queue: the leader
  starts it again (`unbrand.orphans`, from the marks in `<home>/unbrand/`), three times at most. A
  YouTube send of the film is not started while it runs, and the swap waits for one to end.
- `test_server.py` covers it on the Free-plan film it makes: refused for another client, a forced
  failure that changes nothing, then 5 s at 60 fps, still the film it was.

**A film's words on screen live in `words.json`** (since 2026-11-01, `film.WORDS`): a new film from an
idea gets an empty `words.json` and `"data": {"words": "words.json"}` in its manifest, and prompt.md
asks Claude to put every word it shows there by name and draw `SK.DATA.words.<name>`. The check tool
names words still written in film.js (`localize.words_in_code`; never a failure, never in a scene
pass). An episode that starts from the last one's code gets its words.json too (`episode.CODE`). A
translation then changes words.json and the narration, and film.js only by its cue words. Films
made before, and template films (content.json), have none. `import_film.py` also turns a narration
kept inline in a manifest into vo.json.

**A film in another language** (`localize.py`, `POST /api/films {"localize": {...}}`, 2026-11-01):
kitcut.ai's Translate. The site asks as the original's own client with a film's usual headers:
`{"localize": {"from": <film id>, "version", "language", "key": <the site's hold id>}, "listed"?}`.
- **A film of its own**: a new id, record and page; `localized: {from, version, language, key}` in
  its record and in `GET /api/films/<id>`. It gets the original's idea, length, look, frame,
  captions, music, narrator and paint quality, and its folder (`localize.seed`): the code, cast,
  pictures, engine, music, sounds and `vo.json` (the same voice and lines, its `language` the new
  one), with the original's narration and word times in `localize/` to read. Never carried: the
  original's narration takes and mix (`audio/`), renders, YouTube drafts and thumbnails, share,
  notes, versions, records (`NOT_CARRIED`), and inside what is carried any video and
  `rigs/spend.jsonl` (what drawing its people cost). Carried: `web/` (the pictures it brought in,
  `SK.image('web_...')`), `template/` and `content.json` (a template's film), `rigs/` (people
  drawn from photos: never drawn again; the record gets no `people`, so nothing redraws or waits).
  Nothing is painted again.
- **No narration** (a template's music-only film, or any with `narration: false` or no lines):
  no `vo.json`, `narration: false` on the record, a first message about the words on screen only;
  it fails if film.js and content.json are both the original's word for word
  (`localize.unchanged`).
- **Only the words change** (2026-11-01, the owner's rule: "absolutely nothing is changed except
  the voice"). The picture keeps the original's clock: `localize.slots` reads where each line was
  said (the original's timeline) and the translation's vo.json lines carry that `start`, each to be
  said before the next begins (`end_by`; the last before the closing fade). Narration kept inline
  in the manifest (a Short built by hand and imported) becomes the translation's vo.json. The film
  never changes length (`tools.fit_length` skips it) and is not reviewed (a fix would change more).
- **Claude's first message** (`localize.ask`): translate the lines to fit their times, translate
  the words on screen, never change a number, colour, font, size, position, time, key or line of
  code; a translation that does not fit takes a shorter wording.
- **The proof** (`localize.check_film`, after Claude's part): film.js and the cast token by token
  (comments ignored; a quoted string may change only if it is words, `localize.wordish`, never a
  setting, key, colour, font or file), the manifest and content.json as JSON on the same rule,
  score/sfx/paint.json the same (paint.json less the studio's painting service), every file under
  images/ web/ assets/ template/ rigs/ inputs/ music/ byte for byte, the same narrator (tts, voice,
  style, cast) and number of lines, and each line recorded at its start and inside its time
  (`localize.overruns`). What else changed goes back to Claude to put back (`agent.localize_strict`,
  two turns); still changed, the film fails and its credits go back. The report is
  `localize/check.json`. Words of the original left on screen still get one turn
  (`localize.leftovers`), never a failure.
- **Refused before anything is made**: 400 `language` for any language not in `LANGUAGES` (the
  site's 19; never Russian); 404 for another's film; 409 with `reason`: `state` (not finished),
  `round` (a new version being made), `own_voice` (told in the person's own ElevenLabs voice and
  asked without a fresh pass to that same voice: the site mints one and sends it as `voice`),
  `same` (its own language), `exists` (that language done or being made, with `film`), and not yet
  (none left: a film made scene by scene is carried with its scenes/ and translated in one
  conversation, `mode: single`, its scene files held to the same only-words check).
- **Asked twice with one key: the same film** (202 with its id), so the site can ask again when
  it got no answer.
- **Its YouTube draft** is written in its language: the site sends `"language"` and `"fresh":
  true` with `POST /api/films/<id>/youtube/draft` (`ytdraft.options`), and a fresh ask never falls
  back on a draft written before.
- **By hand:** `python studio/localize.py --plan <film-id> <language>` says what it would carry,
  or why it is refused. `test_localize.py` covers it.

**A film deleted for good** (`delete_film.py`, `POST /api/films/<id>/delete`, 2026-10-05): the
film's own client (the site, for its owner) or this machine asks, and nothing is kept, not even
a backup. `{"plan": true}` answers what would go and removes nothing.
- **The order is the one that asking again can always finish:** the copy online first (every
  revision, every version a round left, the share pictures: it is what the public can reach),
  then the record in `kitcut.studio_runs` and its rounds' (`store.forget`, which also takes them
  out of the outbox so a later sync cannot write them back), then what names the film outside
  its folder (its library's index and cast lists, its project's episode log `canon.json`, the
  cached poster, its Claude sessions, a round's copy and marks, the backups `ops.sh replace`
  kept), and last the folder, moved out of `projects/` in one rename and then removed.
- **Storage that refuses stops it with the record and the folder in place** (502); **a database
  that cannot be reached leaves the folder** (503), so the same request finishes the job.
- **Refused (409, with `reason`)** while the film is being made or waits for a voice (`making`),
  has a round under way (`round`), is being drawn again (`unbrand`) or is on its way to YouTube
  (`youtube`).
- **What it leaves:** a cast member the film made (it is the library's), and everything in the
  site's own collections (views, likes, notes, YouTube rows, the credit table): the site cleans
  what is its own (`lib/films.js` `deleteFilm`).
- **By hand:** `ops.sh --dry-run delete <film-id>`, then `ops.sh delete <film-id>`; beside the
  server, `python studio/delete_film.py <film-id> [--plan]`.
- `test_delete_film.py` covers it: gone everywhere with the film beside it untouched, a plan
  that removes nothing, each refusal, storage and the database failing, and the endpoint's own
  client, a stranger and a second ask.

**A finished film changed from its maker's notes** (`rounds.py`, `GET|POST
/api/films/<id>/versions`, 2026-10-05): the film's maker points at a moment, a spot in the
picture, a stretch, a line of the narration or the whole film and says what should change; one
ROUND makes all of it into the film's next VERSION -- the same film, page and link.
- **The film is never at risk.** A round works on a COPY of the film in
  `<home>/rounds/<rid>/` (rid is `<film id>.r<k>`), never in the film's folder and never through
  `agent.make_film`. Claude gets the notes at once (`rounds.ASK`), each with the frame it points
  at drawn from the film's code at that moment (`notes/<n>.png`, a spot ringed) and what is being
  said there, and two tools of the round's own: `note` (one sentence per note: done, or not
  changed and why) and `summary`. Then the studio mixes, renders and puts the copy online under
  the next revision's names. Only then the swap: the copy's files take the film's place and the
  film's own go to `versions/v<n>/` -- renames, under a marker (`versions/.swap.json`) that
  `rounds.heal` undoes if a restart cut it short -- and then the record (`version`, `versions`,
  `media`, `media_rev`).
- **A round that fails, is stopped or changes nothing is its copy deleted.** The film's `state`
  stays `done` throughout; its page plays the version it has. The round has its own document in
  `kitcut.studio_runs` (`_id` rid, `kind: "round"`, `state` queued, running, finishing, done,
  failed, cancelled, interrupted or unchanged), which the site settles its credits on, with
  Claude's answer to each note (`notes`) and what the round cost. The film's own costs are left
  as they were.
- **A version's files are in one place:** the film's folder while it is the film,
  `versions/v<n>/` when it is not. So going back (`POST .../versions/<n>/current`, `rounds.use`)
  is the same swap the other way with nothing rendered, and the master YouTube is sent is always
  the version on the page. The last `rounds.KEEP` versions are kept beside the film; an older
  one still plays from its copy online and says `kept: false`.
- **What does not move in a round:** the film's length; the voice's and the painter's models,
  pinned in the copy's record to what the film was made with (`pins`, read by `Film.vo_pins`
  and `guard.pin_paint`), or a changed default would record every line again in another voice;
  and what each tool spent before (the copy starts with no `spend.jsonl`, so a round's allowance
  and its cost are its own: `rounds.limits`).
- **A film told in a person's own ElevenLabs voice** (2026-11-11): its making's pass to their
  account has run out, so a round records only with a fresh one. `words` says `{can: false, why:
  own_voice, with_pass: true}`; the site mints a pass to that same voice (as for a translation)
  and sends it as the round's `voice`. `rounds.keep_pass` keeps it in the film's
  `temp/round-voice.json` (never the record; another voice is refused, 409 `own_voice`),
  `copy_of` gives it to the copy as `temp/voice.json`, and the copy speaks through the relay as
  the round (`X-Film` is the rid, which the site binds the pass to). Without a pass the round
  still changes the picture, the timing and the music, and answers a note on the words not done.
- **A line taken again with the same words** (bad sound, a slip, the wrong tone): `voice` with
  `retake_line` and vo.json left as it is (`rounds.VOICE` tells Claude so).
- **A note can bring pictures** (2026-12-01): `"pictures": [upload id, ...]` on a note, up to
  `rounds.NOTE_PICTURES` (3) a note and `ROUND_PICTURES` (12) a round, uploads of whoever asked
  (`X-Member`, else the client, as a film's are). `rounds.keep_pictures` makes each the studio's
  own when the round is asked for -- `<home>/rounds/_pictures/<film id>/<upload id>.<ext>` and a
  `.json` with its size -- and lets the upload go, so a round that fails, is stopped or moves
  server still has them and the same notes sent again need no new upload; one gone is refused
  409 `picture` naming its `note`. `copy_of` lays each into the copy as
  `inputs/edit_<id>.<ext>`, where the manifest finds it by name (`SK.image("edit_<id>")`), and
  the note tells Claude its file and size (`rounds.notes_text`, `ASK`). `_sketch.project_picture`
  takes `edit_<id>` as a painting's `ref`, for "make the dog look like this". The kept copies go
  once a version is made from them (`drop_pictures`), or after `PICTURES_KEEP_S` (two weeks,
  `prune_pictures`).
- **How a version is made, and was** (`GET /api/films/<id>/versions/<n>/events?since=N`,
  2026-12-01): the round's log, `versions/r<k>.events.jsonl` (written beside the film from the
  start, read with `server.read_log` like a film's own `events.jsonl`), as `{n, round, state,
  now, elapsed_s, stage, events, next}`. Each review sheet the round shows Claude is kept beside
  the film as `versions/r<k>/sheet-<v>.jpg` (`rounds.keep_still`; the copy it was drawn in goes
  with the round) and served signed as `/files/<id>/round/r<k>/sheet-<v>.jpg`; a tool's line is
  in plain words (`rounds.plain`); previews are not kept. kitcut.ai shows it in Edit film, live
  while the version is made, and at `/film/<id>/v<n>`.
- **What it cannot do yet:** change a film made in scenes.
- **Limits.** A round takes one of its maker's films-at-once places and holds its reserve of the
  day's budget (`rounds.mine`, `rounds.reserve`), but is not one of the day's films. A film may
  have `STUDIO_ROUNDS_PER_DAY` (100: in effect no limit; it was 5 until 2026-12-01) rounds in a day, a round up to 20 notes. A YouTube send and a
  redraw without branding each wait for a round, and a round for them.
- **No sharper versions** (2026-11-17, the owner's call): Draft, Standard and High (2026-10-29
  to 2026-11-17: every film painted as a draft, a film asked for at a quality, a round that
  painted every picture again from its draft) are gone. Each painter paints at its one quality
  again (`film.CUTOUTS_PINNED` medium, `film.STYLE_ROUTES` gpt high); `POST /api/films` no longer
  reads `quality`, and `POST .../versions` refuses `sharpen` (reason "sharpen"). A film made in
  those weeks keeps its record's `paint_quality` and its paint.json's quality, so its rounds
  repaint nothing.
- **A filmstrip per version** (`rounds.make_strip`, `outputs/strip.jpg`, online beside the rest):
  24 small frames in a row, each sought in the web copy rather than the film decoded. The
  site's notes page cannot read a video's pixels off another host, so it cannot make its own.
- **Looking at a version without downloading it** (`look.py`, 2026-11-26; kitcut.ai's
  `get_film_frames` and `get_film_audio`). `GET /api/films/{id}/frames?version&from&to&count|every`
  is a contact sheet (JPEG, or `format=png`) of up to 24 frames, 1568 px wide, each stamped m:ss.s;
  `?at=t` one frame at full size; the headers (`X-Version`, `X-Times`, `X-Duration`, `X-Step`) say
  what it shows. `GET /api/films/{id}/audio?version&from&to&window` is the sound's mean and peak
  dBFS a window (0.5-30 s, at most 240 windows) with the narration lines said in each. A version is
  its kept files when they are here, else its copy online, which ffmpeg seeks by ranges: every
  frame is sought, never the film decoded, and only the range's sound is read. The film's own
  client only; two at a time. `test_look.py` covers it.
- **By hand:** `ops.sh notes <film-id> <notes.json>` (followed to the end, Claude's answers
  printed), `ops.sh versions <film-id>`, `ops.sh version <film-id> <n>`; beside the server,
  `python studio/rounds.py <film-id> --notes notes.json [--plan]`.
- `test_rounds.py` covers it on a Free-plan film it makes: a version made and the one before
  kept, the film done and playable throughout, a failed, a stopped and an unchanged round each
  leaving it byte for byte as it was, back to version 1 and forward again, a swap cut short
  undone, a round whose server went away made again once, the limits, a note's picture
  uploaded, laid in the copy, told to Claude and the film's afterwards, and the version's log
  with its kept stills.

**What a run is doing, in the database** (`live.py`, 2026-10-05). A film being made and a round
each keep one line in their document in `kitcut.studio_runs`: `now` (the sentence the page
shows: the stage, or what it waits for), `now_at` (written again every 30 s while the run lives,
so a reader can tell a run that is thinking from one whose server is gone), and for a film
`stage` and `ahead` (the films before it in the line for Claude). The site asks this studio for
a film's status, and until now had only "running" to say when it could not reach it -- during a
restart, a ship or a dropped tunnel, exactly when a person wants to know. Each change is written
once, one write in flight per run, and a write that fails is dropped: a status never fails a
film. The log itself stays the studio's (`events.jsonl`).

**A series: the person's cast and memory** (`library.py`). A signed-in person's workspace (the
site's `o:<id>` client; `u:<id>` before workspaces, the same owner) has a library that outlives
its films, next to `projects\` (its text is in its project's git repository too: `filmgit.py`):
- **What is kept.** Their cast is characters, places or things as small modules
  (`SK.cast.<name> = {about, draw(x, y, o)}`), plus the films they made.
- **What a new film gets.** Before Claude starts, a new film gets:
  - the latest version of every member in its `cast\`, which loads before film.js (the manifest's
    `cast` key; see sketch-render);
  - the members drawn on one sheet (`library\cast.png`);
  - their last five films, read-only, in `library\films\` (film.js, vo.json, score.json, the
    poster and the direction).
- **What Claude hears.** The first message lists them. Whether to bring anything back is
  Claude's call: a continuation keeps the cast, look, voice and music, and a new idea is its own
  film. The system prompt only explains the mechanism, so it stays the same for everyone and
  stays cached.
- **After an ok film.** `agent.keep_cast` takes in each new or changed member as a new version
  (the last five are kept), draws it alone for a thumbnail, and remembers which films used it.
  A failed film keeps nothing.
- **Only over the version it started from.** A member whose library version moved on while the
  film was made (another episode changed it, or an old film is finished again) is not saved:
  the newer one stays, the film keeps its copy in its own `cast\`, and the film's `cast` summary
  says `clashed`. On 2026-10-01 four Leo episodes were finished again, oldest first, and the
  first wrote its night-before Leo over the series' newest: rain boots, bike helmet and sitting
  poses gone until a later one happened to put them back.
- **Two episodes at once** (2026-10-18; the Pro plan makes two). Before that rule refuses, a
  member another episode changed meanwhile is merged (`library.merges`, from `agent.keep_cast`):
  `git merge-file` with the version this episode started from as the base (one of the five kept),
  the library's as it is now, and the episode's. A clean merge that parses is drawn on the cast
  sheet like any member, and saved as the next version only if it draws (and only while the
  library still holds what it merged onto); its summary says `merged`. One that touches the same
  lines, does not parse or draws nothing is a clash as before, and in a project the episode's
  copy is kept beside the series' version (`<project library>\clashed\<name>\<film>.js`,
  listed by `/api/library` as `clashed`): the next episodes get it in `library\clashed\`, are
  told to fold in what it added, and it goes once one of them saves the member. A kept sound two
  episodes changed at once is reported (`sounds_clashed`), not dropped in silence.
- **Places.** A set the films return to (a room, a yard) is a member with `kind: 'place'` and
  `camera: [x, y, zoom]`: the sheet draws it at its origin through that camera, the note and
  `/api/library` mark it a place. Its header comment is its manual: floor line, camera, options,
  and what it draws in front of the cast (`o.layer = 'front'`).
- **Painted characters** (2026-10-27). A project's cast also holds characters that are pictures,
  not code: `"painted": true` in the index, `cast\<name>\v<N>.png|jpg|webp` and `thumb.png`. They
  share the cast's names, its listing, thumbnails and Remove.
  - **Two ways in.** The person puts in a ready-made one on the Cast tab
    (`POST /api/library/characters`, `library.add_character`). It needs a name, a one-line
    description, and at least 512 px on the short side. Or an episode keeps one of its
    paintings: `"keep": true` with `"about"` in `paint.json` (`library._keep_painted`, from
    `keep`).
  - **Limits.** At most 16 per project (`library.CHARACTERS`). A repaint under the same name is
    the next version, and, as with a drawn member, only over the version the episode started
    from. A drawn member never replaces one, and one never takes a drawn member's name.
  - **Every episode gets them** as `inputs/cast_<name>.*` (`_seed_painted`). Its note says who
    they are and to paint every scene they are in with `"ref": "cast_<name>"`, or a list of up
    to 4 references for several together (`sketch-paint.py`). A drawn episode draws them as they
    are with `SK.image`.
  - **Named in the prompt.** `@mom` in a project film's prompt names a cast member
    (`library.mentioned`). The film is told it must have them (`named_note`), and its paintings
    are held to their pictures (`validate._named`). An `@word` close to a member's name (`@mum`)
    is refused before anything is made, with "did you mean @mom?". Any other `@word` (a handle,
    an e-mail) stays the prompt's own text.
- **The episode log** (`canon.py`, 2026-10-02). An episode sees only its last five episodes'
  files, so at episode twelve the first seven are gone and a twist comes round again. After every
  finished episode one Claude call with no tools (beside the share, `server.py`; ~$0.02-0.05 on
  the key, uncharged on the login) writes its entry into the project's `canon.json`: title, a
  one-line story, its catchphrases, the twist, the true fact, what was new, what could come back.
  Every next episode's note carries the whole log (`library.canon_note`, ~16k characters at most:
  the newest eight whole, older ones shrinking to their story, then their title).
  `ops.sh canon <p-id> [--show | --dry-run | --force]` back-fills a series made before it.
- **A series, or a collection** (2026-10-08). A project is a series unless it says what it
  keeps: every episode sees its last five and is told to keep their cast, look, voice and music,
  and the "recent films chose" tally yields to them. That is right for a show and wrong for a
  news feed: ten Shorts made in one project came out as one film ten times (same paper, same
  type, same narrator, same pulse). A project's `keep` (the site's `lib/projects.js`, sent with
  the film: a list from `film.PROJECT_KEEPS`, cast, look, voice, music) names what its films
  share; fewer than all four makes it a collection (`library.keeps`, `is_collection`). A
  collection's film hears what each earlier film chose -- ground colours, type, painting style,
  voice, instruments and tempo, how much narration and how it opens -- as what to differ from,
  is not sent to their code, is not told to keep the series, gets no kept sounds unless it keeps
  its music, and its log says only what has been told. `Film.direction()` records what that
  needs (`paper`, `accent`, `opening`, `lines`, `words`), read from an older film's files when
  its record has none. A project with no `keep` hears byte for byte what it heard before
  (`test_variety.py`). The system prompt is unchanged: all of it is the first message.
  `studio/variety.py` measures a set of films: per choice, how many different values it has and
  how much of the set the commonest takes, and how far apart the films' frames are
  (`ops.sh pull <id> <dest> --light` fetches what it reads). The ten Shorts made as a series
  are the baseline: sameness 0.71 -- one look, one narrator in all ten, one ensemble at one
  tempo in nine, a red accent in seven, Anton in seven; frames 0.348 apart on average.
- **Kept sounds** (2026-10-02). An episode's `sounds.json` (named sound effects and themes,
  played by name from sfx.json and score.json: `docs/reference.md`, "Kept sounds") is kept like a
  member: seeded into the next episode, its new and changed entries saved after an ok film, only
  over the version the film started from. `sounds_note` tells the episode (and a scenes film's
  editor, who writes the music) what the series has and how to play it.
- **Starting from the last episode** (`episode.py`, 2026-10-18; on while `STUDIO_EPISODE_CARRY`
  says so: `all`, or project ids). An episode wrote its film.js from nothing, with its earlier
  episodes only to read, and the first write of a film's picture is 47% of Claude's time; a
  template's remake, which starts from finished code, takes a median 5.6 minutes of Claude against
  13.7 for a 30 s film from scratch (`docs/studio-speed.md`). Now, after its length is picked and
  before Claude starts (`agent.make_film`), a series' episode is given the last one's -- the one
  made last (`created`), not finished last -- as its own to edit:
  - **film.js and score.json** as they finished; **vo.json** with the series' voice, style,
    language and character voices and no lines (the narration is new, and recorded anew; the
    person's narrator still wins, `pin_vo`); **paint.json** with the series' style and no
    pictures; the faces the last episode fetched; cast members a round changed after it (rounds
    never reach the library), unless another episode has changed them since.
  - **Never** sfx.json (its cues are seconds on the old narration), scenes, pictures or a spend log.
  - **The engine:** core fixes reach every series because every film still gets this release's
    engine (`Film.create`). When the last episode changed its own copy, each changed file is
    merged three ways onto this release's (`git merge-file`, base = the engine that episode started
    from: `Film.engine_base`, its release's `sketch\` under `releases\` or in the checkout); the
    same release is its copy exactly. A file that does not merge, or does not parse once merged,
    leaves this release's engine and the old changes in `library\start\engine.diff`, which the
    first message names. `engine_diff` measures every film against the engine it started from
    (`engine_from`), so what an episode carried is not counted as its own change.
  - **library\start\**: the last episode as it was, read-only (film.js, vo.json with its
    narration, score.json, sfx.json, paint.json, about.json).
  - **The first message** (`episode.note`, after the library's) says it starts from that code:
    keep the series' frame -- the look and its helpers, the ground and palette, the type, the
    camera's habits, how the characters are drawn, the opening and end card, the music -- and
    replace the story, with Edit, part by part. A long one is told to change it a few scenes at a
    time (`episode.LONG`); the "recent films chose" tally is left out.
  - **Guards:** a film.js still exactly the last episode's fails the film (`episode.untouched`, in
    `written` and after Claude); words of the last story still on screen -- strings of a few words
    in its film.js that fewer than two of the earlier episodes share -- get one short turn to go
    (`agent.episode_leftovers`), never a failure. `check` names any `SK.w` cue on a word its line
    does not say (`validate.cue_misses`, every film): the engine falls back to 0 s there, silently.
  - **When not:** a collection, another look, frame, captions or music-or-none, people from photos,
    a film made in scenes, music only, or no earlier episode: it starts empty and its record's
    `carried` says why (`{"skipped": ...}`). Once: a requeued film keeps what it has. A carry that
    fails half-way puts every file back and the film starts empty.
  - The record's `carried` (`{film, version, release, title, length, hashes, cast, fonts,
    engine}`) goes to `studio_runs` and into the film's repository (`filmgit.py`: film.json's
    `carried_from`, the commit's `Started-from: <film>/v<n>`). `python studio/episode.py --plan
    <id>` says what a film would start from. `test_episode.py`.
- **A project's brand** (`brandkit.py`, 2026-10-02). Pictures are things to show; a brand is how
  every frame looks and sounds. The person sends anything (a zip of the brand folder, PDF
  guidelines, logos, fonts, slides) in parts of up to 4 MB (the site's functions take 4.5 MB), into
  `<project library>/brand/files/`, kept so a read can run again. A read:
  - **ingest, no Claude:** zips unpacked to three deep (a zip-bomb entry skipped), PDF pages drawn
    with pdfium (not PyMuPDF: AGPL) and each PDF kept for sharp logo crops, office files' words,
    media and theme colours and fonts, SVGs drawn by the browser (`web-grab.svg_raster`), fonts
    read with fontTools (woff/woff2 unpacked to sfnt, licence bits noted), colour codes found in
    the words, junk (`__MACOSX`, `.DS_Store`) ignored, an EPS or a video listed with the reason;
  - **one Claude call with no tools:** the ten pages that matter most (by their words), a numbered
    sheet of the pictures, the words, and the evidence -> the card, held to its shape (`clean_card`);
  - **assets:** each logo trimmed and keyed off a plain background (only where the background
    touches the edge: a white letter in a blue badge stays), cut from its page when it is only
    there; the faces in use (uploaded ones only with the person's `fonts_consent`, else the free
    stand-in from Google Fonts); `brand.js` (`SK.BRAND`, the kit's font, `SK.BRAND.logoFor(bg)`);
  - **the preview:** three frames the film engine draws in the project's look, with the brand.
  An episode gets it at seed (`brandkit.seed`: `brand/` in the film, its faces in the manifest's
  fonts, logos as `brand_logo*` images, `brand.js` first in `head.scripts`, which thumbnails and the
  cast sheet keep too) and a note in its first message (`brandkit.note`).
  - **The brand's own pictures** (2026-10-05): a project's person attached the same logo and
    mascot to film after film, and they took two of the project's six Pictures. The card now has
    `pictures`: up to `MAX_PICTURES` (8) of the pictures found in the files (a mascot, a product,
    a screenshot of the app), each `{image, name, note}`, proposed by the read (which now hears
    each picture's file name) and corrected on the card. `build_assets` keeps each as it is
    (never keyed out or trimmed: a mascot's orange ground is hers) as `brand_pic_<name>.png`;
    `seed` puts them in the manifest's images; `note` lists each with its size and its person's
    words on what it is and how to use it, and says they are shown with `SK.image`, never redrawn.
    A logo's note is told by the name a film draws it with (two "other" versions no longer share
    one). One a film never draws leaves its manifest before the final render
    (`agent.drop_unused_uploads`); the logos always stay. `GET /api/limits` says
    `library.brand_pictures`. Routes:
  `/api/library/brand[...]` (`server.py`); the site's are `/api/projects/<id>/brand[...]`.
  Measured on two public brand books and a made-up one: 21-30 pages read in 1-10 s, the card in
  16-30 s at $0.15-0.41 on the key. `test_brandkit.py` covers it without Claude.
- **A project's style** (`stylekit.py`, 2026-10-15). A brand is who is speaking; a style is how
  the pictures look, from one to four pictures the person gives (the site's Style tab;
  `specs/features/style-tab.md` in the site's repo has the plan and what six style pictures
  measured). Pictures (JPEG, PNG, WebP, AVIF, a GIF's first frame; a HEIC refused with what to do)
  and font files go up in parts as a brand's do, into `<project library>/style/`, each picture a
  JPEG of 2048 px on arrival. A read: the colours measured by k-means (the same each time), ONE
  Claude call with no tools that writes the card -- a style line that names no thing in the
  pictures (a noun there gets painted: a bust by a bridge, bottles in a bakery; one that slips in
  is asked for again), the things it saw, the layout, the look that suits it, each line of
  lettering with its box and 2-3 Google Fonts that come close, and a subject from the brief --
  then each line cut out and set in each face (`brandkit.standin` fetches them), then the proof:
  the subject painted each way (`film.STYLE_ROUTES`: GPT Image and Muse, each given the pictures
  and the line; Gemini too for the team, `X-Team: 1` from the site's `KITCUT_TEAM`) as a step of its own
  (`stylekit.py --proof <dir>`, handed only OpenRouter's key: the server's environment has none).
  The person picks a route on the card; only the team may pick Gemini, and anyone else's edit moves
  a Gemini style to GPT Image and says so. An episode gets it at seed after the brand
  (`stylekit.seed`: `style/` in the film, its faces in the manifest, `style.js` -- `SK.STYLE` --
  ahead of `brand.js`, so the brand wins) and the record's `paint_route`, from which
  `film.paint_pins` sets the painter, the style line and, on a picture route, `style_ref`: every
  style picture (`style/style.jpg`, the main one, then `style2.jpg`...), sent with every painting
  and cut-out by `sketch-paint.py` beside the line (2026-10-29: given only a main picture of people
  on a plain ground and no line, a reel painted its full places in the painter's own look). GPT
  Image paints at high (collage cut-outs at medium). The guard holds all of it, and a round keeps what its film was
  painted with (a film from before keeps no quality, so nothing repaints); the run's
  document says `paint_route`, and the site marks a Gemini episode. Measured on KitCut's own collage
  still: the read in ~40 s, the card ~$0.05 on the key, a proof $0.03 (GPT Image + Muse) or $0.13
  with Gemini. `test_stylekit.py` covers it with Claude and the painters stood in for.
  **A style is its project's alone:** nothing of it reaches another project, a film outside
  projects or an episode made before it (nor that episode's next versions). The paths that read
  across films leave a styled film (its record's `paint_route`) out: `agent.recent_films` (the
  "recent films chose" note), `harvest.py`'s kit candidates, and `template_from_film.py`
  (refused without `--with-style`). The looks' briefs say nothing of it, so every other film's
  prompt is unchanged; `stylekit.note` tells a styled episode its painter is given the picture.
- **Back-fill by hand.** A set a series drew in its episodes' film.js never reached the library:
  write it as a cast file and `ops.sh library-put <project> [--dry-run] <cast/x.js>...`
  (`studio/library_put.py`) makes it the next version, thumbnail and sheet included, as keep()
  would. Leo's townhouse, street, park, bedroom and home and Duchess's room went in this way on
  2026-10-01. A character's file needs a plain `draw(x, y, o)` for the sheet to show it.
  Improving a member outside any episode: "Improving a series' places and characters" below.
- **Routes** (the asker's own library): `GET /api/library`, `GET /api/library/<name>/thumb.png`
  and `DELETE /api/library/<name>`. A delete keeps the files, and later films leave the member
  out.

**Improving a series' places and characters.** A library member is code, and every new episode
starts from its latest version, so a place (or a character) can be made better on its own, outside
any episode, and the next episodes pick it up without being told. Finished episodes keep their own
copies and do not change. The procedure:
1. **Get what the library holds now:** `ops.sh library-get <project> <dir>` writes each member's
   latest version as `<dir>/cast/<name>.js`, with `cast.png` (what Claude sees) and `index.json`.
   Read the member's header comment first: it is the contract the next episodes work from.
2. **Keep the contract; add to it.** Improve the drawing freely, but keep the origin, the floor
   line, the `camera`, and every option's name and meaning, and keep what it draws in front of the
   cast in `o.layer = 'front'`. Episodes already written against them (and Claude's habits) rely
   on them. Something new is a new option, off by default (`o.playground`), never a change to
   what the default draws in a way that moves where characters stand. Keep it self-contained
   (the engine, the props, other members by `SK.cast.<name>`, nothing from a film.js) and under
   64 KB, and add each new option to the header in the same words as the rest.
3. **Look before and after, in context:** render a small test film (a `sketch.json` with
   `"cast": "cast"` and the newest episode's `fonts`, and a film.js that draws the place through
   its own `camera`, with the series' star standing on its floor line at the episodes' scale, in
   each option you touched) with `scripts/sketch-render.py --stills`, the old version beside the
   new. Render a moment of a finished episode that shows the set too (its own `sketch.json`, its
   folder pulled from the VM), so the comparison is with what viewers saw. Show the person the
   pictures and wait for their go: it changes every later episode's look.
4. **Dry run, then put it in:** `ops.sh library-put <project> --dry-run --replace <dir>/cast/<name>.js`
   draws the thumbnail on the VM with the whole cast loaded and writes nothing; without
   `--dry-run` it becomes the next version, the sheet redrawn. It refuses when an episode changed
   the member since your `library-get`: get it again and carry your change onto theirs. Do it
   while no episode of the series is being made (`ops.sh status`): a running one started from
   the older version, and its own change to the member would then be refused (clashed).
5. **Back it up first** (`tar` the project's library folder into `STUDIO_HOME/backups/`, as on
   2026-10-01); the library keeps only the last five versions of a member.
6. **Check the next episode used it:** its `cast/<name>.js` should be the new version or a later
   one of its own, its film.js should draw `SK.cast.<name>`, and it should not have redrawn the
   set inline. If an episode drew the set itself instead, say so to the person; that is the
   signal the member's header or options do not cover what the story needed.

**Projects: a series or a channel with a library of its own.** The site keeps projects (a name,
a brief, defaults) in Mongo and sends `"project": {id, name, brief, from_account_cast}` with a
film it vouches is the person's. That film is an episode:
- **Its library is the project's**, `library\<sha20(client)>\<project id>\`, the same layout as
  the person's. It seeds from there and keeps into there, never into the person's own, and a film
  outside projects never sees a project's. A project made with "bring in my characters" starts
  with a copy of the person's own cast, once.
- **Pictures.** A project holds up to nine (`pictures\<name>.*`), made from uploads with `POST
  /api/library/pictures {project, upload, name, once, role}`. A role says what it is for
  (`library.PICTURE_ROLES`, the site's words in brackets): `show` ("Show it as it is": on screen,
  never repainted nor a ref), `scene` ("What the place has": Claude names two or three things in
  it in the paintings' prompts; never shown, never a ref) or `style` ("How we draw this": a drawn
  example of one kind of thing, the `ref` of the paintings that show it). `POST
  .../pictures/{name}/role` changes it; none is the old way, Claude decides. A film's attachments
  take the same (`picture_roles: {upload id: role}` on `POST /api/films`). Both reach the film's
  `inputs\roles.json` (the studio's; Claude never writes `inputs\`) and Claude's note, and an
  attachment (`upload<n>`) is a painting's `ref` only when its role is `style`, a `scene` picture
  never (`_sketch.project_picture`). The roles are held, not hinted, each at the earliest file
  that can show it (`validate.held_roles`): a film's own `show` attachment must be named in its
  code (film.js, its scenes, a template's data; comments do not count) once the picture is
  written; a `scene` picture is never named in code; a `style` attachment is the `ref` of at
  least one painting, said when paint.json is saved, before anything is painted; in a film made
  in scenes, scenes.json names each `show` picture in the plan of the scene that shows it, and
  that scene's pass is told what it is for (`validate.scene_pictures`). Held only where it can
  be kept: a film's own attachments (a project's `show` picture is shown when an episode uses
  it, and optional), and only while Claude writes a film for the first time (not a round, a
  translation or a template's film). The agent's note says the role beats the prompt's wording. The prompt names the attachments `@picture1`, `@picture2`... (`upload1`..., pictures only, in the order attached), and a `show` picture goes where the sentence naming it says: each picture's note quotes that sentence (`library.picture_places`, `place_line`), a scene's pass too. kitcut.ai refuses a prompt that never names a `show` attachment, or names one that is not attached, before any credit is held (its `lib/attachments.js` `picturesProblem`); `library.mentioned` never takes `@picture1` for a character.
  Replayed on the 42 finished films with roles (2026-11-09): 40 pass, and the two it stops are
  the two that broke a role -- a fashion film that painted a stranger instead of showing the
  portrait, and an app promo that left 5 of its 9 screenshots out. Every episode gets them as
  `inputs\pic_<name>.*`, in the manifest as `pic_<name>`; the ones neither film.js nor the cast
  draws leave before the final render, like unused attachments. `once: true` seeds only the
  project's next episode: `_seed_pictures` removes it from the project's library right after, so
  a later episode needs a picture of its own.
- **Voice lines.** Recordings of narration lines the person approved by ear, up to twelve
  (`voice\<key>.wav|mp3`), filed under `_sketch.voice_line_key` (the words, the TTS, the voice,
  the model; not the style). Approved from a finished episode's own lines (`POST
  /api/library/voice {project, film, line}`, the site's Voice tab; `studio/voicelines.py` on the
  VM for a recording no episode has as a whole line). Every episode gets them in
  `audio\vo\approved\`, and sketch-vo.py plays one for any line with the same key instead of
  recording it (never retaken; the voice tool refuses). What for: a series' greeting and sign-off,
  and a name the voice stresses wrongly now and then -- no check hears stress (KI-047).
  `docs/studio-voice-lines.md` has the design. A line is approved and matched in the voice that
  says it: the narrator's (`vo.voice`), or for a line a character speaks (`who`), that
  character's in `vo.cast` (`library._voice_of`, sketch-vo's `line_vo`).
- **Characters who speak.** A member of the project's cast, drawn or painted, may speak its own
  lines in a voice of its own: `vo.cast` gives it the voice and its lines say `"who": "<name>"`
  (validate.py's `_vo` takes the film's people and its cast, `_cast_of`). A storytime series can so
  have its girl tell the story in one voice while the narrator reads the greeting and sign-off,
  approved, in another. Until 2026-11-12 only a film's people (photos, `p1`...) could speak: the
  first two-voice storytime episode was refused its second voice and read in one.
- **What Claude hears.** The first message names the project and gives its brief (the person's
  words), then the pictures, the approved voice lines (to use word for word, each a line of its
  own), the cast and the earlier episodes. The first episode hears that its
  choices are what the next ones keep.
- **Records.** `studio.json` keeps the project as it was asked for. `studio_runs` gets only
  `project_id` (and every run now has `title`, `name_film`'s when nothing was typed): the site
  lists a project's episodes from there. Limits stay per person, across projects.

## A film made outside the studio: `import_film.py`

A sketch film made by hand with `scripts/sketch-render.py` (a `projects/<id>/` folder) becomes an
account's film and an episode of one of its projects with `studio/import_film.py`: a new studio id
and folder (the manifest as slug "film", the film's code and pictures, the engine it was drawn with
in `engine/`, `outputs/film.mp4` and its poster), a done `studio.json` with `source: "import"`, its
`kitcut.studio_runs` record (owner, `member` -- the `--as` account, so the site's All videos says
who made it -- `project_id`, state done) written before anything goes online,
then `media.publish` (web copy, card, blobs), and with `--vm` the folder copied into the VM's home,
where the film page, Download and Publish to YouTube read it. No credits are spent and no Claude
call is made; `--unlisted` keeps it link-only; `--plan` says what it would do. A square or vertical
film's record carries its `frame` ("1:1", "9:16"): KitCut TV sizes its player by it, and without
it takes the film for 16:9. Every picture the manifest names must sit in one of the folders that are
copied (`assets/`, `images/`...): one reached for outside the folder (`../../studio/brand/...`)
is refused, because on the studio the film could not be drawn again -- no share picture, no
thumbnails. Run it on the laptop
with `STUDIO_ENV_FILE` naming the studio's `.env` (MONGODB_URI, the media SAS); the VPN must be up
for `--vm`. The first import (2026-09-30): the Web Summit speaker promo,
`studio-20260930-114530-nhdy7i`, in project `p-s2alo2aepx`.

## A finished film cut into a Short: `shortcut.py`

kitcut.ai's `film_to_short` (sketch-studio `lib/filmshort.js`). `POST /api/films {"short": {"from",
"version", "segments"?, "headline"?, "key"}, "listed"?}` makes a new film from the original's
finished master, with no Claude, voice or picture model: 1080x1920, the whole 16:9 frame over a
blurred, darkened copy of itself, the headline above it, the film's own `film.vtt` large below it,
the film's own sound, at the film's own frame rate (`shortcut.fps_of`: 60, or 30 for a Free film
or when the site's X-Fps says 30). `segments` keep those seconds, in order; a result over 180 s is refused with
`long`, before a film is made. A Short is cut in the `cpu` pool and is not an episode of a project,
so a series' next episode never starts from it.

The studio's thumbnails, share page and YouTube drafts all draw a film from its code, so the Short's
folder holds a small `film.js` that shows sixteen of its own frames (`images/`), and its subtitles as
a narration on its own clock (`vo.json`, `audio/vo/timeline.json`). The video is never drawn from
that code: the site refuses notes, and translation, on a Short. `python studio/shortcut.py --plan
<film> --segments 0-22,140-159` says what it would be; `studio/test_shortcut.py` does one real cut.

## Templates: a finished film others remake as they ask (`templates.py`)

kitcut.ai's templates. A template is a finished film offered as an example, not a form: a person
says what they want in their own words ("a promo for PGConf.EU -- pgconf.eu"), attaches what they
have, and Claude remakes that film for it -- changing what they ask to change, keeping what they do
not mention, and finding what it needs (on the web when it decides to; there is no setting for
it). A template is made from a film whose words, colours, logo and people live in a data file
rather than in its code (`"data": {"content": "content.json"}`, read as `SK.DATA.content`) and whose
sound is worked out by its own code (`SK.film({sound})`, `sketch-render.py --sound-data`) -- so new
content is a data edit with its clicks and pops to match.

- **A version** is `STUDIO_HOME/templates/<t-id>/v<N>/`, read-only once made: `template.json`
  (what it is, an `example` of what to ask, the author's brief, `keep`/`generic`/`identity` for
  the leftovers check), the film's code, the author's content as `content.sample.json`, the engine
  it was drawn with (frozen), the sample's pictures and `preview/<16x9|1x1>/` stills and sheet.
  `templates.py make` copies exactly the list `plan()` prints -- the code, the sample content, the
  engine, the pictures the sample names -- and nothing else of the film (never its author's chat,
  uploads, voice or project). A version is a draft, then live (`publish`), then retired; a new one
  is `v<N+1>`. The first template's spec is `config/templates/conference-speakers.json`.
- **A film from a template**: `POST /api/films` with `{"template": {"id", "version"}, "prompt",
  "attachments", "frame"}` (a draft only from this machine; a prompt, or at least one attachment).
  It gets the template's exact length (26 s is no multiple of 5), look, capabilities (`space`: the
  3D module; `portraits`: people cut out of their photos) and frozen engine, the frame asked for,
  no narration unless the template is narrated (below), and up to the template's own number of pictures (a
  line-up of 24 speakers; a plain film keeps 6). It starts from the template's code and its sample
  content (`templates.seed`), with the sample's pictures under `template/sample/` so it draws from
  the first second; the person's cast and earlier films are not seeded.
- **Claude's first message** is the template's (`templates.ask`): what they asked, the template as
  an example, what to keep unless asked (scenes, camera, motion, clock, type, colour roles, sound),
  to find the rest from their words, their attachments and the web, the language they asked in, and
  the author's brief (where the film's places are tight). `template_pictures` makes an attached or
  web logo readable on dark and light grounds (`logo_variants`) and cuts people out of their photos
  (`portrait-cutout.py`, cached by photo and settings in `cache/cutouts/`).
- **Nothing of the sample stays**: `templates.leftovers` finds any of the sample's own strings
  (its event, people, places, address) in film.js or content.json, and its pictures still named in
  content.json -- a word the person asked for is theirs, and asking for the sample's own event
  (`identity`, e.g. its name in their words) turns the check off -- and after Claude one short turn
  takes them out, or the film fails. A sample word that is the film's own too (a label any such
  film says, "Register"; a fact the events share, the same city) stays when Claude lists it in
  content.json's `"_own"`; the spec's `identity` and `watch` words are never freed that way. A
  spec's `generic` (matched without case) saves that turn, and no template needs it to work.
- **Data beside the content, and assets.** A film may keep more than its content in `"data"`:
  `{"content": ..., "route": "route.json"}` -- each extra file is a sample of its own
  (`<key>.sample.json`), seeded as the film's own (`route.json`) and searched for the sample's
  pictures like the content, so the sample's map is a leftover until a route of the person's own
  replaces it. A spec's `assets` are the template's own generic pictures (a ride's bike, jersey,
  gels): copied to `assets/`, seeded as `template/assets/`, kept by every film, never a leftover.
- **From a film to a live template: `studio/template_from_film.py`** (the `film-to-template`
  skill walks it). One command a stage, each with `--plan`: `find <email>` (someone's films, the
  site's `prod.mjs films`), `pull <film>` (code, cast, engine, its own fonts, narration, sound and
  the pictures it draws into `projects/<slug>/`; a facts object at the top of film.js --
  `const FACTS`, which the brief asks every film for since 2026-10-02 -- becomes content.json, else
  a refactor brief for an agent), `prove` (pixel-identical to the film), `alt` (other content, read
  by eye), `check` (no sample word in the code), `spec` (both specs from the film), `make --push
  --publish`, `site --publish` (runs `templates.mjs check` first), and `test`: a film from one
  sentence on the VM, graded blind with bakeoff's grader -- professional >= 4 and fidelity >= 4 or
  it fails. The tech meetup template (2026-10-02) went from film to live in under an hour, with no
  hand refactor; its first test, a real You.com event from its link alone, graded 4 and 5.
- **A night of templates, unattended: `studio/overnight_templates.py`** (runs on the VM under a
  memory cap; no Claude of its own). From a jobs file it waits for source films, starts the ones
  the account's two-at-once limit refused, makes a DRAFT template of each finished film (pull,
  prove, check, spec, make) and test films from each draft, and writes REPORT.md. Nothing is
  published. The morning after is a person's: look at the films, rewrite the specs from them,
  choose the frames, make the next version, then the site. `studio/deploy/overnight.example/` is
  the first night's jobs and prompts (2026-10-03: booth invitation, open house, webinar promo).
- **Several logos**: `template_pictures(logos=[...])` makes each (co-hosts, sponsors) readable on
  dark and light grounds as `logo-1`, `logo-1-light`...; a film's own fonts (`web/fonts/`, the font
  tool) travel with its template into every remake.
- **A narrated template** (spec `"narration": true`; the birthday invitations, 2026-10-02). The
  version keeps the sample's script as `vo.sample.json` (lines, style, and a Gemini voice -- never
  an author's own ElevenLabs voice, never the takes) and its word times as `timeline.sample.json`,
  which the preview and the health check draw on (`SK.w`). A film from it gets the script as its
  `vo.json` (pinned to the studio's voice backend; a voice the person picked wins), captions, the
  voice tool, and is not done until it records. Claude rewrites every line for the new party,
  keeping the number of lines and their length so the scenes keep their timing. `"sound":
  "files"` keeps the sample's `score.json` and `sfx.json` instead of code-written sound; each time
  the voice records, `vo-retime.py --by-line` moves every cue with its line, from the sample's word
  times (`template/timeline.sample.json`) or the film's last recording. `cast/*.js` (the drawn
  characters) are copied with any template. The leftovers check also reads the narration, as
  written and as recorded (a line changed but not recorded again still says the sample's name),
  and a spec's `watch` paths find words too short for it (a child's name) as whole words.
- **Routes** (`ride-replay`, `caps: ["routes"]`): the route tool draws the film's real route on a
  real map -- from a GPX the person attached, or places it routes along real roads and trails --
  with `scripts/route-map.py --film` (docs/reference.md, "A real map and a real route"): the map as
  `images/route_map.jpg`, the route as `route.json` (SK.DATA.route). Its tiles and answers are
  cached in `STUDIO_HOME/cache/`. `template_pictures(qr=...)` makes a QR code of a link with
  OpenCV's own encoder and reads it back before keeping it.
- **Maps** (every film, no capability): the `map` tool makes the real street map of an address or a
  place with `scripts/place-map.py --film` (docs/reference.md, "A real map of a real address") --
  `images/place_map.jpg` and `place.json` (SK.DATA.place), drawn with the kit's `SK.map` and
  `SK.mapPin`. The brief's rule: a map that shows a pin or an address is the real one, never a
  drawn stand-in. It tells Claude how exactly the address was found; a place that is not on the map
  (`no map:`) leaves the film with none -- `place.json` says why, the manifest's sample map is
  dropped, and the film shows the address in type. A template whose sample has a map
  (`open-house-invitation`: `"data": {"place": "place.json"}`) is seeded with the sample's, which
  the leftovers check then finds until the person's own replaces it. Answers are cached in
  `STUDIO_HOME/cache/`.
- **The health check** (`templates.py check`): every live and draft version drawn again with this
  release's renderer at its moments, compared with its preview by SSIM (bar 0.99); a release that
  draws a template differently must not ship.
- `GET /api/templates` (live ones), `GET /api/templates/<id>[?version=N]` (what it is and its
  example; never the brief or the sample), `GET /api/templates/<id>/<v>/preview/<frame>/sheet.png`.

```powershell
python studio/templates.py make --folder projects/<id> --id t-<slug> --spec config/templates/<slug>.json --plan
python studio/templates.py make --folder projects/<id> --id t-<slug> --spec config/templates/<slug>.json
python studio/templates.py publish t-<slug> 1
python studio/templates.py check
python studio/agent.py "a promo for PGConf.EU -- pgconf.eu" --template t-<slug> --attach logo.png --frame 16:9 --unlisted   # one on this machine
bash studio/deploy/ops.sh template push <...>/templates/t-<slug>/v<N>    # a version made here, onto the VM
bash studio/deploy/ops.sh template publish t-<slug> <N>
bash studio/deploy/ops.sh film "a promo for PGConf.EU -- pgconf.eu" --template t-<slug>:<N> [--attach file ...] --unlisted   # one on the VM
```

`ops.sh film --template` uploads each `--attach` file to the VM's studio as the site does, then
posts the prompt; from the VM itself a draft may be tried. Measured 2026-09-30 on v4 with a website
and nothing else (the bake-off's `-web` arm, three real conferences): 12-17 minutes each, about $3
of Claude, graded professional 4/5 and fitting 4-5/5. kitcut.ai's own side (its pages, the prompt
box, credits) is in the sketch-studio repo.

`test_templates.py` (in the release gate) covers the version, the API, the first message, the
pictures, the leftovers and a real render.

## Bake-off: measure a change to the brief before it ships

`bakeoff.py` makes one set of prompts (`bakeoff/<set>.json`, each with the audience it is for)
with two versions of the studio -- two checkouts, usually a worktree at the base commit and one
with the change -- then grades every film blind and puts them side by side:

```powershell
python studio/bakeoff.py --set audience --plan                     # what runs, its rough cost
python studio/bakeoff.py --set audience --arm before --tree C:\instafill\kitcut-fit-base
python studio/bakeoff.py --set audience --arm after  --tree C:\instafill\kitcut-fit
python studio/bakeoff.py --set audience --grade                    # a blind read of each film
python studio/bakeoff.py --set audience --compare before after     # compare.html + the tallies
```

Two looks from one tree: `--look` makes every film of an arm in that look, whatever the
prompt says (`result.json` records it). The `collage` set is for the collage look:

```powershell
python studio/bakeoff.py --set collage --arm collage --tree C:\instafill\kitcut-collage --look collage
python studio/bakeoff.py --set collage --arm painted --tree C:\instafill\kitcut-collage --look painted
python studio/bakeoff.py --set collage --arm drawn   --tree C:\instafill\kitcut-collage --look drawn --only stroke,ledgerly,pripyat
python studio/bakeoff.py --set collage --grade
python studio/bakeoff.py --set collage --compare collage painted
```

Another Claude, or the same one thinking less, on films already made: `--model`, `--effort` and
`--add` (a sentence at the end of every prompt) belong to an arm, and a set's prompt may be a film
the studio has made (`"from_film"`, read from `--from-home` and never written to): the same idea,
length and look, a copy of its project's cast, and its recorded lines, which play again at no cost
while their words stay the same. With a `"prompt"` of its own it is a new scene for that project
(`bakeoff/duchess.json`):

```bash
python studio/bakeoff.py --set duchess --arm opus55 --tree <checkout> --from-home /srv/kitcut/studio --model claude-opus-5-5
python studio/bakeoff.py --set duchess --arm high   --tree <checkout> --from-home /srv/kitcut/studio --effort high
```

- **Made as a release makes a film:** `STUDIO_REPO`/`STUDIO_ENV_FILE` name the main checkout
  (its keys, the machine's locks) and the tree gets a `models\` junction, as `release.py` gives a
  snapshot. Remove that junction on its own (`cmd /c rmdir <tree>\models`) before removing the
  tree: a recursive delete through it empties the main checkout's `models\`.
- **Kept apart:** each film has a home of its own under `kitcut-studio-bakeoff\<set>\<arm>\`
  beside the checkout, is link-only (`source: bakeoff`), is not copied online, and gets no
  recent-films note, so the films of a set cannot steer each other. Each result records whether
  the film really ran on its tree's brief.
- **The grade** shows Claude eight frames of the finished film and nothing else -- no prompt, no
  arm -- and asks about the look, not the audience (a film about revenue reads "for adults"
  however cartoonish it is drawn): how much it belongs in children's animation (0-1), how well it
  fits its subject and how professionally made it looks (1-5 each). It is a mild grader -- the
  Dell film's googly-eyed first minutes scored childish 0.40, fits 3 -- so compare the arms, and
  look at the frames. The page also counts what each film used (faces, the doodle people, pops
  and boings; a collage film's cut-outs, stamps, newsprint and print faces): counts to read,
  never a rule. A set may ask the grader more (`grade_extra`): `newspaper` (does it look like
  one -- tallied over the prompts marked `newspaper_wrong`) and `legible` (1-5); a set that
  asks nothing more gets the same question as before.
- `--auth login` (the default) runs on this machine's Claude Code login. A 30 s film costs about
  $2.5 of Claude and 15-20 minutes; `--jobs 3` makes three at once.

**The first run** (set `audience`, 2026-09-27: 14 films of 30 s, before = b20966e, after = the
no-style brief): on the five serious prompts the old brief's films read childish 0.39 and fit
their subject 3.6 of 5 (3 of 5 films fit); the new brief's 0.17 and 4.4 (5 of 5). The controls
did not move (the bedtime story and the cat-cafe ad: childish 0.70, fit 4.5 in both). Claude
$2.41 -> $2.53 a film, 16.6 -> 17.2 min. The widest gap was the Pripyat evacuation: a sunlit
picture book with smiling families (0.70) became muted flat illustration ending at dusk on the
empty Ferris wheel (0.35) -- better, not solved, since the props' only trees and clouds are
cartoon ones. That is capability, not instruction.

## Paying for Claude

There are two ways to pay:
- **`--auth api`** runs on `ANTHROPIC_API_KEY` from `.env` and a config folder per film, with
  `setting_sources=[]`: it never uses a local Claude Code login, its settings, its memory or its
  skills.
- **`--auth login`** runs the newest installed Claude Code on this machine's login instead.
  Claude's tokens are then covered by the plan and recorded as not billed, so they don't count
  against the day's budget. Films made on this machine run this way by default: the command
  line, and a POST from this machine itself. `{"auth": "api"}` in the POST puts one on the key.
  With a `CLAUDE_CODE_OAUTH_TOKEN` (the VM) a login film gets its own config folder too, as on
  the key: no other film's history, settings or memory.

**Two keys: a month's credit first, then the paid one** (`apikey.py`). `ANTHROPIC_CREDIT_KEY` is
a key whose organisation holds a monthly credit (the $100 a Max plan comes with; added
2026-11-02). Every run on the key gets it while this month's credit lasts, and
`ANTHROPIC_API_KEY` after that. The credit is over when our own count reaches
`STUDIO_CREDIT_USD` (default 100) or when the API refuses the key ("credit balance is too low").
A conversation refused half-way goes on in the same session on the paid key, as a film does
when the login runs out. The month starts on day `STUDIO_CREDIT_RESET_DAY` (default 1, UTC).
The API cannot report a balance: its usage and cost reports need an Admin key, and an
individual organisation has none (measured: 401). So every run charges its cost to its key in
`STUDIO_HOME/apikey/spend.jsonl`, and `bash studio/deploy/ops.sh credit` (or
`python studio/apikey.py` on the machine) prints the month: spent on each key, what is left, the
pace, and the day the credit runs out at that pace. `--plan` says which key the next run gets.

**The site's films follow `STUDIO_SITE_AUTH`** (`server.site_auth()`): `login` by default since
2026-09-29, when the user chose to try the site on the subscription; `STUDIO_SITE_AUTH=api` in the
`.env` puts them back on the key. It is read per film, so the switch needs no restart. The
`{"auth": ...}` in a POST through the tunnel is ignored either way.

**A login that fails falls back to the key.** When a login film cannot sign in -- logged out, a
`claude setup-token` expired or revoked, no Claude Code installed -- `run_claude` raises
`SignInError`, and `make_film` runs Claude's part again, once, on the key. The film is made
instead of lost, and its record tells the truth: `auth: "api"`, billed, and
`fallback: {"from": "login", "why": "..."}`; the log shows "This machine's Claude login failed";
the server holds it against the day's budget as a film on the key. The SDK does not raise on a
failed sign-in (measured 2026-09-28, Claude Code 2.1.284): the turn ends with an assistant
message whose `error` is `authentication_failed` ("Not logged in · Please run /login", "Failed to
authenticate. API Error: 401 ...") and an `is_error` result, and that is what is matched. An
overloaded API is not a lost login and is never retried on the key. `test_server.py` checks
both, against the messages the CLI really sent.

**A plan that runs out carries on on the key.** When a login film's turn ends on `rate_limit` or
`billing_error` (Claude Code has done its own retrying of a passing 429 by then), `run_claude`
raises `PlanLimit` and `talk_to_claude` picks the same session up on the key with `OVER_LIMIT`
-- nothing written is lost, and it does not count as a stall. That needs the session where the
key can read it, i.e. the per-film folder a token login gets; on an interactive login (the
laptop) the film fails instead. The record says `auth: "api"`,
`fallback: {"from": "login", "why": ..., "limit": true}` and `claude_login_usd` (what was spent on
the plan, which `cost_usd` leaves out); `PLAN LIMIT` in `ops.sh logs studio`.

**The login is checked every morning** on the Azure VM (`agent.py --check-login`, run by
`studio/deploy/kitcut-login-check.timer`): one turn on the login, recorded in
`kitcut.studio_hosts` as `login: {ok, why, host, checked_at}` and in the journal; a failure
leaves the unit failed, so a dead login is noticed before the key's bill is.

`CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS=1` is set because some organisations reject Claude
Code's default context-management beta with a 400 ("not available for HIPAA-regulated
organizations without Zero Data Retention").

## Other systems

The public studio runs on Linux: an Azure VM, Ubuntu 24.04 under systemd, with no GPU.
`studio/deploy/README.md` is its runbook: provisioning (`provision.sh`), releases
(`serve.sh`, the Linux `serve.ps1`), what the VM does differently and the measurements behind each
setting (the render encodes in the browser in software; a step's containment is a cgroup v2
instead of a Job Object). The biggest difference: the VM never restarts to ship. Each release runs
as a server of its own (systemd `kitcut-studio@<instance>`, all on one port); the new one takes
the new films while the old one finishes its own and exits, so a ship stops no film. `scripts/setup-linux.sh --studio` builds the toolchain on any Ubuntu
24.04. Outside systemd a step leads a process group of its own and has no memory cap.
