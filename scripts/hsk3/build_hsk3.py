"""Chạy: python3 scripts/hsk3/build_hsk3.py  → src/data/hsk3.ts (qua build_hsk3.mjs)."""
import json, subprocess, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/hsk3"))
from hsk3_src import LESSONS, SENT_PY
json.dump({"lessons": LESSONS, "py": SENT_PY}, open("/tmp/hsk3_src.json", "w"), ensure_ascii=False)
subprocess.run(["node", "scripts/hsk3/build_hsk3.mjs", "/tmp/hsk3_src.json"], cwd=ROOT, check=True)
