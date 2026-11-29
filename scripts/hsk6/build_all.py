#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""HSK 6: ghép từ vựng + nghĩa Việt + câu, sinh public/data/hsk6.json, nét chữ, nối catalog.
Chạy: python3 scripts/hsk6/build_all.py
"""
import csv, json, re, sys, shutil, subprocess, os, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/v22"))
from build_mnemonics import make  # noqa

TITLES = [
('第1组 · 哦 – 爆炸', 'Nhóm 1 · 哦 – 爆炸'),
('第2组 · 展示 – 联盟', 'Nhóm 2 · 展示 – 联盟'),
('第3组 · 评论 – 枚', 'Nhóm 3 · 评论 – 枚'),
('第4组 · 凌晨 – 公民', 'Nhóm 4 · 凌晨 – 公民'),
('第5组 · 当初 – 展现', 'Nhóm 5 · 当初 – 展现'),
('第6组 · 评估 – 即便', 'Nhóm 6 · 评估 – 即便'),
('第7组 · 失踪 – 资产', 'Nhóm 7 · 失踪 – 资产'),
('第8组 · 皆 – 机械', 'Nhóm 8 · 皆 – 机械'),
('第9组 · 引导 – 不止', 'Nhóm 9 · 引导 – 不止'),
('第10组 · 震惊 – 以往', 'Nhóm 10 · 震惊 – 以往'),
('第11组 · 娃娃 – 认定', 'Nhóm 11 · 娃娃 – 认定'),
('第12组 · 跌 – 剧本', 'Nhóm 12 · 跌 – 剧本'),
('第13组 · 版本 – 依旧', 'Nhóm 13 · 版本 – 依旧'),
('第14组 · 包装 – 渣', 'Nhóm 14 · 包装 – 渣'),
('第15组 · 布置 – 捏', 'Nhóm 15 · 布置 – 捏'),
('第16组 · 竞赛 – 一流', 'Nhóm 16 · 竞赛 – 一流'),
('第17组 · 股份 – 隧道', 'Nhóm 17 · 股份 – 隧道'),
('第18组 · 势力 – 反抗', 'Nhóm 18 · 势力 – 反抗'),
('第19组 · 等级 – 看待', 'Nhóm 19 · 等级 – 看待'),
('第20组 · 打架 – 捞', 'Nhóm 20 · 打架 – 捞'),
('第21组 · 上级 – 漫长', 'Nhóm 21 · 上级 – 漫长'),
('第22组 · 标记 – 视线', 'Nhóm 22 · 标记 – 视线'),
('第23组 · 间谍 – 考察', 'Nhóm 23 · 间谍 – 考察'),
('第24组 · 开展 – 案例', 'Nhóm 24 · 开展 – 案例'),
('第25组 · 毁灭 – 极限', 'Nhóm 25 · 毁灭 – 极限'),
('第26组 · 违背 – 言论', 'Nhóm 26 · 违背 – 言论'),
('第27组 · 跟随 – 供给', 'Nhóm 27 · 跟随 – 供给'),
('第28组 · 憋 – 庞大', 'Nhóm 28 · 憋 – 庞大'),
('第29组 · 储备 – 歧视', 'Nhóm 29 · 储备 – 歧视'),
('第30组 · 智能 – 边界', 'Nhóm 30 · 智能 – 边界'),
('第31组 · 嫌疑 – 拘留', 'Nhóm 31 · 嫌疑 – 拘留'),
('第32组 · 气象 – 采集', 'Nhóm 32 · 气象 – 采集'),
('第33组 · 延伸 – 本能', 'Nhóm 33 · 延伸 – 本能'),
('第34组 · 塑造 – 称号', 'Nhóm 34 · 塑造 – 称号'),
('第35组 · 追究 – 要不然', 'Nhóm 35 · 追究 – 要不然'),
('第36组 · 作弊 – 堕落', 'Nhóm 36 · 作弊 – 堕落'),
('第37组 · 不禁 – 界限', 'Nhóm 37 · 不禁 – 界限'),
('第38组 · 旋律 – 大致', 'Nhóm 38 · 旋律 – 大致'),
('第39组 · 较量 – 迷惑', 'Nhóm 39 · 较量 – 迷惑'),
('第40组 · 黎明 – 扭转', 'Nhóm 40 · 黎明 – 扭转'),
('第41组 · 压制 – 承办', 'Nhóm 41 · 压制 – 承办'),
('第42组 · 不堪 – 事迹', 'Nhóm 42 · 不堪 – 事迹'),
('第43组 · 倾斜 – 胜负', 'Nhóm 43 · 倾斜 – 胜负'),
('第44组 · 发财 – 麻木', 'Nhóm 44 · 发财 – 麻木'),
('第45组 · 反感 – 叼', 'Nhóm 45 · 反感 – 叼'),
('第46组 · 堵塞 – 成效', 'Nhóm 46 · 堵塞 – 成效'),
('第47组 · 平行 – 神情', 'Nhóm 47 · 平行 – 神情'),
('第48组 · 俘虏 – 关照', 'Nhóm 48 · 俘虏 – 关照'),
('第49组 · 油漆 – 宗旨', 'Nhóm 49 · 油漆 – 宗旨'),
('第50组 · 上游 – 风味', 'Nhóm 50 · 上游 – 风味'),
('第51组 · 档次 – 公道', 'Nhóm 51 · 档次 – 公道'),
('第52组 · 腐蚀 – 冒充', 'Nhóm 52 · 腐蚀 – 冒充'),
('第53组 · 比方 – 镇静', 'Nhóm 53 · 比方 – 镇静'),
('第54组 · 遥控 – 格式', 'Nhóm 54 · 遥控 – 格式'),
('第55组 · 间隔 – 颠倒', 'Nhóm 55 · 间隔 – 颠倒'),
('第56组 · 无从 – 奔波', 'Nhóm 56 · 无从 – 奔波'),
('第57组 · 偏僻 – 黄昏', 'Nhóm 57 · 偏僻 – 黄昏'),
('第58组 · 展望 – 优越', 'Nhóm 58 · 展望 – 优越'),
('第59组 · 开朗 – 疏忽', 'Nhóm 59 · 开朗 – 疏忽'),
('第60组 · 粉末 – 复兴', 'Nhóm 60 · 粉末 – 复兴'),
('第61组 · 断定 – 接连', 'Nhóm 61 · 断定 – 接连'),
('第62组 · 进而 – 源泉', 'Nhóm 62 · 进而 – 源泉'),
('第63组 · 觉悟 – 坚硬', 'Nhóm 63 · 觉悟 – 坚硬'),
('第64组 · 快活 – 高超', 'Nhóm 64 · 快活 – 高超'),
('第65组 · 民用 – 桨', 'Nhóm 65 · 民用 – 桨'),
('第66组 · 加剧 – 晾', 'Nhóm 66 · 加剧 – 晾'),
('第67组 · 立足 – 迟疑', 'Nhóm 67 · 立足 – 迟疑'),
('第68组 · 播种 – 毅力', 'Nhóm 68 · 播种 – 毅力'),
('第69组 · 爱戴 – 倘若', 'Nhóm 69 · 爱戴 – 倘若'),
('第70组 · 素食 – 千方百计', 'Nhóm 70 · 素食 – 千方百计'),
('第71组 · 招收 – 效益', 'Nhóm 71 · 招收 – 效益'),
('第72组 · 停滞 – 吃力', 'Nhóm 72 · 停滞 – 吃力'),
('第73组 · 赤字 – 齐心协力', 'Nhóm 73 · 赤字 – 齐心协力'),
('第74组 · 叹气 – 贬低', 'Nhóm 74 · 叹气 – 贬低'),
('第75组 · 反问 – 外行', 'Nhóm 75 · 反问 – 外行'),
('第76组 · 本钱 – 愚昧', 'Nhóm 76 · 本钱 – 愚昧'),
('第77组 · 洽谈 – 本着', 'Nhóm 77 · 洽谈 – 本着'),
('第78组 · 败坏 – 嘈杂', 'Nhóm 78 · 败坏 – 嘈杂'),
('第79组 · 耕地 – 及早', 'Nhóm 79 · 耕地 – 及早'),
('第80组 · 合身 – 变故', 'Nhóm 80 · 合身 – 变故'),
('第81组 · 熨 – 注释', 'Nhóm 81 · 熨 – 注释'),
('第82组 · 和气 – 宏观', 'Nhóm 82 · 和气 – 宏观'),
('第83组 · 神态 – 壮丽', 'Nhóm 83 · 神态 – 壮丽'),
('第84组 · 毫米 – 谢绝', 'Nhóm 84 · 毫米 – 谢绝'),
('第85组 · 不相上下 – 污蔑', 'Nhóm 85 · 不相上下 – 污蔑'),
('第86组 · 船舶 – 历代', 'Nhóm 86 · 船舶 – 历代'),
('第87组 · 指南针 – 淡季', 'Nhóm 87 · 指南针 – 淡季'),
('第88组 · 日新月异 – 搀', 'Nhóm 88 · 日新月异 – 搀'),
('第89组 · 讥笑 – 稻谷', 'Nhóm 89 · 讥笑 – 稻谷'),
('第90组 · 堤坝 – 序言', 'Nhóm 90 · 堤坝 – 序言'),
('第91组 · 旗袍 – 得天独厚', 'Nhóm 91 · 旗袍 – 得天独厚'),
('第92组 · 递增 – 苦尽甘来', 'Nhóm 92 · 递增 – 苦尽甘来'),
('第93组 · 馅儿 – 纽扣儿', 'Nhóm 93 · 馅儿 – 纽扣儿')
]

# Hán Việt: ưu tiên cách đọc thông dụng theo nghĩa HSK 6 (soát tay các chữ đa âm)
HV_PICK = {
 "长":"trường","行":"hành","乐":"lạc","重":"trọng","为":"vi","着":"trứ","还":"hoàn",
 "教":"giáo","干":"can","系":"hệ","种":"chủng","朝":"triêu","便":"tiện","倒":"đảo",
 "薄":"bạc","切":"thiết","圈":"khuyên","糊":"hồ","片":"phiến","待":"đãi","称":"xưng",
 "和":"hòa","汗":"hãn","血":"huyết","宁":"ninh","尽":"tận","挣":"tranh","铺":"phô",
 "背":"bối","结":"kết","似":"tự","占":"chiếm","冲":"xung","蒙":"mông","杆":"can",
 "横":"hoành","空":"không","乘":"thừa","调":"điều","角":"giác","乐":"lạc","率":"suất",
 "降":"giáng","传":"truyền","弹":"đàn","散":"tản","将":"tương","观":"quan","亲":"thân",
 "处":"xứ","量":"lượng","质":"chất","与":"dữ","乐":"lạc","应":"ứng","当":"đương",
 "得":"đắc","分":"phân","发":"phát","好":"hảo","少":"thiểu","数":"số","间":"gian",
 "觉":"giác","解":"giải","乐":"lạc","吗":"ma","吗":"ma","强":"cường","藏":"tàng",
 "省":"tỉnh","属":"thuộc","说":"thuyết","宿":"túc","吐":"thổ","鲜":"tiên","兴":"hưng",
 "咽":"yết","遗":"di","与":"dữ","载":"tải","择":"trạch","正":"chính","中":"trung",
 "转":"chuyển","仔":"tử","钻":"toan","艾":"ngải","膀":"bảng","薄":"bạc","辟":"tịch",
 "伯":"bá","参":"tham","曾":"tàng","颤":"chiến","朝":"triêu","称":"xưng","盛":"thịnh",
 "创":"sáng","伺":"tý","撮":"toát","答":"đáp","弹":"đàn","挡":"đáng","得":"đắc",
 "的":"đích","地":"địa","丁":"đinh","都":"đô","度":"độ","吨":"đốn","恶":"ác",
 "儿":"nhi","番":"phiên","坊":"phường","缝":"phùng","夫":"phu","脯":"bô","杆":"can",
 "给":"cấp","更":"canh","供":"cung","勾":"câu","冠":"quan","柜":"quỹ","过":"quá",
 "还":"hoàn","汗":"hãn","巷":"hạng","号":"hiệu","和":"hòa","核":"hạch","横":"hoành",
 "哄":"hống","会":"hội","混":"hỗn","几":"kỷ","夹":"giáp","假":"giả","间":"gian",
 "将":"tương","降":"giáng","教":"giáo","结":"kết","解":"giải","禁":"cấm","尽":"tận",
 "经":"kinh","颈":"cảnh"," ju":"củ","看":"khán","壳":"xác","空":"không","拉":"lạp",
 "乐":"lạc","了":"liễu","累":"lũy","俩":"lưỡng","量":"lượng","淋":"lâm","令":"lệnh",
 "溜":"lưu","笼":"lung","露":"lộ","绿":"lục","落":"lạc","脉":"mạch","蒙":"mông",
 "谜":"mê","秘":"bí","泌":"bí","模":"mô","磨":"ma","哪":"nả","难":"nan","囊":"nang",
 "呢":"ni","粘":"niêm","宁":"ninh","宁":"ninh","弄":"lộng","疟":"ngược","排":"bài",
 "泡":"phao","喷":"phun","劈":"phách","匹":"thất","便":"tiện","撇":"phiết","仆":"bộc",
 "栖":"thê","奇":"kỳ","卡":"khá","强":"cường","悄":"tiêu","亲":"thân","曲":"khúc",
 "圈":"khuyên","雀":"tước","然":"nhiên","撒":"tát","散":"tán","丧":"tang","扫":"tảo",
 "色":"sắc","塞":"tắc","杀":"sát","晒":"sái","扇":"phiến","上":"thượng","少":"thiểu",
 "舍":"xả","甚":"thậm","省":"tỉnh","盛":"thịnh","石":"thạch","似":"tự","熟":"thục",
 "属":"thuộc","术":"thuật","率":"suất","说":"thuyết","思":"tư","松":"tùng","唆":"toa",
 "缩":"súc","踏":"đạp","台":"đài","摊":"than","烫":"thang","提":"đề","体":"thể",
 "挑":"khiêu","调":"điều","帖":"thiếp","通":"thông","同":"đồng","吐":"thổ","团":"đoàn",
 "褪":"thoái","拓":"thác","瓦":"ngõa","弯":"loan","为":"vi","尾":"vĩ","委":"ủy",
 "慰":"ủy","吻":"vẫn","问":"vấn","涡":"oa","无":"vô","息":"tức","习":"tập","系":"hệ",
 "吓":"hách","纤":"tiêm","鲜":"tiên","相":"tương","巷":"hạng","削":"tước","校":"hiệu",
 "笑":"tiếu","些":"ta","兴":"hưng","行":"hành","幸":"hạnh","吁":"hu","旋":"toàn",
 "穴":"huyệt","血":"huyết","熏":"huân","押":"áp","咽":"yết","盐":"diêm","沿":"duyên",
 "要":"yếu","钥":"duệ","叶":"diệp","页":"hiệt","一":"nhất","遗":"di","已":"dĩ",
 "椅":"ỷ","义":"nghĩa","议":"nghị","阴":"âm","荫":"ấm","应":"ứng","佣":"dong",
 "拥":"ủng","佣":"dong","幽":"u","游":"du","愉":"du","于":"vu","与":"dữ","吁":"hu",
 "语":"ngữ","玉":"ngọc","育":"dục"," Dom":"dục","员":"viên","约":"ước","月":"nguyệt",
 "乐":"lạc","晕":"vựng","扎":"trát","炸":"tạc","摘":"trích","粘":"niêm","占":"chiếm",
 "长":"trường","涨":"trướng","着":"trứ","折":"chiết","者":"giả","这":"giá","着":"trứ",
 "针":"châm","诊":"chẩn","阵":"trận","振":"chấn","镇":"trấn","争":"tranh","征":"chinh",
 "正":"chính","症":"chứng","之":"chi","支":"chi","只":"chích","直":"trực","值":"trị",
 "职":"chức","止":"chỉ","只":"chích","纸":"chỉ","指":"chỉ","至":"chí","志":"chí",
 "制":"chế","治":"trị","质":"chất","致":"trí","智":"trí","置":"trí","中":"trung",
 "忠":"trung","终":"chung","种":"chủng","重":"trọng","州":"châu","洲":"châu","周":"chu",
 "轴":"trục","咒":"chú","昼":"trú","皱":"trứu","朱":"chu","珠":"châu","株":"chu",
 "诸":"chư","猪":"trư","竹":"trúc","烛":"chúc","逐":"trục","主":"chủ","煮":"chử",
 "嘱":"chúc","住":"trụ","注":"chú","驻":"trú","柱":"trụ","祝":"chúc","著":"trứ",
 "抓":"trảo","专":"chuyên","转":"chuyển","赚":"trăn","庄":"trang","装":"trang",
 "壮":"tráng","状":"trạng","撞":"trạng","追":"truy","准":"chuẩn","捉":"tróc",
 "卓":"trác","桌":"trác","灼":"chước","茁":"truất","着":"trứ","仔":"tử","紫":"tử",
 "字":"tự","自":"tự","宗":"tông","综":"tống","总":"tổng","纵":"túng","走":"tẩu",
 "奏":"tấu","租":"tô","足":"túc","族":"tộc","阻":"trở","组":"tổ","祖":"tổ",
 "钻":"toan","嘴":"chủy","最":"tối","罪":"tội","醉":"túy","尊":"tôn","遵":"tuân",
 "昨":"tạc","左":"tả","作":"tác","坐":"tọa","座":"tọa","做":"tố",
}
HV_HAND = {
 "瘫":"than", "疯":"phong", "甩":"sửu", "躲":"đổ", "碰":"bính", "哎":"ai", "淘":"đào", "腺":"tuyến", "踩":"thái", "呆":"si", "瞧":"tiều", "晰":"tích", "鸦":"nha", "擀":"cán", "砖":"chuyên", "蝴":"hồ", "滚":"cổn", "摔":"soái", "舱":"thương", "搞":"cảo", "垮":"khóa", "挖":"oạt", "砍":"khẳng", "赔":"bồi", "捡":"kiểm", "砸":"tạp",
 "啦":"la","嗯":"ân","俺":"yểm","仨":"ta","嗨":"hải","喵":"miêu","乒乓":"",
 "啪":"phách","嗡":"ông","嘟":"đô","嗯":"ân","嗯":"ân",

 "啥":"xá","端":"đoan","嘿":"hắc","哼":"hanh","耍":"sủa","绑":"bảng","撑":"xanh","吊":"điếu",
 "癌":"nhai","趴":"pha","托":"thác","拆":"sách","揍":"tấu","拽":"duệ","憋":"biệt","耗":"hao",
 "蹦":"bính","哟":"ước","舔":"thiểm","吩":"phân","咐":"phó","拧":"nịnh","啃":"khẩn","谎":"hoang",
 "塌":"tháp","黎":"lê","氧":"dưỡng","喇":"lạt","叭":"bát","袱":"phục","棕":"tông","叼":"điêu",
 "滤":"lọc","氢":"khinh","愣":"lăng","掰":"bái","媳":"tức","搁":"các","捆":"khổn","碳":"thán",
 "惦":"điếm","截":"tiệt","濒":"tần","膛":"đường","晾":"lượng","涮":"sáo","甭":"bồng","倘":"thảng",
 "狠":"hận","锈":"tú","嗦":"sa","挎":"khóa","俐":"lợi","坝":"bá","馅":"hạm",
}

def load_vi():
    mp, spec = {}, {}
    for line in (ROOT / "scripts/hsk6/vi_map.txt").read_text(encoding="utf8").splitlines():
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
        if c in HV_HAND and HV_HAND[c]: return [HV_HAND[c]]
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
    # already-emitted lazy levels
    for n in (4, 5):
        jp=ROOT/f"public/data/hsk{n}.json"
        if jp.exists():
            info.update(json.loads(jp.read_text()).get("hanziInfo") or {})
    return info

NUMS=set("零一二三四五六七八九十百千万亿兆两")

def apply_sandhi(hanzi, pinyin_num):
    """Sửa pinyinNum của 一/不 theo chữ (không đụng từ đa âm chứa chúng như thành ngữ đã gắn sẵn)."""
    syl=pinyin_num.split()
    chars=[c for c in hanzi if "\u3400"<=c<="\u9fff"]
    # align: r5 after 儿 may be extra
    if not syl: return pinyin_num
    # build char->syl index allowing r5 extras
    si=0
    idx=[]  # char i -> syl i
    for c in chars:
        if si>=len(syl):
            return pinyin_num
        idx.append(si)
        si+=1
        next_c = chars[len(idx)] if len(idx)<len(chars) else ""
        if si<len(syl) and syl[si]=="r5" and c!="儿" and next_c!="儿":
            si+=1
    # if leftover only r5, ok
    def tone(s):
        return int(s[-1]) if s and s[-1] in "12345" else 0
    out=list(syl)
    for i,c in enumerate(chars):
        k=idx[i]
        nxt = out[idx[i+1]] if i+1<len(idx) else None
        prev_c = chars[i-1] if i else ""
        next_c = chars[i+1] if i+1<len(chars) else ""
        nt = tone(nxt) if nxt else 0
        if c=="不" and nxt and out[k].startswith("bu") and out[k][-1] in "14":
            out[k] = "bu2" if nt==4 else "bu4"
        if c=="一" and out[k].startswith("yi") and out[k][-1] in "1234":
            numCtx = prev_c in NUMS or next_c in NUMS or next_c in "月号期" or prev_c in "期月"
            if not nxt or numCtx:
                out[k]="yi1"
            elif nt in (4,5):
                out[k]="yi2"
            else:
                out[k]="yi4"
    return " ".join(out)

def main():
    words=json.loads((ROOT/"scripts/hsk6/words_raw.json").read_text())
    mp, spec = load_vi()
    sent=json.loads((ROOT/"scripts/hsk6/sentences.json").read_text())
    spy=sent["py"]; sents=sent["sents"]
    assert len(sents)==279 and len(spy)==279, (len(sents), len(spy))
    lessons_src=[]
    for i in range(93):
        les=f"6.{i+1:02d}"
        title_zh, title_vi = TITLES[i]
        wlist=[]
        for w in words[les]:
            hz=w["hanzi"]
            try: vi=vi_of(les,hz,mp,spec)
            except KeyError:
                sys.exit(f"missing vi: {les} {hz}")
            py=w["pinyin"]
            wlist.append((hz, py, vi))
        slist=sents[i*3:(i+1)*3]
        for hz,_vi in slist:
            if hz not in spy:
                sys.exit(f"missing sent py: {hz}")
        lessons_src.append((title_zh, title_vi, wlist, slist))
    src_path=pathlib.Path("/tmp/hsk6_src.json")
    src_path.write_text(json.dumps({"lessons":lessons_src,"py":spy}, ensure_ascii=False), encoding="utf8")
    env={**os.environ, "HSK_FIRST":"111","HSK_LEVEL":"6","HSK_OUT":"/tmp/hsk6.ts"}
    subprocess.run(["node","scripts/hsk4/build_hsk4.mjs",str(src_path)], cwd=ROOT, check=True, env=env)
    # build_hsk4.mjs also writes /tmp/hsk4.json from HSK_OUT? check
    # It writes HSK_OUT as ts and may write json beside. We'll parse ts or look for json.
    lessons=None
    for cand in (pathlib.Path("/tmp/hsk6.json"), pathlib.Path("/tmp/hsk4.json")):
        if cand.exists() and "111" in cand.read_text()[:800] or (cand.exists() and cand==pathlib.Path("/tmp/hsk6.json")):
            try:
                lessons=json.loads(cand.read_text())
            except Exception:
                pass
    if lessons is None:
        # extract from generated ts
        t=pathlib.Path("/tmp/hsk6.ts").read_text()
        m=re.search(r"= (\[.*\]);\s*$", t, re.S)
        lessons=json.loads(m.group(1))

    def han(s): return [c for c in s if "\u3400"<=c<="\u9fff"]
    # sandhi post-process
    for L in lessons:
        for w in L["words"]+L["sentences"]:
            w["pinyinNum"]=apply_sandhi(w["hanzi"], w["pinyinNum"])

    bad=[]
    for L in lessons:
        for w in L["words"]+L["sentences"]:
            ns=w["pinyinNum"].split()
            h=han(w["hanzi"])
            n_no_r=len([x for x in ns if x!="r5"])
            if n_no_r != len(h) and not (h and h[-1]=="儿" and n_no_r==len(h)-1):
                if abs(n_no_r-len(h))>0:
                    bad.append((w["id"], w["hanzi"], w["pinyin"], w["pinyinNum"], len(h), n_no_r))
    print("pinyin/char mismatches", len(bad))
    for row in bad[:40]:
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

    payload={"level":6,"lessons":lessons,"hanziInfo":hanzi_out,"compGroups":groups}
    out=ROOT/"public/data/hsk6.json"
    out.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf8")
    print("chars", len(chars), "new", len(new), "no hv", nohv, "no stroke", nostroke)
    print("wrote", out, "bytes", out.stat().st_size, "groups", len(groups))

    # append catalog (keep HSK 4+5 meta)
    cat_path=ROOT/"src/data/catalog.ts"
    old=cat_path.read_text()
    m=re.search(r"export const LESSON_META: LessonMeta\[] = \n(\[.*?\]);", old, re.S)
    if not m:
        sys.exit("catalog parse fail")
    prev=json.loads(m.group(1))
    prev=[x for x in prev if x.get("level")!=6]
    meta6=[{"id":L["id"],"level":L["level"],"levelLesson":L["levelLesson"],"titleZh":L["titleZh"],"titleVi":L["titleVi"],"wordCount":len(L["words"])} for L in lessons]
    meta=prev+meta6
    urls = "{ 4: \"./data/hsk4.json\", 5: \"./data/hsk6.json\" }"
    header='/** Siêu dữ liệu bài — luôn có trong bundle. Dữ liệu đầy đủ cấp 4+ tải lười từ public/data/hskN.json. */\nexport type LessonMeta = { id: number; level: number; levelLesson: number; titleZh: string; titleVi: string; wordCount: number };\nexport const LESSON_META: LessonMeta[] = \n'
    cat_path.write_text(header+json.dumps(meta, ensure_ascii=False, indent=1)+f";\nexport const LEVEL_DATA_URL: Record<number, string> = {urls};\nexport const CATALOG_MAX_ID = Math.max(54, ...LESSON_META.map((l) => l.id));\n", encoding="utf8")
    print("catalog", len(meta), "max id", max(x["id"] for x in meta))

    # refresh hanzi-data index
    idx_dir=ROOT/"public/hanzi-data"
    names=sorted(p.stem for p in idx_dir.glob("*.json") if p.name!="index.json")
    (idx_dir/"index.json").write_text(json.dumps(names, ensure_ascii=False), encoding="utf8")
    print("hanzi-data index", len(names))

if __name__=="__main__":
    main()
