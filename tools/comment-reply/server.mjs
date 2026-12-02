// PJL 댓글 답장 도우미 — http://localhost:4030
// 고르기 화면(index.html)에서 [저장]을 누르면, ego lite 로 PJL 스튜디오 댓글함을 열어
// 그 댓글에 👍좋아요 → ❤️하트 → 답장 쓰기 → [답글] 누르기까지 하고 결과를 확인한다.
// 한 번에 하나씩 줄 세워 처리(동시에 브라우저를 두 번 조종하지 않게).
// 시험: node server.mjs 후 POST /api/dry-run {id} = 버튼 위치만 확인하고 아무것도 안 누름(답장 칸 열었다 취소).
import http from 'node:http';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4030);
const EGO = process.env.EGO_BROWSER || '/Users/dexter/.local/bin/ego-browser';
const CHANNEL = 'UC1n1yN5DbDVe5UCyNI4Uflg'; // Premium Jazz Lounge (ego lite authuser=1)
const DONE_FILE = join(HERE, 'done.json');
const SHOT_DIR = join(HERE, 'shots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const jobs = fs.existsSync(DONE_FILE) ? JSON.parse(fs.readFileSync(DONE_FILE, 'utf8')) : {};
const saveJobs = () => fs.writeFileSync(DONE_FILE, JSON.stringify(jobs, null, 1));
const queue = [];
const COMMENTS = () => JSON.parse(fs.readFileSync(join(HERE, 'comments.json'), 'utf8')).comments;
let busy = false;

function browserScript(p) {
  // 순서: ① 스튜디오에서 ❤️하트 + 답장 (스튜디오 좋아요 버튼은 유튜브가 꺼 둠)
  //       ② 영상 페이지에서 잠깐 PJL 채널로 바꿔 👍좋아요 → ③ 원래 계정으로 되돌리기
  // P.skipStudio = 지난번에 답장·하트는 됐고 좋아요만 남았을 때.
  return `
const P = ${JSON.stringify(p)};
const out = { ok: false, log: [], posted: !!P.skipStudio, hearted: !!P.skipStudio, liked: false };
const task = await taskSpace("PJL 댓글 답장 " + P.stamp);
const page = task.page("p1");
const settle = async () => {
  await page.waitForFunction(() => document.querySelectorAll("ytcp-comment-thread").length > 0 && location.search.includes("filter="), undefined, { timeout: 45000 });
  await page.waitForTimeout(3000);
};
const findThread = async () => {
  for (let i = 0; i < 40; i++) {
    const found = await page.evaluate((cid) => {
      const ts = [...document.querySelectorAll("ytcp-comment-thread")];
      const t = ts.find((t) => JSON.stringify(t.data?.comment || {}).includes(cid));
      if (t) { t.setAttribute("data-cid", cid); t.scrollIntoView({ block: "center" }); return true; }
      ts[ts.length - 1]?.scrollIntoView();
      return false;
    }, P.id);
    if (found) return true;
    await page.waitForTimeout(1500);
  }
  return false;
};
const switcher = async () => {
  await page.goto("https://www.youtube.com/channel_switcher?authuser=1", { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll("ytd-account-item-renderer").length > 1, undefined, { timeout: 30000 });
  return page.evaluate(() => [...document.querySelectorAll("ytd-account-item-renderer")].map((o) => ({ name: o.innerText.split("\\n")[0].trim(), sel: !!o.data?.isSelected })));
};
const switchTo = async (name) => {
  await page.evaluate((name) => { const o = [...document.querySelectorAll("ytd-account-item-renderer")].find((o) => o.innerText.split("\\n")[0].trim() === name); o.setAttribute("data-pick", "1"); o.scrollIntoView({ block: "center" }); }, name);
  await page.click("loc=css:ytd-account-item-renderer[data-pick] tp-yt-paper-icon-item", { label: name + " 로 전환" });
  await page.waitForTimeout(6000);
};
let original = null;
try {
  if (!P.skipStudio) {
    const next = encodeURIComponent("https://studio.youtube.com/channel/${CHANNEL}/comments/inbox");
    const cont = encodeURIComponent("https://www.youtube.com/signin?action_handle_signin=true&next=" + next);
    await page.goto("https://accounts.google.com/ServiceLogin?service=youtube&passive=true&authuser=1&continue=" + cont, { timeout: 60000 });
    await settle();
    if (!(await findThread())) throw new Error("댓글함 '응답 없음' 목록에서 이 댓글을 못 찾았어요 (이미 답장했거나 삭제된 댓글일 수 있어요)");
    out.log.push("댓글 찾음");
    const TH = 'ytcp-comment-thread[data-cid="' + P.id + '"]';
    const C = TH + " > ytcp-comment#comment";
    const isHearted = () => page.evaluate((C) => !!document.querySelector(C + " ytcp-comment-creator-heart")?.data?.isHearted, C);
    if (!(await isHearted())) { await page.click("loc=css:" + C + " #creator-heart-button", { label: "하트 누르기" }); await page.waitForTimeout(2000); }
    out.hearted = await isHearted();
    await page.click("loc=css:" + C + " ytcp-comment-button#reply-button button", { label: "답장 칸 열기" });
    const BOX = TH + " ytcp-commentbox#reply-dialog-id";
    await page.waitForSelector("loc=css:" + BOX + " textarea#textarea", { timeout: 10000 });
    await page.fill("loc=css:" + BOX + " textarea#textarea", P.text);
    await page.waitForTimeout(600);
    const typed = await page.evaluate((B) => document.querySelector(B + " textarea#textarea")?.value, BOX);
    if (typed !== P.text) throw new Error("답장 칸에 글이 제대로 안 들어갔어요");
    if (P.dryRun) {
      await page.click("loc=css:" + BOX + " ytcp-comment-button#cancel-button button", { label: "취소 (시험)" });
      out.ok = true;
      throw "DRY_DONE";
    }
    await page.click("loc=css:" + BOX + " ytcp-comment-button#submit-button button", { label: "답글 올리기" });
    await page.waitForFunction((B) => !document.querySelector(B), BOX, { timeout: 20000 });
    await page.waitForTimeout(2500);
    // 이모지는 스튜디오에서 그림으로 바뀌므로, 이모지 없는 가장 긴 조각으로 확인
    const chunk = P.text.split(/\\p{Extended_Pictographic}|\\uFE0F/u).map((x) => x.trim()).sort((a, b) => b.length - a.length)[0].slice(0, 30);
    out.posted = await page.evaluate(([TH, txt]) => (document.querySelector(TH)?.innerText || "").replace(/\\s+/g, " ").includes(txt.replace(/\\s+/g, " ")), [TH, chunk]);
    out.shot = await page.screenshot({ path: P.shot });
    out.log.push("답장 올림");
    if (!out.posted) throw new Error("답장이 화면에 안 보여요");
  }
  // 👍 좋아요: 영상 페이지에서 PJL 채널로
  const ids = await switcher();
  original = ids.find((x) => x.sel)?.name || null;
  if (original !== "Premium Jazz Lounge") await switchTo("Premium Jazz Lounge");
  await page.goto("https://www.youtube.com/watch?v=" + P.videoId + "&lc=" + P.id, { timeout: 60000 });
  await page.waitForTimeout(3000);
  for (let i = 0; i < 15; i++) {
    const ok = await page.evaluate(() => document.querySelectorAll("ytd-comment-thread-renderer").length > 0);
    if (ok) break;
    await page.mouse.move(700, 400); await page.mouse.wheel(0, 900); await page.waitForTimeout(900);
  }
  const me = await page.evaluate(() => ({ me: document.querySelector("#avatar-btn img")?.src?.split("=")[0], owner: document.querySelector("ytd-video-owner-renderer #avatar img")?.src?.split("=")[0] }));
  if (!me.me || me.me !== me.owner) throw new Error("영상 페이지에서 PJL 채널로 바뀌지 않았어요 (좋아요 안 누름)");
  const mark = await page.evaluate((txt) => {
    txt = txt.split(/\\p{Extended_Pictographic}|\\uFE0F/u).map((x) => x.trim()).sort((a, b) => b.length - a.length)[0].slice(0, 20);
    const th = document.querySelector("ytd-comment-thread-renderer");
    if (!th || !th.innerText.includes(txt)) return false;
    th.setAttribute("data-cid", "1"); th.scrollIntoView({ block: "center" }); return true;
  }, P.commentText.slice(0, 20));
  if (!mark) throw new Error("영상 페이지에서 그 댓글을 못 찾았어요 (좋아요 안 누름)");
  const pressed = () => page.evaluate(() => document.querySelector("ytd-comment-thread-renderer[data-cid] #comment-container > ytd-comment-view-model#comment #like-button button")?.getAttribute("aria-pressed"));
  if ((await pressed()) !== "true") {
    await page.click("loc=css:ytd-comment-thread-renderer[data-cid] #comment-container > ytd-comment-view-model#comment #like-button button", { label: "좋아요 누르기" });
    await page.waitForTimeout(2000);
  }
  out.liked = (await pressed()) === "true";
  if (!out.hearted) out.hearted = await page.evaluate(() => !!document.querySelector("ytd-comment-thread-renderer[data-cid] #comment-container ytd-creator-heart-renderer")?.data?.isHearted);
  out.log.push("좋아요 " + (out.liked ? "됨" : "안 됨"));
  out.ok = out.posted && out.hearted && out.liked;
  if (!out.ok) out.error = "확인 필요: " + (out.posted ? "" : "답장 안 보임 ") + (out.hearted ? "" : "하트 안 됨 ") + (out.liked ? "" : "좋아요 안 됨");
} catch (e) {
  if (e !== "DRY_DONE") { out.error = String(e && e.message || e).slice(0, 400); try { out.shot = out.shot || await page.screenshot({ path: P.shot }); } catch {} }
}
try {
  if (original && original !== "Premium Jazz Lounge") { await switcher(); await switchTo(original); out.log.push(original + " 로 되돌림"); }
} catch (e) { out.log.push("계정 되돌리기 실패: " + String(e.message || e).slice(0, 100)); }
await task.finish({ keep: [] });
console.log("RESULT " + JSON.stringify(out));
`;
}

function runBrowser(p) {
  return new Promise((resolve) => {
    const ch = spawn(EGO, ['nodejs'], { stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '';
    ch.stdout.on('data', (d) => (buf += d));
    ch.stderr.on('data', (d) => (buf += d));
    ch.on('close', () => {
      const line = buf.split('\n').reverse().find((l) => l.startsWith('RESULT '));
      if (line) { try { return resolve(JSON.parse(line.slice(7))); } catch {} }
      resolve({ ok: false, error: '브라우저 스크립트가 결과 없이 끝났어요: ' + buf.slice(-400) });
    });
    ch.stdin.end(browserScript(p));
  });
}

async function pump() {
  if (busy || !queue.length) return;
  busy = true;
  const job = queue.shift();
  jobs[job.id] = { ...jobs[job.id], state: 'running', msg: '브라우저에서 작업 중…' };
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const shot = join(SHOT_DIR, `${job.id}${job.dryRun ? '-dry' : ''}.png`);
  const c = COMMENTS().find((x) => x.id === job.id) || {};
  const skipStudio = !job.dryRun && !!jobs[job.id]?.result?.posted;
  const r = await runBrowser({ id: job.id, text: job.text, dryRun: !!job.dryRun, stamp, shot, videoId: c.videoId, commentText: c.text || '', skipStudio });
  console.log(new Date().toISOString(), job.id, job.dryRun ? 'DRY' : 'POST', JSON.stringify(r));
  if (job.dryRun) jobs[job.id] = { ...jobs[job.id], state: r.ok ? 'idle' : 'error', msg: r.ok ? '시험 통과(아무것도 안 올림)' : r.error, dry: r };
  else jobs[job.id] = { state: r.ok ? 'done' : 'error', msg: r.ok ? '답장·좋아요·하트 완료' : r.error + (r.posted ? ' — 답장은 올라갔어요. 다시 누르면 남은 것만 해요' : ''), text: job.text, at: new Date().toISOString(), result: r };
  saveJobs();
  busy = false;
  pump();
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
const readBody = (req) => new Promise((r) => { let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch { r({}); } }); });

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname === '/') return send(res, 200, fs.readFileSync(join(HERE, 'index.html')), 'text/html; charset=utf-8');
  if (req.method === 'GET' && url.pathname === '/api/comments') return send(res, 200, JSON.parse(fs.readFileSync(join(HERE, 'comments.json'), 'utf8')));
  if (req.method === 'GET' && url.pathname === '/api/status') return send(res, 200, { jobs, queued: queue.map((q) => q.id), busy });
  if (req.method === 'POST' && (url.pathname === '/api/reply' || url.pathname === '/api/dry-run')) {
    const { id, text } = await readBody(req);
    const dryRun = url.pathname === '/api/dry-run';
    if (!id || !text || !text.trim()) return send(res, 400, { error: 'id·text 필요' });
    if (!dryRun && jobs[id]?.state === 'done') return send(res, 409, { error: '이미 답장한 댓글이에요' });
    if (queue.some((q) => q.id === id) || jobs[id]?.state === 'running') return send(res, 409, { error: '이미 처리 중이에요' });
    queue.push({ id, text: text.trim(), dryRun });
    jobs[id] = { ...jobs[id], state: 'queued', msg: '차례 기다리는 중…' };
    pump();
    return send(res, 200, { ok: true });
  }
  send(res, 404, { error: 'not found' });
}).listen(PORT, '127.0.0.1', () => console.log(`PJL 댓글 답장 도우미: http://localhost:${PORT}`));
