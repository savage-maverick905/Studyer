const SAMPLE=`[COURSE]
TITLE: Engineering Mathematics
CODE: MTH 201
[/COURSE]
[TOPIC]
TITLE: Differentiation
[/TOPIC]
[QUESTION]
ID: Q1
TYPE: MCQ
QUESTION: What is the derivative of x^2?
OPTION_A: x
OPTION_B: 2x
OPTION_C: x^2
OPTION_D: 2
ANSWER: B
EXPLANATION: The power rule gives 2x.
HINT: Use the power rule.
MARKS: 1
[/QUESTION]
[FLASHCARD]
FRONT: What is differentiation?
BACK: The process of finding a derivative.
[/FLASHCARD]
[END]
`;
const PROMPT=`Convert my lecture materials into a plain .txt for my study app. Use only facts in the source; cover every important concept; mix Easy, Medium and Hard; no duplicates; plausible wrong options; explanations; source references. Split very large output into numbered files, each starting with [COURSE].
Each marker is alone on its line: [COURSE] [MODULE] [TOPIC] [QUESTION] [FLASHCARD] [SUMMARY] [FORMULA] [PROBLEM] [DEFINITION] [CONCEPT] [MNEMONIC] [STEPS], closed with [/NAME]. End the file with [END]. Fields are KEY: value and may continue on later lines.
COURSE: TITLE, CODE, LEVEL, SEMESTER, YEAR, DESCRIPTION. MODULE/TOPIC: TITLE.
QUESTION: ID, TYPE (MCQ, MSQ, TF, FILL, SHORT, ESSAY, NUMERIC, MATCH), DIFFICULTY, QUESTION, OPTION_A to OPTION_H, ANSWER (letter; letters like A,C; True/False; FILL alternatives split by |), TOLERANCE (numeric), PAIRS (MATCH: one "left = right" per line), EXPLANATION, HINT, MARKS, KEYWORDS, SOURCE.
FLASHCARD: FRONT, BACK, DIFFICULTY. PROBLEM: TITLE, QUESTION, ANSWER, SOLUTION. FORMULA: TITLE, EXPRESSION, EXPLANATION. DEFINITION: TERM, CONTENT. SUMMARY, CONCEPT, MNEMONIC, STEPS: TITLE, CONTENT.
Write maths as plain Unicode text.`;
let C={items:[],files:[]},P={sr:{},log:[],exams:[]},db,session,tick;
const $=id=>document.getElementById(id);
function h(tag,a,...kids){const e=document.createElement(tag);for(const k in a||{})k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e}
const btn=(t,f,c)=>h('button',{onclick:f,class:c||''},t);
const card=(...k)=>h('div',{class:'card'},...k.map(v=>typeof v==='string'?pretty(v):v));
const show=(...k)=>{$('app').replaceChildren(...k.flat().filter(x=>x!==null&&x!==undefined&&x!==false));scrollTo(0,0)};
function toast(t){$('toast').textContent=t;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',4000)}
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function save(){const t=db.transaction('kv','readwrite');t.objectStore('kv').put(C,'content');t.objectStore('kv').put(P,'progress');t.onabort=()=>toast('Could not save. Storage may be full.')}
function store(k,v){v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const byKey=k=>C.items.find(x=>x.key===k);
const isQ=x=>x.kind==='QUESTION'||x.kind==='PROBLEM';
const isCard=x=>x.kind==='FLASHCARD';
const auto=x=>x.kind==='QUESTION'&&!['SHORT','ESSAY'].includes(x.qt);
const due=x=>P.sr[x.key]&&P.sr[x.key].due<=Date.now();
function record(x,q){ // q: 0 wrong, 1 hard, 2 easy
 const s=P.sr[x.key]||{n:0,ok:0,bad:0,int:0};s.n++;
 if(q){s.ok++;s.int=s.int?Math.round(s.int*(q===2?cfg().easy||2.5:cfg().hard||1.4)):(q===2?3:1)}else{s.bad++;s.int=0}
 s.int=Math.min(s.int,365);s.last=Date.now();s.due=Date.now()+(s.int?s.int*864e5:6e5);P.sr[x.key]=s;
 P.log.push({t:Date.now(),k:x.key,ok:!!q});save()}
const day=t=>new Date(t).toDateString();
function streak(){const d=new Set(P.log.map(l=>day(l.t)));let x=new Date(),n=0;if(!d.has(day(x)))x.setDate(x.getDate()-1);while(d.has(day(x))){n++;x.setDate(x.getDate()-1)}return n}
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
function topics(){const m={};for(const l of P.log){const x=byKey(l.k);if(!x)continue;const t=x.code+': '+x.topic;m[t]=m[t]||[0,0];m[t][1]++;if(l.ok)m[t][0]++}return Object.entries(m).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])}
function home(){
 const ok=P.log.filter(l=>l.ok).length,today=P.log.filter(l=>day(l.t)===day(Date.now())).length,d=C.items.filter(due),t=topics();
 const stat=(v,l)=>card(h('b',{class:'n'},String(v)),l);
 const week=[6,5,4,3,2,1,0].map(i=>{const x=Date.now()-i*864e5,n=P.log.filter(l=>day(l.t)===day(x)).length;return `${day(x).slice(0,3)}  ${'▮'.repeat(Math.min(20,Math.ceil(n/2)))} ${n}`});
 show(h('h1',{},C.items.length?'Welcome back':'Welcome. Import your first course'),
  h('div',{class:'grid'},stat(streak(),'day streak'),stat(today+'/'+cfg().goal,'today’s goal'),stat(ok*10,'XP, level '+(1+Math.floor(ok/50))),stat(pct(ok,P.log.length),'accuracy'),stat(d.length,'reviews due')),
  C.items.length?[btn('Review due items',()=>start(shuffle(d)),'p'),btn('Train weak areas',()=>start(shuffle(C.items.filter(x=>P.sr[x.key]&&P.sr[x.key].bad)).slice(0,20)))]:btn('Import materials',()=>location.hash='import','p'),
  h('h2',{},'This week'),card(week.join('\n')),
  t.length?[h('h2',{},'Topics, weakest first'),card(t.map(([n,[a,b]])=>`${n}  ${pct(a,b)} of ${b}`).join('\n'))]:null,
  P.exams.length?[h('h2',{},'Recent exams'),card(P.exams.slice(-5).reverse().map(e=>`${new Date(e.t).toLocaleDateString()}  ${e.score}/${e.total} (${pct(e.score,e.total)})`).join('\n'))]:null)}
