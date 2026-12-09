#!/usr/bin/env python
"""Sketch Studio releases: the code the public studio runs, frozen.

    python studio/release.py                 snapshot tag studio-stable, test it, make it current
    python studio/release.py --ref HEAD      the same for any commit
    python studio/release.py --list          what is built, and which one is current

A release is `git archive <commit>` unpacked into STUDIO_HOME\\releases\\<sha12>: committed files
only -- no .env, no projects\\, nobody's uncommitted edits -- and read-only. serve.ps1 starts the
server from the current one, and every film records the release that made it. So developers
(and their Claude sessions) edit the working tree freely: nothing they do reaches a film being
made until the next release. Moving the tag is the decision to ship:

    git tag -f studio-stable <commit>  &&  python studio/release.py  &&  serve.ps1 -Restart

Two things stay shared with the working tree: models\\ (a junction to the soundfont cache every
film adds to) and the .venv the server and its steps run under.
"""

import io
import os
import sys
import json
import time
import stat
import shutil
import tarfile
import argparse
import subprocess
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)  # run from the working tree
sys.path.insert(0, HERE)
import film as films  # noqa: E402

RELEASES = os.path.join(films.HOME, "releases")
CURRENT = os.path.join(RELEASES, "current")
TESTS = (
    "test_guard.py",
    "test_sched.py",
    "test_isolation.py",
    "test_direction.py",
    "test_library.py",
    "test_castvoices.py",  # a project's characters keep their voices in every episode
    "test_variety.py",  # a series hears what it always did; a collection's films are told to differ
    "test_youtube.py",
    "test_ytdraft.py",
    "test_share.py",  # a finished film's share page: title, description, picture (stubbed)
    "test_thumbs.py",  # a film's four YouTube thumbnail options, drawn for real
    "test_outro.py",  # the Free plan's mark and closing read the same on a right-to-left film
    "test_media.py",
    "test_delete_film.py",  # a film deleted for good: gone everywhere, the one beside it whole
    "test_multi.py",  # two servers on one home (peers.py): the ship that never stops a film
    "test_shared.py",  # the files two servers share, raced by real processes (locks.py)
    "test_bluegreen.py",  # an old server handing over to a new one, end to end
    "test_memory.py",  # the still cache stays capped; every job beside the server is (KI-045)
    "test_autoship.py",  # the ship that follows GitHub: what it waits for, refuses, ships
    "test_hook.py",  # GitHub's push hook: only a request signed with the machine's secret
    "test_prune.py",  # a finished film loses its working pictures and nothing else (KI-063)
    "test_backup.py",  # what is mirrored off the machine, and that every folder of the home is named
    "test_restore.py",  # a rehearsal built from the mirror cannot act as the studio
    "test_sealenv.py",  # the machine's keys sealed: they open for the vault's key and nothing else
    "test_apikey.py",  # the credit key first while its month lasts, then the paid key; the ledger
    "test_filmgit.py",  # films' code in their projects' git repositories; a deleted film forgotten
    "test_episode.py",  # a series' next episode starts from its last one's code (episode.py)
    "test_usage.py",  # who uses the machine: each step's bill, the sampler, the report
    "test_scenes.py",  # a film made in scenes: SK.scene on real stills, the passes, carrying on
    "test_people.py",  # people drawn as talking characters: the request, brief, voices, drawing
    "test_actors.py",  # a project's actor packs: put in, refused, seeded, prompted, drawn
    "test_paintref.py",  # a painting made from a project's picture: refused, ordered, cached
    "test_characters.py",  # painted characters: put in, seeded, kept, refused; @name in a prompt
    "test_assets.py",  # a scene or character alone: its versions, pictures, going back to one
    "test_edits.py",  # an edit of one, with a stand-in for Claude: asked, drawn, chosen, stopped
    "test_templates.py",  # a film remade from a template: the version, the API, the first message, a render
    "test_recipes.py",  # a film written from a recipe: the request, the API, the first message, the check
    "test_localize.py",  # a finished film in another language: what is carried, refused, asked, checked
    "test_shortcut.py",  # a finished film cut into a vertical Short: the rules, the API, a real cut
    "test_web.py",  # the studio's web tools: public URLs only, pictures, pages, fonts (stubbed)
    "test_rounds.py",  # a finished film changed from its maker's notes: versions, the swap, the line
    "test_resume.py",  # a film changed by hand is not rendered over a version it never saw (KI-061)
    "test_review.py",  # the whole film a frame a second, the probe in a real browser, the reader (stubbed)
    "test_verbatim.py",  # a narration written word for word: vo.json held to the person's script
    "test_research.py",  # a research film's documents and sources checked for an agent, no network
)


def git(*args):
    return subprocess.run(
        ["git", "-C", REPO, *args], capture_output=True, text=True, check=True
    ).stdout.strip()


def current():
    try:
        with open(CURRENT, encoding="utf-8") as f:
            return f.read().strip() or None
    except OSError:
        return None


