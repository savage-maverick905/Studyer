const uniqv=a=>[...new Set(a)];
function select(opts,val){const s=h('select',{},opts.map(o=>h('option',{value:o},o||'Any')));s.value=val||'';return s}
function builder(){
 if(load('exam'))return runExam();
 P.presets=P.presets||{};
 const codes=uniqv(C.items.map(x=>x.code)),topicsAll=uniqv(C.items.filter(auto).map(x=>x.code+': '+x.topic));
 const checks=a=>a.map(v=>{const i=h('input',{type:'checkbox'});i.checked=true;i.value=v;return i});
 const cb=checks(codes),tb=checks(topicsAll),qt=checks(uniqv(C.items.filter(auto).map(x=>x.qt)));
 const num=v=>h('input',{type:'number',value:v,min:0,step:'any'});
 const f={n:num(cfg().count),mins:num(cfg().mins),neg:num(0),pass:num(50),easy:num(0),medium:num(0),hard:num(0)};
 const pick=select(['','Include missed first','Include unseen only']),rnd=checks(['random'])[0];
 const list=(t,a)=>h('details',{},h('summary',{},t),a.map(i=>h('label',{},i,' '+i.value)));
 const vals=b=>b.filter(i=>i.checked).map(i=>i.value);
 const read=()=>({c:vals(cb),t:vals(tb),q:vals(qt),pick:pick.value,rnd:rnd.checked,...Object.fromEntries(Object.entries(f).map(([k,i])=>[k,+i.value]))});
 const saved=select(['',...Object.keys(P.presets)]);
 saved.onchange=()=>{const s=P.presets[saved.value];if(!s)return;[[cb,s.c],[tb,s.t],[qt,s.q]].forEach(([b,v])=>b.forEach(i=>i.checked=v.includes(i.value)));pick.value=s.pick;rnd.checked=s.rnd;for(const k in f)f[k].value=s[k]};
 const go=()=>{const s=read();let pool=C.items.filter(x=>auto(x)&&s.c.includes(x.code)&&s.t.includes(x.code+': '+x.topic)&&s.q.includes(x.qt));
  if(s.pick==='Include unseen only')pool=pool.filter(x=>!P.sr[x.key]);
  if(s.rnd)pool=shuffle(pool);
  if(s.pick==='Include missed first')pool.sort((a,b)=>!!(P.sr[b.key]||{}).bad-!!(P.sr[a.key]||{}).bad);
  let q=[];if(s.easy+s.medium+s.hard)['easy','medium','hard'].forEach(d=>q.push(...pool.filter(x=>norm(x.f.DIFFICULTY)===d).slice(0,s[d])));else q=pool.slice(0,s.n);
  if(!q.length||!(s.mins>0))return toast('No questions match, or the duration is zero');
  if(s.rnd)q=shuffle(q);
  store('exam',{q:q.map(prep),a:{},flag:{},i:0,end:Date.now()+s.mins*6e4,neg:s.neg,pass:s.pass});runExam()};
 const lab={n:'Questions',mins:'Minutes',neg:'Negative marks per wrong answer',pass:'Pass mark (%)',easy:'Easy questions',medium:'Medium questions',hard:'Hard questions'};
 show(h('h1',{},'Exam builder'),h('label',{},'Saved setup ',saved),list('Courses',cb),list('Topics',tb),list('Question types',qt),
  card('Set easy, medium or hard above 0 to choose a difficulty mix. It replaces the question count.'),Object.entries(f).map(([k,i])=>h('label',{},lab[k]+' ',i)),h('label',{},'Previous performance ',pick),h('label',{},rnd,' Randomise questions'),
  btn('Start exam',go,'p'),btn('Save setup',()=>{const n=prompt('Name this setup');if(n){P.presets[n]=read();save();toast('Saved')}}))}
function shelf(){
 const codes=uniqv(C.items.map(x=>x.code)),out=h('div'),q=h('input',{type:'text',placeholder:'Search','aria-label':'Search'}),sort=select(['Name','Most items','Lowest mastery'],'Name');
 const info=c=>{const a=C.items.filter(x=>x.code===c),p=a.filter(x=>isQ(x)||isCard(x)),m=p.filter(x=>P.sr[x.key]&&P.sr[x.key].int>=7).length;return{c,a,p,m:p.length?m/p.length:0,name:a[0].course,group:(a[0].meta||[]).filter(Boolean).join(', ')||'Other courses'}};
 const draw=()=>{const l=codes.map(info).filter(i=>(i.c+i.name+i.a.map(x=>x.topic)).toLowerCase().includes(q.value.toLowerCase()));
  l.sort((a,b)=>sort.value==='Name'?a.name.localeCompare(b.name):sort.value==='Most items'?b.a.length-a.a.length:a.m-b.m);
  out.replaceChildren(...uniqv(l.map(i=>i.group)).sort().flatMap(g=>[h('h2',{},g),h('div',{class:shelf.grid?'grid':''},l.filter(i=>i.group===g).map(i=>card(`${i.name} (${i.c})\n${i.p.length} items, ${Math.round(i.m*100)}% mastered\n`,
   btn('Study',()=>start(shuffle(i.p).slice(0,cfg().count)),'p'),btn('Lessons',()=>show(h('h1',{},i.name),i.a.filter(x=>!isQ(x)&&!isCard(x)).map(x=>card(`${x.topic}\n${x.f.TITLE||x.f.TERM||''}\n${x.f.EXPRESSION||''}\n${x.f.CONTENT||x.f.EXPLANATION||''}`)),btn('Back',shelf))),
   btn('Delete',()=>{if(confirm('Delete this course and its progress?')){i.a.forEach(x=>delete P.sr[x.key]);C.items=C.items.filter(x=>x.code!==i.c);save();shelf()}}))))]))};
 q.oninput=sort.onchange=draw;draw();show(h('h1',{},'Course library'),q,sort,btn('Grid or list',()=>{shelf.grid=!shelf.grid;draw()}),codes.length?out:card('No courses yet. Open Import to add one.'))}
function review(){const d=C.items.filter(due),soon=C.items.filter(x=>P.sr[x.key]&&!due(x)&&P.sr[x.key].due<Date.now()+6048e5),cards=C.items.filter(isCard);
 show(h('h1',{},'Review centre'),card(`${d.length} due now\n${soon.length} more in the next 7 days`),btn('Review due',()=>start(shuffle(d)),'p'),btn('Missed flashcards',()=>start(cards.filter(x=>(P.sr[x.key]||{}).bad))),btn('Shuffle all flashcards',()=>start(shuffle(cards))),d.slice(0,30).map(x=>card(text(x))))}
Object.assign(pages,{library:['Library',shelf],exam:['Exam',builder],review:['Review',review]});
const settings0=settings;pages.settings=['Settings',()=>{settings0();[['easy','Easy interval multiplier',2.5],['hard','Hard interval multiplier',1.4]].forEach(([k,l,v])=>$('app').append(h('label',{},l+' ',h('input',{type:'number',step:'0.1',min:1,value:cfg()[k]||v,onchange:e=>{P.set={...P.set,[k]:Math.max(1,+e.target.value)};save()}}))))}];
function pretty(s){const sup='⁰¹²³⁴⁵⁶⁷⁸⁹';return s.replace(/\^(\d+)/g,(m,d)=>[...d].map(c=>sup[c]).join('')).replace(/sqrt\(/g,'√(').replace(/\\(pi|theta|alpha|beta|Delta)\b/g,(m,n)=>({pi:'π',theta:'θ',alpha:'α',beta:'β',Delta:'Δ'})[n])}
