const {test}=require('node:test');const assert=require('node:assert/strict');const {validate,validDate}=require('../lib/feedback-contract.cjs');
const valid={submissionId:'e291cd92-f587-4e8d-b8f8-a59e6f4f56b1',email:'discente@example.org',courseCode:'MD-102',scores:[0,1,2,3,4,5,0,5],pace:'ok',liked:'',improve:'',submittedAt:'2026-12-14T17:00:00.000Z'};
test('accetta N/A in ogni dimensione',()=>assert.equal(validate(valid),null));
test('rifiuta dati incompleti o non validi',()=>{for(const bad of [{scores:[1]},{scores:[0,1,2,3,4,5,6,5]},{email:'bad'},{pace:'unknown'},{submissionId:'bad'},{improve:'x'.repeat(1001)}])assert.ok(validate({...valid,...bad}));});
test('verifica date effettive',()=>{assert.equal(validDate('2026-12-14'),true);assert.equal(validDate('2026-02-31'),false);});
