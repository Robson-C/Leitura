// Verificações sem dependências. O DOM simulado não substitui uma revisão visual.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname,'..');
const chapterSource = fs.readFileSync(path.join(root,'chapters.js'),'utf8');
const appSource = fs.readFileSync(path.join(root,'app.js'),'utf8');
function boot(saved, failStorage = false, hash = '', width = 1280, options = {}) {
  const nodes = new Map(), listeners = {}, documentListeners = {}, frames = [];
  class Element {
    constructor(tag = 'div') { this.tagName = tag; this.children=[]; this.attributes={}; this.dataset={}; this.handlers={}; this.hidden=false; this.style={setProperty(name,value){this[name]=value;}}; this.classes=new Set(); this.classList={add: name=>this.classes.add(name),toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name),contains:name=>this.classes.has(name)}; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children=children; }
    setAttribute(name,value) { this.attributes[name]=value; }
    removeAttribute(name) { delete this.attributes[name]; }
    addEventListener(name,handler) { this.handlers[name]=handler; }
    focus() { this.focused=true; }
    getBoundingClientRect() { return {top: 200-browser.scrollY,bottom: 8200-browser.scrollY}; }
    click() { this.handlers.click?.({preventDefault(){}}); }
  }
  const descendants = node => node.children.flatMap(child => [child,...(child.children ? descendants(child) : [])]);
  const get = id => { if(!nodes.has(id)) nodes.set(id,new Element()); return nodes.get(id); };
  const themes = ['light','sepia','dark'].map(theme=>{const e=new Element('button');e.dataset.themeChoice=theme;return e;});
  let persisted = saved;
  const browser = {scrollY:0,innerWidth:width,innerHeight:900,scrollCalls:0,scrollTo(x,y){this.scrollCalls++;this.scrollY=y;},addEventListener(name,fn){listeners[name]=fn;}};
  const location={hash,search:options.search || ''};
  const stores=options.stores || {};
  if(saved) stores['entrelinhas.reading.v1']=saved;
  const context = {
    window:browser,location,URLSearchParams,
    document:{getElementById:get,createElement:tag=>new Element(tag),createDocumentFragment:()=>new Element('fragment'),createTextNode:text=>({textContent:text}),body:get('body'),documentElement:get('html'),querySelectorAll:selector=>selector==='[data-theme-choice]'?themes:descendants(get('chapter-list')).filter(node=>node.className==='chapter-link'),addEventListener(name,fn){documentListeners[name]=fn;}},
    localStorage:{getItem(key){if(failStorage)throw Error('blocked');return options.catalog ? stores[key] || null : persisted||null;},setItem(key,value){if(failStorage)throw Error('blocked');stores[key]=value;persisted=value;}},
    requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>{context.timer=fn;return 1;},clearTimeout(){context.timer=null;}
  };
  vm.createContext(context); vm.runInContext(chapterSource,context);
  if(options.catalog){
    vm.runInContext(fs.readFileSync(path.join(root,'historias/almighty-game-designer/chapters.js'),'utf8'),context);
    for(const part of fs.readdirSync(path.join(root,'historias/almighty-game-designer')).filter(name=>/^chapters-\d+\.js$/.test(name)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))) vm.runInContext(fs.readFileSync(path.join(root,'historias/almighty-game-designer',part),'utf8'),context);
    if(options.gameDesignerChapters) browser.GAME_DESIGNER_CHAPTERS=options.gameDesignerChapters;
    vm.runInContext(fs.readFileSync(path.join(root,'historias/iron-dynasty/chapters.js'),'utf8'),context);
    for(const part of fs.readdirSync(path.join(root,'historias/iron-dynasty')).filter(name=>/^chapters-\d+\.js$/.test(name)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]))) vm.runInContext(fs.readFileSync(path.join(root,'historias/iron-dynasty',part),'utf8'),context);
    vm.runInContext(fs.readFileSync(path.join(root,'books.js'),'utf8'),context);
    vm.runInContext(fs.readFileSync(path.join(root,'catalog.js'),'utf8'),context);
  }
  vm.runInContext(appSource,context);
  const flush=()=>{while(frames.length)frames.shift()();};flush();
  return {get,themes,browser,location,listeners,documentListeners,context,flush,stores,saved:()=>JSON.parse(persisted),changeHash(value){location.hash=value;listeners.hashchange();flush();}};
}
const app=boot();
const expectedIds=Array.from({length:203},(_,i)=>290+i).filter(id=>![355,358,369,416,461,470].includes(id)).map(id=>id<=354?id-11:id===356?344:id===357?345:id===359?346:id>=360&&id<=368?id-13:id===370?356:id>=371&&id<=415?id-14:id===417?402:id>=418&&id<=460?id-15:id===462?446:id>=463&&id<=469?id-16:id>=471?id-17:id).concat(Array.from({length:325},(_,i)=>476+i));
assert.deepEqual(Array.from(app.browser.READING_CHAPTERS,c=>c.id),expectedIds);
for(const c of app.browser.READING_CHAPTERS){assert(c.body.length>4000,`Capítulo ${c.id} vazio ou truncado`);assert.equal((c.body.replace(/^\*\*\*$/gm,'').match(/\*/g)||[]).length%2,0);}
assert.equal(app.get('chapter-list').children.length,6);
assert.equal(app.context.document.querySelectorAll('.chapter-link').length,522);
assert.equal(app.get('chapter-title').textContent,'Encontro com Li Shimin');
assert.equal(app.get('previous').disabled,true);
assert.equal(app.get('next').disabled,false);
app.browser.scrollTo(0,3500);app.listeners.scroll();app.context.timer();
const middle=app.saved().positions[279];assert(middle>.4&&middle<.6);
app.get('next').click();assert.equal(app.location.hash,'capitulo-280');app.changeHash('#capitulo-280');
assert.equal(app.get('chapter-number').textContent,'CAPÍTULO 280');
app.changeHash('#capitulo-279');assert(Math.abs(app.browser.scrollY-3500)<1);
app.get('theme').value='dark';app.get('theme').handlers.change();app.flush();assert.equal(app.get('body').dataset.theme,'dark');
for(let i=0;i<6;i++){app.get('font-increase').click();app.flush();}
assert.equal(app.saved().settings.fontSize,26);
assert.equal(app.saved().settings.theme,'dark');
const resumed=boot(JSON.stringify(app.saved()));assert.equal(resumed.get('body').dataset.theme,'dark');assert.equal(resumed.browser.scrollY,3500);
app.changeHash('#capitulo-285');assert.equal(app.get('next').disabled,false);
app.get('next').click();app.changeHash('#capitulo-286');assert.equal(app.get('chapter-title').textContent,'A carta de Lu Li');
for (const id of expectedIds.filter(id=>id>=286)) {
 app.changeHash('#capitulo-'+id);
 const filename=fs.readdirSync(path.join(root,'capitulos')).find(name=>name.startsWith(id+' - '));
 assert(filename,'TXT ausente: '+id);
 const txt=fs.readFileSync(path.join(root,'capitulos',filename),'utf8');
 const lines=txt.replace(/\r\n/g,'\n').split('\n');
 const body=lines.slice(/^(Pedido do autor:|Nota do título original:)/.test(lines[1]) ? 3 : 2).join('\n').trim();
 assert.equal(app.browser.READING_CHAPTERS.find(c=>c.id===id).body,body);
 assert(!txt.includes('�'));
}
assert.equal(app.get('next').disabled,true);assert.equal(app.get('previous').disabled,false);
app.changeHash('#capitulo-288');assert.equal(app.get('next').disabled,false);
for(const id of expectedIds.filter(id=>id>=289)) {
 app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);
 app.changeHash('#capitulo-'+id);assert.equal(app.get('chapter-number').textContent,'CAPÍTULO '+id);
}
assert.equal(app.get('next').disabled,true);
assert.equal(app.get('chapter-content').children.some(node=>node.className==='author-note'),false);
app.changeHash('#capitulo-309');
assert.equal(app.get('chapter-content').children.some(node=>node.className==='author-note'),false);
assert(app.browser.READING_CHAPTERS.find(c=>c.id===309).body.startsWith('Em uma cafeteria'));
app.changeHash('#capitulo-466');
app.get('previous').click();assert.equal(app.location.hash,'capitulo-465');app.changeHash('#capitulo-465');


