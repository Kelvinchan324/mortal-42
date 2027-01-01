"use strict";

const key = "mortal42-console-v1";
const abilities = ["STR","DEX","CON","INT","WIS","CHA"];
const seed = {
  name:"M.O.R.T.A.L.-42", campaign:"", background:"Soldier (suggested)", level:3,
  ac:17, hp:24, maxHp:24, tempHp:0, speed:30, gold:0, edition:"legacy",
  scores:{STR:8,DEX:14,CON:14,INT:16,WIS:12,CHA:10},
  skills:"Arcana, Investigation", tools:"Thieves’, Tinker’s, Woodcarver’s", languages:"Common",
  equipment:"Scale mail, shield, artisan’s tools, cloak, mask, pressed white flower",
  voice:"", dm:"", slotUse:[], unitHp:15, unitActive:false, mode:"Protector",
  picks:{cantrip:["Fire Bolt","Mending"], spell:["Cure Wounds","Faerie Fire","Detect Magic","Sanctuary"], legacy:["Enhanced Defense","Enhanced Arcane Focus"], revised:[]},
  extra:"", sessions:[]
};
const options = {
  cantrip:[["Fire Bolt","Ranged damage"],["Ray of Frost","Damage and movement control"],["Mending","Repair and Unit 13 flavor"],["Guidance","Ability check support"],["Mage Hand","Reach and utility"],["Prestidigitation","Small magical tricks"]],
  spell:[["Cure Wounds","1st · healing"],["Faerie Fire","1st · mark targets"],["Detect Magic","1st · investigation"],["Sanctuary","1st · protect an ally"],["Absorb Elements","1st · elemental defense, verify edition"],["Aid","2nd · improve durability"],["Web","2nd · area control"],["Lesser Restoration","2nd · remove certain conditions"]],
  legacy:[["Enhanced Defense","2+ · armor or shield"],["Enhanced Arcane Focus","2+ · spell attacks"],["Repeating Shot","2+ · eligible ranged weapon"],["Mind Sharpener","2+ · concentration support"]],
  revised:[["Bag of Holding","2+ · carrying utility"],["Goggles of Night","2+ · vision utility"],["Wand of the War Mage +1","6+ · spell attacks"]]
};
const progression = [[2,0,0,0,0],[2,0,0,0,0],[3,0,0,0,0],[3,0,0,0,0],[4,2,0,0,0],[4,2,0,0,0],[4,3,0,0,0],[4,3,0,0,0],[4,3,2,0,0],[4,3,2,0,0],[4,3,3,0,0],[4,3,3,0,0],[4,3,3,1,0],[4,3,3,1,0],[4,3,3,2,0],[4,3,3,2,0],[4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2]];
const modes = {Protector:"Support. Choose it when the party needs temporary HP and can stay close to the cannon.",Flamethrower:"Area damage. Choose it when enemies tend to cluster and you can position safely.","Force Ballista":"Ranged force damage and positioning. Choose it when targets are spread out or movement matters."};
const $ = id => document.getElementById(id);
const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cap = (value, low, high) => Math.max(low, Math.min(high, Math.trunc(Number(value) || 0)));
const mod = score => Math.floor((score - 10) / 2);
const signed = n => n < 0 ? String(n) : "+" + n;
function normalize(raw) {
  const data = structuredClone(seed);
  for (const field of ["name","campaign","background","skills","tools","languages","equipment","voice","dm","extra"]) if (typeof raw[field] === "string") data[field] = raw[field];
  for (const [field,min,max] of [["level",1,20],["ac",0,99],["maxHp",1,999],["speed",0,999],["tempHp",0,999],["gold",0,999999]]) data[field] = cap(raw[field] ?? seed[field],min,max);
  data.hp = cap(raw.hp ?? seed.hp,0,data.maxHp);
  data.unitHp = cap(raw.unitHp ?? seed.unitHp,0,data.level*5);
  data.unitActive = raw.unitActive === true && data.level >= 3;
  data.mode = Object.hasOwn(modes,raw.mode) ? raw.mode : seed.mode;
  data.edition = raw.edition === "revised" ? "revised" : "legacy";
  for (const ability of abilities) data.scores[ability] = cap(raw.scores?.[ability] ?? seed.scores[ability],1,30);
  for (const type of Object.keys(options)) if (Array.isArray(raw.picks?.[type])) data.picks[type] = [...new Set(raw.picks[type].filter(name => options[type].some(option => option[0] === name)))];
  data.slotUse = progression[data.level-1].map((max,i)=>cap(raw.slotUse?.[i],0,max));
  if (Array.isArray(raw.sessions)) data.sessions = raw.sessions.filter(s => s && typeof s.title === "string" && typeof s.date === "string").map((s,i)=>({
    id:typeof s.id === "string" ? s.id : "import-" + i, title:s.title, date:s.date,
    recap:typeof s.recap === "string" ? s.recap : "", loot:typeof s.loot === "string" ? s.loot : "", reflection:typeof s.reflection === "string" ? s.reflection : ""
  }));
  return data;
}
let state;
try { state = normalize(JSON.parse(localStorage.getItem(key) || "{}")); }
catch { state = normalize({}); }
let editing = null;
function save(message = "Saved in this browser. Export a backup to move to another device.") {
  try { localStorage.setItem(key,JSON.stringify(state)); $("status").textContent = message; }
  catch { $("status").textContent = "Browser storage is unavailable or full. Export a backup before closing."; }
}
function input(field,label,number=false,min=0,max=999) {
  return `<label>${label}<input data-field="${field}" type="${number?"number":"text"}" ${number?`min="${min}" max="${max}"`:""} value="${escape(state[field])}"></label>`;
}
function memo(field,label) {
  return `<label class="full">${label}<textarea data-field="${field}" rows="3">${escape(state[field])}</textarea></label>`;
}
function select(field,label,items) {
  return `<label>${label}<select data-field="${field}">${items.map(([id,text])=>`<option value="${id}" ${state[field]===id?"selected":""}>${text}</option>`).join("")}</select></label>`;
}
function render() {
  const prof = 2+Math.floor((state.level-1)/4);
  const int = mod(state.scores.INT);
  const track = state.edition;
  const maxSpell = progression[state.level-1].filter(Boolean).length;
  const prepared = track==="legacy"?Math.max(1,int+Math.floor(state.level/2)):null;
  $("summary").innerHTML = [["Hit points",state.hp+" / "+state.maxHp],["Temp HP",state.tempHp],["Armor class",state.ac],["Initiative",signed(mod(state.scores.DEX))],["Proficiency",signed(prof)],["Spell attack",signed(int+prof)],["Spell save DC",8+int+prof]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join("");
  $("identity").innerHTML = input("name","Name")+input("campaign","Campaign")+input("background","Background")+input("level","Artificer level",true,1,20)+input("ac","Armor class",true,0,99)+input("speed","Speed (ft.)",true)+input("hp","Current HP",true,0,state.maxHp)+input("maxHp","Max HP",true,1)+input("tempHp","Temp HP",true);
  $("abilities").innerHTML = abilities.map(a=>`<div class="ability"><label>${a}<input type="number" min="1" max="30" data-ability="${a}" value="${state.scores[a]}"></label><small>Mod ${signed(mod(state.scores[a]))}<br>Save ${signed(mod(state.scores[a])+(["CON","INT"].includes(a)?prof:0))}</small></div>`).join("");
  $("gear").innerHTML = input("skills","Proficient skills")+input("tools","Proficient tools")+input("languages","Languages")+input("gold","Gold",true,0,999999)+memo("equipment","Equipment and treasures")+memo("voice","Communication and roleplay");
  $("slots").innerHTML = progression[state.level-1].map((max,i)=>max?`<div class="slot"><strong>Level ${i+1} · ${max-state.slotUse[i]} / ${max}</strong>${Array.from({length:max},(_,j)=>`<label><input type="checkbox" data-slot="${i}" data-index="${j}" ${j<state.slotUse[i]?"checked":""}>Slot ${j+1} used</label>`).join("")}</div>`:"").join("");
  $("ruleField").innerHTML = select("edition","Ruleset", [["legacy","Legacy · Tasha’s Cauldron of Everything"],["revised","Revised · Eberron: Forge of the Artificer"]]);
  $("rulesText").textContent = track==="legacy"?"Level 2 brings Infuse Item. The prepared-spell total below excludes always-prepared subclass spells.":"Level 2 brings Replicate Magic Item plans. Use your book’s class table for prepared spells and plans. Your legacy and revised selections are saved separately.";
  $("progress").textContent = state.level < 3 ? "Artillerist and Unit 13 unlock at Artificer level 3." : state.level < 5 ? "Eldritch Cannon is available. Arcane Firearm unlocks at Artificer level 5." : "Eldritch Cannon and Arcane Firearm are available. Check your book for higher-level upgrades.";
  let subclass = "";
  if (state.level >= 3) subclass = "Always prepared from Artillerist: " + [ [3,"Shield, Thunderwave"],[5,"Scorching Ray, Shatter"],[9,"Fireball, Wind Wall"],[13,"Ice Storm, Wall of Fire"],[17,"Cone of Cold, Wall of Force"] ].filter(([level])=>state.level>=level).map(([,names])=>names).join("; ") + ".";
  $("choices").innerHTML = [["cantrip","Cantrips"],["spell","Prepared options"],[track,track==="legacy"?"Infusion shortlist":"Magic item plan shortlist"]].map(([type,title])=>`<article class="card"><h3>${title}</h3><p>${state.picks[type].length} selected${type==="spell"&&prepared!==null?" · legacy target "+prepared:""}</p>${options[type].map(([name,desc])=>{
    const locked = type==="spell" ? Number(desc[0])>maxSpell : ["legacy","revised"].includes(type) && Number(desc[0])>state.level;
    return `<label class="choice"><input type="checkbox" data-pick="${type}" value="${name}" ${state.picks[type].includes(name)?"checked":""} ${locked&&!state.picks[type].includes(name)?"disabled":""}><span>${name} <small class="muted">· ${desc}${locked?" · later level":""}</small></span></label>`;
  }).join("")}${type==="spell" && subclass?`<p class="muted">${subclass}</p>`:""}</article>`).join("")+`<article class="card"><h3>Other choices</h3>${memo("extra","Spells, tools, plans, feats or custom choices")}</article>`;
  $("homebrew").innerHTML = memo("dm","Approved rules and questions for your DM");
  $("unitStats").textContent = state.level < 3 ? "Available at Artificer level 3." : (state.unitActive?"Deployed":"Inactive")+" · AC 18 · "+state.unitHp+" / "+state.level*5+" HP";
  $("unitFields").innerHTML = select("mode","Configuration", Object.keys(modes).map(k=>[k,k])) + input("unitHp","Current cannon HP",true,0,state.level*5);
  document.querySelector('[data-action="deploy"]').disabled = state.level < 3;
  $("modeHelp").textContent = modes[state.mode];
  renderJournal();
}
function renderJournal() {
  const query = $("search").value.trim().toLowerCase();
  const rows = [...state.sessions].sort((a,b)=>b.date.localeCompare(a.date)).filter(item=>[item.title,item.date,item.recap,item.loot,item.reflection].join(" ").toLowerCase().includes(query));
  $("sessions").innerHTML = rows.map(item=>`<article class="card entry"><h3>${escape(item.title)}</h3><time>${escape(item.date)}</time>${[["Recap",item.recap],["NPCs, quests & loot",item.loot],["Reflection",item.reflection]].filter(([,v])=>v).map(([k,v])=>`<p><strong>${k}</strong><br>${escape(v)}</p>`).join("")}<div class="controls"><button data-edit="${escape(item.id)}">Edit</button><button data-delete="${escape(item.id)}">Delete</button></div></article>`).join("") || `<p class="muted">${query?"No matching sessions.":"Your first session will appear here."}</p>`;
}
function tab(name){
  for(const btn of document.querySelectorAll("[data-tab]")) {
    const selected=btn.dataset.tab===name;
    $(btn.dataset.tab).hidden=!selected;
    if(selected)btn.setAttribute("aria-current","page");else btn.removeAttribute("aria-current");
  }
}
function resetEditor(){
  editing=null;
  $("session").reset();
  $("sessionHeading").textContent="New session";
  $("cancel-edit").hidden=true;
  const now = new Date();
  $("session").elements.date.value=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
document.addEventListener("change",event=>{
  const {field,ability,pick,slot,index}=event.target.dataset;
  if(field) {
    state[field]=event.target.type==="number"?cap(event.target.value,Number(event.target.min),Number(event.target.max)):event.target.value;
  } else if(ability) state.scores[ability]=cap(event.target.value,1,30);
  else if(pick) state.picks[pick]=event.target.checked?[...state.picks[pick],event.target.value]:state.picks[pick].filter(name=>name!==event.target.value);
  else if(slot!==undefined)state.slotUse[slot]=Number(index)+(event.target.checked?1:0);
  else return;
  state=normalize(state);save();
  if (event.target.type === "text" || event.target.tagName === "TEXTAREA") return;
  render();
});
document.addEventListener("click",event=>{
  const button = event.target.closest("button"); if(!button)return;
  const {tab:target,action,preset,edit,delete:remove}=button.dataset;
  if(target){tab(target);return;}
  if(edit!==undefined) {
    const item=state.sessions.find(s=>s.id===edit);if(!item)return;
    editing=edit;
    for(const f of ["title","date","recap","loot","reflection"]) $("session").elements[f].value=item[f];
    $("sessionHeading").textContent="Edit session"; $("cancel-edit").hidden=false;
    $("session").elements.title.focus();return;
  }
  if(remove!==undefined) {
    if(!confirm("Delete this session?"))return;
    state.sessions=state.sessions.filter(s=>s.id!==remove);
    if(editing===remove)resetEditor();
  } else if(preset) {
    if(!confirm("Replace the current cantrip and prepared-spell selections with this suggestion?"))return;
    state.picks.cantrip=preset==="protector"?["Fire Bolt","Mending"]:["Fire Bolt","Ray of Frost"];
    state.picks.spell=preset==="protector"?["Cure Wounds","Faerie Fire","Detect Magic","Sanctuary"]:["Cure Wounds","Faerie Fire","Detect Magic","Absorb Elements"];
    state.mode=preset==="protector"?"Protector":"Force Ballista";
  } else if(action) {
    const amount=cap($("amount").value,1,999);
    if(action==="damage"){
      const absorbed=Math.min(state.tempHp,amount);
      state.tempHp-=absorbed;state.hp-=amount-absorbed;
    }
    if(action==="heal")state.hp+=amount;
    if(action==="reset-slots")state.slotUse=[];
    if(action==="deploy" && state.level>=3){state.unitActive=true;state.unitHp=state.level*5;}
    if(action==="stow")state.unitActive=false;
  } else return;
  state=normalize(state);save();render();
});
$("session").addEventListener("submit",event=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(event.target));
  if(!data.title.trim()){ $("session").elements.title.focus();return; }
  const id=editing ?? (globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36));
  const entry={...data,title:data.title.trim(),id};
  state.sessions=editing?state.sessions.map(s=>s.id===id?entry:s):[...state.sessions,entry];
  save("Session saved.");resetEditor();renderJournal();
});
$("cancel-edit").addEventListener("click",resetEditor);
$("search").addEventListener("input",renderJournal);
$("export").addEventListener("click",()=>{
  const objectUrl=URL.createObjectURL(new Blob([JSON.stringify({schema:"mortal42-v1", data:state},null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=objectUrl;a.download="mortal-42-campaign-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
});
$("import").addEventListener("change",async event=>{
  const input=event.target, file=input.files[0];if(!file)return;
  try {
    const raw=JSON.parse(await file.text());
    if(!raw || raw.schema!=="mortal42-v1" || !raw.data || !Array.isArray(raw.data.sessions))throw Error();
    if(!confirm("Replace this browser’s saved sheet and sessions with this backup?"))return;
    state=normalize(raw.data);save("Backup restored.");resetEditor();render();
  } catch { $("status").textContent="Could not import this file. Select a Campaign Console JSON backup."; }
  finally { input.value=""; }
});
tab("sheet");resetEditor();render();
