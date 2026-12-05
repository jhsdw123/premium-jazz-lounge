// 뉴올리언스 고슴도치 스윙 업로드 (2026-12-06, carol2 복사) — ego lite 스튜디오로 비공개 업로드 → API로 제목·설명·태그·16개 언어·썸네일·재생목록·예약
//   node tools/nola/nola-upload.mjs desc                 설명란 미리보기(글자 수)
//   node tools/nola/nola-upload.mjs upload               스튜디오 업로드 + apply
//   node tools/nola/nola-upload.mjs apply <videoId>      API 단계만 (실패 복구용)
//   node tools/nola/nola-upload.mjs check <videoId>      적용 결과 확인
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
const BASE = join(os.homedir(), 'Desktop', '뉴올리언스 고슴도치 (12-05)');
const FILE = join(BASE, '뉴올리언스 고슴도치 재즈 - 완성본.mp4');
const THUMB = join(BASE, '썸네일', '최종.jpg');
const TIMES = join(BASE, '곡 시간표.txt');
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
    '#NewOrleansJazz #SwingJazz #DixielandJazz',
    '-----------------------------------------------',
    '🐾 Join the Premium Jazz Lounge Family! → https://www.youtube.com/@PremiumJazzLounge✔️',
    '❤️ Become a Premium Jazz Lounge channel member for badges, emojis and early access to new videos!', '',
    '⏱ Tracklist', tl, '',
    '☕ About Premium Jazz Lounge channel:',
    'At Premium Jazz Lounge, we categorize our playlists according to the mood, tempo, genre, and intended use of each jazz track. Thank you for your support and happy listening!', '',
    '🎵 All melodies are public-domain classics in original swing arrangements by Premium Jazz Lounge.',
    '🎥 All videos on this channel are original videos produced by us.', '',
    '📩 Business inquiries & music licensing: [dain.lim@outlook.com]', '',
    '© All rights reserved. ℗ Music & © Video by Premium Jazz Lounge.',
    '🚫 Any reproduction or republication of all or part of this video/audio is prohibited.', '',
    '#JazzMusic #NewOrleans #Dixieland #UpbeatJazz #Ragtime #TrumpetJazz #JazzPlaylist #Hedgehog',
  ].join('\n');
}

function localDesc(title) {
  const tl = fs.readFileSync(TIMES, 'utf8').trim();
  return ['#NewOrleansJazz #SwingJazz #DixielandJazz', '🎷 NEW sister channel: Noir Jazz 24/7 LIVE → https://www.youtube.com/@PremiumNoirLounge/live', '', `[[${title}]]`, '', '⏱ Tracklist', tl, '', fs.readFileSync(join(HERE, 'desc-body.txt'), 'utf8').trim(), '', '🐾 Follow Us → https://www.youtube.com/@PremiumJazzLounge', '🎵 All melodies are public-domain classics in original swing arrangements by Premium Jazz Lounge.', '📩 Contact: [dain.lim@outlook.com]'].join('\n');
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
const NAME = "PJL 뉴올리언스 업로드";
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
  console.log("DETAILS_DONE space=" + task.spaceId);
  // 수익 창출·광고 적합성·공개 상태는 다음 단계에서 화면을 보며 진행 (창은 열어 둠)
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
  if (!fs.existsSync(THUMB)) { console.log('  썸네일 아직 없음 → 건너뜀'); } else await yt.thumbnails.set({ videoId, media: { mimeType: 'image/jpeg', body: fs.createReadStream(THUMB) } });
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
  console.log(out.split('\n').filter((l) => /^(VIDEO|PRIVATE|SAVED_PRIVATE|STATUS|FINISHED|ERROR|DETAILS_DONE)/.test(l)).join('\n'));
  const vid = (out.match(/VIDEO ([\w-]{11})/) || [])[1];
  if (!vid) die('영상 번호를 못 받음 — 스튜디오 확인');
  fs.writeFileSync(STATE, JSON.stringify({ videoId: vid, uploadedAt: new Date().toISOString() }, null, 1));
  console.log('세부정보 입력 끝 — 스튜디오에서 나머지 단계 진행 후 apply ' + vid);
} else if (cmd === 'apply') { await apply(arg); await check(arg); }
else if (cmd === 'check') await check(arg);
else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 6).join('\n'));
