#!/usr/bin/env python3
"""Build the release packages of Yodayo Extra Settings.

    python tools/build.py            # run the checks and create everything in dist/
    python tools/build.py --check    # only run the checks (used by CI on every push)

Creates in dist/:
    yodayo-extra-settings-<version>-chromium.zip   Chrome, Brave, Edge, Opera, Vivaldi, Arc (Windows / macOS / Linux)
    yodayo-extra-settings-<version>-firefox.zip    Firefox 140+ (experimental; manifest gets the Gecko-specific keys)
    SHA256SUMS.txt
    RELEASE_NOTES.md                               bilingual (EN/ES) notes used by the GitHub release

Only needs Python 3.8+ (Node.js is used for a syntax check if it is installed).
"""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT = ROOT / "extension"
DOCS = ROOT / "docs"
DIST = ROOT / "dist"
SLUG = "yodayo-extra-settings"
REPO_URL = "https://github.com/EderyRAV/Yodayo-extra-settings"

# Firefox needs a stable add-on id. Do NOT change it once the add-on has been signed or published.
GECKO_ID = "{b6f4f1c2-8a3d-4c0e-9a57-2d9e6c1f7a41}"
GECKO_MIN_VERSION = "140.0"  # first version that understands data_collection_permissions

errors = []
warnings = []