function library(){
 const codes=[...new Set(C.items.map(x=>x.code))];const list=h('div');
 const draw=q=>list.replaceChildren(...codes.map(c=>{const a=C.items.filter(x=>x.code===c);if(!(c+a[0].course+a.map(x=>x.topic).join()).toLowerCase().includes(q))return'';
  return card(`${a[0].course} (${c})\n${a.filter(isQ).length} questions, ${a.filter(isCard).length} cards, mastery ${pct(a.filter(x=>P.sr[x.key]&&P.sr[x.key].int>=7).length,a.filter(x=>isQ(x)||isCard(x)).length)}\n`,
   btn('Study',()=>start(shuffle(a.filter(x=>isQ(x)||isCard(x))).slice(0,20)),'p'),btn('Read lessons',()=>show(h('h1',{},a[0].course),a.filter(x=>!isQ(x)&&!isCard(x)).map(x=>card(`${x.topic}\n${x.f.TITLE||x.f.TERM||''}\n${x.f.EXPRESSION||''}\n${x.f.CONTENT||x.f.EXPLANATION||''}`)),btn('Back',library))),
   btn('Delete',()=>{if(confirm('Delete this course and its progress?')){a.forEach(x=>delete P.sr[x.key]);C.items=C.items.filter(x=>x.code!==c);save();library()}}))}));
 draw('');show(h('h1',{},'Course library'),h('input',{type:'text',placeholder:'Search courses and topics','aria-label':'Search',oninput:e=>draw(e.target.value.toLowerCase())}),codes.length?list:card('No courses yet. Open Import to add one.'))}
