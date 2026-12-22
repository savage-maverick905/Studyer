const TYPES=['COURSE','MODULE','TOPIC','QUESTION','FLASHCARD','SUMMARY','FORMULA','PROBLEM','DEFINITION','CONCEPT','MNEMONIC','STEPS'];
const KEYS=/^(ID|TYPE|TITLE|CODE|LEVEL|SEMESTER|YEAR|DESCRIPTION|DIFFICULTY|QUESTION|OPTION_[A-H]|ANSWER|TOLERANCE|PAIRS|EXPLANATION|HINT|MARKS|KEYWORDS|SOURCE|FRONT|BACK|CONTENT|EXPRESSION|SOLUTION|TERM):[ \t]?(.*)$/;
const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
function parseTxt(text){
 const items=[],errors=[],seen=new Set();let course={TITLE:'Untitled course',CODE:'GEN'},mod='',topic='General',type=null,f={},key=null,start=0;
 text.replace(/^\uFEFF/,'').split(/\r?\n/).forEach((line,i)=>{
  const m=line.trim().match(/^\[(\/?)([A-Z]+)\]$/);
  if(!type){
   if(m&&!m[1]&&TYPES.includes(m[2])){type=m[2];f={};key=null;start=i+1}
   else if(line.trim()&&line.trim()!=='[END]')errors.push(`Line ${i+1}: text outside a block`);
   return}
  if(m&&m[1]&&m[2]===type){close();type=null;return}
  if(m&&!m[1]&&TYPES.includes(m[2])){errors.push(`Line ${start}: [${type}] was never closed`);type=m[2];f={};key=null;start=i+1;return}
  const k=line.match(KEYS);
  if(k){key=k[1];f[key]=k[2]}else if(key)f[key]+='\n'+line;
 });
 if(type)errors.push(`Line ${start}: [${type}] was never closed`);
 function close(){
  for(const k in f)f[k]=f[k].trim();
  if(type==='COURSE'){course={...f,CODE:f.CODE||f.TITLE||'GEN'};mod='';topic='General';return}
  if(type==='MODULE'){mod=f.TITLE||'';return}
  if(type==='TOPIC'){topic=f.TITLE||'General';return}
  let need=[],qt=type;
  if(type==='QUESTION'){qt=(f.TYPE||'MCQ').toUpperCase();need=['QUESTION',qt==='MATCH'?'PAIRS':'ANSWER'];
   if(!['MCQ','MSQ','TF','FILL','SHORT','ESSAY','NUMERIC','MATCH'].includes(qt))return errors.push(`Line ${start}: unknown TYPE ${qt}`)}
  else need={FLASHCARD:['FRONT','BACK'],PROBLEM:['QUESTION','ANSWER'],FORMULA:['EXPRESSION'],DEFINITION:['TERM','CONTENT']}[type]||['CONTENT'];
  const miss=need.filter(k=>!f[k]);
  if(miss.length)return errors.push(`Line ${start}: ${type} is missing ${miss.join(', ')}`);
  if(qt==='MCQ'||qt==='MSQ'){const a=f.ANSWER.toUpperCase().split(/[,\s]+/).filter(Boolean);
   if(a.some(x=>!f['OPTION_'+x])||(qt==='MCQ'&&a.length!==1))return errors.push(`Line ${start}: ANSWER does not match the options`)}
  if(qt==='TF'&&!/^(true|false)$/i.test(f.ANSWER))return errors.push(`Line ${start}: ANSWER must be True or False`);
  if(qt==='NUMERIC'&&!isFinite(Number(f.ANSWER)))return errors.push(`Line ${start}: ANSWER must be a number`);
  if(qt==='MATCH'&&f.PAIRS.split('\n').some(l=>!l.includes('=')))return errors.push(`Line ${start}: each pair needs "left = right"`);
  const k=norm(course.CODE)+'|'+type+'|'+norm([f.QUESTION,f.FRONT,f.TERM,f.TITLE,f.CONTENT,f.EXPRESSION,f.PAIRS,...Object.keys(f).filter(x=>x.startsWith('OPTION_')).map(x=>f[x])].join('|'));
  if(seen.has(k))return errors.push(`Line ${start}: duplicate skipped`);
  seen.add(k);items.push({key:k,kind:type,qt,f,course:course.TITLE||course.CODE,code:course.CODE,module:mod,topic,meta:[course.YEAR||course.LEVEL,course.SEMESTER]});
 }
 return{items,errors};
}
if(typeof module!=='undefined')module.exports={parseTxt,norm};
