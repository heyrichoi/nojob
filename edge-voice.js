import { EdgeTTS } from 'node-edge-tts';
export async function makeEdgeAudio(text) {
  const tts = new EdgeTTS({voice:'ko-KR-SunHiNeural',lang:'ko-KR',outputFormat:'audio-24khz-48kbitrate-mono-mp3',saveSubtitles:false,timeout:30000});
  const chunks=[]; let size=0;
  for await (const chunk of tts.streamAudio(String(text))) {
    if (!Buffer.isBuffer(chunk)) continue;
    size+=chunk.length;
    if(size>16*1024*1024) throw new Error('Edge TTS audio exceeds limit');
    chunks.push(chunk);
  }
  if(!size) throw new Error('Edge TTS returned empty audio');
  return Buffer.concat(chunks);
}