function importPage(){
 const out=h('div'),area=h('textarea',{'aria-label':'Learning content',placeholder:'Paste structured content, or drop .txt files here'});let names=['pasted.txt'];
 const read=async fs=>{const t=await Promise.all([...fs].map(f=>f.text()));names=[...fs].map(f=>f.name);area.value=t.join('\n');preview()};
 area.ondragover=e=>e.preventDefault();area.ondrop=e=>{e.preventDefault();read(e.dataTransfer.files)};
 function preview(){const r=parseTxt(area.value),have=new Set(C.items.map(x=>x.key)),fresh=r.items.filter(x=>!have.has(x.key));
  out.replaceChildren(card(`${r.items.filter(isQ).length} questions, ${r.items.filter(isCard).length} flashcards, ${new Set(r.items.map(x=>x.topic)).size} topics\n${fresh.length} new, ${r.items.length-fresh.length} already saved\n${r.errors.join('\n')}`),
   fresh.length?btn(`Import ${fresh.length} items`,()=>{C.items.push(...fresh);C.files.push({name:names.join(', '),text:area.value,t:Date.now()});save();navigator.storage&&navigator.storage.persist&&navigator.storage.persist();toast('Imported');location.hash='library'},'p'):'')}
 const dl=(n,t)=>btn('Download '+n,()=>download(n,t));
 show(h('h1',{},'Import materials'),h('input',{type:'file',accept:'.txt',multiple:'',onchange:e=>read(e.target.files)}),area,btn('Preview',preview,'p'),out,
  h('h2',{},'Templates'),dl('example.txt',SAMPLE),dl('template.txt',SAMPLE.replace(/^(\w+): .*$/gm,'$1: ')),btn('Copy AI prompt',()=>navigator.clipboard.writeText(PROMPT).then(()=>toast('Prompt copied'),()=>toast('Copy it from the box below'))),card(PROMPT))}
