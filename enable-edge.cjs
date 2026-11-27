const fs = require('node:fs');
const p = 'server.js';
let s = fs.readFileSync(p,'utf8');
const mark = '// EDGE_SUNHI_PATCH_V1';
if (!s.includes(mark)) {
  const start = 'async function createAndBroadcastTts(event) {';
  const end = 'function buildTtsText(event) {';
  if (s.split(start).length!==2 || s.split(end).length!==2 || s.indexOf(start)>=s.indexOf(end)) throw new Error('Original server.js differs; no changes applied');
  const wrapper = `// EDGE_SUNHI_PATCH_V1
async function createAndBroadcastTts(event) {
  if (process.env.TTS_ENGINE === 'typecast') return createAndBroadcastTypecast(event);
  const bytes = await makeEdgeAudio(event.ttsText);
  const audioId = 'tts-' + crypto.randomUUID();
  audioStreams.set(audioId,{chunks:[bytes],subscribers:new Set(),done:true,createdAt:Date.now()});
  setTimeout(()=>audioStreams.delete(audioId),300000).unref();
  io.emit('party_tts',{id:event.id,audioId,audioUrl:'/audio/live/'+audioId+'.mp3',nickname:event.nickname,amount:event.amount,message:event.message,streamerChannelId:event.streamerChannelId,receivedAt:event.receivedAt,text:event.ttsText});
}
async function createAndBroadcastTypecast(event) {`;
  s = "import { makeEdgeAudio } from './edge-voice.js';\n"+s.replace(start,wrapper);
  s = s.replaceAll('Boolean(TYPECAST_API_KEY && TYPECAST_VOICE_ID)', "(process.env.TTS_ENGINE !== 'typecast' || Boolean(TYPECAST_API_KEY && TYPECAST_VOICE_ID))");
  fs.writeFileSync(p,s);
}
console.log('Edge SunHi patch ready');

// Register the isolated preview independently of the live TTS patch.
s = fs.readFileSync(p,'utf8');
if (!s.includes('// PRIVATE_TTS_PREVIEW_V1')) {
  s = "import { registerTtsPreview } from './tts-preview.js';\n" + s + "\n// PRIVATE_TTS_PREVIEW_V1\nregisterTtsPreview(app);\n";
  fs.writeFileSync(p,s);
}
