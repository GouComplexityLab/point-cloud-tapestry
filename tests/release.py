"""Check portable studio assets, relative documentation links and both film previews."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import hashlib
import os
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def asset(path):
    p = Path(os.path.abspath(ROOT / path))
    if not p.resolve().is_relative_to(ROOT) or not p.exists():
        raise ValueError(f"Missing local path {path}")
    # Links that happen to work on Windows should also work on case-sensitive hosts.
    current = ROOT
    for part in p.relative_to(ROOT).parts:
        if part not in {entry.name for entry in current.iterdir()}:
            raise ValueError(f"Filename case mismatch in {path}")
        current = current / part
    return p


def verify_file(path, expected):
    if hashlib.sha256(asset(path).read_bytes()).hexdigest() != expected:
        raise ValueError(f"Checksum mismatch for {path}")


def preview(language):
    raw = asset(f"docs/images/in-bloom-{language}.webp").read_bytes()
    if raw[:4] != b"RIFF" or raw[8:12] != b"WEBP":
        raise ValueError("Invalid preview")
    pos = 12
    duration = 0
    frames = 0
    while pos + 8 <= len(raw):
        size = int.from_bytes(raw[pos+4:pos+8], "little")
        if raw[pos:pos+4] == b"ANMF":
            duration += int.from_bytes(raw[pos+20:pos+23], "little")
            frames += 1
        pos += 8 + size + size % 2
    if (frames, duration, pos) != (390, 39000, len(raw)):
        raise ValueError(f"Incomplete {language} preview")
    print(language, frames, "frames,", duration, "ms")


def main():
    subprocess.run([sys.executable, "-X", "utf8", ROOT / "build.py", "--check"], check=True)
    count = 0
    for doc in [*ROOT.glob("*.md"), *ROOT.glob("*/*.md")]:
        for url in re.findall(r"\]\(([^)\s]+)\)", doc.read_text(encoding="utf8")):
            link = urlsplit(url)
            if not link.scheme and link.path:
                asset(doc.parent / unquote(link.path))
                count += 1
    print(count, "local links")
    for path in ("start.bat", "start-en.bat", "index.html", "media/credits.txt",
                 "media/cover-en.jpg", "media/cover-zh.jpg", "media/cover-vertical.jpg"):
        asset(path)
    for language in ("zh", "en"):
        preview(language)
    for record in json.loads(asset("data/sources.json").read_text(encoding="utf8")):
        verify_file("data/" + record["sample"], record["sample_sha256"])
    delivery = json.loads(asset("production/delivery.json").read_text(encoding="utf8"))
    for record in delivery["films"] + delivery["stills"]:
        verify_file("media/" + record["name"], record["sha256"])
    print("Point clouds, portraits and films verified.")


if __name__ == "__main__":
    main()
