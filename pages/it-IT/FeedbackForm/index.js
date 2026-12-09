import React, {useEffect,useRef,useState} from 'react';
import Head from 'next/head';
import {Alert,Box,Button,Container,FormControl,FormControlLabel,FormLabel,Paper,Radio,RadioGroup,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import completion from '../../../lib/feedback-completion.cjs';

const questions=['Chiarezza delle spiegazioni','Competenza tecnica','Coinvolgimento dei partecipanti','Adeguatezza del ritmo','Adeguatezza del livello tecnico','Utilità delle demo e dei laboratori','Utilità degli argomenti','Soddisfazione complessiva'];
const options=[['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['0','N/A']];
const navy='#102746', yellow='#ffd43b';
function browserStorage(){try{return window.localStorage}catch{return null;}}
export async function getServerSideProps({res}) {
 res.setHeader('Cache-Control','no-store');
 return {props:{courseLabel:process.env.FEEDBACK_COURSE_LABEL || '', courseTitle:process.env.FEEDBACK_COURSE_TITLE || '', sessionDate:process.env.FEEDBACK_SESSION_DATE || ''}};
}
export default function FeedbackForm({courseLabel='',courseTitle='',sessionDate=''}){
 const [email,setEmail]=useState(''),[courseCode,setCourseCode]=useState(''),[scores,setScores]=useState(Array(8).fill(null)),[pace,setPace]=useState(''),[liked,setLiked]=useState(''),[improve,setImprove]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[already,setAlready]=useState(null),[notice,setNotice]=useState(''),[error,setError]=useState('');
 const attempt=useRef(null);
 useEffect(()=>{if(courseLabel&&sessionDate)setAlready(completion.readCompletion(browserStorage(),courseLabel,sessionDate));},[courseLabel,sessionDate]);
 function score(i,value){setScores(current=>current.map((x,j)=>i===j?Number(value):x));}
 async function submit(event){event.preventDefault();if(busy)return;if(scores.some(x=>x===null)||!pace){setError('Seleziona una risposta per ogni dimensione e per il ritmo.');return;}
  const previous=courseLabel&&sessionDate?completion.readCompletions(browserStorage(),courseLabel,sessionDate).find(item=>item.email===email.trim().toLowerCase()):null;
  if(previous){setAlready(previous);return;}
  const body={email:email.trim(),courseCode:courseCode.trim(),scores,pace,liked,improve};const signature=JSON.stringify(body);
  if(!attempt.current||attempt.current.signature!==signature)attempt.current={signature,submissionId:crypto.randomUUID(),submittedAt:new Date().toISOString()};
  setBusy(true);setError('');try{const response=await fetch('/api/feedback-form',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,submissionId:attempt.current.submissionId,submittedAt:attempt.current.submittedAt})});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Invio non riuscito. Riprova.');
   if(!(courseLabel&&sessionDate&&completion.saveCompletion(browserStorage(),courseLabel,sessionDate,body.email)))setNotice('Il browser non ha conservato la conferma per le visite successive.');
   setDone(true);
  }catch(e){setError(e.message||'Invio non riuscito. Riprova.');}finally{setBusy(false);}}
 const isDone=done||already;
 return <><Head><title>VivaLearning · Feedback corso</title><meta name="robots" content="noindex, nofollow"/></Head>
 <Box component="header" sx={{bgcolor:navy,color:'white',py:2}}><Container maxWidth="lg"><Stack direction={{xs:'column',sm:'row'}} spacing={2} alignItems={{sm:'center'}}><Typography variant="h5" fontWeight={800}>VivaLearning</Typography><Typography variant="body2">Keep learning. Keep experimenting. Keep evolving.</Typography></Stack></Container></Box>
 <Box sx={{minHeight:'100vh',bgcolor:'#f4f3ef',py:{xs:2,sm:4},color:navy}}><Container maxWidth="lg"><Paper elevation={2} sx={{p:{xs:2,sm:4},borderRadius:3}}>
 <Typography variant="h4" component="h1" fontWeight={800} gutterBottom>La tua opinione è importante!</Typography>
 <Typography variant="h5" component="h2" fontWeight={700}>Feedback corso{courseLabel?` · ${courseLabel}`:''}</Typography>
 {courseTitle&&<Typography variant="h6" fontWeight={700} gutterBottom>{courseTitle}</Typography>}
 {sessionDate&&<Typography variant="body2" color="text.secondary">Giornata: {sessionDate.split('-').reverse().join('/')}</Typography>}
 {isDone?<Stack spacing={2} sx={{mt:3}}><Alert severity="success">{already&&!done?'Hai già inviato il feedback per questa giornata.':'Invio accettato. Grazie per il tuo contributo!'}</Alert>{notice&&<Alert severity="info">{notice}</Alert>}{already&&!done&&<><Typography>Invio registrato in questo browser per {already.email}.</Typography><Button onClick={()=>{setAlready(null);setEmail('');}} variant="outlined" sx={{alignSelf:'flex-start'}}>Rispondi con un’altra e-mail</Button></>}</Stack>:<>
 <Typography sx={{my:2}}>Aiutaci a migliorare le prossime lezioni. Il questionario richiede meno di due minuti.</Typography>
 <Box component="form" onSubmit={submit}><Stack spacing={3}>
 <Stack direction={{xs:'column',sm:'row'}} spacing={2}><TextField label="E-mail del discente" type="email" required fullWidth inputProps={{maxLength:254}} value={email} onChange={e=>setEmail(e.target.value)}/><TextField label="Codice corso" required fullWidth inputProps={{maxLength:100}} value={courseCode} onChange={e=>setCourseCode(e.target.value)}/></Stack>
 <Box><Typography variant="h5" component="h3" fontWeight={700}>Valuta la giornata di formazione</Typography><Typography color="text.secondary">1 = minimo · 5 = massimo · N/A = non applicabile</Typography></Box>
 <TableContainer sx={{display:{xs:'none',md:'block'}}}><Table size="small" aria-label="Valutazione della giornata"><TableHead><TableRow sx={{bgcolor:'#e9eef5'}}><TableCell><b>Aspetto da valutare</b></TableCell>{options.map(([v,label])=><TableCell key={v} align="center"><b>{label}</b></TableCell>)}</TableRow></TableHead><TableBody>{questions.map((label,i)=><TableRow key={label}><TableCell component="th" scope="row">{label}</TableCell>{options.map(([v,caption])=><TableCell key={v} align="center"><Radio name={`score-desktop-${i}`} checked={scores[i]===Number(v)} onChange={()=>score(i,v)} inputProps={{'aria-label':`${label}: ${caption}`}} /></TableCell>)}</TableRow>)}</TableBody></Table></TableContainer>
 <Box sx={{display:{xs:'block',md:'none'}}}>{questions.map((label,i)=><FormControl component="fieldset" key={label} required sx={{display:'block',mb:2}}><FormLabel component="legend">{label}</FormLabel><RadioGroup row aria-label={label} value={scores[i]===null?'':String(scores[i])} onChange={e=>score(i,e.target.value)}>{options.map(([value,caption])=><FormControlLabel key={value} value={value} control={<Radio/>} label={caption}/>)}</RadioGroup></FormControl>)}</Box>
 <FormControl component="fieldset" required><FormLabel component="legend">Come hai trovato il ritmo della lezione?</FormLabel><RadioGroup row value={pace} onChange={e=>setPace(e.target.value)}><FormControlLabel value="slow" control={<Radio/>} label="Troppo lento"/><FormControlLabel value="ok" control={<Radio/>} label="Adeguato"/><FormControlLabel value="fast" control={<Radio/>} label="Troppo veloce"/></RadioGroup></FormControl>
 <TextField label="Quali aspetti hai apprezzato maggiormente? (facoltativo)" multiline minRows={2} inputProps={{maxLength:1000}} value={liked} onChange={e=>setLiked(e.target.value)}/><TextField label="Cosa potremmo migliorare? (facoltativo)" multiline minRows={2} inputProps={{maxLength:1000}} value={improve} onChange={e=>setImprove(e.target.value)}/><Typography variant="body2">Non inserire informazioni personali nei commenti.</Typography>
 {error&&<Alert severity="error">{error}</Alert>}<Button type="submit" variant="contained" disabled={busy} sx={{alignSelf:'flex-start',bgcolor:yellow,color:navy,fontWeight:700,'&:hover':{bgcolor:'#f1c522'}}}>{busy?'Invio in corso…':'Invia feedback'}</Button>
 </Stack></Box></>}
 </Paper></Container></Box></>;
}
