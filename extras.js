const cfg=()=>({goal:20,count:10,mins:30,accent:'#ff8a2a',size:16,sound:false,...P.set});
function applyCfg(){const c=cfg();document.documentElement.style.setProperty('--or',c.accent);document.documentElement.style.fontSize=c.size+'px';document.body.style.fontSize='1rem'}
function beep(f){if(!cfg().sound)return;const a=beep.a||(beep.a=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.15)}
function confetti(){for(let i=0;i<60;i++){const c=h('i',{class:'confetti'});c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360},90%,60%);animation-delay:${Math.random()*.6}s`;document.body.append(c);setTimeout(()=>c.remove(),3000)}}
let shownAt=0;
const record0=record;record=function(x,q){record0(x,q);if(session&&session.lives!==undefined&&!q)session.lives--;if(!load('exam')&&shownAt&&!location.hash.startsWith('#exam')){P.log[P.log.length-1].s=Math.min(300,Math.round((Date.now()-shownAt)/1000));save()}beep(q?880:220)};
const step0=step;step=function(){const s=session;
 if(s.lives!==undefined&&s.lives<=0){store('session',null);return show(h('h1',{},'Game over'),card(`You survived ${s.right} correct answers`),btn('Play again',survival,'p'))}
 const x=s.list[s.i];store('session',x?{k:s.list.map(y=>y.key),i:s.i,right:s.right,lives:s.lives}:null);step0();shownAt=Date.now();
 if(!x){if(s.right/s.list.length>=.8)confetti();return}
 if(s.lives!==undefined)$('app').prepend(card('♥'.repeat(s.lives)));
 if(isCard(x)){const c=$('app').querySelector('progress+.card');c&&c.classList.add('flip')}
 $('app').append(tools(x))};
function resume(){const s=load('session');if(!s)return;const list=s.k.map(byKey).filter(Boolean);session={list,i:Math.min(s.i,list.length),right:s.right};if(s.lives!==undefined)session.lives=s.lives;step()}
function tools(x){P.marks=P.marks||{};P.notes=P.notes||{};const t=h('textarea',{'aria-label':'Note',placeholder:'Your note',oninput:e=>{e.target.value?P.notes[x.key]=e.target.value:delete P.notes[x.key];save()}});t.value=P.notes[x.key]||'';
 const b=btn(P.marks[x.key]?'★ Bookmarked':'☆ Bookmark',()=>{P.marks[x.key]?delete P.marks[x.key]:P.marks[x.key]=1;save();b.textContent=P.marks[x.key]?'★ Bookmarked':'☆ Bookmark'});
 return h('details',{},h('summary',{},'Note, bookmark, edit'),b,btn('Edit or report wrong answer',()=>editItem(x)),t)}
function saved(){const list=h('div');const draw=q=>{const a=C.items.filter(x=>((P.marks||{})[x.key]||(P.notes||{})[x.key])&&(text(x)+x.f.TITLE+((P.notes||{})[x.key]||'')).toLowerCase().includes(q));list.replaceChildren(...a.map(x=>card(`${(P.marks||{})[x.key]?'★ ':''}${text(x)||x.f.TITLE||x.f.TERM}\n`,tools(x))));if(!a.length)list.append(card('Nothing here yet. Bookmark or add a note while studying.'))};draw('');
 show(h('h1',{},'Notes and bookmarks'),h('input',{type:'text',placeholder:'Search','aria-label':'Search',oninput:e=>draw(e.target.value.toLowerCase())}),btn('Study bookmarks',()=>start(C.items.filter(x=>(P.marks||{})[x.key]&&(isQ(x)||isCard(x))))),list)}
const block=(k,f)=>`[${k}]\n${Object.entries(f).filter(e=>e[1]).map(([a,b])=>a+': '+b).join('\n')}\n[/${k}]`;
function editItem(x,isNew){const f={...x.f};const fields=Object.keys(f);['EXPLANATION','HINT','DIFFICULTY'].forEach(k=>{if(!isNew&&!fields.includes(k))fields.push(k)});
 show(h('h1',{},isNew?'New flashcard':'Edit item'),fields.map(k=>{const t=h('textarea',{oninput:e=>f[k]=e.target.value});t.value=f[k]||'';return h('label',{},k,t)}),
 btn('Save',()=>{const r=parseTxt(block(x.kind,f));if(!r.items.length)return toast(r.errors.join(' '));x.f=r.items[0].f;x.qt=r.items[0].qt;if(isNew){x.key=norm(x.code)+'|new|'+Date.now();C.items.push(x)}save();toast('Saved');manage()},'p'),
 btn('Cancel',manage),isNew?null:btn('Delete item',()=>{if(confirm('Delete this item?')){C.items=C.items.filter(y=>y!==x);delete P.sr[x.key];save();manage()}}))}
function manage(){const list=h('div'),codes=[...new Set(C.items.map(x=>x.code))];const sel=h('select',{'aria-label':'Course'},codes.map(c=>h('option',{value:c},c)));sel.value=codes.includes(manage.c)?manage.c:codes[0]||'';let q='';
 const draw=()=>{manage.c=sel.value;list.replaceChildren(...C.items.filter(x=>x.code===sel.value&&block(x.kind,x.f).toLowerCase().includes(q)).slice(0,100).map(x=>btn(`${x.topic}: ${(text(x)||x.f.TITLE||x.f.TERM||x.kind).slice(0,80)}`,()=>editItem(x),'opt')))};
 sel.onchange=draw;
 const rename=(prop,old)=>{const v=prompt('New name',old);if(v&&v.trim()){C.items.filter(x=>x.code===sel.value&&x[prop]===old).forEach(x=>x[prop]=v.trim());save();manage()}};
 const first=()=>C.items.find(x=>x.code===sel.value);
 show(h('h1',{},'Edit content'),codes.length?[sel,btn('Rename course',()=>rename('course',first().course)),btn('Rename a topic',()=>{const t=prompt('Which topic?',first().topic);if(t)rename('topic',t)}),btn('New flashcard',()=>{const a=first();editItem({kind:'FLASHCARD',qt:'FLASHCARD',course:a.course,code:a.code,module:a.module,topic:a.topic,f:{FRONT:'',BACK:''}},true)}),
 btn('Export this course',()=>download(sel.value+'.txt',`[COURSE]\nTITLE: ${first().course}\nCODE: ${sel.value}\n[/COURSE]\n`+C.items.filter(x=>x.code===sel.value).map(x=>`[TOPIC]\nTITLE: ${x.topic}\n[/TOPIC]\n`+block(x.kind,x.f)).join('\n'))),
 h('input',{type:'text',placeholder:'Search items','aria-label':'Search items',oninput:e=>{q=e.target.value.toLowerCase();draw()}}),list]:card('Import a course first.'));if(codes.length)draw()}
const playable=()=>C.items.filter(x=>isQ(x)||isCard(x));
const hash=s=>[...s].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
function daily(){const d=day(Date.now());start([...playable()].sort((a,b)=>hash(d+a.key)-hash(d+b.key)).slice(0,10))}
function survival(){const rank={easy:0,medium:1,hard:2};const l=shuffle(C.items.filter(auto)).sort((a,b)=>(rank[norm(a.f.DIFFICULTY)]??1)-(rank[norm(b.f.DIFFICULTY)]??1));if(!l.length)return toast('Import auto-marked questions first');session={list:l,i:0,right:0,lives:3};step()}
function bars(title,rows,max){return[h('h2',{},title),h('div',{class:'card'},rows.length?rows.map(([n,v,l])=>{const i=h('div',{class:'bar'});i.style.width=(max?v/max*100:0)+'%';return h('div',{},`${n}: ${l??v}`,i)}):'No activity yet')]}
function stats(){const L=P.log,acc=a=>a.length?Math.round(a.filter(l=>l.ok).length/a.length*100):0;
 const group=fn=>{const m={};L.forEach(l=>{const x=byKey(l.k);if(x){const k=fn(x);(m[k]=m[k]||[]).push(l)}});return Object.entries(m).map(([k,a])=>[k,acc(a),acc(a)+'% of '+a.length])};
 const days=[...Array(84)].map((_,i)=>{const d=day(Date.now()-(83-i)*864e5),n=L.filter(l=>day(l.t)===d).length,c=h('span',{title:`${d}: ${n}`});c.style.opacity=n?Math.min(1,.3+n/30):.08;return c});
 const weeks=[3,2,1,0].map(w=>{const a=L.filter(l=>Math.floor((Date.now()-l.t)/6048e5)===w);return[w?w+' weeks ago':'This week',acc(a),acc(a)+'%, '+a.length+' answers']});
 const missed={};L.filter(l=>!l.ok).forEach(l=>missed[l.k]=(missed[l.k]||0)+1);
 const secs=L.filter(l=>l.s!==undefined),total=secs.reduce((a,l)=>a+l.s,0),all=playable(),mastered=all.filter(x=>P.sr[x.key]&&P.sr[x.key].int>=7).length;
 const ready=all.length?Math.round(acc(L.slice(-100))*.6+L.reduce((s,l)=>s.add(l.k),new Set()).size/all.length*20+mastered/all.length*20):0;
 const A=[['First answer',L.length>=1],['100 answers',L.length>=100],['1,000 answers',L.length>=1000],['3-day streak',streak()>=3],['30-day streak',streak()>=30],['First exam passed',P.exams.some(e=>e.score/e.total>=.5)],['Perfect exam',P.exams.some(e=>e.score===e.total&&e.total>=10)],['50 items mastered',mastered>=50]];
 const today=L.filter(l=>day(l.t)===day(Date.now())),week=L.filter(l=>Date.now()-l.t<6048e5);
 const M=[['Daily: answer '+cfg().goal,today.length,cfg().goal],['Daily: 10 correct',today.filter(l=>l.ok).length,10],['Weekly: study 5 days',new Set(week.map(l=>day(l.t))).size,5]];
 show(h('h1',{},'Analytics'),card(`Exam readiness estimate: ${Math.min(100,ready)}%\nStudy time: ${Math.round(total/60)} min\nAverage response: ${secs.length?Math.round(total/secs.length):0} s\nMastered: ${mastered} of ${all.length}`),
 h('h2',{},'Missions'),card(M.map(([n,v,g])=>`${v>=g?'✓':'○'} ${n} (${Math.min(v,g)}/${g})`).join('\n')),
 h('h2',{},'Achievements'),card(A.map(([n,ok])=>(ok?'🏆 ':'🔒 ')+n).join('\n')),
 h('h2',{},'Last 12 weeks'),h('div',{class:'heat'},days),
 bars('Accuracy over time',weeks,100),bars('By course',group(x=>x.code),100),bars('By topic',group(x=>x.topic),100),bars('By difficulty',group(x=>x.f.DIFFICULTY||'Unrated'),100),
 bars('Exam scores',P.exams.slice(-10).map(e=>[new Date(e.t).toLocaleDateString(),e.score/e.total*100,Math.round(e.score/e.total*100)+'%']),100),
 h('h2',{},'Most missed'),card(Object.entries(missed).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>byKey(k)?`${n}× ${text(byKey(k))}`:'').join('\n')||'None yet'))}
function settings(){const c=cfg(),field=(k,l,type)=>{const i=h('input',{type,onchange:e=>{P.set={...P.set,[k]:type==='checkbox'?e.target.checked:type==='number'?Math.max(1,+e.target.value):e.target.value};save();applyCfg()}});type==='checkbox'?i.checked=c[k]:i.value=c[k];return h('label',{},l+' ',i)};
 show(h('h1',{},'Settings'),field('goal','Daily goal','number'),field('count','Default question count','number'),field('mins','Default exam minutes','number'),field('size','Font size','number'),field('accent','Accent colour','color'),field('sound','Sounds','checkbox'),
 btn('Switch light/dark',()=>store('light',document.documentElement.classList.toggle('light'))),card(navigator.onLine?'You are online':'You are offline. The app still works.'))}
const home0=home;home=function(){home0();$('app').children[0].after(h('div',{},load('session')?btn('Resume session',resume,'p'):null,btn('Daily challenge',daily),btn('Survival mode',survival)))};
Object.assign(pages,{'':['Home',()=>home()],saved:['Saved',saved],edit:['Edit',manage],stats:['Analytics',stats],settings:['Settings',settings]});
const route0=route;route=function(){applyCfg();route0()};
