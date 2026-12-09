const crypto = require('node:crypto');
const {SCHEMA,validate,validDate} = require('./feedback-contract.cjs');
const attempts = new Map();
function allowed(req) {
  const now=Date.now(); for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);
  const ip=req.socket?.remoteAddress||'unknown';let item=attempts.get(ip);
  if(!item||item.until<now)item={n:0,until:now+10*60*1000};item.n++;attempts.set(ip,item);
  return item.n<=100;
}
function equalCode(a,b){const hash=x=>crypto.createHash('sha256').update(x.trim().toUpperCase(),'utf8').digest();return crypto.timingSafeEqual(hash(a),hash(b));}
async function handler(req,res) {
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Metodo non consentito.'});}
 if(!allowed(req))return res.status(429).json({error:'Troppe richieste. Riprova più tardi.'});
 const course=process.env.FEEDBACK_COURSE_CODE||'', sessionDate=process.env.FEEDBACK_SESSION_DATE||'';
 const label=process.env.FEEDBACK_COURSE_LABEL||'', title=process.env.FEEDBACK_COURSE_TITLE||'';
 const key=process.env.FEEDBACK_RESEND_API_KEY||'', from=process.env.FEEDBACK_RESEND_MAIL_FROM||'';
 if(!course||!label.trim()||!title.trim()||!validDate(sessionDate)||!key||!from)return res.status(503).json({error:'Il questionario non è ancora configurato.'});
 const input=req.body;const invalid=validate(input);if(invalid)return res.status(400).json({error:invalid});
 if(!equalCode(input.courseCode,course))return res.status(400).json({error:'Codice corso non valido.'});
 const payload={schema:SCHEMA,version:1,submissionId:input.submissionId,courseCode:input.courseCode.trim(),sessionDate,email:input.email.trim().toLowerCase(),scores:input.scores,pace:input.pace,liked:input.liked.trim(),improve:input.improve.trim(),submittedAt:input.submittedAt};
 try {
  const response=await fetch('https://api.resend.com/emails', {method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`,'Idempotency-Key':`vivalearning-feedback/${input.submissionId}`},body:JSON.stringify({from,to:['info@vivasoft.it'],subject:'VivaLearning - feedback corso',text:'È disponibile un nuovo questionario nel file JSON allegato.',attachments:[{filename:`feedback-${input.submissionId}.json`,content:Buffer.from(JSON.stringify(payload,null,2),'utf8').toString('base64')}]})});
  if(!response.ok)return res.status(502).json({error:'Invio non confermato. Riprova senza cambiare i dati.'});
  return res.status(200).json({ok:true});
 } catch {return res.status(502).json({error:'Invio non confermato. Riprova senza cambiare i dati.'});}
}

module.exports={handler};