def fail(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


# --------------------------------------------------------------------------- checks
def load_manifest():
    try:
        return json.loads((EXT / "manifest.json").read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        fail(f"manifest.json is not valid JSON: {e}")
        return None


def locale_keys(path):
    """Keys (and their {placeholders}) of a src/locales/*.js file."""
    text = path.read_text(encoding="utf-8")
    keys = {}
    # 'some.key': 'value'   (values may be concatenated over several lines until the next key / closing)
    for m in re.finditer(r"^\s*'([\w.]+)':\s*(.*?)(?=^\s*'[\w.]+':|^\s*\}\);)", text, re.S | re.M):
        keys[m.group(1)] = sorted(set(re.findall(r"\{(\w+)\}", m.group(2))))
    return keys


def check_manifest(manifest):
    version = manifest["version"]
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        fail(f"manifest version {version!r} is not MAJOR.MINOR.PATCH")
    for cs in manifest.get("content_scripts", []):
        for f in cs["js"]:
            if not (EXT / f).is_file():
                fail(f"content script listed in the manifest does not exist: {f}")
    for f in manifest.get("icons", {}).values():
        if not (EXT / f).is_file():
            fail(f"icon listed in the manifest does not exist: {f}")

    # every src/locales/*.js must be loaded by the manifest
    listed = {Path(f).as_posix() for cs in manifest["content_scripts"] for f in cs["js"]}
    for p in sorted((EXT / "src" / "locales").glob("*.js")):
        if f"src/locales/{p.name}" not in listed:
            fail(f"{p.name} is not listed in the manifest content_scripts")

    # the version printed in the panel must match
    core = (EXT / "src" / "core.js").read_text(encoding="utf-8")
    m = re.search(r"version:\s*'([\d.]+)'", core)
    if not m or m.group(1) != version:
        fail(f"version in src/core.js ({m.group(1) if m else '?'}) != manifest version ({version})")

    # store-listing strings
    default = manifest.get("default_locale", "en")
    for loc in (EXT / "_locales").iterdir():
        msgs = json.loads((loc / "messages.json").read_text(encoding="utf-8"))
        if "extDescription" in msgs and len(msgs["extDescription"]["message"]) > 132:
            fail(f"_locales/{loc.name}: extDescription is longer than 132 characters")
        for key in ("extName", "extDescription"):
            if key not in msgs:
                fail(f"_locales/{loc.name}/messages.json is missing {key}")
    if not (EXT / "_locales" / default).is_dir():
        fail(f"default_locale {default!r} has no _locales folder")


def check_locales():
    files = sorted((EXT / "src" / "locales").glob("*.js"))
    data = {p.stem: locale_keys(p) for p in files}
    base = data.get("en")
    if not base:
        fail("src/locales/en.js is missing")
        return
    for code, keys in data.items():
        if code == "en":
            continue
        for k in sorted(set(base) - set(keys)):
            fail(f"locale {code}: missing key {k!r} (falls back to English)")
        for k in sorted(set(keys) - set(base)):
            fail(f"locale {code}: key {k!r} does not exist in en.js")
        for k in sorted(set(base) & set(keys)):
            if base[k] != keys[k]:
                fail(f"locale {code}: key {k!r} uses placeholders {keys[k]} but en.js uses {base[k]}")
    # every t('key') used by the code must exist in en.js
    used = set()
    for p in (EXT / "src").glob("*.js"):
        # ignore comments (block comments that start a line; 'image/*' inside a string must not count)
        code = re.sub(r"^\s*/\*.*?\*/", "", p.read_text(encoding="utf-8"), flags=re.S | re.M)
        code = re.sub(r"^\s*//.*$", "", code, flags=re.M)
        used |= set(re.findall(r"\bt\('([\w.]+)'", code))
    for k in sorted(used - set(base)):
        fail(f"t('{k}') is used in the code but is missing from en.js")
    unused = set(base) - used
    # dynamic keys (e.g. built from a variable) are fine; just report for information
    if unused:
        warn("keys never referenced literally in the code: " + ", ".join(sorted(unused)))


def check_syntax():
    node = shutil.which("node")
    if not node:
        warn("node not found: skipping the JavaScript syntax check")
        return
    for p in sorted((EXT / "src").rglob("*.js")):
        r = subprocess.run([node, "--check", str(p)], capture_output=True, text=True)
        if r.returncode != 0:
            fail(f"syntax error in {p.relative_to(ROOT)}:\n{r.stderr.strip()}")


def read_changelog(version):
    """Returns (date, en_block, es_block) for the given version from CHANGELOG.md."""
    text = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    m = re.search(rf"^## \[{re.escape(version)}\] - (\d{{4}}-\d{{2}}-\d{{2}})\s*$(.*?)(?=^## \[|\Z)", text, re.S | re.M)
    if not m:
        fail(f"CHANGELOG.md has no '## [{version}] - YYYY-MM-DD' section")
        return "2026-01-01", "", ""
    body = m.group(2)
    en = re.search(r"^### EN\s*$(.*?)(?=^### ES|\Z)", body, re.S | re.M)
    es = re.search(r"^### ES\s*$(.*)", body, re.S | re.M)
    if not en or not es:
        fail(f"CHANGELOG.md [{version}] needs both a '### EN' and a '### ES' block")
        return m.group(1), "", ""
    return m.group(1), en.group(1).strip(), es.group(1).strip()


# --------------------------------------------------------------------------- packaging
def extension_files():
    out = []
    for p in sorted(EXT.rglob("*")):
        if p.is_file() and p.name not in (".DS_Store", "Thumbs.db"):
            out.append((p.relative_to(EXT).as_posix(), p.read_bytes()))
    return out


def extra_files():
    """Install guides and license that travel inside every zip."""
    out = []
    for name, src in (("INSTALL.en.md", DOCS / "INSTALL.en.md"), ("INSTALL.es.md", DOCS / "INSTALL.es.md"), ("LICENSE", ROOT / "LICENSE")):
        if src.is_file():
            out.append((name, src.read_bytes()))
        else:
            warn(f"{src.relative_to(ROOT)} not found: not included in the zips")
    return out


def write_zip(path, entries, prefix, date_time):
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(entries):
            info = zipfile.ZipInfo(f"{prefix}{name}", date_time=date_time)  # fixed date → reproducible zips
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, data)


def firefox_manifest(manifest):
    m = json.loads(json.dumps(manifest))
    m["browser_specific_settings"] = {
        "gecko": {
            "id": GECKO_ID,
            "strict_min_version": GECKO_MIN_VERSION,
            "data_collection_permissions": {"required": ["none"]},
        }
    }
    return m


def sha256(path):
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


def build(manifest):
    version = manifest["version"]
    date, en, es = read_changelog(version)
    if errors:
        return
    y, mo, d = (int(x) for x in date.split("-"))
    date_time = (y, mo, d, 0, 0, 0)

    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()

    files = extension_files()
    extras = extra_files()

    chromium = DIST / f"{SLUG}-{version}-chromium.zip"
    write_zip(chromium, files + extras, f"{SLUG}/", date_time)  # one top-level folder → extracts cleanly everywhere

    ff_files = [(n, d) for n, d in files if n != "manifest.json"]
    ff_files.append(("manifest.json", (json.dumps(firefox_manifest(manifest), indent=2, ensure_ascii=False) + "\n").encode("utf-8")))
    firefox = DIST / f"{SLUG}-{version}-firefox.zip"
    write_zip(firefox, ff_files + extras, "", date_time)  # manifest.json at the root (AMO / about:debugging)

    sums = DIST / "SHA256SUMS.txt"
    sums.write_text("".join(f"{sha256(p)}  {p.name}\n" for p in (chromium, firefox)), encoding="utf-8")

    tpl = (DOCS / "release-notes.template.md").read_text(encoding="utf-8")
    notes = (tpl.replace("{{VERSION}}", version)
                .replace("{{ZIP_CHROMIUM}}", chromium.name)
                .replace("{{ZIP_FIREFOX}}", firefox.name)
                .replace("{{CHANGES_EN}}", en)
                .replace("{{CHANGES_ES}}", es)
                .replace("{{REPO}}", REPO_URL))
    (DIST / "RELEASE_NOTES.md").write_text(notes, encoding="utf-8")

    print(f"\nBuilt v{version} in {DIST}:")
    for p in sorted(DIST.iterdir()):
        print(f"  {p.name}  ({p.stat().st_size / 1024:.1f} KB)")


def main():
    only_check = "--check" in sys.argv
    manifest = load_manifest()
    if manifest:
        check_manifest(manifest)
        check_locales()
        check_syntax()
        read_changelog(manifest["version"])
    for w in warnings:
        print(f"warning: {w}")
    if errors:
        print("\nBuild checks FAILED:")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)
    print("All checks passed.")
    if not only_check:
        build(manifest)
        if errors:
            for e in errors:
                print(f"  - {e}")
            sys.exit(1)


if __name__ == "__main__":
    main()