for(const id of Array.from({length:35},(_,i)=>411+i).filter(n=>n!==416).map(n=>n<=415?n-14:n===417?402:n-15)) {
 const file=fs.readdirSync(path.join(root,'capitulos')).find(name=>name.startsWith(id+' - '));
 const note=fs.readFileSync(path.join(root,'capitulos',file),'utf8').replace(/\r\n/g,'\n').split('\n')[1];
 app.changeHash('#capitulo-'+id);
 assert.equal(app.get('chapter-content').children.find(node=>node.className==='author-note').textContent,note);
}
for (const id of [371,372,374]) {
 app.changeHash('#capitulo-'+id);
 const note=app.get('chapter-content').children.find(node=>node.className==='author-note');
 assert.equal(note.textContent,'Nota do título original: Feliz Ano-Novo!');
 assert(!app.browser.READING_CHAPTERS.find(c=>c.id===id).body.startsWith('Nota do título original:'));
}
app.changeHash('#capitulo-999');assert.equal(app.get('chapter-number').textContent,'CAPÍTULO 279');
app.get('reset-settings').click();app.flush();assert.equal(app.get('body').dataset.theme,'sepia');assert.equal(app.saved().settings.fontSize,20);
for(let i=0;i<30;i++){app.get('font-increase').click();app.flush();}assert.equal(app.saved().settings.fontSize,30);assert.equal(app.get('font-increase').disabled,true);
for(let i=0;i<30;i++){app.get('font-decrease').click();app.flush();}assert.equal(app.saved().settings.fontSize,16);assert.equal(app.get('font-decrease').disabled,true);
app.get('line-height').value='2.2';app.get('line-height').handlers.change();app.flush();assert.equal(app.saved().settings.lineHeight,2.2);
app.get('text-width').value='880';app.get('text-width').handlers.change();app.flush();assert.equal(app.saved().settings.width,880);
// Extra ampla conserva progresso, tamanho da fonte e preferencia ao reabrir.
const extraWide=boot();extraWide.browser.scrollTo(0,3500);extraWide.listeners.scroll();extraWide.context.timer();
const extraWideRatio=extraWide.saved().positions[279];
const extraWideFont=extraWide.saved().settings.fontSize;
extraWide.get('text-width').value='1360';extraWide.get('text-width').handlers.change();extraWide.flush();
assert.equal(extraWide.saved().settings.width,1360);
assert.equal(extraWide.context.document.documentElement.style['--text-width'],'1360px');
assert.equal(extraWide.saved().positions[279],extraWideRatio);
assert.equal(extraWide.saved().settings.fontSize,extraWideFont);
const extraWideResume=boot(JSON.stringify(extraWide.saved()));
assert.equal(extraWideResume.saved().settings.width,1360);
assert.equal(extraWideResume.get('text-width').value,1360);
assert.equal(extraWideResume.saved().positions[279],extraWideRatio);
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<option value="1360">Extra ampla</option>'));
extraWideResume.get('reset-settings').click();extraWideResume.flush();assert.equal(extraWideResume.saved().settings.width,720);
assert.equal(app.get('reading-progress').attributes['aria-valuenow'],String(Math.round(app.saved().positions[279]*100)));
assert.match(app.get('header-title').textContent,/279/);
assert.equal(app.get('index-toggle').attributes['aria-expanded'],'true');
const beforeToggle=app.browser.scrollY;
app.get('index-toggle').click();app.flush();assert.equal(app.get('body').classList.contains('sidebar-hidden'),true);assert.equal(app.saved().sidebarVisible,false);assert.equal(app.browser.scrollY,beforeToggle);
const hiddenResume=boot(JSON.stringify(app.saved()));assert.equal(hiddenResume.get('index-toggle').attributes['aria-expanded'],'false');assert.equal(hiddenResume.get('body').classList.contains('sidebar-hidden'),true);
hiddenResume.changeHash('#capitulo-280');assert.equal(hiddenResume.saved().sidebarVisible,false);
app.get('index-toggle').click();app.flush();assert.equal(app.saved().sidebarVisible,true);assert.equal(app.get('index-toggle').attributes['aria-expanded'],'true');
const mobile=boot(JSON.stringify(app.saved()),false,'',390);assert.equal(mobile.get('index-toggle').attributes['aria-expanded'],'false');
mobile.get('index-toggle').click();mobile.flush();assert.equal(mobile.get('library').classList.contains('open'),true);assert.equal(mobile.saved().sidebarVisible,true);
mobile.changeHash('#capitulo-280');assert.equal(mobile.get('library').classList.contains('open'),false);assert.equal(mobile.saved().sidebarVisible,true);
mobile.get('index-toggle').click();mobile.flush();mobile.get('index-close').click();mobile.flush();assert.equal(mobile.get('library').classList.contains('open'),false);
mobile.browser.innerWidth=1280;mobile.listeners.resize();assert.equal(mobile.get('index-toggle').attributes['aria-expanded'],'true');
// Abrir/cancelar seletores e repetir o mesmo valor não deve solicitar rolagem.
const stationary=boot();stationary.browser.scrollTo(0,3500);stationary.listeners.scroll();stationary.context.timer();
const stationaryCalls=stationary.browser.scrollCalls;
for(let i=0;i<12;i++) {
 for(const id of ['line-height','text-width','theme']) {
  stationary.get(id).click();
  stationary.get(id).handlers.change(); // Valor atual reapresentado pelo controle.
  stationary.documentListeners.click({target:{closest:()=>false}});
  stationary.documentListeners.keydown({key:'Escape'});
  stationary.flush();
 }
}
assert.equal(stationary.browser.scrollCalls,stationaryCalls);
assert.equal(stationary.browser.scrollY,3500);
assert.equal(stationary.saved().sidebarVisible,true);
stationary.get('index-toggle').click();stationary.flush();
const closedCalls=stationary.browser.scrollCalls;
stationary.documentListeners.keydown({key:'Escape'});stationary.flush();
assert.equal(stationary.browser.scrollCalls,closedCalls);
const mobileEscape=boot(null,false,'',390);
mobileEscape.documentListeners.keydown({key:'Escape'});mobileEscape.flush();
const mobileClosedCalls=mobileEscape.browser.scrollCalls;
mobileEscape.documentListeners.keydown({key:'Escape'});mobileEscape.flush();assert.equal(mobileEscape.browser.scrollCalls,mobileClosedCalls);
mobileEscape.get('index-toggle').click();mobileEscape.flush();
mobileEscape.documentListeners.keydown({key:'Escape'});mobileEscape.flush();assert.equal(mobileEscape.get('library').classList.contains('open'),false);
assert(!/scroll-padding(?:-top)?\s*:/.test(fs.readFileSync(path.join(root,'styles.css'),'utf8')));
const blocked=boot(null,true);assert.equal(blocked.get('chapter-number').textContent,'CAPÍTULO 279');assert.match(blocked.get('save-status').textContent,/indisponível/);
assert.equal(boot('{broken').get('chapter-number').textContent,'CAPÍTULO 279');
const invalid=boot(JSON.stringify({settings:{fontSize:999,theme:'invalid',width:5},positions:{279:-20}}));assert.equal(invalid.saved().settings.fontSize,20);assert.equal(invalid.browser.scrollY,0);
// O painel começa recolhido e preserva a posição e preferências ao alternar.
const appearance=boot(null,false,'',390);
assert.equal(appearance.get('appearance-panel').hidden,true);
const appearanceHeight=()=>appearance.get('appearance-panel').hidden?56:160;
appearance.get('topbar').getBoundingClientRect=()=>({height:appearanceHeight()});
appearance.get('reader').getBoundingClientRect=()=>({top:200+appearanceHeight()-56-appearance.browser.scrollY,bottom:8200+appearanceHeight()-56-appearance.browser.scrollY});
appearance.browser.scrollTo(0,3500);appearance.listeners.scroll();appearance.context.timer();
const appearanceRatio=appearance.saved().positions[279];
for(let i=0;i<3;i++) {
 appearance.get('appearance-toggle').click();appearance.flush();
 assert.equal(appearance.get('appearance-panel').hidden,false);
 assert.equal(appearance.get('appearance-toggle').attributes['aria-expanded'],'true');
 assert.equal(appearance.context.document.documentElement.style['--header-height'],'160px');
 assert(Math.abs(appearance.saved().positions[279]-appearanceRatio)<0.00001);
 appearance.get('appearance-toggle').click();appearance.flush();
 assert.equal(appearance.get('appearance-panel').hidden,true);
 assert.equal(appearance.get('appearance-toggle').attributes['aria-expanded'],'false');
 assert.equal(appearance.context.document.documentElement.style['--header-height'],'56px');
 assert(Math.abs(appearance.browser.scrollY-3500)<1);
}
appearance.get('appearance-toggle').click();appearance.flush();
appearance.get('theme').value='dark';appearance.get('theme').handlers.change();appearance.flush();
assert.equal(appearance.saved().settings.theme,'dark');
assert.equal(boot(JSON.stringify(appearance.saved())).get('appearance-panel').hidden,true);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(html.includes('522 capítulos disponíveis'));
assert.equal((html.match(/id="index-toggle"/g)||[]).length,1);
assert(html.indexOf('id="index-toggle"')<html.indexOf('id="header-title"'));
assert(html.indexOf('id="header-title"')<html.indexOf('id="appearance-toggle"'));
const header=html.slice(html.indexOf('<header class="topbar"'),html.indexOf('</header>',html.indexOf('<header class="topbar"')));
for(const id of ['font-decrease','font-increase','theme','line-height','text-width','reset-settings','reading-progress']) assert(header.includes('id="'+id+'"'),id+' deve estar no cabeçalho');
assert(!html.includes('id="settings"'));assert(!html.includes('class="reading-bar"'));
for(const match of appSource.matchAll(/\$\('([^']+)'\)/g)) assert(html.includes('id="'+match[1]+'"'),'ID ausente: '+match[1]);
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){assert(!/^(https?:)?\/\//.test(match[1]),'Recurso externo');assert(fs.existsSync(path.join(root,match[1])));}
assert(!/\bfetch\s*\(|XMLHttpRequest|@import|https?:\/\//.test(appSource+chapterSource+fs.readFileSync(path.join(root,'styles.css'),'utf8')));


for(let id=431;id<=440;id++){
 app.changeHash("#capitulo-"+id);
 const chapter=app.browser.READING_CHAPTERS.find(c=>c.id===id);
 const file=fs.readdirSync(path.join(root,"capitulos")).find(n=>n.startsWith(id+" - "));
 const lines=fs.readFileSync(path.join(root,"capitulos",file),"utf8").replace(/\r\n/g,"\n").split("\n");
 assert.equal(chapter.title,lines[0].replace(/^Capítulo \d+ — /,""));
 const note=app.get("chapter-content").children.find(n=>n.className==="author-note");
 if(id===435){assert.equal(chapter.authorNote,false);assert.equal(note,undefined);}
 else assert.equal(note.textContent,lines[1]);
}

for(const id of expectedIds.filter(id=>id>=441)){
 app.changeHash("#capitulo-"+id);
 const chapter=app.browser.READING_CHAPTERS.find(c=>c.id===id);
 const file=fs.readdirSync(path.join(root,"capitulos")).find(n=>n.startsWith(id+" - "));
 const lines=fs.readFileSync(path.join(root,"capitulos",file),"utf8").replace(/\r\n/g,"\n").split("\n");
 assert.equal(chapter.title,lines[0].replace(/^Capítulo \d+ — /,""));
 const note=app.get("chapter-content").children.find(n=>n.className==="author-note");
 if(/^(Pedido do autor:|Nota do título original:)/.test(lines[1]))assert.equal(note.textContent,lines[1]);
 else {assert.equal(chapter.authorNote,false);assert.equal(note,undefined);}
}
for(const [left,right] of [[445,446],[453,454]]){
 app.changeHash("#capitulo-"+left);app.get("next").click();assert.equal(app.location.hash,"capitulo-"+right);
 app.changeHash("#capitulo-"+right);assert.equal(app.get("chapter-number").textContent,"CAPÍTULO "+right);
 app.get("previous").click();assert.equal(app.location.hash,"capitulo-"+left);
}
const lastResume=boot(JSON.stringify({numberingVersion:8,chapter:466,positions:{466:.5},settings:{theme:"dark",fontSize:22}}));
assert.equal(lastResume.get("chapter-number").textContent,"CAPÍTULO 466");
assert.equal(lastResume.get("body").dataset.theme,"dark");
assert(lastResume.browser.scrollY>0);
console.log("OK: 522 capítulos, TXT disponíveis 286–800 idênticos; títulos e notas; navegação 445↔446 e 453↔454; retomada 466; controles, preferências e recursos locais.");

// Centenas, limites, abertura manual e preservação da posição.
const grouped=boot();
const groups=grouped.get("chapter-list").children;
assert.deepEqual(groups.map(g=>g.children[0].textContent),["201–300","301–400","401–500","501–600","601–700","701–800"]);
const openGroups=()=>groups.filter(g=>!g.children[1].hidden).map(g=>g.children[0].textContent);
assert.deepEqual(openGroups(),["201–300"]);
for(const [id,label] of [[300,"201–300"],[301,"301–400"],[400,"301–400"],[401,"401–500"],[466,"401–500"]]){
 grouped.changeHash("#capitulo-"+id);assert.deepEqual(openGroups(),[label]);
 const active=grouped.context.document.querySelectorAll(".chapter-link").filter(link=>link.attributes["aria-current"]==="page");
 assert.equal(active.length,1);assert.equal(Number(active[0].dataset.chapter),id);
}
grouped.browser.scrollTo(0,3500);grouped.listeners.scroll();grouped.context.timer();
const beforeGroupClick=grouped.browser.scrollCalls;const savedGroupPosition=grouped.saved().positions[466];
groups[0].children[0].click();assert.equal(groups[0].children[1].hidden,false);assert.equal(groups[0].children[0].attributes["aria-expanded"],"true");
groups[0].children[0].click();assert.equal(groups[0].children[1].hidden,true);
assert.equal(grouped.browser.scrollCalls,beforeGroupClick);assert.equal(grouped.browser.scrollY,3500);assert.equal(grouped.saved().positions[466],savedGroupPosition);
const groupedResume=boot(JSON.stringify(grouped.saved()));
assert.deepEqual(groupedResume.get("chapter-list").children.filter(g=>!g.children[1].hidden).map(g=>g.children[0].textContent),["401–500"]);
assert.equal(groupedResume.browser.scrollY,3500);
const mobileGrouped=boot(null,false,"#capitulo-340",390);
assert.deepEqual(mobileGrouped.get("chapter-list").children.filter(g=>!g.children[1].hidden).map(g=>g.children[0].textContent),["301–400"]);
mobileGrouped.get("index-toggle").click();mobileGrouped.flush();
mobileGrouped.context.document.querySelectorAll(".chapter-link").find(link=>Number(link.dataset.chapter)===401).click();
mobileGrouped.changeHash("#capitulo-401");assert.equal(mobileGrouped.get("library").classList.contains("open"),false);
assert.equal(mobileGrouped.get("chapter-list").children[2].children[1].hidden,false);
console.log("OK: índice por centenas, limites 300/301/400/401, abertura manual sem rolagem, retomada e seleção móvel.");

const legacyState={chapter:301,positions:{290:.2,301:.5,311:.7,312:.3,320:.4,331:.6,332:.8},settings:{theme:"dark",fontSize:24},sidebarVisible:false};
const migrated=boot(JSON.stringify(legacyState));
assert.equal(migrated.get("chapter-number").textContent,"CAPÍTULO 290");
for(const [id,value] of [[279,.2],[300,.7],[301,.3],[309,.4],[320,.6],[321,.8]])assert.equal(migrated.saved().positions[id],value);
assert.equal(migrated.saved().numberingVersion,8);assert.equal(migrated.saved().settings.theme,"dark");assert.equal(migrated.saved().sidebarVisible,false);
const migrationResume=boot(JSON.stringify(migrated.saved()));assert.equal(migrationResume.get("chapter-number").textContent,"CAPÍTULO 290");assert.equal(migrationResume.browser.scrollY,migrated.browser.scrollY);
const oldLink=boot(JSON.stringify(legacyState),false,"#capitulo-331");assert.equal(oldLink.get("chapter-number").textContent,"CAPÍTULO 320");
const stageOneState={numberingVersion:1,chapter:320,positions:{279:.1,290:.2,300:.3,312:.4,320:.5,331:.6,332:.7},settings:{theme:"sepia",fontSize:22},sidebarVisible:true};
const stageTwo=boot(JSON.stringify(stageOneState));assert.equal(stageTwo.get("chapter-number").textContent,"CAPÍTULO 309");
for(const [id,value] of [[279,.1],[290,.2],[300,.3],[301,.4],[320,.6],[321,.7]])assert.equal(stageTwo.saved().positions[id],value);
const stageTwoResume=boot(JSON.stringify(stageTwo.saved()));assert.equal(stageTwoResume.get("chapter-number").textContent,"CAPÍTULO 309");assert.equal(stageTwoResume.browser.scrollY,stageTwo.browser.scrollY);
const stageOneLink=boot(JSON.stringify(stageOneState),false,"#capitulo-312");assert.equal(stageOneLink.get("chapter-number").textContent,"CAPÍTULO 301");
const freshLink=boot(null,false,"#capitulo-312");assert.equal(freshLink.get("chapter-title").textContent,"Ele… morreu!");
const deniedMigration=boot(JSON.stringify(legacyState),true);assert.equal(deniedMigration.get("chapter-number").textContent,"CAPÍTULO 279");
app.changeHash("#capitulo-446");app.get("next").click();assert.equal(app.location.hash,"capitulo-447");app.changeHash("#capitulo-447");app.get("previous").click();assert.equal(app.location.hash,"capitulo-446");
console.log("OK: migração direta e incremental, IDs sobrepostos, segunda abertura e sequência 446↔447.");

// União 354/355: retomada de cada parte, colisões, navegação e migração única.
const split = 0.5011705685618729;
for(const old of [354,355]) {
 const state={numberingVersion:2,chapter:old,positions:{343:.2,344:.3,354:.4,355:.6,356:.7,357:.8},settings:{theme:'dark'},sidebarVisible:false};
 const merged=boot(JSON.stringify(state),false,'#capitulo-'+old);
 assert.equal(merged.get('chapter-number').textContent,'CAPÍTULO 343');
 assert.equal(merged.saved().positions[332],.2);assert.equal(merged.saved().positions[333],.3);
 assert.equal(merged.saved().positions[344],.7);assert.equal(merged.saved().positions[345],0.5259412780656304*.8);
 assert(Math.abs(merged.saved().positions[343]-(old===354?split*.4:split+(1-split)*.6))<1e-10);
 assert.equal(merged.saved().numberingVersion,8);
 const again=boot(JSON.stringify(merged.saved()));assert.equal(again.browser.scrollY,merged.browser.scrollY);
 merged.get('previous').click();assert.equal(merged.location.hash,'capitulo-342');
 merged.changeHash('#capitulo-343');merged.get('next').click();assert.equal(merged.location.hash,'capitulo-344');
}
const third=boot(JSON.stringify({numberingVersion:2,chapter:356,positions:{356:.5}}));assert.equal(third.get('chapter-number').textContent,'CAPÍTULO 344');
assert.equal(third.saved().positions[344],.5);
console.log('OK: união integral, migração versão 3 e retomada das duas partes.');

// Segunda união: esquema 3→4, links e retomada sem reaplicar.
for(const id of [357,358]) {
 const state={numberingVersion:3,chapter:id,positions:{343:.2,344:.3,357:.4,358:.6,359:.7,360:.8},settings:{theme:'dark'},sidebarVisible:false};
 const result=boot(JSON.stringify(state),false,'#capitulo-'+id);
 assert.equal(result.get('chapter-number').textContent,'CAPÍTULO 345');
 assert.equal(result.saved().positions[343],.2);assert.equal(result.saved().positions[344],.3);
 assert.equal(result.saved().positions[346],.7);assert.equal(result.saved().positions[347],.8);
 assert(Math.abs(result.saved().positions[345]-(id===357?0.5259412780656304*.4:0.5259412780656304+(1-0.5259412780656304)*.6))<1e-10);
 assert.equal(result.saved().settings.theme,'dark');assert.equal(result.saved().sidebarVisible,false);
 const again=boot(JSON.stringify(result.saved()));assert.equal(again.browser.scrollY,result.browser.scrollY);
 result.get('previous').click();assert.equal(result.location.hash,'capitulo-344');
 result.changeHash('#capitulo-345');result.get('next').click();assert.equal(result.location.hash,'capitulo-346');
}
const fourth=boot(JSON.stringify({numberingVersion:3,chapter:359,positions:{359:.5}}),false,'#capitulo-359');assert.equal(fourth.get('chapter-number').textContent,'CAPÍTULO 346');assert.equal(fourth.saved().positions[346],.5);
console.log('OK: união 357/358→345, renumeração 359→346, migração versão 4.');

// Terceira união e migração incremental.
for(const id of [368,369]) {
 const state={numberingVersion:4,chapter:id,positions:{343:.2,345:.3,360:.1,367:.2,368:.4,369:.6,370:.7,371:.8},settings:{theme:'dark'},sidebarVisible:false};
 const result=boot(JSON.stringify(state),false,'#capitulo-'+id);
 assert.equal(result.get('chapter-number').textContent,'CAPÍTULO 355');
 for(const [n,p] of [[343,.2],[345,.3],[347,.1],[354,.2],[356,.7],[357,.8]])assert.equal(result.saved().positions[n],p);
 assert(Math.abs(result.saved().positions[355]-(id===368?0.4893842887473461*.4:0.4893842887473461+(1-0.4893842887473461)*.6))<1e-10);
 assert.equal(result.saved().numberingVersion,8);assert.equal(result.saved().settings.theme,'dark');assert.equal(result.saved().sidebarVisible,false);
 const again=boot(JSON.stringify(result.saved()));assert.equal(again.browser.scrollY,result.browser.scrollY);
 result.get('previous').click();assert.equal(result.location.hash,'capitulo-354');
 result.changeHash('#capitulo-355');result.get('next').click();assert.equal(result.location.hash,'capitulo-356');
}
for(const [source,target] of [[360,347],[367,354],[370,356]]) {
 const result=boot(JSON.stringify({numberingVersion:4,chapter:source,positions:{[source]:.5}}),false,'#capitulo-'+source);
 assert.equal(result.get('chapter-number').textContent,'CAPÍTULO '+target);assert.equal(result.saved().positions[target],.5);
}
app.changeHash('#capitulo-346');app.get('next').click();assert.equal(app.location.hash,'capitulo-347');
console.log('OK: união 368/369→355, faixa 360–370→347–356, migração versão 5.');

// União 415/416 e faixa sobreposta: migração 5→6 e retomada única.
for(const id of [415,416]) {
 const state={numberingVersion:5,chapter:id,positions:{343:.2,356:.3,371:.1,400:.2,401:.3,414:.4,415:.4,416:.6,417:.7,418:.8},settings:{theme:'dark'},sidebarVisible:false};
 const result=boot(JSON.stringify(state),false,'#capitulo-'+id);
 assert.equal(result.get('chapter-number').textContent,'CAPÍTULO 401');
 for(const [n,p] of [[343,.2],[356,.3],[357,.1],[386,.2],[387,.3],[400,.4],[402,.7],[403,.8]])assert.equal(result.saved().positions[n],p);
 assert(Math.abs(result.saved().positions[401]-(id===415?0.511680550525172*.4:0.511680550525172+(1-0.511680550525172)*.6))<1e-10);
 assert.equal(result.saved().numberingVersion,8);assert.equal(result.saved().settings.theme,'dark');assert.equal(result.saved().sidebarVisible,false);
 const again=boot(JSON.stringify(result.saved()));assert.equal(again.browser.scrollY,result.browser.scrollY);
 result.get('previous').click();assert.equal(result.location.hash,'capitulo-400');
 result.changeHash('#capitulo-401');result.get('next').click();assert.equal(result.location.hash,'capitulo-402');
}
for(const [source,target] of [[371,357],[414,400],[417,402]]) {
 const result=boot(JSON.stringify({numberingVersion:5,chapter:source,positions:{[source]:.5}}),false,'#capitulo-'+source);
 assert.equal(result.get('chapter-number').textContent,'CAPÍTULO '+target);assert.equal(result.saved().positions[target],.5);
}
app.changeHash('#capitulo-356');app.get('next').click();assert.equal(app.location.hash,'capitulo-357');
console.log('OK: união 415/416→401, faixa 371–417→357–402, migração versão 6.');

// Faixa 418–462: remapeamento simultâneo sem colisão e sem perda de posição.
const stateSeven={numberingVersion:6,chapter:462,positions:{401:.1,402:.2,418:.3,430:.4,445:.5,446:.6,460:.7,462:.8,463:.9},settings:{theme:'dark'},sidebarVisible:false};
const seven=boot(JSON.stringify(stateSeven),false,'#capitulo-462');
assert.equal(seven.get('chapter-number').textContent,'CAPÍTULO 446');
for(const [id,p] of [[401,.1],[402,.2],[403,.3],[415,.4],[430,.5],[431,.6],[445,.7],[446,.8],[447,.9]])assert.equal(seven.saved().positions[id],p);
assert.equal(seven.saved().numberingVersion,8);assert.equal(seven.saved().settings.theme,'dark');assert.equal(seven.saved().sidebarVisible,false);
const sevenAgain=boot(JSON.stringify(seven.saved()));assert.equal(sevenAgain.browser.scrollY,seven.browser.scrollY);
for(const [source,target] of [[418,403],[460,445],[462,446]]){
 const result=boot(JSON.stringify({...stateSeven,chapter:source}),false,'#capitulo-'+source);
 assert.equal(result.get('chapter-number').textContent,'CAPÍTULO '+target);
}
app.changeHash('#capitulo-402');app.get('next').click();assert.equal(app.location.hash,'capitulo-403');
app.changeHash('#capitulo-445');app.get('next').click();assert.equal(app.location.hash,'capitulo-446');
console.log('OK: 418–460→403–445 e 462→446, migração versão 7 e sequência contínua.');

// Etapa 7→8: lacuna da fonte 470 e preservação simultânea das posições.
const stateEight={numberingVersion:7,chapter:471,positions:{445:.1,446:.2,463:.3,469:.4,471:.5,475:.6,483:.7},settings:{theme:'dark'},sidebarVisible:false};
const eight=boot(JSON.stringify(stateEight),false,'#capitulo-471');assert.equal(eight.get('chapter-number').textContent,'CAPÍTULO 454');
for(const [id,p] of [[445,.1],[446,.2],[447,.3],[453,.4],[454,.5],[458,.6],[466,.7]])assert.equal(eight.saved().positions[id],p);
assert.equal(eight.saved().numberingVersion,8);assert.equal(eight.saved().settings.theme,'dark');assert.equal(eight.saved().sidebarVisible,false);
const eightAgain=boot(JSON.stringify(eight.saved()));assert.equal(eightAgain.browser.scrollY,eight.browser.scrollY);
for(const [source,target] of [[463,447],[469,453],[471,454],[483,466]]){
 const result=boot(JSON.stringify({...stateEight,chapter:source}),false,'#capitulo-'+source);assert.equal(result.get('chapter-number').textContent,'CAPÍTULO '+target);
}
assert.deepEqual(Array.from(app.browser.READING_CHAPTERS,c=>c.id),Array.from({length:522},(_,i)=>279+i));
for(let id=467;id<=720;id++)assert(fs.readdirSync(path.join(root,'capitulos')).some(f=>f.startsWith(id+' - ')));
assert.equal(app.browser.READING_CHAPTERS.filter(c=>c.id>=467).length,334);
console.log('OK: numeração contínua 279–800 no leitor; TXT 467–475 integrados; migração versão 8.');

// Publicação offline: último capítulo e retomada com número corrigido.
const finalResume=boot(JSON.stringify({numberingVersion:8,chapter:800,positions:{800:.55},settings:{theme:'dark'}}));
assert.equal(finalResume.get('chapter-title').textContent,"A data do casamento");assert.equal(finalResume.get('next').disabled,true);assert(finalResume.browser.scrollY>0);
app.changeHash('#capitulo-466');app.get('next').click();assert.equal(app.location.hash,'capitulo-467');
for(let id=467;id<=720;id++){
 app.changeHash('#capitulo-'+id);app.get('previous').click();assert.equal(app.location.hash,'capitulo-'+(id-1));
}
console.log('OK: publicação offline 279–800 completa, navegação e retomada do último capítulo.');

// Novos capítulos e união confirmada das fontes 497/498 no 480.
app.changeHash('#capitulo-475');app.get('next').click();assert.equal(app.location.hash,'capitulo-476');
const merged480=app.browser.READING_CHAPTERS.find(c=>c.id===480);assert(merged480.body.includes('Aqueles que me desafiam perecerão'));assert(merged480.body.includes('Ter armas, porém, poderia aliviar aquela situação.'));
for(let id=476;id<=720;id++){const c=app.browser.READING_CHAPTERS.find(c=>c.id===id);app.changeHash('#capitulo-'+id);const note=app.get('chapter-content').children.find(n=>n.className==='author-note');assert.equal(note?.textContent,c.authorNote===false?undefined:c.authorNote);}
const numbering=JSON.parse(fs.readFileSync(path.join(root,'NUMERACAO-CAPITULOS.json'),'utf8'));assert(!numbering.confirmed.some(c=>c.offlinePending && expectedIds.includes(c.new)));for(const source of [497,498])assert.equal(numbering.confirmed.find(c=>c.old===source).new,480);
console.log('OK: 476–487 completos, notas e duas partes do 480 preservadas; sem TXT pendente.');

// Limite final 500 e retomada da nova publicação.
app.changeHash('#capitulo-487');app.get('next').click();assert.equal(app.location.hash,'capitulo-488');
app.changeHash('#capitulo-499');app.get('next').click();assert.equal(app.location.hash,'capitulo-500');app.changeHash('#capitulo-500');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-499');
for(let source=506;source<=518;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-18);
console.log('OK: TXT 488–500 integrais, numeração fonte/correta, limite 500 e retomada preservados.');

// Nova centena, união 524/525 e limite final 516.
app.changeHash('#capitulo-500');app.get('next').click();assert.equal(app.location.hash,'capitulo-501');app.changeHash('#capitulo-501');assert.equal(app.get('chapter-list').children[3].children[1].hidden,false);
const union506=app.browser.READING_CHAPTERS.find(c=>c.id===506);assert(union506.body.includes('O deus misterioso?'));assert(union506.body.endsWith('cidade de *LSJ*.'));for(const source of [524,525])assert.equal(numbering.confirmed.find(c=>c.old===source).new,506);
app.changeHash('#capitulo-515');app.get('next').click();assert.equal(app.location.hash,'capitulo-516');app.changeHash('#capitulo-516');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-515');
const finalGroup=boot(JSON.stringify({numberingVersion:8,chapter:516,positions:{516:.4},settings:{theme:'sepia'}}));assert.equal(finalGroup.get('chapter-number').textContent,'CAPÍTULO 516');assert.equal(finalGroup.get('chapter-list').children[3].children[1].hidden,false);assert(finalGroup.browser.scrollY>0);assert.equal(finalGroup.saved().settings.theme,'sepia');
console.log('OK: 501–516 integrais, grupo 501–600, duas partes do 506 e retomada final 516.');

// Publicação 517–535: sequência confirmada pelo usuário e novo limite.
for(let source=537;source<=555;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-20);
app.changeHash('#capitulo-516');app.get('next').click();assert.equal(app.location.hash,'capitulo-517');
app.changeHash('#capitulo-534');app.get('next').click();assert.equal(app.location.hash,'capitulo-535');app.changeHash('#capitulo-535');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-534');
const resume535=boot(JSON.stringify({numberingVersion:8,chapter:535,positions:{535:.4},settings:{theme:'sepia',fontSize:22}}));assert.equal(resume535.get('chapter-number').textContent,'CAPÍTULO 535');assert.equal(resume535.get('chapter-title').textContent,'Interrogatório');assert(resume535.browser.scrollY>0);assert.equal(resume535.saved().settings.theme,'sepia');assert.equal(resume535.saved().settings.fontSize,22);assert.equal(resume535.get('chapter-list').children[3].children[1].hidden,false);
console.log('OK: 517–535 integrais, fonte 537→517 e sequência, navegação e retomada final 535.');

// Publicação 536–552: fontes, transição, último capítulo e retomada.
for(let source=556;source<=572;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-20);
app.changeHash('#capitulo-535');app.get('next').click();assert.equal(app.location.hash,'capitulo-536');
app.changeHash('#capitulo-551');app.get('next').click();assert.equal(app.location.hash,'capitulo-552');app.changeHash('#capitulo-552');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-551');
const resume552=boot(JSON.stringify({numberingVersion:8,chapter:552,positions:{552:.45},settings:{theme:'dark',fontSize:24}}));assert.equal(resume552.get('chapter-title').textContent,'Eles foram pegos');assert(resume552.browser.scrollY>0);assert.equal(resume552.saved().settings.fontSize,24);assert.equal(resume552.get('chapter-list').children[3].children[1].hidden,false);
for(let id=536;id<=632;id++){app.changeHash('#capitulo-'+id);assert.equal(app.get('chapter-content').children.some(n=>n.className==='author-note'),false);}
console.log('OK: 536–552 integrais, transição 535→536, último 552, notas e retomada preservados.');

// Publicação 553–564: fontes, transição e último capítulo.
for(let source=573;source<=584;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-20);
app.changeHash('#capitulo-552');app.get('next').click();assert.equal(app.location.hash,'capitulo-553');
app.changeHash('#capitulo-563');app.get('next').click();assert.equal(app.location.hash,'capitulo-564');app.changeHash('#capitulo-564');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-563');
const resume564=boot(JSON.stringify({numberingVersion:8,chapter:564,positions:{564:.45},settings:{theme:'dark',fontSize:24}}));assert.equal(resume564.get('chapter-title').textContent,'A linha entre a vida e a morte');assert(resume564.browser.scrollY>0);assert.equal(resume564.saved().settings.fontSize,24);assert.equal(resume564.get('chapter-list').children[3].children[1].hidden,false);
console.log('OK: 553–564 integrais, transição 552→553, último 564 e retomada preservados.');

// Publicação 565–570: fontes, transição, último capítulo e retomada.
for(let source=585;source<=590;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-20);
app.changeHash('#capitulo-564');app.get('next').click();assert.equal(app.location.hash,'capitulo-565');
app.changeHash('#capitulo-569');app.get('next').click();assert.equal(app.location.hash,'capitulo-570');app.changeHash('#capitulo-570');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-569');
const resume570=boot(JSON.stringify({numberingVersion:8,chapter:570,positions:{570:.45},settings:{theme:'dark',fontSize:24}}));assert.equal(resume570.get('chapter-title').textContent,'Teoria dos negócios');assert(resume570.browser.scrollY>0);assert.equal(resume570.saved().settings.fontSize,24);assert.equal(resume570.get('chapter-list').children[3].children[1].hidden,false);
console.log('OK: 565–570 integrais, transição 564→565, último 570 e retomada preservados.');

// Publicação 571–584: união das fontes, limites, itálicos e retomada.
for(let source=591;source<=596;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-20);
assert.equal(numbering.confirmed.find(c=>c.old===597).mergedInto,576);
for(let source=598;source<=605;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-21);
const union576=app.browser.READING_CHAPTERS.find(c=>c.id===576);assert(union576.body.includes('Partida'));assert(union576.body.length>12000);
app.changeHash('#capitulo-570');app.get('next').click();assert.equal(app.location.hash,'capitulo-571');
app.changeHash('#capitulo-583');app.get('next').click();assert.equal(app.location.hash,'capitulo-584');app.changeHash('#capitulo-584');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-583');
const resume584=boot(JSON.stringify({numberingVersion:8,chapter:584,positions:{584:.45},settings:{theme:'dark',fontSize:24},sidebarVisible:false}));assert.equal(resume584.get('chapter-title').textContent,'Os últimos ajustes');assert(resume584.browser.scrollY>0);assert.equal(resume584.saved().settings.fontSize,24);assert.equal(resume584.saved().sidebarVisible,false);assert.equal(resume584.get('chapter-list').children[3].children[1].hidden,false);
app.changeHash('#capitulo-584');const walk584=n=>[n,...(n.children||[]).flatMap(walk584)];assert(walk584(app.get('chapter-content')).some(n=>n.tagName==='em'));
console.log('OK: 571–584 integrais, fontes596/597 reunidas no576, limite584, itálicos e retomada preservados.');

// Publicação 585–600: fontes, último capítulo, grupo e retomada.
for(let source=606;source<=621;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-21);
app.changeHash('#capitulo-584');app.get('next').click();assert.equal(app.location.hash,'capitulo-585');
app.changeHash('#capitulo-599');app.get('next').click();assert.equal(app.location.hash,'capitulo-600');app.changeHash('#capitulo-600');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-599');
const resume600=boot(JSON.stringify({numberingVersion:8,chapter:600,positions:{600:.45},settings:{theme:'dark',fontSize:24},sidebarVisible:false}));assert.equal(resume600.get('chapter-title').textContent,'O pedido de Lin Zizhen');assert(resume600.browser.scrollY>0);assert.equal(resume600.saved().settings.fontSize,24);assert.equal(resume600.saved().sidebarVisible,false);assert.equal(resume600.get('chapter-list').children.length,6);assert.equal(resume600.get('chapter-list').children[3].children[1].hidden,false);
app.changeHash('#capitulo-600');assert(walk584(app.get('chapter-content')).some(n=>n.tagName==='em'));
console.log('OK: 585–600 integrais, fontes606–621, último600, grupo501–600, itálicos e retomada preservados.');

// Publicação 601–619: nova centena, fontes, limite e retomada.
for(let source=622;source<=640;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-21);
app.changeHash('#capitulo-600');app.get('next').click();assert.equal(app.location.hash,'capitulo-601');app.changeHash('#capitulo-601');assert.equal(app.get('chapter-list').children[4].children[1].hidden,false);assert.equal(app.get('chapter-list').children[3].children[1].hidden,true);
app.changeHash('#capitulo-618');app.get('next').click();assert.equal(app.location.hash,'capitulo-619');app.changeHash('#capitulo-619');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-618');
const resume619=boot(JSON.stringify({numberingVersion:8,chapter:619,positions:{619:.45},settings:{theme:'dark',fontSize:24},sidebarVisible:false}));assert.equal(resume619.get('chapter-title').textContent,'Voo!');assert(resume619.browser.scrollY>0);assert.equal(resume619.saved().settings.fontSize,24);assert.equal(resume619.saved().sidebarVisible,false);assert.equal(resume619.get('chapter-list').children[4].children[1].hidden,false);assert.equal(resume619.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
app.changeHash('#capitulo-619');assert(walk584(app.get('chapter-content')).some(n=>n.tagName==='em'));
const mobile619=boot(null,false,'#capitulo-619',390);assert.equal(mobile619.get('chapter-title').textContent,'Voo!');assert.equal(mobile619.get('chapter-list').children[4].children[1].hidden,false);
console.log('OK: 601–619 integrais, fontes622–640, transição600→601, grupo601–700, último619, itálicos e retomada/mobile preservados.');

// Publicação 620–629: sequência, limite, notas, itálicos e retomada.
for(let source=641;source<=650;source++)assert.equal(numbering.confirmed.find(c=>c.old===source).new,source-21);
app.changeHash('#capitulo-619');app.get('next').click();assert.equal(app.location.hash,'capitulo-620');
app.changeHash('#capitulo-628');app.get('next').click();assert.equal(app.location.hash,'capitulo-629');app.changeHash('#capitulo-629');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-628');
const resume629=boot(JSON.stringify({numberingVersion:8,chapter:629,positions:{629:.45},settings:{theme:'dark',fontSize:24},sidebarVisible:false}));assert.equal(resume629.get('chapter-title').textContent,'Pane');assert(resume629.browser.scrollY>0);assert.equal(resume629.saved().settings.fontSize,24);assert.equal(resume629.saved().sidebarVisible,false);assert.equal(resume629.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);assert.equal(resume629.get('chapter-list').children[4].children[1].hidden,false);
app.changeHash('#capitulo-629');assert(walk584(app.get('chapter-content')).some(n=>n.tagName==='em'));const mobile629=boot(null,false,'#capitulo-629',390);assert.equal(mobile629.get('chapter-title').textContent,'Pane');assert.equal(mobile629.get('chapter-list').children[4].children[1].hidden,false);
console.log('OK: 620–629 integrais, fontes641–650, limite629, itálicos, grupo601–700 e retomada/mobile preservados.');

// Publicação 630–632 e pendência explícita das adaptações 633/634.
for(const id of [630,631,632,635,636,637,638])assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);
app.changeHash('#capitulo-629');app.get('next').click();assert.equal(app.location.hash,'capitulo-630');
app.changeHash('#capitulo-632');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-631');
const resume632=boot(JSON.stringify({numberingVersion:8,chapter:632,positions:{632:.4},settings:{theme:'sepia',fontSize:22},sidebarVisible:false}));assert.equal(resume632.get('chapter-title').textContent,'O misterioso pergaminho de pele de carneiro');assert(resume632.browser.scrollY>0);assert.equal(resume632.saved().settings.theme,'sepia');assert.equal(resume632.saved().settings.fontSize,22);assert.equal(resume632.saved().sidebarVisible,false);assert.equal(resume632.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
assert.deepEqual(numbering.confirmed.filter(c=>c.offlinePending && expectedIds.includes(c.new)).map(c=>c.new),[]);
console.log('OK: 630–632 integrais, fonte651→630, limite632 e retomada;633–638 integrados;633/634 revistos integralmente.');

// Publicação633–638: notas de versão e seis avisos preservados.
for(let id=633;id<=720;id++)assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);
for(const id of [633,634]){app.changeHash('#capitulo-'+id);const c=app.browser.READING_CHAPTERS.find(c=>c.id===id);assert.equal(c.authorNote,false);assert(!c.body.includes('[Trecho omitido'));assert(!app.get('chapter-content').children.some(n=>n.className==='author-note'));}
app.changeHash('#capitulo-632');app.get('next').click();assert.equal(app.location.hash,'capitulo-633');app.changeHash('#capitulo-637');app.get('next').click();assert.equal(app.location.hash,'capitulo-638');app.changeHash('#capitulo-638');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-637');
const resume638=boot(JSON.stringify({numberingVersion:8,chapter:638,positions:{638:.45},settings:{theme:'dark',fontSize:24},sidebarVisible:false}));assert.equal(resume638.get('chapter-title').textContent,'A tribo Jiuli');assert(resume638.browser.scrollY>0);assert.equal(resume638.saved().settings.fontSize,24);assert.equal(resume638.saved().sidebarVisible,false);assert.equal(resume638.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);assert.equal(resume638.get('chapter-list').children[4].children[1].hidden,false);
const mobile638=boot(null,false,'#capitulo-638',390);assert.equal(mobile638.get('chapter-title').textContent,'A tribo Jiuli');
console.log('OK:633/634 revistos e iguais aos TXT; retomada/mobile638.');

// Publicação639–645: novos TXT, notas e omissões, último capítulo.
for(let id=639;id<=720;id++)assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);
for(const id of [644,645]){app.changeHash('#capitulo-'+id);const c=app.browser.READING_CHAPTERS.find(c=>c.id===id);assert.equal(c.authorNote,false);assert(!c.body.includes('[Trecho omitido'));assert(!app.get('chapter-content').children.some(n=>n.className==='author-note'));}
app.changeHash('#capitulo-638');app.get('next').click();assert.equal(app.location.hash,'capitulo-639');app.changeHash('#capitulo-644');app.get('next').click();assert.equal(app.location.hash,'capitulo-645');app.changeHash('#capitulo-645');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-644');
const resume645=boot(JSON.stringify({numberingVersion:8,chapter:645,positions:{645:.45},settings:{theme:'dark',fontSize:24},sidebarVisible:false}));assert.equal(resume645.get('chapter-title').textContent,'Chegando à final');assert(resume645.browser.scrollY>0);assert.equal(resume645.saved().settings.fontSize,24);assert.equal(resume645.saved().sidebarVisible,false);assert.equal(resume645.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);assert.equal(resume645.get('chapter-list').children[4].children[1].hidden,false);
const mobile645=boot(null,false,'#capitulo-645',390);assert.equal(mobile645.get('chapter-title').textContent,'Chegando à final');
console.log('OK:639–645 iguais aos TXT;644/645 revistos sem omissões; limite645 e retomada/mobile.');

// Revisão autorizada633/634/644/645: recuperação integral e contexto narrativo.
for(const id of [633,634,644,645]){const c=app.browser.READING_CHAPTERS.find(c=>c.id===id);assert.equal(c.authorNote,false);assert(!c.body.includes('[Trecho omitido'));}
const revised633=app.browser.READING_CHAPTERS.find(c=>c.id===633);assert(revised633.body.includes('sexto'));assert(revised633.body.includes('dois mil anos'));assert(revised633.body.endsWith('Hã???'));
const revised634=app.browser.READING_CHAPTERS.find(c=>c.id===634);assert(revised634.body.includes('Ma Zi'));assert(revised634.body.includes('sétimo grau'));
const revised644=app.browser.READING_CHAPTERS.find(c=>c.id===644);assert(revised644.body.includes('Você não pode me culpar por isso!'));
const revised645=app.browser.READING_CHAPTERS.find(c=>c.id===645);assert(revised645.body.includes('Não foi de propósito.'));assert(revised645.body.includes('Vou cuidar bem de mim.'));
console.log('OK:revisão integral633/634 e recuperação644/645, sem avisos de omissão, texto/nota iguais aos TXT.');

// Publicação646–660: quinzeTXT, limite660 e nota646.
for(let id=646;id<=720;id++)assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);
app.changeHash('#capitulo-646');const chapter646=app.browser.READING_CHAPTERS.find(c=>c.id===646);assert(chapter646.authorNote.includes('Nota do título original: versão adaptada;'));assert.equal((chapter646.body.match(/\[Trecho omitido/g)||[]).length,0);assert(chapter646.body.includes('Na reação impulsiva, ela nem se preocupou em se cobrir direito.'));assert(chapter646.body.includes('Você acredita se eu disser que não foi de propósito?'));assert.equal(app.get('chapter-content').children.find(n=>n.className==='author-note').textContent,chapter646.authorNote);
app.changeHash('#capitulo-645');app.get('next').click();assert.equal(app.location.hash,'capitulo-646');app.changeHash('#capitulo-659');app.get('next').click();assert.equal(app.location.hash,'capitulo-660');app.changeHash('#capitulo-660');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-659');
const resume660=boot(JSON.stringify({numberingVersion:8,chapter:660,positions:{660:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume660.get('chapter-title').textContent,'Uma beleza de encanto inigualável');assert(resume660.browser.scrollY>0);assert.equal(resume660.saved().settings.fontSize,24);assert.equal(resume660.saved().settings.theme,'sepia');assert.equal(resume660.saved().sidebarVisible,false);assert.equal(resume660.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);assert.equal(resume660.get('chapter-list').children[4].children[1].hidden,false);
const mobile660=boot(null,false,'#capitulo-660',390);assert.equal(mobile660.get('chapter-title').textContent,'Uma beleza de encanto inigualável');
console.log('OK:646–660 iguais aos TXT, fonte/correto, nota646, último660 e retomada/mobile preservados.');

// Publicação661–670: dezTXT, nota664 e novo limite.
for(let id=661;id<=720;id++)assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);
app.changeHash('#capitulo-664');const chapter664=app.browser.READING_CHAPTERS.find(c=>c.id===664);assert(chapter664.authorNote.includes('omissão pontual'));assert.equal((chapter664.body.match(/\[Trecho omitido/g)||[]).length,1);assert.equal(app.get('chapter-content').children.find(n=>n.className==='author-note').textContent,chapter664.authorNote);
app.changeHash('#capitulo-660');app.get('next').click();assert.equal(app.location.hash,'capitulo-661');app.changeHash('#capitulo-669');app.get('next').click();assert.equal(app.location.hash,'capitulo-670');app.changeHash('#capitulo-670');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-669');
const resume670=boot(JSON.stringify({numberingVersion:8,chapter:670,positions:{670:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume670.get('chapter-title').textContent,'Conversa noturna');assert(resume670.browser.scrollY>0);assert.equal(resume670.saved().settings.fontSize,24);assert.equal(resume670.saved().settings.theme,'sepia');assert.equal(resume670.saved().sidebarVisible,false);assert.equal(resume670.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);assert.equal(resume670.get('chapter-list').children[4].children[1].hidden,false);
const mobile670=boot(null,false,'#capitulo-670',390);assert.equal(mobile670.get('chapter-title').textContent,'Conversa noturna');
console.log('OK:661–670 iguais aos TXT, fonte/correto, nota664, último670 e retomada/mobile preservados.');

// Publicação671–675: navegação, retomada e versão móvel simulada.
for(let id=671;id<=720;id++){assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-675');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-674');
const resume675=boot(JSON.stringify({numberingVersion:8,chapter:675,positions:{675:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume675.get('chapter-title').textContent,"Esse tipo de “lixo” também é considerado um “gênio”?");assert(resume675.browser.scrollY>0);assert.equal(resume675.saved().settings.theme,'sepia');assert.equal(resume675.saved().settings.fontSize,24);assert.equal(resume675.saved().sidebarVisible,false);assert.equal(resume675.get('chapter-list').children[4].children[1].hidden,false);
const mobile675=boot(null,false,'#capitulo-675',390);assert.equal(mobile675.get('chapter-title').textContent,"Esse tipo de “lixo” também é considerado um “gênio”?");
console.log('OK:671–675 iguais aos TXT; navegação670→675, limite675, retomada e mobile simulados.');

// Publicação676–684: TXT, transições, retomada e mobile simulado.
for(let id=676;id<=720;id++){assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-684');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-683');
const resume684=boot(JSON.stringify({numberingVersion:8,chapter:684,positions:{684:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume684.get('chapter-title').textContent,"Está um pouco frio, vamos pôr mais uma manta!");assert(resume684.browser.scrollY>0);assert.equal(resume684.saved().settings.theme,'sepia');assert.equal(resume684.saved().settings.fontSize,24);assert.equal(resume684.saved().sidebarVisible,false);assert.equal(resume684.get('chapter-list').children[4].children[1].hidden,false);
const mobile684=boot(null,false,'#capitulo-684',390);assert.equal(mobile684.get('chapter-title').textContent,"Está um pouco frio, vamos pôr mais uma manta!");
console.log('OK:676–684 iguais aos TXT; transições675→684, limite684, retomada e mobile simulados.');

// Publicação685–700: TXT, fronteiras e retomada.
for(let id=685;id<=720;id++){assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-700');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-699');
const resume700=boot(JSON.stringify({numberingVersion:8,chapter:700,positions:{700:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume700.get('chapter-title').textContent,"Forçado a entrar no jogo");assert(resume700.browser.scrollY>0);assert.equal(resume700.saved().settings.theme,'sepia');assert.equal(resume700.saved().settings.fontSize,24);assert.equal(resume700.saved().sidebarVisible,false);assert.equal(resume700.get('chapter-list').children[4].children[1].hidden,false);assert.equal(resume700.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile700=boot(null,false,'#capitulo-700',390);assert.equal(mobile700.get('chapter-title').textContent,"Forçado a entrar no jogo");
console.log('OK:685–700 iguais aos TXT; fonte721→700, transições684→700, último700, retomada e mobile simulados.');

// Publicação701–720: TXT, fronteiras e retomada.
for(let id=701;id<=720;id++){assert.equal(numbering.confirmed.find(c=>c.new===id).old,id+21);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-720');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-719');
const resume720=boot(JSON.stringify({numberingVersion:8,chapter:720,positions:{720:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume720.get('chapter-title').textContent,"A irmã imortal dos céus");assert(resume720.browser.scrollY>0);assert.equal(resume720.saved().settings.theme,'sepia');assert.equal(resume720.saved().settings.fontSize,24);assert.equal(resume720.saved().sidebarVisible,false);assert.equal(resume720.get('chapter-list').children[5].children[1].hidden,false);assert.equal(resume720.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile720=boot(null,false,'#capitulo-720',390);assert.equal(mobile720.get('chapter-title').textContent,"A irmã imortal dos céus");
console.log('OK:701–720 iguais aos TXT; fonte741→720, transições700→720, último720, retomada e mobile simulados.');

// Correção confirmada pelo chinês e aviso de continuidade para o outro PC.
const corrected701=app.browser.READING_CHAPTERS.find(c=>c.id===701);assert(corrected701.body.includes('enquanto ele próprio se recuperava dos ferimentos ali.'));assert(!corrected701.body.includes('enquanto Jiang Li’er se recuperava dos ferimentos'));assert(fs.existsSync(path.join(root,'CONTINUAR-TRADUCAO-E-CONFERIR-ORDEM.txt')));

// Publicação721–745: igualdade integral, união765/766, navegação e retomada.
for(let id=721;id<=745;id++){const rows=numbering.confirmed.filter(r=>r.new===id);assert.deepEqual(rows.map(r=>r.old),id===744?[765,766]:[id===745?767:id+21]);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
const union744=app.browser.READING_CHAPTERS.find(c=>c.id===744);assert(union744.body.includes('As Mudanças do Ciclo Celestial'));assert(union744.body.includes('***'));assert(union744.body.endsWith('uma expressão solene.'));
app.changeHash('#capitulo-745');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-744');
const resume745=boot(JSON.stringify({numberingVersion:8,chapter:745,positions:{745:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume745.get('chapter-title').textContent,'Mal-entendidos sobre mal-entendidos');assert(resume745.browser.scrollY>0);assert.equal(resume745.saved().settings.theme,'sepia');assert.equal(resume745.saved().settings.fontSize,24);assert.equal(resume745.saved().sidebarVisible,false);assert.equal(resume745.get('chapter-list').children[5].children[1].hidden,false);assert.equal(resume745.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile745=boot(null,false,'#capitulo-745',390);assert.equal(mobile745.get('chapter-title').textContent,'Mal-entendidos sobre mal-entendidos');
console.log('OK:721–745 integrais,765/766 reunidos no744,fonte767→745,navegação,retomada e mobile simulados.');

// Publicação746–760: fonte768 recuperada, igualdade TXT e limite782→760.
for(let id=746;id<=760;id++){assert.equal(numbering.confirmed.find(r=>r.new===id).old,id+22);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
const recovered746=app.browser.READING_CHAPTERS.find(c=>c.id===746);assert.equal(recovered746.title,'O acerto de contas vem depois');assert(recovered746.body.includes('Chegara a hora do acerto de contas.'));
app.changeHash('#capitulo-760');assert.equal(app.get('chapter-title').textContent,'Mutação');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-759');
const resume760=boot(JSON.stringify({numberingVersion:8,chapter:760,positions:{760:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume760.get('chapter-title').textContent,'Mutação');assert(resume760.browser.scrollY>0);assert.equal(resume760.saved().settings.theme,'sepia');assert.equal(resume760.saved().settings.fontSize,24);assert.equal(resume760.saved().sidebarVisible,false);assert.equal(resume760.get('chapter-list').children[5].children[1].hidden,false);assert.equal(resume760.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile760=boot(null,false,'#capitulo-760',390);assert.equal(mobile760.get('chapter-title').textContent,'Mutação');
console.log('OK:746–760 integrais,fontes768–782,último760Mutação,retomada/preferências/navegação/mobile simulados.');

// Publicação761–768: fontes783–790, novo limite e preservação de preferências.
for(let id=761;id<=768;id++){assert.equal(numbering.confirmed.find(r=>r.new===id).old,id+22);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-768');assert.equal(app.get('chapter-title').textContent,'Não sou eu?');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-767');
const resume768=boot(JSON.stringify({numberingVersion:8,chapter:768,positions:{768:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume768.get('chapter-title').textContent,'Não sou eu?');assert(resume768.browser.scrollY>0);assert.equal(resume768.saved().settings.theme,'sepia');assert.equal(resume768.saved().settings.fontSize,24);assert.equal(resume768.saved().sidebarVisible,false);assert.equal(resume768.get('chapter-list').children[5].children[1].hidden,false);assert.equal(resume768.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile768=boot(null,false,'#capitulo-768',390);assert.equal(mobile768.get('chapter-title').textContent,'Não sou eu?');
console.log('OK:761–768 integrais,fontes783–790,último768,navegação/retomada/preferências/mobile simulados.');

// Publicação769–780: fontes791–802, limite, retomada e preferências.
for(let id=769;id<=780;id++){assert.equal(numbering.confirmed.find(r=>r.new===id).old,id+22);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-780');assert.equal(app.get('chapter-title').textContent,'Escutando às escondidas');assert.equal(app.get('next').disabled,false);app.get('previous').click();assert.equal(app.location.hash,'capitulo-779');
const resume780=boot(JSON.stringify({numberingVersion:8,chapter:780,positions:{780:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume780.get('chapter-title').textContent,'Escutando às escondidas');assert(resume780.browser.scrollY>0);assert.equal(resume780.saved().settings.theme,'sepia');assert.equal(resume780.saved().settings.fontSize,24);assert.equal(resume780.saved().sidebarVisible,false);assert.equal(resume780.get('chapter-list').children[5].children[1].hidden,false);assert.equal(resume780.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile780=boot(null,false,'#capitulo-780',390);assert.equal(mobile780.get('chapter-title').textContent,'Escutando às escondidas');
console.log('OK:769–780 integrais,fontes791–802,último780,navegação/retomada/preferências/mobile simulados.');

// Publicação781–800: fontes803–822, navegação e retomada do novo limite.
for(let id=781;id<=800;id++){assert.equal(numbering.confirmed.find(r=>r.new===id).old,id+22);app.changeHash('#capitulo-'+(id-1));app.get('next').click();assert.equal(app.location.hash,'capitulo-'+id);}
app.changeHash('#capitulo-800');assert.equal(app.get('chapter-title').textContent,'A data do casamento');assert.equal(app.get('next').disabled,true);app.get('previous').click();assert.equal(app.location.hash,'capitulo-799');
const resume800=boot(JSON.stringify({numberingVersion:8,chapter:800,positions:{800:.45},settings:{theme:'sepia',fontSize:24},sidebarVisible:false}));assert.equal(resume800.get('chapter-title').textContent,'A data do casamento');assert(resume800.browser.scrollY>0);assert.equal(resume800.saved().settings.theme,'sepia');assert.equal(resume800.saved().settings.fontSize,24);assert.equal(resume800.saved().sidebarVisible,false);assert.equal(resume800.get('chapter-list').children[5].children[1].hidden,false);assert.equal(resume800.get('chapter-list').children.filter(g=>!g.children[1].hidden).length,1);
const mobile800=boot(null,false,'#capitulo-800',390);assert.equal(mobile800.get('chapter-title').textContent,'A data do casamento');
console.log('OK:781–800 integrais,fontes803–822,último800,navegação/retomada/preferências/mobile simulados.');

// Catálogo real + leitor compartilhado: abertura, compatibilidade e isolamento de dados.
const oldState=JSON.stringify({numberingVersion:8,chapter:700,positions:{700:.42},settings:{theme:'dark',fontSize:24},sidebarVisible:false});
const catalog=boot(oldState,false,'',1280,{catalog:true});
assert.equal(catalog.get('catalog').hidden,false);
assert.equal(catalog.get('reader-shell').hidden,true);
assert.equal(catalog.get('book-cards').children.length,2);
assert.equal(catalog.get('book-cards').children[0].href,'?obra=almighty-game-designer');
assert.equal(catalog.get('book-cards').children[1].href,'?obra=iron-dynasty');
assert.equal(catalog.stores['entrelinhas.reading.v1'],oldState,'Catálogo não altera progresso');
const club=boot(oldState,false,'',1280,{catalog:true,search:'?obra=clube-da-longevidade'});
assert.equal(club.get('reader-shell').hidden,false);
assert.equal(club.get('chapter-number').textContent,'CAPÍTULO 700');
assert.equal(club.get('book-title').textContent,'Clube da Longevidade');
assert.equal(club.saved().settings.fontSize,24);assert(club.browser.scrollY>0);
const legacyLink=boot(oldState,false,'#capitulo-600',390,{catalog:true});
assert.equal(legacyLink.get('chapter-number').textContent,'CAPÍTULO 600');
assert.equal(legacyLink.get('catalog').hidden,true);
const emptyPlanet=boot(oldState,false,'#capitulo-700',390,{catalog:true,search:'?obra=almighty-game-designer',gameDesignerChapters:[]});
assert.equal(emptyPlanet.get('empty-book').hidden,false);
assert.equal(emptyPlanet.get('empty-title').textContent,'Almighty Game Designer');
assert.equal(emptyPlanet.stores['entrelinhas.reading.v1'],oldState);
assert.equal(emptyPlanet.get('chapter-list').children.length,0);
const blockedCatalog=boot(null,true,'',390,{catalog:true});
assert.equal(blockedCatalog.get('book-cards').children.length,2);
const unknownBook=boot(null,false,'',1280,{catalog:true,search:'?obra=inexistente'});
assert.equal(unknownBook.get('catalog').hidden,false);
// Conteúdo fictício exclusivo do teste: nenhum capítulo inventado é publicado.
const planetFixture=[{id:1,title:'Teste de isolamento',body:'Um parágrafo para testar o leitor.',authorNote:false},{id:2,title:'Segundo teste',body:'Outro parágrafo para testar a navegação.',authorNote:false}];
const sharedStores={'entrelinhas.reading.v1':oldState};
const planet=boot(null,false,'#capitulo-1',390,{catalog:true,search:'?obra=almighty-game-designer',stores:sharedStores,gameDesignerChapters:planetFixture});
assert.equal(planet.get('chapter-number').textContent,'CAPÍTULO 1');
planet.get('font-increase').click();planet.flush();planet.browser.scrollTo(0,3200);planet.listeners.scroll();planet.context.timer();
planet.get('next').click();planet.changeHash('#capitulo-2');
assert.equal(planet.get('next').disabled,true);
assert.equal(sharedStores['entrelinhas.reading.v1'],oldState,'Leitura da segunda obra não altera a primeira');
const planetSaved=JSON.parse(sharedStores['entrelinhas.reading.almighty-game-designer.v1']);
assert.equal(planetSaved.chapter,2);assert.equal(planetSaved.numberingVersion,0);assert.equal(planetSaved.settings.fontSize,21);assert(planetSaved.positions[1]>0);
const planetResume=boot(null,false,'',1280,{catalog:true,search:'?obra=almighty-game-designer',stores:sharedStores,gameDesignerChapters:planetFixture});
assert.equal(planetResume.get('chapter-number').textContent,'CAPÍTULO 2');assert.equal(planetResume.saved().settings.fontSize,21);
const migratedClub=boot(JSON.stringify({chapter:290,positions:{290:.4},settings:{theme:'sepia'}}),false,'',1280,{catalog:true,search:'?obra=clube-da-longevidade'});
assert.equal(migratedClub.get('chapter-number').textContent,'CAPÍTULO 279');assert.equal(migratedClub.saved().numberingVersion,8);
console.log('OK: catálogo pessoal com duas obras, Clube arquivado, legado e migrações preservados, obra vazia, armazenamento bloqueado, progresso/preferências isolados e retomada por obra.');

// Publicação real da segunda obra: integridade TXT/JS e navegação com progresso isolado.
const agdBookPath=path.join(root,'historias/almighty-game-designer');
const agdMap=JSON.parse(fs.readFileSync(path.join(agdBookPath,'NUMERACAO-CAPITULOS.json'),'utf8'));
const agdActual=boot(oldState,false,'',390,{catalog:true,search:'?obra=almighty-game-designer'});
assert.equal(agdActual.get('reader-shell').hidden,false);
assert.equal(agdActual.get('empty-book').hidden,true);
assert.equal(agdActual.get('book-count').textContent,'1180 capítulos disponíveis');
assert.equal(catalog.get('book-cards').children[0].children[3].textContent,'1180 capítulos disponíveis');
assert.deepEqual(Array.from(agdActual.browser.GAME_DESIGNER_CHAPTERS,c=>c.id),Array.from({length:1180},(_,i)=>i+1));
for(const row of agdMap.confirmed.filter(row=>!row.offlinePending)){
 assert(!row.sourceIncomplete || row.editorialCompletion,'Capítulo com corte sem complemento aprovado: '+row.chapter);
 const chapter=agdActual.browser.GAME_DESIGNER_CHAPTERS.find(c=>c.id===row.chapter);
 const txt=fs.readFileSync(path.join(agdBookPath,row.file),'utf8').replace(/\r\n/g,'\n');
 const split=txt.indexOf('\n\n');
 assert.equal(txt.slice(0,split),'Capítulo '+row.chapter+' — '+chapter.title);
 assert.equal(txt.slice(split+2).trim(),chapter.body);
 if(row.editorialCompletion) assert(chapter.body.endsWith('*'+row.editorialCompletion+'*'));
 assert.equal(chapter.title,row.title);assert.equal(chapter.authorNote,false);assert(!row.offlinePending);
 assert(!chapter.body.includes('�'));assert.equal((chapter.body.replace(/^\*\*\*$/gm,'').match(/\*/g)||[]).length%2,0);
 agdActual.changeHash('#capitulo-'+row.chapter);
 assert.equal(agdActual.get('chapter-title').textContent,row.title);
 assert.equal(agdActual.get('previous').disabled,row.chapter===1);
 assert.equal(agdActual.get('next').disabled,row.chapter===1180);
 if(row.chapter<1180){agdActual.get('next').click();assert.equal(agdActual.location.hash,'capitulo-'+(row.chapter+1));}
}
for(const row of agdMap.confirmed.filter(row=>row.offlinePending)){assert(!agdActual.browser.GAME_DESIGNER_CHAPTERS.some(c=>c.id===row.chapter),'Capítulo pendente ficou no leitor');}
assert(!agdActual.browser.GAME_DESIGNER_CHAPTERS[1].body.includes('motores gráficos'));
assert(!agdActual.browser.GAME_DESIGNER_CHAPTERS[4].body.includes('não consta na fonte'));
assert.equal(agdActual.stores['entrelinhas.reading.v1'],oldState);
const agdRestart=boot(null,false,'',1280,{catalog:true,search:'?obra=almighty-game-designer',stores:agdActual.stores});
assert.equal(agdRestart.get('chapter-number').textContent,'CAPÍTULO 1180');
const agdCatalogResume=boot(null,false,'',1280,{catalog:true,stores:agdActual.stores});
assert.equal(agdCatalogResume.get('book-cards').children[0].children[4].textContent,'Continuar no capítulo 1180 →');
console.log('OK: Almighty Game Designer 1–1180, com complementos editoriais no 64, no 77 e no 96, catálogo, limites, navegação móvel simulada e retomada isolada.');

// Iron Dynasty: publicação integral dos TXT revisados, incluindo a nota separada.
const ironPath=path.join(root,'historias/iron-dynasty');
const ironMap=JSON.parse(fs.readFileSync(path.join(ironPath,'NUMERACAO-CAPITULOS.json'),'utf8'));
const ironStore={'entrelinhas.reading.v1':oldState,'entrelinhas.reading.almighty-game-designer.v1':JSON.stringify({numberingVersion:0,chapter:1170,positions:{1170:.3}})};
const otherStores={...ironStore};
const iron=boot(null,false,'#capitulo-387',390,{catalog:true,search:'?obra=iron-dynasty',stores:ironStore});
assert.equal(iron.get('book-title').textContent,'Iron Dynasty');
assert.equal(iron.get('chapter-number').textContent,'CAPÍTULO 387');
assert.equal(iron.get('chapter-title').textContent,'Pistas');
const ironEntries=iron.browser.IRON_DYNASTY_CHAPTERS;
const ironIds=[...Array.from({length:1177},(_,i)=>i+1),1177.5,...Array.from({length:7},(_,i)=>1178+i)];
assert.deepEqual(Array.from(ironEntries,c=>c.id),ironIds);
assert.equal(ironMap.confirmed.length,1185);
for(const row of ironMap.confirmed){
 const chapter=ironEntries.find(c=>c.id===row.chapter);
 const raw=fs.readFileSync(path.join(ironPath,row.file));
 const reviewed=fs.readFileSync(path.join(root,'revisoes/iron-dynasty',row.file));
 assert.deepEqual(raw,reviewed,'TXT publicado divergiu da revisão: '+row.chapter);
 const txt=raw.toString('utf8').replace(/\r\n/g,'\n').trim();
 let body=txt.slice(txt.indexOf('\n\n')+2);
 if(row.title!=='Capítulo '+row.chapter && !row.editorialNote){assert(body.startsWith(row.title+'\n\n'));body=body.slice(row.title.length+2);}
 assert.equal(chapter.body,body);
 assert.equal(chapter.authorNote,false);
 assert.equal(chapter.title,row.title);
 assert(!chapter.body.includes('�'));
 // O capítulo 10 usa um asterisco inicial como chamada da nota sobre Yao/Shun.
 const inlineBody=chapter.body.replace(/^\*\*\*$/gm,'').replace(/^\* (?=Yao e Shun são governantes lendários)/m,'');
 assert.equal((inlineBody.match(/\*/g)||[]).length%2,0,'Itálico desequilibrado: '+row.chapter);
}
assert(ironEntries.find(c=>c.id===412).body.includes('Nota desta tradução:'));
assert(ironEntries.find(c=>c.id===413).body.includes('Nota desta tradução:'));
iron.get('font-increase').click();iron.flush();iron.browser.scrollTo(0,2500);iron.listeners.scroll();iron.context.timer();
assert.equal(ironStore['entrelinhas.reading.v1'],otherStores['entrelinhas.reading.v1']);
assert.equal(ironStore['entrelinhas.reading.almighty-game-designer.v1'],otherStores['entrelinhas.reading.almighty-game-designer.v1']);
const ironSaved=JSON.parse(ironStore['entrelinhas.reading.iron-dynasty.v1']);
assert.equal(ironSaved.chapter,387);assert.equal(ironSaved.numberingVersion,0);assert.equal(ironSaved.settings.fontSize,21);assert(ironSaved.positions[387]>0);
for(const [from,to] of [[388,389],[410,411],[420,421],[657,658],[667,668],[1061,1062],[1062,1063],[1122,1123],[1143,1144],[1156,1157],[1177,1177.5],[1177.5,1178]]){
 iron.changeHash('#capitulo-'+from);iron.get('next').click();assert.equal(iron.location.hash,'capitulo-'+to);iron.changeHash('#capitulo-'+to);assert.equal(iron.get('chapter-number').textContent,'CAPÍTULO '+to);
}
const directNote=boot(null,false,'#capitulo-1177.5',1280,{catalog:true,search:'?obra=iron-dynasty'});
assert.equal(directNote.get('chapter-title').textContent,'Nota do tradutor');
const ironResume=boot(null,false,'',1280,{catalog:true,search:'?obra=iron-dynasty',stores:ironStore});
assert.equal(ironResume.get('chapter-number').textContent,'CAPÍTULO 1178');assert.equal(ironResume.saved().settings.fontSize,21);
iron.changeHash('#capitulo-1184');assert.equal(iron.get('next').disabled,true);
iron.changeHash('#capitulo-1');assert.equal(iron.get('previous').disabled,true);
assert.equal(catalog.get('book-cards').children[1].href,'?obra=iron-dynasty');
assert.equal(catalog.get('book-cards').children[1].children[3].textContent,'1185 capítulos disponíveis');
const htmlScripts=Array.from(fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)" defer><\/script>/g),m=>m[1]);
const shipped={window:{}};vm.createContext(shipped);
for(const script of htmlScripts.filter(name=>!['catalog.js','app.js'].includes(name))){assert(fs.existsSync(path.join(root,script)));vm.runInContext(fs.readFileSync(path.join(root,script),'utf8'),shipped);}
assert.equal(shipped.window.READING_BOOKS[2].chapters.length,1185,'Ordem real dos scripts não carrega toda a obra');
console.log('OK: Iron Dynasty 1–1184 e nota 1177,5, igualdade de 1.185 TXT, navegação nas lacunas recuperadas, itálicos, retomada e progresso isolados, scripts reais completos.');

// As duas capas são locais e o Clube não aparece nos cartões; seus links antigos continuam válidos.
for(const card of catalog.get('book-cards').children){assert.equal(card.children[0].tagName,'img');assert.equal(card.children[0].alt,'');assert(fs.existsSync(path.join(root,card.children[0].src)));}
assert(catalog.browser.READING_BOOKS.find(b=>b.id==='clube-da-longevidade').archived);
assert(!catalog.get('book-cards').children.some(c=>c.href.includes('clube-da-longevidade')));
