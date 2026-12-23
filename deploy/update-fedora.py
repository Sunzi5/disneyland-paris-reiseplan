#!/usr/bin/env python3
"""Publish the static files from main using an atomic release symlink."""

import argparse
import fcntl
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tarfile
import tempfile
from urllib.request import ProxyHandler, Request, build_opener


REPOSITORY = "https://github.com/Sunzi5/disneyland-paris-reiseplan.git"
ORIGIN = "http://127.0.0.1:8009"
REVISION = re.compile(r"[0-9a-f]{40}")
CHECKS = (
    ("/", "index.html", "text/html"),
    ("/app.js", "app.js", "text/javascript"),
    ("/flight-data.mjs", "flight-data.mjs", "text/javascript"),
    ("/styles.css", "styles.css", "text/css"),
)


def git(mirror, *arguments, **options):
    return subprocess.run(
        ["git", "--git-dir", mirror, "--literal-pathspecs", *arguments],
        check=True, **options,
    )


def current_target(public, name):
    link = public / name
    try:
        target = os.readlink(link)
    except FileNotFoundError:
        return None
    if not target.startswith("releases/") or not REVISION.fullmatch(target[9:]):
        raise ValueError(f"Unexpected {name} link target: {target}")
    if not (public / target).is_dir():
        raise ValueError(f"Release directory is missing: {target}")
    return target


def set_target(public, name, target):
    # Create the symlink inside the bind mount so it inherits the container label.
    with tempfile.TemporaryDirectory(prefix=".link-", dir=public) as temporary:
        link = Path(temporary) / "link"
        link.symlink_to(target)
        link.replace(public / name)


def public_files(mirror, revision):
    result = git(mirror, "ls-tree", "-r", "-z", revision, stdout=subprocess.PIPE)
    files = []
    for entry in result.stdout.split(b"\0"):
        if not entry:
            continue
        metadata, raw_path = entry.split(b"\t", 1)
        if metadata.split()[0] not in (b"100644", b"100755"):
            continue
        name = os.fsdecode(raw_path)
        path = PurePosixPath(name)
        if any(part.startswith(".") for part in path.parts):
            continue
        if (
            len(path.parts) == 1 and path.suffix in {".html", ".js", ".mjs", ".css"}
            or name.startswith(("assets/", "vendor/leaflet/"))
        ):
            files.append(name)
    return files


def stage_release(mirror, revision, release):
    files = public_files(mirror, revision)
    required = {name for _, name, _ in CHECKS}
    if missing := required.difference(files):
        raise ValueError(f"Missing site files: {', '.join(sorted(missing))}")
    with tempfile.TemporaryDirectory(prefix=".stage-", dir=release.parent) as temporary:
        stage = Path(temporary)
        archive = stage / "site.tar"
        with archive.open("wb") as stream:
            git(mirror, "archive", "--format=tar", revision, "--", *files, stdout=stream)
        site = stage / "site"
        site.mkdir(mode=0o755)
        with tarfile.open(archive) as tar:
            tar.extractall(site, filter="data")
        for name in sorted(required):
            if not (site / name).is_file() or (site / name).stat().st_size == 0:
                raise ValueError(f"Invalid staged file: {name}")
        site.rename(release)


def check_origin(origin, release):
    opener = build_opener(ProxyHandler({}))
    for path, name, content_type in CHECKS:
        expected = (release / name).read_bytes()
        request = Request(origin.rstrip("/") + path, headers={"Cache-Control": "no-cache"})
        with opener.open(request, timeout=5) as response:
            if (
                response.status != 200
                or response.headers.get("X-Disneyland-Origin") != "fedora"
                or response.headers.get_content_type() != content_type
                or response.read(len(expected) + 1) != expected
            ):
                raise ValueError(f"Origin returned unexpected content for {path}")


def run(args, state, public):
    current = current_target(public, "current")
    if args.mode == "check":
        if current is None:
            raise ValueError("No current release")
        check_origin(args.origin, public / current)
        print(f"Verified {current} at {args.origin}")
        return

    good = current_target(public, "last-good")
    if args.mode == "seed" and current is not None:
        if current != good:
            raise ValueError("Initial release was interrupted")
        return
    if args.mode == "update":
        if good is None:
            raise ValueError("No initial release to roll back to")
        if current != good:
            set_target(public, "current", good)
            print(f"Restored {good} after an interrupted deployment", flush=True)

    mirror = state / "repository.git"
    if not mirror.exists():
        git(mirror, "init", "--bare", "--quiet")
    git(mirror, "fetch", "--quiet", "--no-tags", "--depth=1", args.repository, "refs/heads/main")
    revision = git(mirror, "rev-parse", "FETCH_HEAD^{commit}", capture_output=True, text=True).stdout.strip()
    if not REVISION.fullmatch(revision):
        raise ValueError("Git returned an unexpected commit ID")
    target = f"releases/{revision}"
    if target == good:
        print(f"Already serving {revision}")
        return
    release = public / target
    if not release.exists():
        stage_release(mirror, revision, release)

    set_target(public, "current", target)
    try:
        if args.mode == "update":
            check_origin(args.origin, release)
        set_target(public, "last-good", target)
    except BaseException:
        if good is not None:
            set_target(public, "current", good)
            print(f"Restored {good} after a failed deployment of {revision}", file=sys.stderr)
        else:
            (public / "current").unlink()
        raise
    print(f"{'Prepared' if args.mode == 'seed' else 'Deployed'} {revision}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("seed", "update", "check"), nargs="?", default="update")
    parser.add_argument("--repository", default=REPOSITORY)
    parser.add_argument("--origin", default=ORIGIN)
    args = parser.parse_args()
    state = Path(os.environ.get("STATE_DIRECTORY", "/var/lib/disneyland-deploy"))
    public = state / "public"
    (public / "releases").mkdir(parents=True, exist_ok=True)
    with (state / "deploy.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        run(args, state, public)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError, tarfile.TarError) as error:
        sys.exit(f"Disneyland deployment failed: {error}")
