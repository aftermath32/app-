const screens=["Dashboard","Businesses","Business Upgrades","Vehicles","Los Santos Customs","Benny’s","HSW","Weapons","Heists","Achievements","Creator","Settings"];let raw;let state=JSON.parse(localStorage.qyvGtaState||'{"done":{},"money":0,"spent":0,"deaths":0,"episodes":[],"screen":"Dashboard","vehicleCat":"All","theme":"vice","sound":false,"compact":false,"runName":"No Death Run"}');const $=q=>document.querySelector(q),key=(t,n)=>t+":"+n;async function init(){raw=await fetch("./data/items.json").then(r=>r.json()).catch(()=>null);if(!raw){document.body.innerHTML="<h1 style='padding:20px'>Use START_WINDOWS.bat to open the app.</h1>";return}applyPrefs();renderNav();go(state.screen||"Dashboard");checkAchievements(false)}function save(){localStorage.qyvGtaState=JSON.stringify(state);applyPrefs()}function applyPrefs(){document.body.dataset.theme=state.theme||'vice';document.body.classList.toggle('compact',!!state.compact)}function done(t,n){return!!state.done[key(t,n)]}function safe(s){return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function setDone(t,n,v){state.done[key(t,n)]=v;if(t==="vehicles"&&v){let item=raw.vehicles.find(x=>x.name===n);state.spent+=priceNum(item?.price)}save();checkAchievements(true);go(state.screen)}function priceNum(p=""){let m=String(p).replace(/[^0-9]/g,"");return Number(m||0)}function pctFor(type){let total=0,d=0;if(type==="all"){["businesses","vehicles","weapons"].forEach(t=>{total+=raw[t].length;d+=raw[t].filter(x=>done(t,x.name)).length});raw.heists.forEach(h=>h.tasks.forEach(task=>{total++;if(done("heists",h.name+" - "+task))d++}))}else if(type==="heists"){raw.heists.forEach(h=>h.tasks.forEach(task=>{total++;if(done("heists",h.name+" - "+task))d++}))}else{total=raw[type].length;d=raw[type].filter(x=>done(type,x.name)).length}return total?Math.round(d/total*100):0}function countFor(type){if(type==="heists"){let total=0,d=0;raw.heists.forEach(h=>h.tasks.forEach(task=>{total++;if(done("heists",h.name+" - "+task))d++}));return[d,total]}let arr=raw[type];return[arr.filter(x=>done(type,x.name)).length,arr.length]}function icon(s){return{Dashboard:"🏠",Businesses:"🏢","Business Upgrades":"🛠️",Vehicles:"🚗","Los Santos Customs":"🔧","Benny’s":"🧰",HSW:"⚡",Weapons:"🔫",Heists:"💎",Achievements:"🏆",Creator:"🎬",Settings:"⚙️"}[s]||"•"}function renderNav(){
let groups=[
 {name:"Dashboard",items:["Dashboard"]},
 {name:"Businesses",items:["Businesses","Business Upgrades"]},
 {name:"Vehicles",items:["Vehicles","Los Santos Customs","Benny’s","HSW"]},
 {name:"Weapons",items:["Weapons"]},
 {name:"Heists",items:["Heists"]},
 {name:"Achievements",items:["Achievements"]},
 {name:"Creator",items:["Creator"]},
 {name:"Settings",items:["Settings"]}
];
state.openGroups=state.openGroups||{"Businesses":false,"Vehicles":false};
$("#nav").innerHTML=groups.map(g=>{
 if(g.items.length===1){let s=g.items[0];return `<button class="navbtn ${state.screen===s?"active":""}" onclick="go('${s}')">${icon(s)} ${s}</button>`}
 let open=state.openGroups[g.name]||g.items.includes(state.screen);
 return `<button class="navbtn group ${open?'open':''}" onclick="state.openGroups['${g.name}']=!${open};save();renderNav()">${open?'▾':'▸'} ${icon(g.name)} ${g.name}</button>`+
 (open?`<div class="subnav">${g.items.map(s=>`<button class="subbtn ${state.screen===s?"active":""}" onclick="go('${s}')">${icon(s)} ${s}</button>`).join("")}</div>`:"")
}).join("")
}function go(s){state.screen=s;save();renderNav();$("#title").textContent=s;$("#subtitle").textContent={Dashboard:"Your challenge command centre",Businesses:"Own every major money maker","Business Upgrades":"Track upgrades for each business",Vehicles:"50 key vehicles for the challenge","Los Santos Customs":"Track normal vehicle upgrades","Benny’s":"Track Benny’s conversion upgrades",HSW:"Track Hao’s Special Works upgrades",Weapons:"Build your full armoury",Heists:"Setups, finales and major missions",Achievements:"Unlock milestones as you progress",Creator:"Plan Qyvorix videos",Settings:"Save, export and reset"}[s];$("#screen").innerHTML=({"Dashboard":Dashboard,"Businesses":Businesses,"Business Upgrades":BusinessUpgrades,"Vehicles":Vehicles,"Los Santos Customs":LosSantosCustoms,"Benny’s":Bennys,"HSW":HSW,"Weapons":Weapons,"Heists":Heists,"Achievements":Achievements,"Creator":Creator,"Settings":Settings})[s]()}function Dashboard(){
let p=pctFor("all"),[bd,bt]=countFor("businesses"),[vd,vt]=countFor("vehicles"),[wd,wt]=countFor("weapons"),[hd,ht]=countFor("heists");
let next=[];
if(bd<bt)next.push("Buy/mark another business");
if(vd<vt)next.push("Add one key vehicle to the garage");
if(hd<ht)next.push("Complete one heist setup or finale");
if(wd<wt)next.push("Buy one weapon");
let nextText=next[0]||"Everything tracked is complete";
return `<div class="dashboard-hero">
  <div class="hero-left">
    <div class="kicker">QYVORIX CHALLENGE BOARD</div>
    <h2>${safe(state.runName||"No Death Run")}</h2>
    <p>Own everything. Finish the missions. Keep the run clean.</p>
    <div class="wanted">${[1,2,3,4,5].map(i=>`<span class="${p>=i*20?'on':''}">★</span>`).join("")}</div>
  </div>
  <div class="hero-right">
    <div class="ring big" style="--p:${p}%"><b>${p}%</b></div>
    <div class="hero-label">OVERALL COMPLETION</div>
  </div>
</div>

<div class="grid gta-grid">
  <div class="card gta-card cash-card">
    <div class="card-tag">BANK</div>
    <h2>Cash Stack</h2>
    <div class="money-stat">$${Number(state.money).toLocaleString()}</div>
    <input type="number" id="cash" placeholder="Add cash">
    <button onclick="state.money+=Number($('#cash').value||0);save();go('Dashboard')">Update Cash</button>
    <p class="muted">Tracked spent: $${Number(state.spent).toLocaleString()}</p>
  </div>

  <div class="card gta-card status-card">
    <div class="card-tag">RUN STATUS</div>
    <h2>No Death Mode</h2>
    <div class="death-badge ${state.deaths?'dead':'alive'}">${state.deaths?'FAILED':'ALIVE'}</div>
    <p class="muted">Deaths recorded: ${state.deaths}</p>
    <button onclick="state.deaths++;save();go('Dashboard')">Add Death</button>
    <button onclick="state.deaths=0;save();go('Dashboard')">Reset Run</button>
  </div>

  <div class="card gta-card next-card">
    <div class="card-tag">NEXT MOVE</div>
    <h2>${safe(nextText)}</h2>
    <p class="muted">Small progress beats doing nothing. Tick one thing off before your next recording session.</p>
    <div class="mini-map"><span></span><span></span><span></span><span></span></div>
  </div>

  ${gtaMini("Businesses","🏢",bd,bt,pctFor("businesses"),"Money makers")}
  ${gtaMini("Vehicles","🚗",vd,vt,pctFor("vehicles"),"Garage collection")}
  ${gtaMini("Weapons","🔫",wd,wt,pctFor("weapons"),"Armoury")}
  ${gtaMini("Heists","💎",hd,ht,pctFor("heists"),"Mission board")}

  <div class="card full gta-card feed-card">
    <div class="card-tag">CREATOR FEED</div>
    <h2>Episode Push</h2>
    <div class="feed-row"><b>Title idea:</b> I Tried GTA Online With ZERO Deaths...</div>
    <div class="feed-row"><b>Thumbnail idea:</b> Your character + red “0 DEATHS?” text + explosion behind.</div>
    <div class="feed-row"><b>Recording task:</b> Capture one clean mission, one fail moment, and one money update.</div>
  </div>
</div>`}
function gtaMini(t,emoji,d,total,p,label){
return `<div class="card gta-card progress-card">
  <div class="card-tag">${safe(label)}</div>
  <h2>${emoji} ${t}</h2>
  <div class="stat">${p}%</div>
  <div class="bar gta-bar"><div class="fill" style="width:${p}%"></div></div>
  <p class="muted">${d} / ${total} completed</p>
</div>`}
function mini(t,d,total,p){return `<div class="card"><h2>${icon(t)} ${t}</h2><div class="stat">${p}%</div><div class="bar"><div class="fill" style="width:${p}%"></div></div><p class="muted">${d} / ${total}</p></div>`}function Businesses(){return listScreen("businesses",raw.businesses.map(x=>({...x,meta:"Business"})))}
function upgradeItemHtml(type, id, name, meta){
 let is=done(type,id);let js=String(id).replaceAll("\\","\\\\").replaceAll("'","\\'");
 return `<label class="item upgrade-item ${is?"done":""}"><input class="check" type="checkbox" ${is?"checked":""} onchange="setDone('${type}','${js}',this.checked)"><div><div class="name"><b>${safe(name)}</b></div><div class="pill">${safe(meta||"")}</div></div><div>${is?"✅":"⬜"}</div></label>`
}
function BusinessUpgrades(){
 let businesses=raw.businesses.map(x=>x.name);
 state.bizUpgrade=state.bizUpgrade||businesses[0];
 let ups=(raw.businessUpgrades&&raw.businessUpgrades[state.bizUpgrade])||[];
 let d=ups.filter(u=>done("businessUpgrades",state.bizUpgrade+" - "+u)).length;
 let p=ups.length?Math.round(d/ups.length*100):0;
 return `<div class="toolbar"><select onchange="state.bizUpgrade=this.value;save();go('Business Upgrades')">${businesses.map(b=>`<option ${state.bizUpgrade===b?'selected':''}>${safe(b)}</option>`).join("")}</select></div>
 <div class="card full"><h2>${safe(state.bizUpgrade)} Upgrades</h2><div class="bar"><div class="fill" style="width:${p}%"></div></div><p class="muted">${d} / ${ups.length} upgrades complete</p></div>
 <div class="list">${ups.map(u=>upgradeItemHtml("businessUpgrades",state.bizUpgrade+" - "+u,u,state.bizUpgrade)).join("")}</div>`
}
function vehicleUpgradePage(title,type,items){
 let vehicles=raw.vehicles.map(x=>x.name);
 state.vehicleUpgrade=state.vehicleUpgrade||vehicles[0];
 let d=items.filter(u=>done(type,state.vehicleUpgrade+" - "+u)).length;
 let p=items.length?Math.round(d/items.length*100):0;
 return `<div class="toolbar"><select onchange="state.vehicleUpgrade=this.value;save();go('${title}')">${vehicles.map(v=>`<option ${state.vehicleUpgrade===v?'selected':''}>${safe(v)}</option>`).join("")}</select></div>
 <div class="card full"><h2>${safe(state.vehicleUpgrade)} — ${safe(title)}</h2><div class="bar"><div class="fill" style="width:${p}%"></div></div><p class="muted">${d} / ${items.length} upgrades complete</p></div>
 <div class="list">${items.map(u=>upgradeItemHtml(type,state.vehicleUpgrade+" - "+u,u,title)).join("")}</div>`
}
function LosSantosCustoms(){return vehicleUpgradePage("Los Santos Customs","lscUpgrades",raw.lscUpgrades||[])}
function Bennys(){return vehicleUpgradePage("Benny’s","bennysUpgrades",raw.bennysUpgrades||[])}
function HSW(){return vehicleUpgradePage("HSW","hswUpgrades",raw.hswUpgrades||[])}
function Weapons(){return listScreen("weapons",raw.weapons.map(x=>({...x,meta:"Weapon"})))}function Vehicles(){let cats=["All",...new Set(raw.vehicles.map(v=>v.category))];let q=($("#search")?.value||"").toLowerCase();let arr=raw.vehicles.filter(v=>(state.vehicleCat==="All"||v.category===state.vehicleCat)&&v.name.toLowerCase().includes(q));return `<div class="toolbar"><input id="search" placeholder="Search vehicles..." oninput="go('Vehicles')"></div><div class="tabs">${cats.map(c=>`<button class="tab ${state.vehicleCat===c?"active":""}" onclick="state.vehicleCat='${safe(c)}';save();go('Vehicles')">${safe(c)}</button>`).join("")}</div>${listHtml("vehicles",arr.map(x=>({...x,meta:x.category+" • "+x.price})))}`}function Heists(){return `<div class="list">`+raw.heists.map(h=>`<div class="card full"><h2>${safe(h.name)}</h2>${h.tasks.map(t=>itemHtml("heists",h.name+" - "+t,t,"Task")).join("")}</div>`).join("")+`</div>`}function listScreen(type,arr){let p=pctFor(type),[d,total]=countFor(type);return `<div class="card full"><h2>${p}% Complete</h2><div class="bar"><div class="fill" style="width:${p}%"></div></div><p class="muted">${d} / ${total}</p></div>${listHtml(type,arr)}`}function listHtml(type,arr){return `<div class="list">${arr.map(x=>itemHtml(type,x.name,x.name,x.meta)).join("")}</div>`}function itemHtml(type,id,name,meta){let is=done(type,id);let js=String(id).replaceAll("\\","\\\\").replaceAll("'","\\'");return `<label class="item ${is?"done":""}"><input class="check" type="checkbox" ${is?"checked":""} onchange="setDone('${type}','${js}',this.checked)"><div><div class="name"><b>${safe(name)}</b></div><div class="pill">${safe(meta||"")}</div></div><div>${is?"✅":"⬜"}</div></label>`}function Achievements(){let unlocked=getAch();return `<div class="grid">${raw.achievements.map(a=>`<div class="card ach ${unlocked.includes(a.name)?"":"locked"}"><h2>${unlocked.includes(a.name)?"🏆":"🔒"} ${safe(a.name)}</h2><p class="muted">${safe(a.description)}</p></div>`).join("")}</div>`}function getAch(){let a=[],[bd,bt]=countFor("businesses"),[vd,vt]=countFor("vehicles"),[wd,wt]=countFor("weapons"),[hd,ht]=countFor("heists"),overall=pctFor("all");let any=Object.values(state.done).some(Boolean);if(any)a.push("First Step");if(bd>=1)a.push("First Business");if(bd===bt)a.push("Business King");if(vd>=1)a.push("First Ride");if(vd>=10)a.push("Garage Flex");if(vd===vt)a.push("Vehicle Collector");if(wd>=10)a.push("Armed Up");if(wd===wt)a.push("Weapon Collector");if(hd>=1)a.push("First Heist");if(hd>=25)a.push("Heist Grinder");if(hd===ht)a.push("Mastermind Energy");if(state.money>=1000000)a.push("Millionaire");if(state.spent>=10000000)a.push("Big Spender");if(state.deaths===0)a.push("Clean Run");if(state.episodes.length)a.push("Qyvorix Upload");if(overall>=50)a.push("Halfway There");if(overall>=100)a.push("Legendary");return a}let lastAch=JSON.parse(localStorage.qyvAch||"[]");function checkAchievements(show){let now=getAch(),fresh=now.filter(x=>!lastAch.includes(x));if(show)fresh.forEach(x=>toast("Achievement unlocked: "+x));lastAch=now;localStorage.qyvAch=JSON.stringify(now)}function toast(msg){$("#toast").innerHTML=`<div class="toast">${safe(msg)}</div>`;setTimeout(()=>$("#toast").innerHTML="",2600)}function Creator(){return `<div class="grid"><div class="card wide creatorbox"><h2>Episode Planner</h2><input id="epTitle" placeholder="Episode title"><textarea id="epNotes" rows="6" placeholder="Plan, thumbnail idea, intro, outro..."></textarea><button onclick="state.episodes.unshift({title:$('#epTitle').value||'Untitled',notes:$('#epNotes').value,date:new Date().toLocaleDateString()});save();checkAchievements(true);go('Creator')">Save Episode</button></div><div class="card"><h2>Title Ideas</h2><p>I Tried GTA Online With ZERO Deaths</p><p>Can I Own Everything In GTA Online?</p><p>The Most Painful GTA Challenge</p></div><div class="card full"><h2>Saved Episodes</h2>${state.episodes.map((e,i)=>`<div class="item"><div>🎬</div><div><b>${safe(e.title)}</b><p class="muted">${safe(e.notes||"")}</p></div><button onclick="state.episodes.splice(${i},1);save();go('Creator')">Delete</button></div>`).join("")||"<p class='muted'>No episodes yet.</p>"}</div></div>`}function Settings(){return `<div class="grid">
<div class="card full"><h2>⚙️ App Settings</h2><p class="muted">Customize your Qyvorix GTA Companion app.</p></div>

<div class="card">
<h2>🎨 Theme</h2>
<p class="muted">Change the app colour style.</p>
<select onchange="state.theme=this.value;save();go('Settings')">
<option value="vice" ${state.theme==='vice'?'selected':''}>Vice Neon</option>
<option value="dark" ${state.theme==='dark'?'selected':''}>Dark Criminal</option>
<option value="money" ${state.theme==='money'?'selected':''}>Money Green</option>
<option value="heat" ${state.theme==='heat'?'selected':''}>Heatwave Orange</option>
</select>
</div>

<div class="card">
<h2>☠️ Run Name</h2>
<p class="muted">Name your current challenge run.</p>
<input id="runNameInput" value="${safe(state.runName||'No Death Run')}" placeholder="Run name">
<br><br>
<button onclick="state.runName=$('#runNameInput').value||'No Death Run';save();toast('Run name saved')">Save Run Name</button>
</div>

<div class="card">
<h2>📱 Display</h2>
<p class="muted">Make lists smaller if you want more on screen.</p>
<button onclick="state.compact=!state.compact;save();go('Settings')">${state.compact?'Turn Compact Off':'Turn Compact On'}</button>
</div>

<div class="card">
<h2>💾 Export Save</h2>
<p class="muted">Download a backup of your progress.</p>
<button onclick="exportSave()">Download Save</button>
</div>

<div class="card">
<h2>📥 Import Save</h2>
<p class="muted">Restore a save file you exported before.</p>
<input type="file" onchange="importSave(event)">
</div>

<div class="card">
<h2>🧹 Reset Progress</h2>
<p class="muted">Deletes checklist progress, cash, deaths, and notes.</p>
<button onclick="if(confirm('Reset all progress?')){localStorage.removeItem('qyvGtaState');localStorage.removeItem('qyvAch');location.reload()}">Reset App</button>
</div>

<div class="card wide">
<h2>📊 App Info</h2>
<p><b>Version:</b> v0.3 Settings Update</p>
<p><b>Tracks:</b> ${raw.businesses.length} businesses, ${raw.vehicles.length} vehicles, ${raw.weapons.length} weapons, ${raw.heists.length} heist groups.</p>
<p><b>Storage:</b> Saves automatically in this browser using local storage.</p>
</div>

<div class="card">
<h2>🏆 Achievement Test</h2>
<p class="muted">Check that popups are working.</p>
<button onclick="toast('Achievement unlocked: Test Trophy')">Show Popup</button>
</div>
</div>`}
function exportSave(){let b=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="qyvorix-gta-save.json";a.click()}function importSave(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{state=JSON.parse(r.result);save();go("Dashboard")};r.readAsText(f)}init();