// 캐럴 재즈 3편 (산타 선물 뽑기 기계) 업로드 (2026-12-09) — ego lite 스튜디오로 비공개 업로드 → API로 제목·설명·태그·16개 언어·썸네일·재생목록·예약
//   node tools/carol3/carol3-upload.mjs desc                 설명란 미리보기(글자 수)
//   node tools/carol3/carol3-upload.mjs upload               스튜디오 업로드 + apply
//   node tools/carol3/carol3-upload.mjs apply <videoId>      API 단계만 (실패 복구용)
//   node tools/carol3/carol3-upload.mjs check <videoId>      적용 결과 확인
import fs from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { google } from 'googleapis';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: join(ROOT, '.env.local') });
const HERE = dirname(fileURLToPath(import.meta.url));
const FILE = join(os.homedir(), 'Desktop', '캐럴 재즈 3편 - 완성본.mp4');
const THUMB = join(os.homedir(), 'Desktop', '캐럴 3편 썸네일 (12-09)', '썸네일 2차 2.jpg');
const TIMES = join(HERE, 'tracklist.txt');
const CHANNEL = 'UC1n1yN5DbDVe5UCyNI4Uflg';
const META = JSON.parse(fs.readFileSync(join(HERE, 'meta.json'), 'utf8'));
const STATE = join(HERE, 'state.json');
const die = (m) => { console.error('❌ ' + m); process.exit(1); };

function description() {
  const tl = fs.readFileSync(TIMES, 'utf8').trim();
  if (!tl.startsWith('0:00 ')) die('시간표가 0:00 으로 시작하지 않음');
  const body = fs.readFileSync(join(HERE, 'desc-body.txt'), 'utf8').trim();
  return [
    '🐾 Follow Us for the earliest release → [ / https://www.youtube.com/@PremiumJazzLounge ]',
    '🎷 NEW sister channel: Noir Jazz 24/7 LIVE → https://www.youtube.com/@PremiumNoirLounge/live',
    META.title, '', body, '',
    '#ChristmasJazz #CarolSwingJazz #ChristmasSwing',
    '-----------------------------------------------',
    '🐾 Join the Premium Jazz Lounge Family! → https://www.youtube.com/@PremiumJazzLounge✔️',
    '❤️ Become a Premium Jazz Lounge channel member for badges, emojis and early access to new videos!', '',
    '⏱ Tracklist', tl, '',
    '☕ About Premium Jazz Lounge channel:',
    'At Premium Jazz Lounge, we categorize our playlists according to the mood, tempo, genre, and intended use of each jazz track. Thank you for your support and happy listening!', '',
    '🎵 All carols are public-domain melodies in original swing arrangements by Premium Jazz Lounge.',
    '🎥 All videos on this channel are original videos produced by us.', '',
    '📩 Business inquiries & music licensing: [dain.lim@outlook.com]', '',
    '© All rights reserved. ℗ Music & © Video by Premium Jazz Lounge.',
    '🚫 Any reproduction or republication of all or part of this video/audio is prohibited.', '',
    '#ChristmasMusic #ChristmasCarols #SwingJazz #HolidayJazz #Santa #ChristmasPlaylist #BigBandChristmas',
  ].join('\n');
}

function localDesc(title) {
  const tl = fs.readFileSync(TIMES, 'utf8').trim();
  return ['#ChristmasJazz #CarolSwingJazz #ChristmasSwing', '🎷 NEW sister channel: Noir Jazz 24/7 LIVE → https://www.youtube.com/@PremiumNoirLounge/live', '', `[[${title}]]`, '', '⏱ Tracklist', tl, '', fs.readFileSync(join(HERE, 'desc-body.txt'), 'utf8').trim(), '', '🐾 Follow Us → https://www.youtube.com/@PremiumJazzLounge', '🎵 All carols are public-domain melodies in original swing arrangements by Premium Jazz Lounge.', '📩 Contact: [dain.lim@outlook.com]'].join('\n');
}