def build(ref):
    """The snapshot of `ref` (reused when it exists). Returns its folder."""
    try:
        sha = git("rev-parse", ref + "^{commit}")
    except subprocess.CalledProcessError:
        sys.exit(
            "no commit %r -- to ship the working tree's HEAD: git tag -f studio-stable HEAD" % ref
        )
    dest = os.path.join(RELEASES, sha[:12])
    if os.path.isdir(dest):
        print("release %s (%s) is already built" % (sha[:12], ref))
        return dest
    part = dest + ".partial"
    shutil.rmtree(part, ignore_errors=True)
    os.makedirs(part)
    # read whole (a few MB): a tar read as a stream cannot go back for a linked member
    arc = subprocess.run(["git", "-C", REPO, "archive", "--format=tar", sha], capture_output=True)
    if arc.returncode != 0:
        sys.exit("git archive failed: %s" % arc.stderr.decode("utf-8", "replace")[-500:])
    with tarfile.open(fileobj=io.BytesIO(arc.stdout)) as tar:
        # no links: a release is plain files (the repo's one symlink is a dev-tool skill)
        tar.extractall(
            part, filter=lambda m, p: None if m.issym() or m.islnk() else tarfile.data_filter(m, p)
        )
    with open(os.path.join(part, "RELEASE.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "sha": sha,
                "ref": ref,
                "built": datetime.now().isoformat(timespec="seconds"),
                "from": REPO,
            },
            f,
            indent=2,
        )
    # read-only: a release is what was committed, and stays that (new files -- Python's caches,
    # the encoder probe -- may still appear beside them)
    for root, _, names in os.walk(part):
        for n in names:
            os.chmod(os.path.join(root, n), stat.S_IREAD)
    models = os.path.join(REPO, "models")
    os.makedirs(models, exist_ok=True)
    link = os.path.join(part, "models")
    if os.name == "nt":
        r = subprocess.run(
            ["cmd", "/c", "mklink", "/J", link, models], capture_output=True, text=True
        )
        if r.returncode:
            sys.exit("could not link models\\: %s" % (r.stdout + r.stderr).strip())
    else:
        os.symlink(models, link)
    os.rename(part, dest)
    print("built release %s (%s) in %s" % (sha[:12], ref, dest))
    return dest


def test(dest):
    """The studio's quick tests, run from inside the snapshot."""
    env = dict(os.environ, STUDIO_REPO=REPO, STUDIO_ENV_FILE=os.path.join(REPO, ".env"))
    env.pop("STUDIO_HOME", None)  # each test makes its own throwaway home
    # seconds per test, printed: a ship is mostly these, and which ones cost is measured here
    t_all = time.time()
    for t in TESTS:
        t0 = time.time()
        r = subprocess.run(
            [sys.executable, "-X", "utf8", os.path.join(dest, "studio", t)],
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        last = (r.stdout.strip().splitlines() or ["(no output)"])[-1]
        print("  %-18s %4.0fs  %s" % (t, time.time() - t0, last))
        if r.returncode:
            print(r.stdout[-3000:] + r.stderr[-2000:])
            return False
    # every live template drawn again by this release (templates.py check): an engine or renderer
    # change that would draw someone's template differently stops the ship
    t0 = time.time()
    r = subprocess.run(
        [sys.executable, "-X", "utf8", os.path.join(dest, "studio", "templates.py"), "check"],
        env=dict(env, STUDIO_HOME=films.HOME),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    last = (r.stdout.strip().splitlines() or ["(no output)"])[-1]
    print("  %-18s %4.0fs  %s" % ("templates", time.time() - t0, last))
    print("  %-18s %4.0fs" % ("all the tests", time.time() - t_all))
    if r.returncode:
        print(r.stdout[-3000:] + r.stderr[-2000:])
        return False
    return True


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--ref", default="studio-stable", help="the commit to ship (a tag, a sha)")
    ap.add_argument("--list", action="store_true", help="the releases built, and the current one")
    ap.add_argument("--no-test", action="store_true", help="make it current without testing it")
    ap.add_argument(
        "--test",
        action="store_true",
        help="test a release already built (--ref); change nothing (autoship, after it switched)",
    )
    args = ap.parse_args()
    if args.list:
        cur = current()
        for n in sorted(os.listdir(RELEASES)) if os.path.isdir(RELEASES) else []:
            p = os.path.join(RELEASES, n, "RELEASE.json")
            if os.path.exists(p):
                with open(p, encoding="utf-8") as f:
                    r = json.load(f)
                print("%s %s  %s  %s" % ("*" if n == cur else " ", n, r["built"], r["ref"]))
        return
    dest = build(args.ref)
    if args.test:  # it already runs: only whether it passes
        sys.exit(0 if test(dest) else "the release's tests failed")
    if not args.no_test and not test(dest):
        sys.exit("the release's tests failed: it is built but NOT current")
    os.makedirs(RELEASES, exist_ok=True)
    with open(CURRENT + ".tmp", "w", encoding="utf-8") as f:
        f.write(os.path.basename(dest))
    os.replace(CURRENT + ".tmp", CURRENT)
    print("current release: %s  (serve.ps1 -Restart to run it)" % os.path.basename(dest))


if __name__ == "__main__":
    main()
