// 썸네일만 바꾸기: node tools/carol5/thumb.mjs <videoId> <jpg>
import fs from 'node:fs'; import { resolve, dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv'; import { google } from 'googleapis';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'); dotenv.config({ path: join(ROOT, '.env.local') });
const auth = new google.auth.OAuth2(process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
const tokPath = process.env.YOUTUBE_TOKEN_PATH?.startsWith('/') ? process.env.YOUTUBE_TOKEN_PATH : join(ROOT, process.env.YOUTUBE_TOKEN_PATH || 'secrets/youtube-token.json');
auth.setCredentials(JSON.parse(fs.readFileSync(tokPath, 'utf8')));
auth.on('tokens', (t) => { const old = JSON.parse(fs.readFileSync(tokPath, 'utf8')); fs.writeFileSync(tokPath, JSON.stringify({ ...old, ...t }, null, 2)); });
const yt = google.youtube({ version: 'v3', auth });
const [id, f] = process.argv.slice(2);
const r = await yt.thumbnails.set({ videoId: id, media: { mimeType: 'image/jpeg', body: fs.createReadStream(f) } });
console.log('썸네일 적용', Object.keys(r.data.items?.[0] || {}).join(','));
