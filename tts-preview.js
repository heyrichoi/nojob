import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { makeEdgeAudio } from './edge-voice.js';
export function registerTtsPreview(app) {
  let busy=false;
  app.get('/tts-test', (_req,res)=>res.sendFile(fileURLToPath(new URL('./public/tts-test.html',import.meta.url))));
  app.post('/api/tts-preview', async(req,res)=>{
    const pin=process.env.CONTROL_PIN||'';
    if(!pin)return res.status(503).json({error:'Set CONTROL_PIN in Render first.'});
    const a=Buffer.from(req.get('X-Control-Pin')||''), b=Buffer.from(pin);
    if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Invalid PIN'});
    const text=typeof req.body?.text==='string'?req.body.text.trim():'';
    if(!text||text.length>300)return res.status(400).json({error:'Enter 1-300 characters.'});
    if(busy)return res.status(429).json({error:'Another preview is running.'});
    busy=true;
    try {const bytes=await makeEdgeAudio(text);res.set({'Content-Type':'audio/mpeg','Cache-Control':'no-store'}).send(bytes);}
    catch(e){res.status(502).json({error:String(e.message||e).slice(0,500)});}
    finally{busy=false;}
  });
}
