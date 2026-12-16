import fs from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { google } from 'googleapis';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: join(ROOT, '.env.local') });
const auth = new google.auth.OAuth2(process.env.YOUTUBE_CLIENT_ID, process.env.YOUTUBE_CLIENT_SECRET);
const tokPath = process.env.YOUTUBE_TOKEN_PATH?.startsWith('/') ? process.env.YOUTUBE_TOKEN_PATH : join(ROOT, process.env.YOUTUBE_TOKEN_PATH || 'secrets/youtube-token.json');
auth.setCredentials(JSON.parse(fs.readFileSync(tokPath, 'utf8')));
auth.on('tokens', (t) => { const old = JSON.parse(fs.readFileSync(tokPath, 'utf8')); fs.writeFileSync(tokPath, JSON.stringify({ ...old, ...t }, null, 2)); });
const yt = google.youtube({ version: 'v3', auth });
const ID = 'wJSdKjo3q8o', AT = process.argv[2];
const get = async () => (await yt.videos.list({ part: ['snippet', 'status'], id: [ID] })).data.items[0];
const before = await get();
console.log('before', before.snippet.channelTitle, JSON.stringify(before.status));
if (AT) {
  const s = before.status;
  await yt.videos.update({ part: ['status'], requestBody: { id: ID, status: {
    privacyStatus: 'private', publishAt: AT, embeddable: s.embeddable, license: s.license,
    publicStatsViewable: s.publicStatsViewable, selfDeclaredMadeForKids: s.madeForKids ?? false,
    containsSyntheticMedia: s.containsSyntheticMedia } } });
  const after = await get();
  console.log('after ', JSON.stringify(after.status));
  console.log('title same:', after.snippet.title === before.snippet.title, '| desc same:', after.snippet.description === before.snippet.description);
}
