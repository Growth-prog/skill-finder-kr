'use strict';
const entries=__DATA__;
const D=document,$=id=>D.getElementById(id);
const cats=['전체','전략기획','M&A','재무분석','문서 제작','학습','블로그 운영','디자인','AI 활용'];
const APP='skill-atlas-kr-v1:';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(APP+key))??fallback}catch{return fallback}};
const put=(key,value)=>{try{localStorage.setItem(APP+key,JSON.stringify(value));return true}catch{return false}};
const repos=Object.freeze([...new Set(entries.map(x=>x[10]||'anthropics/skills'))]);
const cards=entries.map(x=>{const [id,label,kinds,desc,example,edge,risk,terms,utility,novelty,repo='anthropics/skills']=x;return {id,label,kinds:kinds.split('|'),desc,example,edge,risk,terms,utility,novelty,repo}});
const known=new Set(cards.map(x=>x.id));
let data=read('stats',{}), saved=new Set((()=>{const a=read('saved',[]);return Array.isArray(a)?a.filter(x=>known.has(x)):[]})());
if(!data||typeof data!=='object')data={};
let selected='전체',bookmarks=false,disc=0,trigger=null;
const highlight=['doc-coauthoring','pdf','web-artifacts-builder','skill-creator','webapp-testing','find-skills','internal-comms'];
const queryNorm=(s)=>s.normalize('NFKC').toLocaleLowerCase('ko').replace(/[^a-z0-9가-힣]+/g,' ').trim();
const shrink=w=>w.replace(/(으로|에서|에게|하고|하는|해서|해줘|부터|까지|들을|을|를|에|용)$/u,'')||w;
const aliases=[
 [/인수|실사|m[& ]a|teaser|딜/,['m&a','인수설명서','재무제표','검토']],
 [/표.*뽑|테이블.*추출|서류에서|공시/,['표 추출','pdf']],
 [/발표|파워포인트|슬라이드|경영회의|ppt/,['ppt','경영회의']],
 [/엑셀|현금흐름|가치평가|밸류에이션|재무모델/,['xlsx','엑셀']],
 [/학습지|오답|퀴즈|플래시카드|학습.*html/,['학습','인터랙티브','html']],
 [/블로그|포스팅|썸네일/,['블로그','썸네일','디자인']],
 [/뭐.*없|모르는|발굴|추천.*스킬/,['발굴','검색']]
];
function rank(x,q){
 const raw=queryNorm(q); if(!raw)return x.utility*10+x.novelty;
 const title=queryNorm(x.id+' '+x.label), keywords=queryNorm(x.terms+' '+x.kinds.join(' ')), body=queryNorm(x.desc+' '+x.example+' '+x.edge);
 const inputs=[...new Set(raw.split(' ').map(shrink).filter(w=>w.length>1&&!['하고','만들고','만들기','싶어','추천','추천해','자료','스킬','가능','어떤'].includes(w)))];
 const extra=[...new Set(aliases.flatMap(([re,s])=>re.test(raw)?s.map(queryNorm):[]))];
 const score=(w)=>title.includes(w)?9:keywords.includes(w)?5:body.includes(w)?2:0;
 let points=inputs.reduce((s,w)=>s+score(w),0)+extra.reduce((s,w)=>s+0.5*score(w),0);
 if(raw===queryNorm(x.id))points+=60;
 if(title.includes(raw))points+=15;
 return points;
}
function el(tag,txt,cls){const n=D.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
function button(txt,fn,cls){const n=el('button',txt,cls);n.type='button';n.onclick=fn;return n}
function link(txt,url){const n=el('a',txt);n.href=url;n.target='_blank';n.rel='noopener noreferrer';return n}
function skillUrl(x){if(x.repo==='remotion-dev/skills')return 'https://www.remotion.dev/docs/ai/skills';return 'https://github.com/'+x.repo+'/tree/main/skills/'+x.id}
function directory(x){return 'https://skills.sh/'+x.repo+'/'+x.id}
function statsOf(x){return data[x.repo]||{}}
function repoCaption(x){
 const s=statsOf(x), n=Number.isInteger(s.stars)?'★ '+s.stars.toLocaleString('ko-KR'):'★ 미조회';
 return n+' · '+x.repo+(s.push?' · '+s.push.slice(0,10):'');
}
function filter(v){selected=v;render()}
function render(){
 $('filters').replaceChildren(...cats.map(c=>{const b=button(c,()=>filter(c));b.setAttribute('aria-pressed',selected===c);return b}));
 $('only').setAttribute('aria-pressed',bookmarks);
 const q=$('q').value.trim(), sort=$('sort').value;
 const list=cards.map(x=>({...x,score:rank(x,q)})).filter(x=>(selected==='전체'||x.kinds.includes(selected))&&(!bookmarks||saved.has(x.id))&&(!q||x.score>0));
 list.sort((a,b)=>{if(sort==='stars')return (statsOf(b).stars??-1)-(statsOf(a).stars??-1)||b.score-a.score;if(sort==='recent')return (statsOf(b).push??'').localeCompare(statsOf(a).push??'')||b.score-a.score;if(sort==='name')return a.id.localeCompare(b.id);return b.score-a.score});
 $('count').textContent=list.length+'개 스킬'+(q?' · ‘'+q+'’ 검색':'');
 $('empty').hidden=!!list.length;
 $('grid').replaceChildren(...list.map(x=>{
  const article=el('article',undefined,'card'), row=el('div',undefined,'row'), title=el('h3',x.label);
  const b=button(saved.has(x.id)?'★ 저장됨':'☆ 저장',()=>{if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id);put('saved',[...saved]);render();const n=[...D.querySelectorAll('button[data-save]')].find(n=>n.dataset.save===x.id);(n||$('only')).focus()},'save');
  b.dataset.save=x.id;b.setAttribute('aria-pressed',saved.has(x.id));b.setAttribute('aria-label',x.label+(saved.has(x.id)?' 저장 해제':' 저장'));
  row.append(el('span',x.kinds[0],'badge'),b);
  const more=el('div',undefined,'row');more.append(button('상세 보기',e=>open(x,e.currentTarget)),el('span','검토 후 사용','badge risk'));
  article.append(row,title,el('div',x.id,'meta'),el('p',x.desc),el('div','예시 · '+x.example,'sample'),el('div',repoCaption(x),'meta'),more);return article;
 }));
}
function open(x,from){
 trigger=from;$('detail-title').textContent=x.label;
 $('detail-kind').textContent=x.id+' / '+x.repo;
 const dl=el('dl');
 for(const [k,v] of [['적합한 업무',x.kinds.join(' · ')],['실용성 '+x.utility+'/5 · 차별성 '+x.novelty+'/5',x.edge],['업무 적용 예시',x.example],['설치 전 체크',x.risk],['환경 확인',x.repo==='anthropics/skills'?'Anthropic 예시. Claude 웹에서는 파일 제작 기능과 Skills 활성화 여부를, Claude Code에서는 공식 저장소의 설치 경로를 확인하세요. Codex에서는 SKILL.md 형식을 지원하더라도 도구·런타임 의존성을 별도로 확인해야 합니다.':'로컬 CLI 또는 해당 도구의 공식 가이드를 따르세요. 일반 Claude 웹에서 동일하게 실행된다고 가정하지 마세요.'],['인기 지표',repoCaption(x)+(statsOf(x).time?' · 조회 '+statsOf(x).time.slice(0,10):'')]])dl.append(el('dt',k),el('dd',v));
 const links=el('p',undefined,'links');links.append(link('원본·설치 안내 ↗',skillUrl(x)),link('설치 수·보안 정보 ↗',directory(x)),link('저장소 ↗','https://github.com/'+x.repo));
 $('detail-body').replaceChildren(el('p',x.desc),dl,links);$('detail').showModal();$('close').focus();
}
function discovery(){
 const x=cards.find(c=>c.id===highlight[disc%highlight.length]);
 $('discovery-text').textContent=x.label+' · '+x.example;
 $('disc-detail').onclick=e=>open(x,e.currentTarget);
}
async function refresh(){
 const missing=repos.filter(repo=>!data[repo]?.checked||Date.now()-data[repo].checked>86400000);
 if(missing.length){
  $('stats').textContent='공개 GitHub 지표 확인 중…';
  await Promise.all(missing.map(async repo=>{
   try{const res=await fetch('https://api.github.com/repos/'+repo,{signal:AbortSignal.timeout(5500),credentials:'omit',referrerPolicy:'no-referrer'});
   if(!res.ok)throw Error('GitHub');const j=await res.json();
   if(!Number.isInteger(j.stargazers_count)||typeof j.pushed_at!=='string')throw Error('shape');
   data[repo]={stars:j.stargazers_count,push:j.pushed_at,time:new Date().toISOString(),checked:Date.now()};
   }catch{data[repo]={...data[repo],checked:Date.now()}}
  }));
  put('stats',data);
 }
 const dates=repos.map(x=>data[x]?.time).filter(Boolean).sort();
 $('stats').textContent=dates.length===repos.length?'GitHub 저장소 지표 · '+dates[0].slice(0,10)+' 이후 조회':'일부 GitHub 지표를 가져오지 못했어요. 검색과 상세 보기는 정상 동작합니다.';
 render();
}
function csvField(s){return '"'+String(s).replace(/"/g,'""')+'"'}
function parseCSV(s){
 const out=[];let row=[],field='',quoted=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else quoted=false}else field+=c}
  else if(c==='"'&&!field)quoted=true;
  else if(c===','){row.push(field);field=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(field);out.push(row);row=[];field=''}
  else field+=c;
 }
 if(quoted)throw Error('닫히지 않은 따옴표');
 if(row.length||field){row.push(field);out.push(row)}
 return out;
}
$('export').onclick=()=>{
 const rows=[['id','이름','분야','저장'],...cards.map(x=>[x.id,x.label,x.kinds.join(' / '),saved.has(x.id)?'TRUE':'FALSE'])];
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csvField).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='skill-finder-saved.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2500);
};
$('import').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>200000)throw Error('파일이 200KB를 넘어요');
  const [headers,...rs]=parseCSV((await file.text()).replace(/^\uFEFF/,''));
  const i=headers.indexOf('id'),j=headers.indexOf('저장');if(i<0||j<0)throw Error('id와 저장 열이 필요해요');
  const next=new Set(saved);let matched=0;const seen=new Set();
  for(const r of rs){const id=r[i];if(!known.has(id))continue;if(seen.has(id))throw Error('같은 스킬 ID가 여러 행에 있어요');seen.add(id);const v=(r[j]||'').trim().toLowerCase();if(['true','1','예'].includes(v))next.add(id);else if(['false','0','아니요'].includes(v))next.delete(id);else throw Error('저장 값은 TRUE 또는 FALSE로 입력하세요');matched++}
  if(!matched)throw Error('일치하는 스킬 ID가 없어요');
  saved=next;const ok=put('saved',[...saved]);$('csv-message').textContent=matched+'개 스킬 상태 반영'+(ok?'':' · 이 브라우저에서는 새로고침 후 저장이 유지되지 않을 수 있어요');render();
 }catch(error){$('csv-message').textContent='가져오지 못했어요: '+error.message}
};
$('search').onsubmit=e=>{e.preventDefault();selected='전체';bookmarks=false;render();$('catalog').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
$('q').oninput=render;$('sort').onchange=render;
$('only').onclick=()=>{bookmarks=!bookmarks;if(bookmarks){selected='전체';$('q').value=''}render()};
D.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('q').value=b.dataset.q;$('search').requestSubmit()});
$('close').onclick=()=>$('detail').close();
$('detail').addEventListener('close',()=>trigger?.focus());
$('discover').onclick=()=>{disc++;discovery()};
async function discoverNew(){
 const target=$('new-candidates'), cache=read('new-candidates',null), knownFolders=new Set(cards.filter(x=>x.repo==='anthropics/skills').map(x=>x.id));
 let candidates=cache?.names;
 if(!cache?.at||Date.now()-cache.at>7*86400000){
  target.textContent='공식 저장소의 스킬 목록을 읽는 중…';
  try{
   const res=await fetch('https://api.github.com/repos/anthropics/skills/contents/skills',{signal:AbortSignal.timeout(5500),credentials:'omit',referrerPolicy:'no-referrer'});
   if(!res.ok)throw Error('GitHub');const list=await res.json();
   if(!Array.isArray(list))throw Error('shape');
   candidates=list.filter(item=>item.type==='dir'&&/^[a-z0-9-]{1,60}$/.test(item.name)).map(item=>item.name);
   put('new-candidates',{at:Date.now(),names:candidates});
  }catch{if(!Array.isArray(candidates)){target.textContent='목록을 불러오지 못했어요. 위 디렉토리 링크에서 직접 확인할 수 있어요.';return}}
 }
 const newOnes=candidates.filter(x=>!knownFolders.has(x)).slice(0,12);
 if(!newOnes.length){target.textContent='아직 등록 목록 밖의 후보가 없어요.';return}
 const ul=el('ul');for(const name of newOnes){const li=el('li');li.append(link(name+' ↗','https://github.com/anthropics/skills/tree/main/skills/'+name));ul.append(li)}
 target.replaceChildren(el('p','내 목록에 없는 Anthropic 후보입니다. 신규 출시나 보안 검토 완료를 뜻하지 않아요.'),ul);
}
$('new-toggle').ontoggle=e=>{if(e.currentTarget.open)discoverNew()};
discovery();render();refresh();