function api() {
  const auth = new google.auth.OAuth2(process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
  const tokPath = process.env.YOUTUBE_TOKEN_PATH?.startsWith('/') ? process.env.YOUTUBE_TOKEN_PATH : join(ROOT, process.env.YOUTUBE_TOKEN_PATH || 'secrets/youtube-token.json');
  auth.setCredentials(JSON.parse(fs.readFileSync(tokPath, 'utf8')));
  auth.on('tokens', (t) => { const old = JSON.parse(fs.readFileSync(tokPath, 'utf8')); fs.writeFileSync(tokPath, JSON.stringify({ ...old, ...t }, null, 2)); });
  return google.youtube({ version: 'v3', auth });
}

function uploadScript(file, title, desc) {
  return `
const NAME = "PJL 캐럴 업로드";
const ent = (await listTaskSpaces()).find(s => s.name === NAME);
const task = !ent ? await taskSpace(NAME) : ent.ownership === "user" ? await claimTaskSpace(ent.id) : ent.ownership === "agentDelegatedToUser" ? await takeOverTaskSpace(ent.id) : await taskSpace(ent.id);
let page = null;
for (const p of await task.pages()) { try { await p.url(); page = p; break; } catch {} }
if (!page) page = await task.newPage();
const sleep = (ms) => page.waitForTimeout(ms);
try {
  await page.goto("https://studio.youtube.com/channel/${CHANNEL}/videos/upload?d=ud", { timeout: 90000 });
  await page.waitForSelector('input[type=file]', { timeout: 60000, state: "attached" }); await sleep(3000);
  const who = await page.evaluate(() => document.querySelector('#entity-name, .entity-name')?.innerText || '');
  if (!/Premium Jazz Lounge/.test(who)) { console.log("ERROR 채널이 PJL 이 아님: " + who); process.exit(0); }
  await page.setInputFiles('input[type=file]', [${JSON.stringify(file)}]);
  await page.waitForSelector('#title-textarea #textbox', { timeout: 300000 }); await sleep(4000);
  let vid = null;
  for (let i = 0; i < 60 && !vid; i++) { vid = await page.evaluate(() => { const d = document.querySelector('ytcp-uploads-dialog'); const a = d?.querySelector('a[href*="youtu.be/"], a[href*="/video/"]'); const m = (a?.href || d?.innerText || '').match(/(?:youtu\\.be\\/|\\/video\\/)([\\w-]{11})/); return m ? m[1] : null; }); if (!vid) await sleep(3000); }
  console.log("VIDEO " + vid);
  const setBox = async (sel, text) => { await page.click(sel, { label: "입력칸" }); await page.keyboard.press("ControlOrMeta+a"); await page.keyboard.press("Backspace"); await sleep(400); await page.keyboard.insertText(text); await sleep(800); };
  await setBox('#title-textarea #textbox', ${JSON.stringify(title)});
  await setBox('#description-textarea #textbox', ${JSON.stringify(desc)});
  await page.click('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]', { label: "아동용 아님" }); await sleep(800);
  // 수익 창출 '사용' → 광고 적합성 '해당 사항 없음' 제출 → 동영상 요소 → 검토 → 공개 상태 (2편 때 확인한 선택자)
  const clickText = (scope, re) => page.evaluate(([scope, re]) => { const r = new RegExp(re); const el = [...document.querySelectorAll(scope)].find(e => r.test((e.innerText || e.getAttribute('aria-label') || '').trim())); if (el) { el.scrollIntoView({ block: 'center' }); el.click(); return true; } return false; }, [scope, re]);
  for (let step = 0; step < 6; step++) {
    const here = await page.evaluate(() => { const d = document.querySelector('ytcp-uploads-dialog'); return { mon: !!d?.querySelector('[aria-label="동영상 수익 창출 상태 수정"]'), rate: !!d?.querySelector('ytcp-uploads-content-ratings'), vis: !!d?.querySelector('tp-yt-paper-radio-button[name="PRIVATE"]') && d.innerText.includes('저장 또는 게시') }; });
    if (here.vis) break;
    if (here.mon) {
      await page.evaluate(() => document.querySelector('ytcp-uploads-dialog [aria-label="동영상 수익 창출 상태 수정"]').click()); await sleep(1500);
      const on = await clickText('tp-yt-paper-radio-button, ytcp-ve tp-yt-paper-radio-button', '^사용$'); await sleep(800);
      const done = await clickText('ytcp-button, button', '^완료$'); await sleep(1500);
      console.log("MONETIZE " + on + " " + done);
    }
    if (here.rate) {
      const na = await page.evaluate(() => { const r = document.querySelector('ytcp-uploads-content-ratings'); const c = [...r.querySelectorAll('ytcp-checkbox-lit, tp-yt-paper-checkbox, [role=checkbox]')].find(e => /해당 사항 없음/.test(e.innerText || e.getAttribute('aria-label') || '') || /해당 사항 없음/.test(e.parentElement?.innerText || '')); if (!c) return false; if (c.getAttribute('aria-checked') !== 'true') c.click(); return true; }); await sleep(1000);
      const sub = await clickText('ytcp-uploads-content-ratings ytcp-button, ytcp-uploads-content-ratings button', '평가 제출'); await sleep(3000);
      console.log("RATINGS " + na + " " + sub);
    }
    await page.click('#next-button', { label: "다음" }); await sleep(3000);
  }
  await page.evaluate(() => { const h = [...document.querySelectorAll('ytcp-uploads-dialog *')].find(e => e.children.length < 3 && e.innerText?.trim() === '저장 또는 게시'); h?.click(); });
  await sleep(1200);
  await page.evaluate(() => { const r = document.querySelector('tp-yt-paper-radio-button[name="PRIVATE"]'); r?.click(); });
  await sleep(1000);
  const priv = await page.evaluate(() => document.querySelector('tp-yt-paper-radio-button[name="PRIVATE"]')?.getAttribute('aria-checked'));
  console.log("PRIVATE " + priv);
  if (priv !== 'true') { console.log("ERROR 비공개 선택 실패"); process.exit(0); }
  await page.click('#done-button', { label: "비공개 저장" }); await sleep(5000);
  console.log("SAVED_PRIVATE");
  const t0 = Date.now(); let last = "", idle = 0;
  while (Date.now() - t0 < 6 * 3600e3) {
    const s = await page.evaluate(() => { const m = document.body.innerText.match(/(\\d+)% 업로드 중/); return m ? "UP " + m[1] : "NOUP"; });
    if (s !== last) { console.log("STATUS " + s); last = s; }
    idle = s === "NOUP" ? idle + 1 : 0;
    if (idle >= 3) { console.log("STATUS DONE"); break; }
    await sleep(20000);
  }
  await task.finish({ keep: [] });
  console.log("FINISHED");
} catch (e) { console.log("ERROR " + e.message); }
`;
}

async function apply(videoId) {
  const yt = api(); const desc = description();
  const loc = { en: { title: META.title, description: desc } };
  for (const [l, t] of Object.entries(META.i18n)) loc[l] = { title: t.slice(0, 100), description: localDesc(t) };
  await yt.videos.update({ part: ['snippet', 'status', 'localizations'], requestBody: {
    id: videoId,
    snippet: { title: META.title, description: desc, tags: META.tags, categoryId: '10', defaultLanguage: 'en', defaultAudioLanguage: 'en' },
    status: { privacyStatus: 'private', publishAt: META.publishAt, selfDeclaredMadeForKids: false, containsSyntheticMedia: true, embeddable: true, license: 'youtube' },
    localizations: loc,
  } });
  console.log('  제목·설명·태그·번역 16개·예약 적용');
  await yt.thumbnails.set({ videoId, media: { mimeType: 'image/jpeg', body: fs.createReadStream(THUMB) } });
  console.log('  썸네일 적용');
  for (const pl of (process.env.DEFAULT_PLAYLIST_IDS || '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const has = await yt.playlistItems.list({ part: ['contentDetails'], playlistId: pl, videoId }).catch(() => ({ data: { items: [] } }));
    if (!has.data.items.length) await yt.playlistItems.insert({ part: ['snippet'], requestBody: { snippet: { playlistId: pl, resourceId: { kind: 'youtube#video', videoId } } } });
    console.log('  재생목록 추가: ' + pl);
  }
}

async function check(videoId) {
  const r = await api().videos.list({ part: ['snippet', 'status', 'localizations', 'processingDetails', 'contentDetails'], id: [videoId] });
  const v = r.data.items?.[0]; if (!v) die('영상 없음');
  console.log(JSON.stringify({ title: v.snippet.title, privacy: v.status.privacyStatus, publishAt: v.status.publishAt, tags: v.snippet.tags?.length, langs: Object.keys(v.localizations || {}).length, duration: v.contentDetails.duration, processing: v.processingDetails?.processingStatus, descLen: v.snippet.description.length, thumb: v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url }, null, 1));
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'desc') { const d = description(); console.log(d.slice(0, 1500) + '\n…\n글자 수: ' + d.length); }
else if (cmd === 'upload') {
  if (!fs.existsSync(FILE)) die('영상 파일 없음: ' + FILE);
  const st = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
  if (st.videoId) die('이미 업로드됨: ' + st.videoId + ' → apply 로');
  const desc = description(); if (desc.length > 5000) die('설명 5000자 초과: ' + desc.length);
  console.log(`업로드 시작 ${(fs.statSync(FILE).size / 1e9).toFixed(1)}GB`);
  const r = spawnSync('ego-browser', ['nodejs'], { input: uploadScript(FILE, META.title, desc), encoding: 'utf8', timeout: 7 * 3600e3, maxBuffer: 50 * 1024 * 1024 });
  const out = (r.stdout || '') + (r.stderr || '');
  console.log(out.split('\n').filter((l) => /^(VIDEO|MONETIZE|RATINGS|PRIVATE|SAVED_PRIVATE|STATUS|FINISHED|ERROR)/.test(l)).join('\n'));
  const vid = (out.match(/VIDEO ([\w-]{11})/) || [])[1];
  if (!vid) die('영상 번호를 못 받음 — 스튜디오 확인');
  fs.writeFileSync(STATE, JSON.stringify({ videoId: vid, uploadedAt: new Date().toISOString() }, null, 1));
  if (!/FINISHED/.test(out)) die('업로드 끝 확인 안 됨 — 스튜디오 확인 후 apply ' + vid);
  await apply(vid); await check(vid);
  console.log(`✅ https://youtu.be/${vid}`);
} else if (cmd === 'apply') { await apply(arg); await check(arg); }
else if (cmd === 'check') await check(arg);
else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 6).join('\n'));