function download(n,t){const a=h('a',{href:URL.createObjectURL(new Blob([t])),download:n});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const text=x=>x.f.QUESTION||x.f.FRONT;
const solution=x=>[x.f.ANSWER||x.f.BACK||x.f.PAIRS,x.f.SOLUTION,x.f.EXPLANATION].filter(Boolean).join('\n');
function prep(x){const o=Object.keys(x.f).filter(k=>k.startsWith('OPTION_')).map(k=>k.slice(7));return{k:x.key,o:x.qt==='TF'?['True','False']:shuffle(o),r:x.qt==='MATCH'?shuffle(x.f.PAIRS.split('\n').map(l=>l.slice(l.indexOf('=')+1).trim())):[]}}
function input(x,p,val,set){
 if(x.qt==='MCQ'||x.qt==='MSQ'||x.qt==='TF'){let v=val?[...val]:[];const bs=p.o.map(o=>{const b=btn(x.qt==='TF'?o:pretty(x.f['OPTION_'+o]),()=>{v=x.qt==='MSQ'?(v.includes(o)?v.filter(y=>y!==o):[...v,o]):[o];bs.forEach((e,i)=>e.classList.toggle('sel',v.includes(p.o[i])));set(v)},'opt'+(v.includes(o)?' sel':''));return b});return bs}
 if(x.qt==='MATCH'){const v=val?[...val]:[];return x.f.PAIRS.split('\n').map((l,i)=>{const s=h('select',{onchange:e=>{v[i]=e.target.value;set(v)}},h('option',{value:''},'Choose'),p.r.map(r=>h('option',{value:r},r)));s.value=v[i]||'';return h('label',{},l.slice(0,l.indexOf('=')).trim()+' ',s)})}
 const t=h('textarea',{'aria-label':'Your answer',oninput:e=>set(e.target.value)});t.value=val||'';return t}
function grade(x,v){if(v===undefined||v===null||!String(v).trim())return false;const a=x.f.ANSWER;
 if(x.qt==='MCQ'||x.qt==='MSQ')return[...v].sort().join()===a.toUpperCase().split(/[,\s]+/).filter(Boolean).sort().join();
 if(x.qt==='TF')return norm(v[0])===norm(a);
 if(x.qt==='NUMERIC')return String(v).trim()!==''&&Math.abs(Number(v)-Number(a))<=Number(x.f.TOLERANCE||0)+1e-9;
 if(x.qt==='MATCH')return x.f.PAIRS.split('\n').every((l,i)=>v[i]===l.slice(l.indexOf('=')+1).trim());
 return a.split('|').some(s=>norm(s)===norm(v))}
const answerText=x=>(x.qt==='MCQ'||x.qt==='MSQ'?x.f.ANSWER.toUpperCase().split(/[,\s]+/).filter(Boolean).map(l=>x.f['OPTION_'+l]).join(', ')+'\n'+(x.f.EXPLANATION||''):solution(x));
function start(list){if(!list.length)return toast('Nothing to study here yet');session={list,i:0,right:0};step()}
function step(){const s=session,x=s.list[s.i];if(!x){show(h('h1',{},'Session complete'),card(`${s.right} of ${s.list.length} correct`),btn('Done',()=>{location.hash='';home()},'p'));return}
 const p=prep(x),fb=h('div');let v;
 const next=()=>{s.i++;step()};
 const rate=q=>{record(x,q);if(q)s.right++;next()};
 const selfRate=()=>fb.replaceChildren(card(solution(x)),btn('Missed it',()=>rate(0)),btn('Hard',()=>rate(1)),btn('Easy',()=>rate(2),'p'));
 const check=()=>{const ok=grade(x,v);record(x,ok?2:0);if(ok)s.right++;fb.replaceChildren(card((ok?'Correct\n':'Not quite\n')+answerText(x)),btn('Next',next,'p'));c.remove()};
 const c=auto(x)?btn('Check answer',check,'p'):btn(isCard(x)?'Flip card':'Show answer',selfRate,'p');
 show(h('h1',{},`${s.i+1} of ${s.list.length}`),h('progress',{max:s.list.length,value:s.i}),card(text(x)),auto(x)?input(x,p,null,a=>v=a):null,x.f.HINT?btn('Hint',e=>e.target.replaceWith(card(x.f.HINT))):null,c,fb)}
function study(){
 const sel=(l,o)=>{const s=h('select',{},o.map(v=>h('option',{value:v[0]},v[1])));return[h('label',{},l,' ',s),s]};
 const [a,c]=sel('Course',[['','All courses'],...[...new Set(C.items.map(x=>x.code))].map(x=>[x,x])]);
 const [b,d]=sel('Difficulty',[['','Any'],['easy','Easy'],['medium','Medium'],['hard','Hard']]);
 const n=h('input',{type:'number',value:cfg().count,min:1});
 const pool=f=>shuffle(C.items.filter(x=>f(x)&&(!c.value||x.code===c.value)&&(!d.value||norm(x.f.DIFFICULTY)===d.value))).slice(0,+n.value||10);
 show(h('h1',{},'Study'),a,b,h('label',{},'Number of items ',n),btn('Start quiz',()=>start(pool(isQ)),'p'),btn('Flashcards',()=>start(pool(isCard))),btn('Review due',()=>start(pool(due))))}
function examPage(){
 if(load('exam'))return runExam();
 const codes=[...new Set(C.items.map(x=>x.code))];
 const boxes=codes.map(c=>h('input',{type:'checkbox',value:c,checked:''}));
 const num=v=>h('input',{type:'number',value:v,min:0,step:'any'});const n=num(cfg().count),m=num(cfg().mins),neg=num(0),pass=num(50);
 show(h('h1',{},'Timed examination'),codes.map((c,i)=>h('label',{},boxes[i],' '+c)),h('label',{},'Questions ',n),h('label',{},'Minutes ',m),h('label',{},'Marks deducted per wrong answer ',neg),h('label',{},'Pass mark (%) ',pass),
  btn('Start exam',()=>{const want=boxes.filter(b=>b.checked).map(b=>b.value),q=shuffle(C.items.filter(x=>auto(x)&&want.includes(x.code))).slice(0,+n.value);
   if(!q.length||!(+m.value>0))return toast('Choose a course with auto-marked questions and a duration');
   store('exam',{q:q.map(prep),a:{},flag:{},i:0,end:Date.now()+m.value*6e4,neg:+neg.value,pass:+pass.value});runExam()},'p'))}
function runExam(){
 clearInterval(tick);const e=load('exam');if(!e)return examPage();
 e.q=e.q.filter(p=>byKey(p.k));if(!e.q.length){store('exam',null);return examPage()}
 if(Date.now()>=e.end)return submit(e);
 e.i=Math.min(e.i,e.q.length-1);const p=e.q[e.i],x=byKey(p.k),clock=h('div',{class:'timer',role:'timer'});
 const time=()=>{const s=Math.max(0,Math.ceil((e.end-Date.now())/1000));clock.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;clock.classList.toggle('warn',s<=300);if(!s)submit(e)};
 const go=i=>{e.i=i;store('exam',e);runExam()};
 show(clock,card(`Question ${e.i+1} of ${e.q.length} (${+x.f.MARKS||1} marks)\n\n${text(x)}`),input(x,p,e.a[p.k],v=>{e.a[p.k]=v;store('exam',e)}),
  h('div',{},btn('Previous',()=>go(Math.max(0,e.i-1))),btn('Next',()=>go(Math.min(e.q.length-1,e.i+1))),btn(e.flag[p.k]?'Unflag':'Flag',()=>{e.flag[p.k]=!e.flag[p.k];go(e.i)}),btn('Full screen',()=>document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen())),
  h('h2',{},'Questions (✓ answered, ⚑ flagged)'),h('div',{},e.q.map((y,i)=>btn(`${i+1}${String(e.a[y.k]||'').length?' ✓':''}${e.flag[y.k]?' ⚑':''}`,()=>go(i),i===e.i?'sel':''))),
  btn('Submit exam',()=>{if(confirm('Submit your exam now?'))submit(e)},'p'));
 time();tick=setInterval(time,500)}
function submit(e){clearInterval(tick);store('exam',null);let score=0,total=0;
 const rows=e.q.map(p=>{const x=byKey(p.k),m=+x.f.MARKS||1,v=e.a[p.k],ok=grade(x,v);total+=m;if(ok)score+=m;else if(String(v||'').length)score-=e.neg;record(x,ok?2:0);return card(`${ok?'✓':'✗'} ${text(x)}\n\n${answerText(x)}`)});
 score=Math.max(0,Math.round(score*100)/100);P.exams.push({t:Date.now(),score,total});save();
 show(h('h1',{},score/total*100>=e.pass?'Passed':'Below the pass mark'),card(`${score} of ${total} marks (${pct(score,total)})`),rows)}
function data(){
 const out=h('div'),use=h('p');navigator.storage&&navigator.storage.estimate&&navigator.storage.estimate().then(s=>use.textContent=`Storage used: ${(s.usage/1048576).toFixed(2)} MB`);
 const restore=async ev=>{try{const b=JSON.parse(await ev.target.files[0].text());
  if(b.app!=='studyforge'||b.version!==1||!Array.isArray(b.content.items)||!Array.isArray(b.content.files)||!Array.isArray(b.progress.log)||!Array.isArray(b.progress.exams)||!b.progress.sr||b.content.items.some(x=>!x.key||!x.f))throw 0;
  const apply=merge=>{if(!confirm(merge?'Merge this backup into your data?':'Replace ALL current data with this backup?'))return;
   if(merge){const uniq=(a,c,id)=>[...new Map([...c,...a].map(x=>[id(x),x])).values()];const sr={...b.progress.sr};for(const k in P.sr)if(!sr[k]||P.sr[k].last>=sr[k].last)sr[k]=P.sr[k];
    const notes={...b.progress.notes,...P.notes},marks={...b.progress.marks,...P.marks},set={...b.progress.set,...P.set};C={items:uniq(C.items,b.content.items,x=>x.key),files:uniq(C.files,b.content.files,x=>x.t+x.name)};P={notes,marks,set,sr,log:uniq(P.log,b.progress.log,x=>x.t+x.k).sort((a,c)=>a.t-c.t),exams:uniq(P.exams,b.progress.exams,x=>x.t).sort((a,c)=>a.t-c.t)}}
   else{C=b.content;P=b.progress;store('exam',null)}save();toast('Backup restored');location.hash=''};
  out.replaceChildren(card(`Backup from ${b.exported}\n${b.content.items.length} items, ${b.progress.exams.length} exams`),btn('Merge',()=>apply(true),'p'),btn('Replace',()=>apply(false)))}catch{toast('That is not a valid StudyForge backup')}};
 show(h('h1',{},'Your data'),card('Everything stays on this device. Clearing browser data erases it, so export backups regularly.'),use,
  btn('Export backup',()=>download(`studyforge-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify({app:'studyforge',version:1,exported:new Date().toISOString(),content:C,progress:P})),'p'),
  h('label',{},'Restore a backup ',h('input',{type:'file',accept:'.json',onchange:restore})),out,
  btn('Switch light/dark',()=>store('light',document.documentElement.classList.toggle('light'))),
  btn('Reset application',()=>{if(confirm('Erase all courses and progress? This cannot be undone.')){C={items:[],files:[]};P={sr:{},log:[],exams:[]};store('exam',null);save();location.hash=''}}))}
const pages={'':['Home',home],library:['Library',library],study:['Study',study],exam:['Exam',examPage],import:['Import',importPage],data:['Data',data]};
function route(){clearInterval(tick);const r=location.hash.slice(1),k=pages[r]?r:'';$('nav').replaceChildren(...Object.entries(pages).map(([p,[n]])=>h('a',{href:'#'+p,class:p===k?'on':''},n)));pages[k][1]()}
(async()=>{try{const o=indexedDB.open('studyforge',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');db=await req(o);
 const s=db.transaction('kv').objectStore('kv');const [c,p]=await Promise.all([req(s.get('content')),req(s.get('progress'))]);C=c||C;P=p||P;
 if(load('light'))document.documentElement.classList.add('light');onhashchange=route;route();
 if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js')}catch(e){show(card('Could not open local storage. Try a normal (not private) window.\n'+e))}})();
