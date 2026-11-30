// PJL 기존 영상 설명란에 PNL(자매 채널) 홍보 줄 넣기 (2026-11-30)
//   node tools/pnl-promo/add-pnl-link.mjs scan             영상 목록·이미 들어간 것 세기(쿼터 거의 안 씀)
//   node tools/pnl-promo/add-pnl-link.mjs preview <id>     바뀔 설명란 미리보기
//   node tools/pnl-promo/add-pnl-link.mjs apply <id|all> [최대개수]   적용(영상당 50 유닛). 바꾸기 전 원본은 backups/ 에 저장
import fs from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { google } from 'googleapis';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
dotenv.config({ path: join(ROOT, '.env.local') });
const CHANNEL = 'UC1n1yN5DbDVe5UCyNI4Uflg';
export const PROMO = '🎷 NEW sister channel: Noir Jazz 24/7 LIVE → https://www.youtube.com/@PremiumNoirLounge/live';
const MARK = '@PremiumNoirLounge';
const BK = join(HERE, 'backups');

function api() {
  const auth = new google.auth.OAuth2(process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
  const tokPath = process.env.YOUTUBE_TOKEN_PATH?.startsWith('/') ? process.env.YOUTUBE_TOKEN_PATH : join(ROOT, process.env.YOUTUBE_TOKEN_PATH || 'secrets/youtube-token.json');
  auth.setCredentials(JSON.parse(fs.readFileSync(tokPath, 'utf8')));
  auth.on('tokens', (t) => { const old = JSON.parse(fs.readFileSync(tokPath, 'utf8')); fs.writeFileSync(tokPath, JSON.stringify({ ...old, ...t }, null, 2)); });
  return google.youtube({ version: 'v3', auth });
}

// 설명란 한 개에 홍보 줄 넣기: "Follow Us" 줄(첫 @PremiumJazzLounge 줄)이 맨 앞 3줄 안에 있으면 그 다음, 아니면 맨 앞 줄 다음(첫 줄이 해시태그면 그 다음), 빈 설명이면 그대로
export function addPromo(desc) {
  if (!desc || desc.includes(MARK)) return desc;
  const lines = desc.split('\n');
  let at = lines.slice(0, 3).findIndex((l) => l.includes('@PremiumJazzLounge'));
  if (at >= 0) at += 1;
  else at = /^\s*#/.test(lines[0]) ? 1 : 0;
  lines.splice(at, 0, PROMO);
  const out = lines.join('\n');
  return Buffer.byteLength(out) <= 5000 && out.length <= 5000 ? out : desc; // 길이 한도 넘으면 손대지 않음
}

async function allVideoIds(yt) {
  const ch = await yt.channels.list({ part: ['contentDetails'], id: [CHANNEL] });
  const up = ch.data.items[0].contentDetails.relatedPlaylists.uploads;
  const ids = []; let pageToken;
  do {
    const r = await yt.playlistItems.list({ part: ['contentDetails'], playlistId: up, maxResults: 50, pageToken });
    ids.push(...r.data.items.map((i) => i.contentDetails.videoId)); pageToken = r.data.nextPageToken;
  } while (pageToken);
  return ids;
}
async function getVideos(yt, ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await yt.videos.list({ part: ['snippet', 'localizations', 'status', 'statistics'], id: ids.slice(i, i + 50) });
    out.push(...r.data.items);
  }
  return out;
}
function needs(v) {
  const s = v.snippet;
  if (!(s.description || '').includes(MARK) && s.description) return true;
  return Object.values(v.localizations || {}).some((l) => l.description && !l.description.includes(MARK));
}

const [cmd, arg, maxArg] = process.argv.slice(2);
const yt = api();
if (cmd === 'scan') {
  const vids = await getVideos(yt, await allVideoIds(yt));
  const todo = vids.filter(needs).sort((a, b) => Number(b.statistics?.viewCount || 0) - Number(a.statistics?.viewCount || 0));
  const by = {}; for (const v of vids) { const k = v.status.privacyStatus + (v.snippet.liveBroadcastContent !== 'none' ? '/' + v.snippet.liveBroadcastContent : ''); by[k] = (by[k] || 0) + 1; }
  console.log('전체', vids.length, '| 넣을 것', todo.length, '| 이미 들어감', vids.length - todo.length, '|', JSON.stringify(by));
  fs.writeFileSync(join(HERE, 'todo.json'), JSON.stringify(todo.map((v) => ({ id: v.id, title: v.snippet.title, views: Number(v.statistics?.viewCount || 0), privacy: v.status.privacyStatus, live: v.snippet.liveBroadcastContent })), null, 1));
} else if (cmd === 'preview') {
  const [v] = await getVideos(yt, [arg]);
  console.log(addPromo(v.snippet.description).split('\n').slice(0, 6).join('\n'));
  for (const [k, l] of Object.entries(v.localizations || {}).slice(0, 2)) console.log(`--- ${k}\n` + addPromo(l.description).split('\n').slice(0, 5).join('\n'));
} else if (cmd === 'apply') {
  fs.mkdirSync(BK, { recursive: true });
  const ids = arg === 'all' ? JSON.parse(fs.readFileSync(join(HERE, 'todo.json'), 'utf8')).map((t) => t.id) : [arg];
  const max = Number(maxArg) || ids.length; let done = 0, skip = 0, fail = 0;
  for (const v of await getVideos(yt, ids)) {
    if (done >= max) break;
    if (!needs(v)) { skip++; continue; }
    const bkf = join(BK, v.id + '.json');
    if (!fs.existsSync(bkf)) fs.writeFileSync(bkf, JSON.stringify({ snippet: v.snippet, localizations: v.localizations }, null, 1));
    const s = v.snippet;
    const snippet = { title: s.title, description: addPromo(s.description), categoryId: s.categoryId, tags: s.tags, defaultLanguage: s.defaultLanguage, defaultAudioLanguage: s.defaultAudioLanguage };
    const parts = ['snippet'];
    const body = { id: v.id, snippet };
    if (v.localizations && s.defaultLanguage) {
      body.localizations = Object.fromEntries(Object.entries(v.localizations).map(([k, l]) => [k, { title: l.title, description: addPromo(l.description) }]));
      parts.push('localizations');
    }
    try {
      await yt.videos.update({ part: parts, requestBody: body });
      done++; console.log('✅', v.id, s.title.slice(0, 60));
    } catch (e) {
      fail++; console.log('❌', v.id, e.errors?.[0]?.reason || e.message);
      if (/quota/i.test(e.message)) break;
    }
  }
  console.log(`완료 ${done} · 건너뜀 ${skip} · 실패 ${fail}`);
}
