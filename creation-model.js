// Pure data contracts for the six scene workbenches. No DOM, storage, or scoring.
const WORLD_SCENES = Object.freeze([
  { id:'story', type:'story', host:'elephant', title:'故事森林', subtitle:'讲出属于自己的故事', workLabel:'三格故事', missionId:'cloud-story' },
  { id:'maker', type:'maker', host:'tiger', title:'奇想工坊', subtitle:'让一个想法慢慢成形', workLabel:'小发明', missionId:'box-machine' },
  { id:'courage', type:'courage', host:'lion', title:'勇气山丘', subtitle:'把想做的事分成小步', workLabel:'勇气路线', missionId:'first-step' },
  { id:'nature', type:'nature', host:'seal', title:'发现海湾', subtitle:'猜一猜，再观察', workLabel:'观察记录', missionId:'float-boat' },
  { id:'kindness', type:'kindness', host:'all', title:'暖心花园', subtitle:'把感谢和心意送给家人', workLabel:'暖心卡片', missionId:'gratitude-post' },
  { id:'life', type:'life', host:'turtle', title:'自理小镇', subtitle:'给身边的东西找个家', workLabel:'分类小屋', missionId:'toy-homes' }
].map(scene => Object.freeze(scene)));

const WORLD_MEMBERS = Object.freeze(['dad','mom','brother','sister']);
const WORLD_VERSION = 2;
function validRevisionId(value) {
  return typeof value==='string' && value.length>0 && value.length<=200 && value.trim().length>0;
}
const textField = max => ({kind:'text',max});
const choiceField = values => ({kind:'choice',values});
const numberField = (min,max) => ({kind:'number',min,max});
const listField = (item,max,min=0) => ({kind:'list',item,max,min});
const objectField = fields => ({kind:'object',fields});
const yesField = {kind:'boolean'};
const memberField = choiceField(WORLD_MEMBERS);

const WORLD_PAYLOAD_SCHEMAS = {
  story: objectField({character:choiceField(['whale','rabbit','bird']),name:textField(80),wish:textField(180),frames:listField(objectField({symbol:choiceField(['cloud','star','tree','house','boat','heart']),text:textField(180)}),3,3)}),
  maker: objectField({problem:textField(240),parts:listField(objectField({kind:choiceField(['box','wheel','button','divider','label']),x:numberField(0,600),y:numberField(0,300)}),12),function:textField(240),improvement:textField(240),tried:yesField}),
  courage: objectField({taskId:textField(100),goal:textField(240),steps:listField(textField(180),3,3),choice:choiceField(['start','help','rest','change']),tried:yesField}),
  nature: objectField({rows:listField(objectField({name:textField(100),guess:choiceField(['unknown','float','sink']),observed:choiceField(['untried','unknown','float','sink'])}),3,3),discovery:textField(240)}),
  kindness: objectField({recipient:memberField,mood:choiceField(['thanks','sun','rain','cloud']),decoration:choiceField(['flower','heart','star']),message:textField(240),contributions:listField(objectField({memberId:memberField,text:textField(200)}),4)}),
  life: objectField({groups:listField(textField(40),3,2),items:listField(objectField({kind:choiceField(['ball','block','car','bear','book','duck']),group:numberField(-1,2)}),12),rule:textField(240),tried:yesField})
};
const WORLD_DRAFT_SCHEMA = realm => objectField({title:textField(40),note:textField(1500),payload:WORLD_PAYLOAD_SCHEMAS[realm]});

