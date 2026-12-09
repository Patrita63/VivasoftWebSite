// La conferma è locale a questo browser e alla sessione mostrata dal server.
function keyFor(course, date) { return 'vivalearning-feedback:v1:' + encodeURIComponent(course) + ':' + date; }
function readCompletions(storage, course, date) {
  try { const result=JSON.parse(storage.getItem(keyFor(course,date)) || '[]');
    return Array.isArray(result) ? result.filter(x=>x && typeof x.email==='string' && x.email) : [];
  } catch { return []; }
}
function readCompletion(storage, course, date) { return readCompletions(storage,course,date).slice(-1)[0] || null; }
function saveCompletion(storage, course, date, email) {
  try { const normalized=email.trim().toLowerCase(); const rows=readCompletions(storage,course,date).filter(x=>x.email!==normalized);rows.push({email:normalized});storage.setItem(keyFor(course,date),JSON.stringify(rows));return true; }
  catch { return false; }
}
module.exports={keyFor,readCompletion,readCompletions,saveCompletion};
