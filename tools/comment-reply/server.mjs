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
let busy = false;

function browserScript(p) {
  return `
const P = ${JSON.stringify(p)};
const out = { ok: false, log: [] };
const task = await taskSpace("PJL 댓글 답장 " + P.stamp);
const page = task.page("p1");
try {
  const next = encodeURIComponent("https://studio.youtube.com/channel/${CHANNEL}/comments/inbox");
  const cont = encodeURIComponent("https://www.youtube.com/signin?action_handle_signin=true&next=" + next);
  await page.goto("https://accounts.google.com/ServiceLogin?service=youtube&passive=true&authuser=1&continue=" + cont, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll("ytcp-comment-thread").length > 0, undefined, { timeout: 45000 });
  let found = false;
  for (let i = 0; i < 40 && !found; i++) {
    found = await page.evaluate((cid) => {
      const ts = [...document.querySelectorAll("ytcp-comment-thread")];
      const t = ts.find((t) => JSON.stringify(t.data?.comment || {}).includes(cid));
      if (t) { t.setAttribute("data-cid", cid); t.scrollIntoView({ block: "center" }); return true; }
      ts[ts.length - 1]?.scrollIntoView();
      return false;
    }, P.id);
    if (!found) await page.waitForTimeout(1500);
  }
  if (!found) throw new Error("댓글함 '응답 없음' 목록에서 이 댓글을 못 찾았어요 (이미 답장했거나 삭제된 댓글일 수 있어요)");
  out.log.push("댓글 찾음");
  const TH = 'ytcp-comment-thread[data-cid="' + P.id + '"]';
  const C = TH + " > ytcp-comment#comment";
  const state = () => page.evaluate((C) => {
    const c = document.querySelector(C);
    const like = c.querySelector("ytcp-comment-toggle-button#like-button");
    const heart = c.querySelector("ytcp-comment-creator-heart");
    const hearted = heart?.querySelector("#hearted");
    return { liked: !!like?.data?.isToggled, hearted: !!heart?.data?.isHearted || !!(hearted && hearted.offsetParent && getComputedStyle(hearted).display !== "none") };
  }, C);
  const before = await state();
  out.before = before;
  if (P.dryRun) {
    out.selectors = await page.evaluate((C) => ({
      like: document.querySelectorAll(C + " #like-button ytcp-icon-button").length,
      heart: document.querySelectorAll(C + " #creator-heart-button").length,
      reply: document.querySelectorAll(C + " ytcp-comment-button#reply-button button").length,
    }), C);
  } else {
    if (!before.liked) { await page.click("loc=css:" + C + " #like-button ytcp-icon-button", { label: "좋아요 누르기" }); await page.waitForTimeout(1200); }
    if (!before.hearted) { await page.click("loc=css:" + C + " #creator-heart-button", { label: "하트 누르기" }); await page.waitForTimeout(1500); }
  }
  await page.click("loc=css:" + C + " ytcp-comment-button#reply-button button", { label: "답장 칸 열기" });
  const BOX = TH + " ytcp-commentbox#reply-dialog-id";
  await page.waitForSelector("loc=css:" + BOX + " textarea#textarea", { timeout: 10000 });
  await page.fill("loc=css:" + BOX + " textarea#textarea", P.text);
  await page.waitForTimeout(600);
  const typed = await page.evaluate((B) => document.querySelector(B + " textarea#textarea")?.value, BOX);
  if (typed !== P.text) throw new Error("답장 칸에 글이 제대로 안 들어갔어요");
  out.log.push("답장 입력함");
  if (P.dryRun) {
    await page.click("loc=css:" + BOX + " ytcp-comment-button#cancel-button button", { label: "취소 (시험)" });
    out.ok = true;
  } else {
    await page.click("loc=css:" + BOX + " ytcp-comment-button#submit-button button", { label: "답글 올리기" });
    await page.waitForFunction((B) => !document.querySelector(B), BOX, { timeout: 20000 });
    await page.waitForTimeout(2500);
    const after = await state();
    const posted = await page.evaluate(([TH, txt]) => (document.querySelector(TH)?.innerText || "").includes(txt.slice(0, 25)), [TH, P.text]);
    out.after = after; out.posted = posted;
    out.shot = await page.screenshot({ path: P.shot });
    out.ok = posted && after.liked && after.hearted;
    if (!out.ok) out.error = "확인 필요: " + (posted ? "" : "답장이 화면에 안 보임 ") + (after.liked ? "" : "좋아요 안 됨 ") + (after.hearted ? "" : "하트 안 됨");
  }
} catch (e) {
  out.error = String(e && e.message || e).slice(0, 400);
  try { out.shot = await page.screenshot({ path: P.shot }); } catch {}
}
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
  const r = await runBrowser({ id: job.id, text: job.text, dryRun: !!job.dryRun, stamp, shot });
  console.log(new Date().toISOString(), job.id, job.dryRun ? 'DRY' : 'POST', JSON.stringify(r));
  if (job.dryRun) jobs[job.id] = { ...jobs[job.id], state: r.ok ? 'idle' : 'error', msg: r.ok ? '시험 통과(아무것도 안 올림)' : r.error, dry: r };
  else jobs[job.id] = { state: r.ok ? 'done' : 'error', msg: r.ok ? '답장·좋아요·하트 완료' : r.error, text: job.text, at: new Date().toISOString(), result: r };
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
