const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'), script=html.match(/<script>([\s\S]+)<\/script>/)[1];
const output=()=>({children:[],dataset:{},value:'',textContent:'',setAttribute(k,v){this[k]=v},replaceChildren(...c){this.children=c},append(...c){this.children.push(...c)},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false}});
const ids=new Map(), mem=new Map(), calls=[]; const node=id=>ids.get(id)??(ids.set(id,output()),ids.get(id));
const ctx={document:{getElementById:node,createElement:output,querySelectorAll:()=>[]},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},fetch:async url=>{calls.push(url);const isDir=url.includes('/contents/');return {ok:true,json:async()=>isDir?[{type:'dir',name:'xlsx'},{type:'dir',name:'example-extra'},{type:'dir',name:'../no'}]:{stargazers_count:120,pushed_at:'2026-12-21T00:00:00Z'}}},AbortSignal,Date,matchMedia:()=>({matches:true}),console};
vm.createContext(ctx);vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx);
node('sort').value='fit';
assert.equal(node('grid').children.length,16);
for(const [query,id] of [['경영회의 PPT 만들기','pptx'],['엑셀로 운전자본 재무모델','xlsx'],['find-skills','find-skills'],['인터랙티브 HTML 학습지 만들기','frontend-design']]){
  node('q').value=query;run('render()');assert.equal(node('grid').children[0].children[2].textContent,id,query);
}
node('q').value='zzzzzzzz';run('render()');assert.equal(node('empty').hidden,false);
node('q').value='';run("filter('M&A')");assert.ok(node('grid').children.length>0&&node('grid').children.length<16);
run("filter('전체');saved.add('xlsx');bookmarks=true;render()");assert.equal(node('grid').children[0].children[2].textContent,'xlsx');
run("open(cards[0])");assert.equal(node('detail').open,true);
assert.equal(run("parseCSV('id,저장\\r\\nxlsx,TRUE')[1][1]"),'TRUE');
setImmediate(async()=>{
 assert.equal(calls.length,3);
 await run('refresh()');assert.equal(calls.length,3);
 await run('discoverNew()');
 assert.equal(calls.length,4);assert.equal(node('new-candidates').children[1].children.length,1);
 node('import').onchange({target:{files:[{size:32,text:async()=>'id,저장\npptx,TRUE\nxlsx,FALSE'}]}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(run("saved.has('pptx')&&!saved.has('xlsx')"),true);
 console.log('PASS: search, category, empty state, bookmarks, detail, CSV round trip input, metric cache, discovery allowlist.');
});
