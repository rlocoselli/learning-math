"""Write the Digital Asset Links file after the Play signing certificate is known.

Usage: python3 tools/generate_assetlinks.py AA:BB:...:FF
Use the *App signing key certificate* SHA-256 from Play Console for Play installs.
"""

import json
from pathlib import Path
import re
import sys

PACKAGE = "fr.audeladedonnees.learningstudio"
ROOT = Path(__file__).resolve().parents[1]

if len(sys.argv) != 2 or not re.fullmatch(r"(?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}", sys.argv[1]):
    raise SystemExit("Provide the SHA-256 certificate fingerprint as 32 colon-separated hex bytes")

target = ROOT / ".well-known" / "assetlinks.json"
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps([{
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
        "namespace": "android_app",
        "package_name": PACKAGE,
        "sha256_cert_fingerprints": [sys.argv[1].upper()],
    },
}], indent=2) + "\n", encoding="utf-8")
print(target)