function worldScene(id) { return WORLD_SCENES.find(scene => scene.id === id); }
function requireWorldScene(realm) {
  if (!worldScene(realm)) throw new Error(`Unknown world scene: ${String(realm)}`);
}
function newSceneDraft(realm) {
  requireWorldScene(realm);
  const payloads = {
    story: () => ({character:'whale',name:'',wish:'',frames:Array.from({length:3},()=>({symbol:'cloud',text:''}))}),
    maker: () => ({problem:'',parts:[],function:'',improvement:'',tried:false}),
    courage: () => ({taskId:'',goal:'',steps:['','',''],choice:'start',tried:false}),
    nature: () => ({rows:Array.from({length:3},()=>({name:'',guess:'unknown',observed:'untried'})),discovery:''}),
    kindness: () => ({recipient:'dad',mood:'thanks',decoration:'flower',message:'',contributions:[]}),
    life: () => ({groups:['小屋一','小屋二'],items:[],rule:'',tried:false})
  };
  return {title:'',note:'',selectionMade:false,payload:payloads[realm]()};
}
function plainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
// Tags, comments, declarations, and processing instructions share one policy.
// Plain comparisons such as "2 < 3" remain ordinary text.
const WORLD_MARKUP = /<(?:!--[\s\S]*?(?:-->|$)|![^>]*>|\?[^>]*>|\/?[a-z][^>]*>)/i;
function safeText(value,max) {
  return typeof value === 'string' ? value.replace(new RegExp(WORLD_MARKUP.source,'gi'),'').slice(0,max) : '';
}
function defaultBySchema(schema) {
  if (schema.kind === 'text') return '';
  if (schema.kind === 'choice') return schema.values[0];
  if (schema.kind === 'number') return schema.min;
  if (schema.kind === 'boolean') return false;
  if (schema.kind === 'list') return [];
  return Object.fromEntries(Object.entries(schema.fields).map(([key,field])=>[key,defaultBySchema(field)]));
}
function normalizeBySchema(schema,raw,fallback) {
  if (schema.kind === 'text') return typeof raw === 'string' ? safeText(raw,schema.max) : fallback ?? '';
  if (schema.kind === 'choice') return schema.values.includes(raw) ? raw : fallback ?? schema.values[0];
  if (schema.kind === 'number') return typeof raw === 'number' && Number.isFinite(raw) ? Math.max(schema.min,Math.min(schema.max,Math.round(raw))) : fallback ?? schema.min;
  if (schema.kind === 'boolean') return typeof raw === 'boolean' ? raw : fallback ?? false;
  if (schema.kind === 'list') {
    const source = Array.isArray(raw) ? raw : [];
    const result = source.slice(0,schema.max).map((value,index)=>normalizeBySchema(schema.item,value,Array.isArray(fallback) ? fallback[index] ?? defaultBySchema(schema.item) : defaultBySchema(schema.item)));
    while (result.length < schema.min) result.push(normalizeBySchema(schema.item,undefined,Array.isArray(fallback) ? fallback[result.length] ?? defaultBySchema(schema.item) : defaultBySchema(schema.item)));
    return result;
  }
  const input = plainObject(raw) ? raw : {};
  const result = {};
  for (const key of Object.keys(schema.fields)) result[key] = normalizeBySchema(schema.fields[key],input[key],fallback && fallback[key]);
  return result;
}
function normalizeSceneDraft(realm,raw) {
  requireWorldScene(realm);
  const draft = normalizeBySchema(WORLD_DRAFT_SCHEMA(realm),raw,newSceneDraft(realm));
  draft.selectionMade = plainObject(raw) && raw.selectionMade === true;
  if (plainObject(raw) && validRevisionId(raw.revisionOf)) draft.revisionOf=raw.revisionOf;
  if (realm === 'kindness') {
    const seen = new Set();
    const source = plainObject(raw) && plainObject(raw.payload) && Array.isArray(raw.payload.contributions) ? raw.payload.contributions : [];
    draft.payload.contributions = draft.payload.contributions.filter((item,index) => plainObject(source[index]) && WORLD_MEMBERS.includes(source[index].memberId) && !seen.has(item.memberId) && seen.add(item.memberId));
  }
  return draft;
}
function revisionDraft(work,memberId) {
  if (!work || work.memberId!==memberId || !WORLD_MEMBERS.includes(memberId) ||
      !worldScene(work.realm) || work.kind!=='creation' || !work.creation ||
      ![1,2].includes(work.creation.schemaVersion) || work.creation.type!==work.realm || !validRevisionId(work.id)) return null;
  try { validateBySchema(WORLD_PAYLOAD_SCHEMAS[work.realm],work.creation.payload,'revision source'); }
  catch { return null; }
  const raw={title:work.title||worldScene(work.realm).workLabel,note:work.note||'',
    payload:work.creation.payload,selectionMade:work.creation.selectionMade===true,revisionOf:work.id};
  const draft=normalizeSceneDraft(work.realm,raw);
  if (work.realm==='kindness') draft.payload.contributions=draft.payload.contributions.filter(item=>item.memberId===memberId);
  return draft;
}
function creationContentKey(realm,draft) {
  const d=normalizeSceneDraft(realm,draft);
  return JSON.stringify({title:d.title||worldScene(realm).workLabel,note:d.note,payload:d.payload});
}
function creationReady(realm,draft) {
  if (!worldScene(realm)) return false;
  const clean = normalizeSceneDraft(realm,draft);
  if (clean.selectionMade === true) return true;
  const p = clean.payload;
  const has = value => typeof value === 'string' && !!value.trim();
  if (realm === 'story') return has(p.name) || has(p.wish) || p.frames.some(frame=>has(frame.text) || frame.symbol !== 'cloud') || p.character !== 'whale';
  if (realm === 'maker') return has(p.problem) || p.parts.length > 0 || has(p.function) || has(p.improvement) || p.tried;
  if (realm === 'courage') return has(p.taskId) || has(p.goal) || p.steps.some(has) || p.choice !== 'start' || p.tried;
  if (realm === 'nature') return p.rows.some(row=>has(row.name) || row.guess !== 'unknown' || row.observed !== 'untried') || has(p.discovery);
  if (realm === 'kindness') return has(p.message) || p.contributions.some(item=>has(item.text)) || p.mood !== 'thanks' || p.decoration !== 'flower';
  return p.items.length > 0 || has(p.rule) || p.tried || p.groups.some((group,index)=>group !== ['小屋一','小屋二'][index]);
}
function makeCreationWork(memberId,realm,draft,id,time) {
  requireWorldScene(realm);
  if (!WORLD_MEMBERS.includes(memberId)) throw new Error('Invalid creation memberId');
  if (typeof id !== 'string' || !id.trim() || typeof time !== 'string' || !time.trim()) throw new Error('Creation id and time are required');
  const clean = normalizeSceneDraft(realm,draft);
  if (!creationReady(realm,clean)) throw new Error('Creation has no user content');
  const work={id,memberId,realm,kind:'creation',time,title:clean.title || worldScene(realm).workLabel,note:clean.note,icon:'',creation:{schemaVersion:2,type:realm,payload:clean.payload,selectionMade:clean.selectionMade}};
  if (clean.revisionOf) work.revisionOf=clean.revisionOf;
  return work;
}
function creationSummary(creation) {
  const value = creation && creation.creation ? creation.creation : creation;
  if (!value || !worldScene(value.type)) return '';
  const p = normalizeSceneDraft(value.type,{payload:value.payload}).payload;
  const named = (key,options) => options[key] || key;
  let pieces;
  if (value.type === 'story') pieces = [
    `主角：${named(p.character,{whale:'鲸鱼',rabbit:'兔子',bird:'小鸟'})}`,
    p.name && `名字：${p.name}`,p.wish && `愿望：${p.wish}`,
    ...p.frames.map((frame,index)=>`第${index+1}格：${named(frame.symbol,{cloud:'云朵',star:'星星',tree:'树',house:'小屋',boat:'小船',heart:'爱心'})}${frame.text ? `，${frame.text}` : ''}`)
  ];
  else if (value.type === 'maker') pieces = [
    p.problem && `想解决：${p.problem}`,
    ...p.parts.map((part,index)=>`部件${index+1}：${named(part.kind,{box:'盒子',wheel:'轮子',button:'按钮',divider:'隔板',label:'标签'})}（${part.x}, ${part.y}）`),
    p.function && `功能：${p.function}`,p.improvement && `改进想法：${p.improvement}`,p.tried && '尝试标记：已勾选'
  ];
  else if (value.type === 'courage') pieces = [
    p.taskId && `活动：${p.taskId}`,p.goal && `目标：${p.goal}`,
    ...p.steps.map((step,index)=>step && `第${index+1}步：${step}`),
    `选择：${named(p.choice,{start:'开始',help:'求助',rest:'休息',change:'换个办法'})}`,
    p.tried && '尝试标记：已勾选'
  ];
  else if (value.type === 'nature') pieces = [
    ...p.rows.map((row,index)=>`观察${index+1}：${row.name || '未命名'}；猜测${named(row.guess,{unknown:'未知',float:'会浮',sink:'会沉'})}；记录${named(row.observed,{untried:'未尝试',unknown:'未知',float:'浮起',sink:'沉下'})}`),
    p.discovery && `发现：${p.discovery}`
  ];
  else if (value.type === 'kindness') pieces = [
    `送给：${named(p.recipient,{dad:'爸爸',mom:'妈妈',brother:'哥哥',sister:'妹妹'})}`,
    `心情：${named(p.mood,{thanks:'感谢',sun:'晴天',rain:'雨天',cloud:'多云'})}`,
    `装饰：${named(p.decoration,{flower:'花朵',heart:'爱心',star:'星星'})}`,
    p.message && `留言：${p.message}`,
    ...p.contributions.map(item=>`${named(item.memberId,{dad:'爸爸',mom:'妈妈',brother:'哥哥',sister:'妹妹'})}：${item.text}`)
  ];
  else pieces = [
    ...p.groups.map((group,index)=>`小屋${index+1}：${group}`),
    ...p.items.map((item,index)=>`物品${index+1}：${named(item.kind,{ball:'球',block:'积木',car:'小车',bear:'小熊',book:'书',duck:'小鸭'})} → ${item.group < 0 ? '未分类' : (p.groups[item.group] || `第${item.group+1}组`)}`),
    p.rule && `分类规则：${p.rule}`,p.tried && '尝试标记：已勾选'
  ];
  return [worldScene(value.type).workLabel,...pieces.filter(item=>item && item.trim())].join(' · ');
}
function utf8Bytes(value) {
  let count = 0;
  for (const char of value) { const code = char.codePointAt(0); count += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4; }
  return count;
}
function validateBySchema(schema,value,path) {
  const fail = detail => { throw new Error(`${path}: ${detail}`); };
  if (schema.kind === 'text') { if (typeof value !== 'string' || value.length > schema.max || WORLD_MARKUP.test(value)) fail('invalid or oversized text'); return; }
  if (schema.kind === 'choice') { if (!schema.values.includes(value)) fail('invalid choice'); return; }
  if (schema.kind === 'number') { if (typeof value !== 'number' || !Number.isInteger(value) || value < schema.min || value > schema.max) fail('invalid coordinate or group'); return; }
  if (schema.kind === 'boolean') { if (typeof value !== 'boolean') fail('expected boolean'); return; }
  if (schema.kind === 'list') {
    if (!Array.isArray(value) || value.length < schema.min || value.length > schema.max) fail('invalid list length');
    value.forEach((item,index)=>validateBySchema(schema.item,item,`${path}[${index}]`));
    return;
  }
  if (!plainObject(value)) fail('expected plain object');
  for (const key of Object.keys(value)) if (!Object.hasOwn(schema.fields,key) || key === '__proto__' || key === 'prototype' || key === 'constructor') fail(`unknown key ${key}`);
  for (const key of Object.keys(schema.fields)) {
    if (!Object.hasOwn(value,key)) fail(`missing ${key}`);
    validateBySchema(schema.fields[key],value[key],`${path}.${key}`);
  }
}
function unsupportedArchiveVersion(message) {
  const error=new Error(message);
  error.code='UNSUPPORTED_ARCHIVE_VERSION';
  return error;
}
function validateWorldExtension(archive) {
  if (!plainObject(archive)) throw new Error('Archive must be a plain object');
  if (Number.isInteger(archive.worldVersion) && archive.worldVersion>WORLD_VERSION) throw unsupportedArchiveVersion('Unsupported worldVersion');
  if (Object.hasOwn(archive,'worldVersion') && ![1,WORLD_VERSION].includes(archive.worldVersion)) throw new Error('Unsupported worldVersion');
  // Index once so both drafts and works enforce ownership for known sources.
  const byId=new Map(), duplicates=new Set();
  if (Object.hasOwn(archive,'works')) {
    if (!Array.isArray(archive.works)) throw new Error('works must be a list');
    for (const work of archive.works) {
      if (!plainObject(work) || typeof work.id!=='string') continue;
      if (byId.has(work.id)) duplicates.add(work.id);
      else byId.set(work.id,work);
    }
  }
  function validateKnownRevisionTarget(id,memberId,realm) {
    if (duplicates.has(id)) return;
    const parent=byId.get(id);
    if (parent && (!plainObject(parent.creation) || parent.memberId!==memberId || parent.realm!==realm)) throw new Error('revisionOf crosses author or realm');
  }
  if (Object.hasOwn(archive,'worldDrafts')) {
    if (!plainObject(archive.worldDrafts)) throw new Error('worldDrafts must be a plain object');
    for (const memberId of Object.keys(archive.worldDrafts)) {
      if (!WORLD_MEMBERS.includes(memberId)) throw new Error(`worldDrafts: invalid member ${memberId}`);
      const byRealm = archive.worldDrafts[memberId];
      if (!plainObject(byRealm)) throw new Error(`worldDrafts.${memberId}: expected plain object`);
      for (const realm of Object.keys(byRealm)) {
        requireWorldScene(realm);
        const draft = byRealm[realm];
        if (!plainObject(draft)) throw new Error(`worldDrafts.${memberId}.${realm}: expected plain object`);
        const where=`worldDrafts.${memberId}.${realm}`;
        for (const key of Object.keys(draft)) if (!['title','note','payload','selectionMade','revisionOf'].includes(key)) throw new Error(`${where}: unknown key ${key}`);
        if (Object.hasOwn(draft,'selectionMade') && typeof draft.selectionMade!=='boolean') throw new Error(`${where}: selectionMade must be boolean`);
        if (archive.worldVersion===WORLD_VERSION && !Object.hasOwn(draft,'selectionMade')) throw new Error(`${where}: missing selectionMade`);
        if (Object.hasOwn(draft,'revisionOf') && !validRevisionId(draft.revisionOf)) throw new Error(`${where}: invalid revisionOf`);
        if (Object.hasOwn(draft,'revisionOf')) validateKnownRevisionTarget(draft.revisionOf,memberId,realm);
        validateBySchema(WORLD_DRAFT_SCHEMA(realm),{title:draft.title,note:draft.note,payload:draft.payload},where);
        if (utf8Bytes(JSON.stringify(draft)) >= 10000) throw new Error(`worldDrafts.${memberId}.${realm}: draft exceeds 10 KB`);
        if (realm === 'kindness') validateContributions(draft.payload.contributions,`worldDrafts.${memberId}.${realm}`);
      }
    }
  }
  if (Object.hasOwn(archive,'works')) {
    archive.works.forEach((work,index)=>{
      if (!plainObject(work) || !Object.hasOwn(work,'creation')) return;
      const where = `works[${index}]`;
      for (const key of Object.keys(work)) if (['__proto__','prototype','constructor'].includes(key)) throw new Error(`${where}: unsafe key ${key}`);
      const creation = work.creation;
      if (plainObject(creation) && Number.isInteger(creation.schemaVersion) && creation.schemaVersion>2) throw unsupportedArchiveVersion(`${where}: unsupported creation schemaVersion`);
      if (!plainObject(creation) || ![1,2].includes(creation.schemaVersion) || !worldScene(creation.type)) throw new Error(`${where}: unsupported creation schema or type`);
      const creationKeys=creation.schemaVersion===2 ? ['schemaVersion','type','payload','selectionMade'] : ['schemaVersion','type','payload'];
      for (const key of Object.keys(creation)) if (!creationKeys.includes(key)) throw new Error(`${where}: unknown creation key ${key}`);
      if (creation.schemaVersion===2 && typeof creation.selectionMade!=='boolean') throw new Error(`${where}: selectionMade must be boolean`);
      if (!WORLD_MEMBERS.includes(work.memberId)) throw new Error(`${where}: invalid memberId`);
      if (work.kind !== 'creation' || work.realm !== creation.type) throw new Error(`${where}: kind or realm/type mismatch`);
      if (typeof work.id !== 'string' || !work.id.trim() || typeof work.time !== 'string' || !work.time.trim()) throw new Error(`${where}: missing id or time`);
      if (Object.hasOwn(work,'revisionOf') && !validRevisionId(work.revisionOf)) throw new Error(`${where}: invalid revisionOf`);
      if (Object.hasOwn(work,'points') || Object.hasOwn(work,'score')) throw new Error(`${where}: creations cannot carry score`);
      validateBySchema(WORLD_PAYLOAD_SCHEMAS[creation.type],creation.payload,`${where}.creation.payload`);
      if (utf8Bytes(JSON.stringify(creation.payload)) >= 10000) throw new Error(`${where}: creation payload exceeds 10 KB`);
      if (creation.type === 'kindness') validateContributions(creation.payload.contributions,where);
      if (work.title !== undefined) validateBySchema(textField(40),work.title,`${where}.title`);
      if (work.note !== undefined) validateBySchema(textField(1500),work.note,`${where}.note`);
      if (work.icon !== undefined) validateBySchema(textField(10),work.icon,`${where}.icon`);
    });
    // A local historical archive may contain duplicate IDs. Its display layer handles
    // that ambiguity; only unambiguous links can be checked here.
    const links=new Map();
    for (const work of archive.works) {
      if (!plainObject(work) || !Object.hasOwn(work,'creation') || !Object.hasOwn(work,'revisionOf')) continue;
      if (work.revisionOf===work.id) throw new Error('revisionOf cycle: self reference');
      if (duplicates.has(work.id) || duplicates.has(work.revisionOf)) continue;
      const parent=byId.get(work.revisionOf);
      if (!parent) continue; // A missing source remains readable.
      validateKnownRevisionTarget(work.revisionOf,work.memberId,work.realm);
      links.set(work.id,work.revisionOf);
    }
    const visited=new Set(), active=new Set();
    function visit(id) {
      if (active.has(id)) throw new Error('revisionOf cycle');
      if (visited.has(id)) return;
      active.add(id);
      if (links.has(id)) visit(links.get(id));
      active.delete(id);visited.add(id);
    }
    for (const id of links.keys()) visit(id);
  }
  return true;
}
function validateContributions(items,path) {
  const ids = items.map(item=>item.memberId);
  if (new Set(ids).size !== ids.length) throw new Error(`${path}: duplicate contribution memberId`);
}
function upgradeWorldState(saved) {
  if (Object.hasOwn(saved,'worldVersion') && saved.worldVersion!==undefined && ![1,WORLD_VERSION].includes(saved.worldVersion)) throw new Error('Unsupported worldVersion');
  if (saved.worldVersion!==WORLD_VERSION && plainObject(saved.worldDrafts)) {
    saved.worldDrafts=Object.fromEntries(Object.entries(saved.worldDrafts).map(([memberId,byRealm])=>[
      memberId,plainObject(byRealm) ? Object.fromEntries(Object.entries(byRealm).map(([realm,draft])=>[
        realm,plainObject(draft) && !Object.hasOwn(draft,'selectionMade') ? {...draft,selectionMade:false} : draft
      ])) : byRealm
    ]));
  }
  saved.worldVersion = WORLD_VERSION;
  if (!Object.prototype.hasOwnProperty.call(saved,'worldDrafts')) saved.worldDrafts = {};
  return saved;
}
