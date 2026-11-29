# -*- coding: utf-8 -*-
"""Câu ví dụ HSK 7–9 phần 1 (tự viết). 3 câu/bài × 40 = 120.
sentences.json đã có sẵn (kèm pinyin). Chạy lại pinyin: node scripts/hsk7/fill_py.mjs
"""
import json, pathlib
p=pathlib.Path(__file__).with_name("sentences.json")
d=json.loads(p.read_text())
assert len(d["sents"])==120 and len(d["py"])==120
print("ok", len(d["sents"]))
