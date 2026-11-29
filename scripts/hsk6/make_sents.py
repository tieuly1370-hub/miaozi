# -*- coding: utf-8 -*-
"""Câu ví dụ HSK 6 (tự viết). 3 câu/bài × 93 = 279.
sentences.json đã có sẵn (kèm pinyin). Chạy lại pinyin: node scripts/hsk6/fill_py.mjs
"""
import json, pathlib
p=pathlib.Path(__file__).with_name("sentences.json")
d=json.loads(p.read_text())
assert len(d["sents"])==279 and len(d["py"])==279
print("ok", len(d["sents"]))
