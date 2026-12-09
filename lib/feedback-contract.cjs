const SCHEMA = 'vivalearning.training-feedback';
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10) === s;
function validate(input) {
 if (!input || typeof input !== 'object' || Array.isArray(input)) return 'Richiesta non valida.';
 const {submissionId, email, courseCode, scores, pace, liked, improve, submittedAt}=input;
 if (!uuidPattern.test(submissionId||'') || typeof email !== 'string' || email.length>254 || !emailPattern.test(email.trim()) ||
     typeof courseCode!=='string' || !courseCode.trim() || courseCode.length>100 ||
     !Array.isArray(scores) || scores.length!==8 || scores.some(v=>!Number.isInteger(v)||v<0||v>5) ||
     !['slow','ok','fast'].includes(pace) || typeof liked!=='string' || liked.length>1000 || typeof improve!=='string' || improve.length>1000 ||
     typeof submittedAt!=='string' || submittedAt.length>40 || !Number.isFinite(Date.parse(submittedAt))) return 'Compila tutti i campi richiesti.';
 return null;
}
module.exports={SCHEMA,validate,validDate};
