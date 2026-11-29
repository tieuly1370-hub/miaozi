#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""HSK 4: ghép từ vựng + nghĩa Việt + câu, sinh public/data/hsk4.json, nét chữ, catalog.
Chạy: python3 scripts/hsk4/build_all.py
"""
import csv, json, re, sys, shutil, subprocess, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/v22"))
from build_mnemonics import make  # noqa

TITLES = [
("简单的爱情", "Tình yêu giản dị"),
("真正的朋友", "Người bạn chân chính"),
("经理对我印象不错", "Giám đốc có ấn tượng tốt về tôi"),
("不要太着急赚钱", "Đừng vội kiếm tiền quá"),
("只买对的，不买贵的", "Chỉ mua thứ phù hợp, không mua thứ đắt"),
("一分钱一分货", "Tiền nào của nấy"),
("最好的医生是自己", "Bác sĩ tốt nhất chính là bản thân"),
("生活中不缺少美", "Trong đời sống không thiếu cái đẹp"),
("阳光总在风雨后", "Ánh nắng luôn đến sau mưa gió"),
("幸福的标准", "Tiêu chuẩn hạnh phúc"),
("读书好，读好书，好读书", "Đọc sách là tốt, hãy đọc sách hay, và hãy yêu việc đọc"),
("用心发现世界", "Dùng cả tấm lòng để khám phá thế giới"),
("喝着茶看京剧", "Vừa uống trà vừa xem Kinh kịch"),
("保护地球母亲", "Bảo vệ mẹ Trái Đất"),
("教育孩子的艺术", "Nghệ thuật giáo dục con cái"),
("生活可以更美好", "Cuộc sống có thể đẹp hơn"),
("人与自然", "Con người và thiên nhiên"),
("科技与世界", "Khoa học kỹ thuật và thế giới"),
("生活的味道", "Hương vị cuộc sống"),
("路上的风景", "Phong cảnh dọc đường"),
]

# Hán Việt: ưu tiên cách đọc thông dụng theo nghĩa HSK 4 (soát tay các chữ đa âm)
HV_PICK = {
 "使":"sử","浪":"lãng","祝":"chúc","断":"đoán","首":"thủ","与":"dữ","累":"lũy","切":"thiết",
 "并":"tịnh","台":"đài","质":"chất","量":"lượng","处":"xứ","降":"giáng","反":"phản","悔":"hối",
 "散":"tản","帅":"soái","亲":"thân","区":"khu","父":"phụ","将":"tương","济":"tế","示":"thị",
 "否":"phủ","论":"luận","养":"dưỡng","著":"trứ","观":"quan","乘":"thừa","丽":"lệ","扔":"nhận",
 "膏":"cao","弹":"đàn","传":"truyền","恐":"khủng","推":"suy","趟":"thảng","允":"doãn","抓":"trảo",
 "禁":"cấm","占":"chiếm","转":"chuyển","汤":"thang","适":"thích","广":"quảng",
}
HV_HAND = {
 "俩":"lưỡng","另":"lánh","咱":"ta","葡":"bồ","擦":"sát","躺":"thảng","丢":"đâu",
 "垃":"lạp","圾":"cập","胳":"cách","乒":"binh","乓":"bàng","抬":"đài","烤":"khảo",
}

def load_vi():
    mp, spec = {}, {}
    for line in (ROOT / "scripts/hsk4/vi_map.txt").read_text(encoding="utf8").splitlines():
        line=line.strip()
        if not line or line.startswith("#") or "=" not in line: continue
        k,v=line.split("=",1)
        if re.match(r"\d+\.\d+:", k):
            les,hz=k.split(":",1); spec[(les,hz)]=v
        else:
            mp[k]=v
    return mp, spec

def vi_of(les, hz, mp, spec):
    return spec.get((les,hz)) or mp[hz]

def load_hv_table():
    st={}
    stpath=pathlib.Path("/tmp/hv/STCharacters.txt")
    if stpath.exists():
        for line in stpath.read_text(encoding="utf8").splitlines():
            line=line.strip()
            if not line or line.startswith("#") or "\t" not in line: continue
            a,b=line.split("\t",1); st[a]=b.split()[0]
    hv={}
    csvp=pathlib.Path("/tmp/hv/sinov.csv")
    if csvp.exists():
        with csvp.open(encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                c,v=(row.get("汉字") or ""), (row.get("漢越語") or "").strip()
                if c and v:
                    hv.setdefault(c, [])
                    if v.lower() not in [x.lower() for x in hv[c]]:
                        hv[c].append(v.lower())
    def readings(c):
        if c in HV_HAND: return [HV_HAND[c]]
        if c in hv: return hv[c]
        t=st.get(c)
        if t and t in hv: return hv[t]
        return []
    return readings

def existing_hanzi():
    info={}
    def grab(p, name):
        t=pathlib.Path(p).read_text()
        m=re.search(rf"{name}: Record<string, HanziInfo> = ({{.*?}});", t, re.S)
        if m: info.update(json.loads(m.group(1)))
    grab(ROOT/"src/data/hanziInfo.ts","HANZI_INFO")
    grab(ROOT/"src/data/hanziInfo2.ts","HANZI_INFO2")
    grab(ROOT/"src/data/hanziInfo3.ts","HANZI_INFO3")
    return info

def main():
    words=json.loads((ROOT/"scripts/hsk4/words_raw.json").read_text())
    mp, spec = load_vi()
    sent=json.loads((ROOT/"scripts/hsk4/sentences.json").read_text())
    spy=sent["py"]
    sents=sent["sents"]
    assert len(sents)==60 and len(spy)==60
    lessons_src=[]
    for i in range(20):
        les=f"4.{i+1:02d}"
        title_zh, title_vi = TITLES[i]
        wlist=[]
        for w in words[les]:
            hz=w["hanzi"]
            try: vi=vi_of(les,hz,mp,spec)
            except KeyError:
                sys.exit(f"missing vi: {les} {hz}")
            py=w["pinyin"]
            if hz=="呀": py="a"
            wlist.append((hz, py, vi))
        slist=sents[i*3:(i+1)*3]
        for hz,_vi in slist:
            if hz not in spy:
                sys.exit(f"missing sent py: {hz}")
        lessons_src.append((title_zh, title_vi, wlist, slist))
    src_path=pathlib.Path("/tmp/hsk4_src.json")
    src_path.write_text(json.dumps({"lessons":lessons_src,"py":spy}, ensure_ascii=False), encoding="utf8")
    env={**{k:v for k,v in __import__("os").environ.items()}, "HSK_FIRST":"55","HSK_LEVEL":"4","HSK_OUT":"/tmp/hsk4.ts"}
    subprocess.run(["node","scripts/hsk4/build_hsk4.mjs",str(src_path)], cwd=ROOT, check=True, env=env)
    lessons=json.loads(pathlib.Path("/tmp/hsk4.json").read_text())

    # syllable check
    bad=[]
    def han(s): return [c for c in s if "\u3400"<=c<="\u9fff"]
    for L in lessons:
        for w in L["words"]+L["sentences"]:
            ns=w["pinyinNum"].split()
            # erhua r5 may exceed char count
            hz=han(w["hanzi"] if "hanzi" in w else w.get("hanzi",""))
            # sentences have punctuation
            if "hanzi" in w:
                h=han(w["hanzi"])
                n_no_r=len([x for x in ns if x!="r5"])
                # 儿 at end can be r5 not a full syl already counted
                if n_no_r != len(h) and not (h and h[-1]=="儿" and n_no_r==len(h)-1):
                    # 百分之 etc. may not be 1-1
                    if abs(n_no_r-len(h))>0:
                        bad.append((w["id"], w["hanzi"], w["pinyin"], w["pinyinNum"], len(h), n_no_r))
    print("pinyin/char mismatches", len(bad))
    for row in bad[:30]:
        print(" ", row)

    info=existing_hanzi()
    readings=load_hv_table()
    chars=[]
    for L in lessons:
        for item in L["words"]+L["sentences"]:
            for c in item["hanzi"]:
                if re.match(r"[\u3400-\u9fff]", c) and c not in chars:
                    chars.append(c)
    single={w["hanzi"]:w["vi"] for L in lessons for w in L["words"] if len(han(w["hanzi"]))==1}
    new=[c for c in chars if c not in info]
    hanzi_out, nohv, nostroke = {}, [], []
    for c in new:
        rs=readings(c)
        hv=HV_PICK.get(c) or HV_HAND.get(c) or (rs[0] if rs else "")
        if not hv: nohv.append(c)
        vi=single.get(c, "")
        m=make(c, hv, vi.split(",")[0].lower() if vi else "")
        body=m["text"].split(": ",1)[1] if ": " in m["text"] else ""
        hanzi_out[c]={"hv":hv, "parts":[p[0] for p in m["parts"]], "note":body}
    for c in chars:
        dst=ROOT/"public/hanzi-data"/f"{c}.json"
        if dst.exists(): continue
        src=ROOT/"node_modules/hanzi-writer-data"/f"{c}.json"
        if src.exists(): shutil.copy(src, dst)
        else: nostroke.append(c)

    # comp groups for new chars
    mm={}
    mmf=ROOT/"scripts/v22/mmah_dictionary.txt"
    if mmf.exists():
        for line in mmf.open(encoding="utf8"):
            j=json.loads(line); mm[j["character"]]=j
    groups={}
    for c in chars:
        m=mm.get(c)
        if not m or not m.get("matches"): continue
        g="".join("x" if not x else str(x[0]) for x in m["matches"])
        if len(set(g)-{"x"})>=2: groups[c]=g

    payload={"level":4,"lessons":lessons,"hanziInfo":hanzi_out,"compGroups":groups}
    out=ROOT/"public/data/hsk4.json"
    out.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf8")
    print("chars", len(chars), "new", len(new), "no hv", nohv, "no stroke", nostroke)
    print("wrote", out, "bytes", out.stat().st_size, "groups", len(groups))

    # catalog
    cat = '''/** Siêu dữ liệu bài — luôn có trong bundle. Dữ liệu đầy đủ cấp 4+ tải lười từ public/data/hskN.json. */
export type LessonMeta = { id: number; level: number; levelLesson: number; titleZh: string; titleVi: string; wordCount: number };
export const LESSON_META: LessonMeta[] = 
'''
    # core meta from curriculum is not included; home uses LESSONS for 1-3 and meta/loaded for 4+
    meta=[{"id":L["id"],"level":L["level"],"levelLesson":L["levelLesson"],"titleZh":L["titleZh"],"titleVi":L["titleVi"],"wordCount":len(L["words"])} for L in lessons]
    (ROOT/"src/data/catalog.ts").write_text(cat+json.dumps(meta, ensure_ascii=False, indent=1)+";\nexport const LEVEL_DATA_URL: Record<number, string> = { 4: \"./data/hsk4.json\" };\nexport const CATALOG_MAX_ID = Math.max(54, ...LESSON_META.map((l) => l.id));\n", encoding="utf8")
    print("catalog", len(meta), "max", 54+len(meta))

if __name__=="__main__":
    main()
