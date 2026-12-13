// 4탄 공개 예약만 설정 (12-13 유저 승인: 12/14 16:30 SGT)
import fs from 'node:fs'; import { resolve, dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv'; import { google } from 'googleapis';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'); dotenv.config({ path: join(ROOT, '.env.local') });
const auth = new google.auth.OAuth2(process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
const tokPath = process.env.YOUTUBE_TOKEN_PATH?.startsWith('/') ? process.env.YOUTUBE_TOKEN_PATH : join(ROOT, process.env.YOUTUBE_TOKEN_PATH || 'secrets/youtube-token.json');
auth.setCredentials(JSON.parse(fs.readFileSync(tokPath, 'utf8')));
auth.on('tokens', (t) => { const old = JSON.parse(fs.readFileSync(tokPath, 'utf8')); fs.writeFileSync(tokPath, JSON.stringify({ ...old, ...t }, null, 2)); });
const yt = google.youtube({ version: 'v3', auth });
const [id, at] = process.argv.slice(2);
const cur = (await yt.videos.list({ part: ['status'], id: [id] })).data.items[0].status;
await yt.videos.update({ part: ['status'], requestBody: { id, status: { ...cur, privacyStatus: 'private', publishAt: at } } });
const v = (await yt.videos.list({ part: ['status', 'snippet', 'processingDetails'], id: [id] })).data.items[0];
console.log(JSON.stringify({ title: v.snippet.title, privacy: v.status.privacyStatus, publishAt: v.status.publishAt, processing: v.processingDetails?.processingStatus, madeForKids: v.status.selfDeclaredMadeForKids }));
