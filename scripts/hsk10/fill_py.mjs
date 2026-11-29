import fs from "fs";
import pkg from "/workspace/hsk/node_modules/pinyin-pro/dist/index.js";
const { pinyin } = pkg;
import { fileURLToPath } from "url";
import { dirname, join } from "path";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sents = JSON.parse(fs.readFileSync(join(ROOT,"scripts/hsk10/sentences.json"),"utf8")).sents;

const M = { "ā":"a1","á":"a2","ǎ":"a3","à":"a4","ē":"e1","é":"e2","ě":"e3","è":"e4","ī":"i1","í":"i2","ǐ":"i3","ì":"i4","ō":"o1","ó":"o2","ǒ":"o3","ò":"o4","ū":"u1","ú":"u2","ǔ":"u3","ù":"u4","ǖ":"ü1","ǘ":"ü2","ǚ":"ü3","ǜ":"ü4" };
const VOWEL = /[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
function sylStart(tok, toneAt, from) {
  let s = toneAt;
  while (s > from && VOWEL.test(tok[s - 1]) && !M[tok[s - 1]]) s--;
  if (s > from) {
    const two = tok.slice(s - 2, s).toLowerCase();
    if (s - 2 >= from && (two === "zh" || two === "ch" || two === "sh")) s -= 2;
    else if (/[bpmfdtnlgkhjqxrzwcsyw]/i.test(tok[s - 1])) s -= 1;
  }
  return s;
}
function sylEnd(tok, toneAt, limit) {
  let end = toneAt + 1;
  if (end < limit && tok[end].toLowerCase() === "n") {
    if (end + 1 < limit && tok[end + 1].toLowerCase() === "g" && !(end + 2 < limit && VOWEL.test(tok[end + 2]))) end += 2;
    else end += 1;
  } else if (end < limit && tok[end].toLowerCase() === "r" && !(end + 1 < limit && VOWEL.test(tok[end + 1]))) end += 1;
  while (end < limit && /[iouüv]/i.test(tok[end]) && !M[tok[end]]) end++;
  return end;
}
function splitSyls(tok) {
  const marks = [];
  for (let i = 0; i < tok.length; i++) if (M[tok[i]]) marks.push(i);
  if (!marks.length) return [tok];
  const out = [];
  let i = 0;
  for (const tpos of marks) {
    const st = sylStart(tok, tpos, i);
    if (st > i) out.push(tok.slice(i, st));
    const end = sylEnd(tok, tpos, tok.length);
    out.push(tok.slice(st, end));
    i = end;
  }
  if (i < tok.length) out.push(tok.slice(i));
  return out.filter(Boolean);
}
function spacePy(py) {
  const tokens = py.replace(/[^\p{L}\s']/gu, " ").replace(/'/g, " ").trim().split(/\s+/).filter(Boolean);
  const out = [];
  for (let tok of tokens) {
    const er = /r$/i.test(tok) && ![...tok.slice(0,-1)].map(c=>M[c]?M[c][0].toLowerCase():c.toLowerCase()).join("") .includes && (() => {
      const stripped = [...tok.slice(0,-1)].map(c => (M[c] ? M[c][0].toLowerCase() : c.toLowerCase())).join("");
      return stripped !== "e" && tok.length>1 && M[tok[0]] || /[aeiouü]/i.test(tok[0]) || true;
    })();
    // simpler erhua: official "... r" already spaced; "zhèr" attach
    let attachR = false;
    if (/r$/i.test(tok)) {
      const stripped = [...tok.slice(0,-1)].map(c => (M[c] ? M[c][0].toLowerCase() : c.toLowerCase())).join("");
      if (stripped !== "e" && tok.toLowerCase() !== "r") { attachR = true; tok = tok.slice(0,-1); }
    }
    out.push(...splitSyls(tok));
    if (attachR) out.push("r");
  }
  return out.join(" ");
}

const dict = new Map();
function add(hz, py) {
  if (!hz || !py) return;
  const p = spacePy(py);
  if (!p) return;
  const n = p.split(" ").length;
  if (!dict.has(hz) || n >= dict.get(hz).split(" ").length) dict.set(hz, p);
}
function grab(p) {
  if (!fs.existsSync(p)) return;
  const t = fs.readFileSync(p, "utf8");
  if (p.endsWith(".json")) {
    const j = JSON.parse(t);
    const lessons = j.lessons || j;
    if (Array.isArray(lessons)) {
      for (const L of lessons) {
        for (const w of (L.words||[]).concat(L.sentences||[])) add(w.hanzi, w.pinyin);
      }
      return;
    }
  }
  const rx = /"hanzi":\s*"([^"]+)"[\s\S]*?"pinyin":\s*"([^"]+)"/g;
  let m; while ((m = rx.exec(t))) add(m[1], m[2]);
}
for (const f of [ROOT+"/src/data/curriculum.ts", ROOT+"/src/data/hsk2.ts", ROOT+"/src/data/hsk3.ts"]) grab(f);
for (const n of [4,5,6,7,8,9]) grab(ROOT+`/public/data/hsk${n}.json`);
const raw = JSON.parse(fs.readFileSync(ROOT+"/scripts/hsk10/words_raw.json","utf8"));
for (const ws of Object.values(raw)) for (const w of ws) add(w.hanzi, w.pinyin);
// common compounds to avoid bad greedy cuts
for (const [h,p] of Object.entries({
  "这种":"zhè zhǒng","那种":"nà zhǒng","每种":"měi zhǒng","哪种":"nǎ zhǒng",
  "这些":"zhè xiē","那些":"nà xiē","只是":"zhǐ shì","不是":"bú shì",
  "还要":"hái yào","还在":"hái zài","还是":"hái shì","还有":"hái yǒu",
  "要求":"yāo qiú","不要":"bú yào","不会":"bú huì","不能":"bù néng",
  "一个":"yí gè","一次":"yí cì","一种":"yì zhǒng","一起":"yì qǐ",
  "一样":"yí yàng","一声":"yì shēng","一般":"yì bān","一切":"yí qiè",
  "看成":"kàn chéng","走出":"zǒu chū","留下":"liú xià","接到":"jiē dào",
  "得到":"dé dào","看到":"kàn dào","感到":"gǎn dào","来得":"lái de",
  "变得":"biàn de","记得":"jì de","觉得":"jué de","显得":"xiǎn de",
})) add(h,p);

function isHan(c){ return c>= "\u3400" && c<= "\u9fff"; }

function segment(s) {
  const chars=[...s].filter(isHan);
  const n=chars.length;
  const score=Array(n+1).fill(-1e9); score[0]=0;
  const prev=Array(n+1).fill(-1);
  const wordAt=Array(n+1).fill(null);
  for (let i=0;i<n;i++){
    if (score[i]< -1e8) continue;
    for (let len=1; len<=Math.min(8,n-i); len++){
      const w=chars.slice(i,i+len).join("");
      const hit=dict.has(w);
      const sc = hit ? (len>=2 ? 10*len*len + 50 : 1) : (len===1 ? 0.1 : -100);
      if (sc<0) continue;
      const j=i+len;
      const ns=score[i]+sc;
      if (ns>score[j] || (ns===score[j] && len < (j-prev[j]))) { score[j]=ns; prev[j]=i; wordAt[j]=w; }
    }
  }
  const segs=[];
  let i=n;
  while (i>0){ const p=prev[i]; segs.push(wordAt[i]); i=p; }
  segs.reverse();
  return segs;
}

const TONE = M;
const REV = {
  a:["ā","á","ǎ","à","a"], e:["ē","é","ě","è","e"], i:["ī","í","ǐ","ì","i"],
  o:["ō","ó","ǒ","ò","o"], u:["ū","ú","ǔ","ù","u"], v:["ǖ","ǘ","ǚ","ǜ","ü"],
  ü:["ǖ","ǘ","ǚ","ǜ","ü"]
};
function toNum(syl) {
  if (syl==="r" || syl==="r5") return "r5";
  let tone=5, out="";
  for (const ch of [...syl]) {
    if (TONE[ch]) { tone=+TONE[ch].slice(-1); out += TONE[ch].slice(0,-1); }
    else out += ch;
  }
  return out.toLowerCase().replace(/v/g,"ü")+tone;
}
function fromNum(s) {
  if (s==="r5" || s==="r") return "r";
  const tone=+s.slice(-1); let core=s.slice(0,-1).replace(/ü/g,"v");
  const vowels=["a","o","e","i","u","v"];
  let idx=-1;
  for (const v of ["a","o","e"]) { idx=core.indexOf(v); if(idx>=0) break; }
  if (idx<0) { for (let i=core.length-1;i>=0;i--) if (vowels.includes(core[i])) { idx=i; break; } }
  if (idx<0) return core.replace(/v/g,"ü");
  const v=core[idx];
  const marked=(REV[v]||REV.ü)[tone-1] || v;
  return (core.slice(0,idx)+marked+core.slice(idx+1)).replace(/v/g,"ü");
}
const NUMS=new Set([... "零一二三四五六七八九十百千万亿兆两"]);

const HUAN_WORDS = ["归还","还原","讨价还价","偿还","还债","还钱","还手","还击","交还","退还","奉还","送还","返还","发还"];
function fixPoly(zh, py) {
  const chars=[...zh].filter(isHan);
  const syls=py.split(/\s+/).filter(Boolean);
  // map char index -> syl index skipping r
  let si=0, idx=[];
  for (const c of chars) {
    if (si>=syls.length) return py;
    idx.push(si);
    si++;
    if (si<syls.length && syls[si]==="r" && c!=="儿" && chars[idx.length]!=="儿") si++;
  }
  const out=[...syls];
  // 还: hái unless in huán compound
  for (let i=0;i<chars.length;i++) {
    if (chars[i]!=="还") continue;
    const around = chars.join("").slice(Math.max(0,i-2), i+3);
    const inHuan = HUAN_WORDS.some(w => {
      const at = chars.join("").indexOf(w, Math.max(0,i-w.length+1));
      return at>=0 && at<=i && at+w.length>i;
    });
    if (!inHuan) {
      const tok=out[idx[i]];
      if (tok && tok.replace(/[āáǎà]/g,"a").replace(/h/,"h")==="huan" || /huán|huǎn|huān/.test(tok)) out[idx[i]]="hái";
    }
  }
  // 只 adverb zhǐ (not classifier zhī before noun measure rarely here)
  for (let i=0;i<chars.length;i++) {
    if (chars[i]==="只" && i+1<chars.length && !"只身只字只言".includes(chars[i]+(chars[i+1]||""))) {
      const next=chars[i+1];
      // classifier if followed by measure-like or animal? skip if 一只
      if (i>0 && chars[i-1]==="一") continue;
      if (/^(zhī|zhí|zhì)$/.test(out[idx[i]]?.replace(/[īíǐì]/,"i")||"" ) || out[idx[i]]==="zhī") out[idx[i]]="zhǐ";
    }
  }
  // 得 particle de after verb (摆得 弄得 来得 变得 记不得…)
  for (let i=0;i<chars.length;i++) {
    if (chars[i]!=="得") continue;
    const tok=out[idx[i]];
    if (tok==="děi" || tok==="dé") {
      const prev=chars[i-1]||"";
      const nxt=chars[i+1]||"";
      // 得到 得意 得力 得当 得了(dé) keep; 不得不 得亏 keep dé/děi context
      const two=(chars[i-1]||"")+chars[i];
      const two2=chars[i]+(chars[i+1]||"");
      if (["得到","得意","得力","得当","得奖","得胜","得体","得病","得了","显得","懂得","记得","觉得","值得","获得","取得","赢得","使得","免得","省得","落得","乐得"].includes(two) || ["得到","得意","得力"].includes(two2)) continue;
      if (i>0) out[idx[i]]="de";
    }
  }
  // 似 in 类似 / 似乎 is sì not shì
  for (let i=0;i<chars.length;i++) {
    if (chars[i]==="似") {
      const two=(chars[i-1]||"")+chars[i];
      const two2=chars[i]+(chars[i+1]||"");
      if (two==="类似" || two2==="似乎" || two2==="似的" && two!=="类似") {
        if (two==="类似" || two2==="似乎") out[idx[i]]="sì";
      }
    }
  }
  // 不了 complement (对付不了 / 少不了) 了 = liǎo
  for (let i=0;i<chars.length-1;i++) {
    if (chars[i]==="不" && chars[i+1]==="了") out[idx[i+1]]="liǎo";
  }
  return out.join(" ");
}

function applySandhi(hanzi, py) {
  const syls = py.trim().split(/\s+/).filter(Boolean);
  const chars=[...hanzi].filter(isHan);
  const nums=syls.map(toNum);
  let si=0, idx=[];
  for (const c of chars) {
    if (si>=nums.length) return py;
    idx.push(si); si++;
    if (si<nums.length && nums[si]==="r5" && c!=="儿") si++;
  }
  const out=[...nums];
  const tone=s=> parseInt(s.slice(-1))||0;
  for (let i=0;i<chars.length;i++) {
    const c=chars[i], k=idx[i];
    const nxt=i+1<idx.length? out[idx[i+1]] : null;
    const prevC=i?chars[i-1]:"", next=chars[i+1]||"";
    const nt=nxt?tone(nxt):0;
    if (c==="不" && nxt && out[k].startsWith("bu") && "14".includes(out[k].slice(-1))) {
      out[k] = nt===4 ? "bu2" : "bu4";
    }
    if (c==="一" && out[k].startsWith("yi") && "1234".includes(out[k].slice(-1))) {
      const numCtx = NUMS.has(prevC)||NUMS.has(next)||"月号期".includes(next)||"期月".includes(prevC);
      if (!nxt || numCtx) out[k]="yi1";
      else if (nt===4||nt===5) out[k]="yi2";
      else out[k]="yi4";
    }
  }
  return out.map(fromNum).join(" ");
}

function pyProSentence(zh) {
  const arr = pinyin(zh, { toneType: "symbol", type: "array", nonZh: "removed", toneSandhi: false });
  return arr;
}

const pyMap = {};
const issues=[];
for (const [zh] of sents) {
  const chars=[...zh].filter(isHan);
  const segs=segment(zh);
  const pySyls=[];
  // start with pinyin-pro as fallback per char, overlay dict words
  const base = pyProSentence(zh);
  if (base.length !== chars.length) {
    // fallback: use segs only
    for (const w of segs) {
      if (dict.has(w)) pySyls.push(...dict.get(w).split(" "));
      else pySyls.push(...(pyProSentence(w)));
    }
    if (base.length !== chars.length) issues.push({kind:"pro-len", zh, pro:base.length, han:chars.length, proArr:base});
  } else {
    // overlay
    const overlay=[...base];
    let i=0;
    for (const w of segs) {
      if (dict.has(w) && w.length>=2) {
        const official=dict.get(w).split(" ");
        if (official.length===w.length || official.filter(x=>x!=="r").length===w.length || official.length===w.length+ (w.endsWith("儿")?0:0)) {
          // assign
          const noR=official.filter(x=>x!=="r");
          if (noR.length===w.length) {
            for (let k=0;k<w.length;k++) overlay[i+k]=noR[k];
            // erhua r will be inserted after last if official has r
            // keep parallel to chars first; r handled later
          }
        }
      }
      i += w.length;
    }
    for (let k=0;k<chars.length;k++) {
      pySyls.push(overlay[k]);
      // if this char is 儿 and previous word in segs was erhua official with r? handle after
    }
    // attach official r for erhua words
    // rebuild with r tokens
  }
  // rebuild cleanly from segs + official / pro
  const outSyls=[];
  let ci=0;
  for (const w of segs) {
    if (dict.has(w)) {
      const official=dict.get(w).split(" ");
      outSyls.push(...official);
    } else {
      const piece = (base.length===chars.length) ? base.slice(ci, ci+w.length) : pyProSentence(w);
      outSyls.push(...piece);
    }
    ci += w.length;
  }
  let py=outSyls.join(" ");
  py=spacePy(py);
  py=applySandhi(zh, py);
  py=fixPoly(zh, py);
  pyMap[zh]=py;
  const nSyl=py.split(/\s+/).filter(x=>x && x!=="r").length;
  const nHan=chars.length;
  const nEr=chars.filter(c=>c==="儿").length;
  if (nSyl !== nHan && !(nEr && nSyl===nHan-nEr)) {
    issues.push({kind:"count", zh, py, nSyl, nHan, nEr, segs});
  }
}
const counts=issues.filter(x=>x.kind==="count");
const prolens=issues.filter(x=>x.kind==="pro-len");
console.log("dict", dict.size, "sents", sents.length, "count issues", counts.length, "pro-len", prolens.length);
for (const x of counts.slice(0,20)) console.log(JSON.stringify(x));
fs.writeFileSync("/tmp/hsk10_sent_py.json", JSON.stringify(pyMap,null,1));
fs.writeFileSync("/tmp/hsk10_sent_issues.json", JSON.stringify(issues,null,1));
