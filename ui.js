const P_={home:'M3 11l9-8 9 8M5 10v10h14V10',library:'M4 4h6v16H4zM14 4h6v16h-6z',study:'M13 2L4 14h7l-1 8 9-12h-7z',exam:'M12 8v5l3 2M12 21a8 8 0 100-16 8 8 0 000 16zM9 2h6',more:'M4 6h16M4 12h16M4 18h16',review:'M20 11a8 8 0 10-2 6M20 5v6h-6',saved:'M6 3h12v18l-6-4-6 4z',edit:'M4 20h4L19 9l-4-4L4 16z',stats:'M5 20v-8M12 20V4M19 20v-11',import:'M12 3v12M7 10l5 5 5-5M4 21h16',data:'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6',settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6'};
function icon(n){const d=document.createElement('span');d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P_[n]}"/></svg>`;return d.firstChild}
const focusMode=on=>document.body.classList.toggle('focus',on);
function leave(){clearInterval(tick);focusMode(false);history.replaceState(null,'','#');route()}
const route1=route;route=function(){focusMode(false);route1();const k=location.hash.slice(1),cur=pages[k]?k:'',main=['','library','study'],nav=$('nav');
 document.getElementById('sheet')?.remove();
 const link=(p,label)=>h('a',{href:'#'+p,class:p===cur?'on':'','aria-label':pages[p][0],onclick:()=>document.getElementById('sheet')?.remove()},icon(p||'home'),label?h('span',{},pages[p][0]):null);
 const more=btn('',()=>{const old=document.getElementById('sheet');if(old)return old.remove();
  const sh=h('div',{id:'sheet',onclick:e=>{if(e.target===sh)sh.remove()}},h('div',{},Object.keys(pages).filter(p=>!main.includes(p)).map(p=>link(p,true))));document.body.append(sh)},main.includes(cur)?'':'on');
 more.setAttribute('aria-label','More');more.append(icon('more'));nav.replaceChildren(...main.map(p=>link(p)),more)};
home=function(){focusMode(false);
 const L=P.log,ok=L.filter(l=>l.ok).length,today=L.filter(l=>day(l.t)===day(Date.now())).length,d=C.items.filter(due),s=load('session'),g=cfg().goal;
 const hero=!C.items.length?['Add your first course','Import a .txt file to begin.','Import materials',()=>location.hash='import']:s?['Pick up where you left off',`Item ${s.i+1} of ${s.k.length}`,'Resume',resume]:d.length?['Time to review',`${d.length} items are due`,'Start review',()=>start(shuffle(d))]:['Ready to study?',`${today} of ${g} done today`,'Quick study',()=>start(shuffle(playable()).slice(0,cfg().count))];
 const tile=(i,t,f)=>h('button',{onclick:f},icon(i),t),stat=(v,l)=>card(h('b',{class:'n'},String(v)),l);
 const week=[6,5,4,3,2,1,0].map(i=>{const x=day(Date.now()-i*864e5);return[x.slice(0,3),L.filter(l=>day(l.t)===x).length]}),max=Math.max(1,...week.map(w=>w[1]));
 const t=topics().slice(0,3);
 show(h('div',{class:'hero'},h('h1',{},hero[0]),h('p',{},hero[1]),h('progress',{max:g,value:Math.min(today,g),'aria-label':'Daily goal'}),btn(hero[2],hero[3],'p')),
  h('h2',{},'Practise'),h('div',{class:'tiles'},tile('exam','Timed exam',()=>location.hash='exam'),tile('exam','Daily challenge',daily),tile('study','Survival',survival),tile('review','Review',()=>location.hash='review')),
  h('h2',{},'Progress'),h('div',{class:'grid'},stat(streak(),'Day streak'),stat(ok*10,'XP, level '+(1+Math.floor(ok/50))),stat(pct(ok,L.length),'Accuracy'),stat(d.length,'Reviews due')),
  h('h2',{},'This week'),card(h('div',{class:'week'},week.map(([n,v])=>{const i=h('i');i.style.height=v/max*80+'px';return h('div',{},i,n)}))),
  t.length?[h('h2',{},'Needs work'),card(t.map(([n,[a,b]])=>`${n}: ${pct(a,b)}`).join('\n'))]:[])};
const step1=step;step=function(){step1();focusMode(true);$('app').prepend(btn('✕ Exit',leave))};
const run1=runExam;runExam=function(){run1();const t=$('app').querySelector('.timer');if(!t||!load('exam'))return;focusMode(true);const heads=$('app').querySelectorAll(':scope>h2');heads.length&&heads[heads.length-1].nextElementSibling.classList.add('palette');$('app').prepend(btn('✕ Leave (timer keeps running)',leave))};
const submit1=submit;submit=function(e){submit1(e);focusMode(true);$('app').prepend(btn('Done',leave,'p'))};
const imp=pages.import[1];pages.import[1]=()=>{imp();const c=$('app').lastElementChild;const d=h('details',{},h('summary',{},'Show the AI prompt'));c.replaceWith(d);d.append(c)};
