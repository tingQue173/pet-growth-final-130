// Live adapter for the pure creation model. Never awards points or changes history.
const sceneDraftCache = new Map();
let committedGrowth={works:[],history:[]};
function commitGrowthSnapshot(saved) {
  committedGrowth=JSON.parse(JSON.stringify({works:saved.works||[],history:saved.history||[]}));
}
function growthSource() { return committedGrowth; }
let sceneDraftTimer = null;
let scenePointerEdit = false;
let sceneActiveKey = '';
const sceneKey = (memberId, realm) => `${memberId}:${realm}`;
function sceneOwner(memberId, realm) {
  return WORLD_MEMBERS.includes(memberId) && !!worldScene(realm) && currentMember().id === memberId;
}
function getSceneDraft(memberId, realm) {
  if (!WORLD_MEMBERS.includes(memberId) || !worldScene(realm)) return null;
  const key = sceneKey(memberId,realm);
  const cached = sceneDraftCache.get(key);
  return normalizeSceneDraft(realm,cached ? cached.draft : state.worldDrafts?.[memberId]?.[realm]);
}
function sceneGuardContributions(memberId,realm,draft) {
  if (realm!=='kindness'||parentIsUnlocked()) return draft;
  // Cache entries have already passed this guard (or were written while unlocked).
  // Prefer them so an authorized, still-unsaved parent contribution survives relocking.
  const trusted=sceneDraftCache.get(sceneKey(memberId,realm))?.draft || state.worldDrafts?.[memberId]?.kindness;
  const other=(trusted?.payload?.contributions||[]).filter(item=>item.memberId!==memberId);
  draft.payload.contributions=[...other,...draft.payload.contributions.filter(item=>item.memberId===memberId)];
  return normalizeSceneDraft(realm,draft);
}
function scenePersistDraft(memberId,realm,draft) {
  const previous = state;
  const next = {...state,worldVersion:WORLD_VERSION,worldDrafts:{...(state.worldDrafts||{}),[memberId]:{...(state.worldDrafts?.[memberId]||{}),[realm]:draft}}};
  state = next;
  try { if (!saveState()) { state = previous; return false; } }
  catch { state = previous; return false; }
  return true;
}
function storeSceneDraft(memberId,realm,draft) {
  if (!sceneOwner(memberId,realm)) return false;
  const clean = sceneGuardContributions(memberId,realm,sceneDraftWithAuthoritativeMetadata(memberId,realm,draft));
  const key = sceneKey(memberId,realm);
  sceneDraftCache.set(key,{draft:clean,dirty:true});
  if (!scenePersistDraft(memberId,realm,clean)) return false;
  sceneDraftCache.set(key,{draft:clean,dirty:false});
  return true;
}
function scheduleSceneDraft(memberId,realm,draft) {
  if (!sceneOwner(memberId,realm)) return false;
  sceneDraftCache.set(sceneKey(memberId,realm),{draft:sceneGuardContributions(memberId,realm,sceneDraftWithAuthoritativeMetadata(memberId,realm,draft)),dirty:true});
  sceneActiveKey=sceneKey(memberId,realm);
  if (sceneDraftTimer) clearTimeout(sceneDraftTimer);
  sceneDraftTimer=setTimeout(()=>{sceneDraftTimer=null;storeSceneDraft(memberId,realm,getSceneDraft(memberId,realm));},450);
  return true;
}
function sceneDraftWithAuthoritativeMetadata(memberId,realm,draft) {
  const cached=sceneDraftCache.get(sceneKey(memberId,realm))?.draft;
  const stored=state.worldDrafts?.[memberId]?.[realm];
  const clean=normalizeSceneDraft(realm,draft);
  const revision=cached?.revisionOf||stored?.revisionOf;
  if (!Object.hasOwn(draft||{},'revisionOf') && revision) clean.revisionOf=revision;
  if (cached?.selectionMade||stored?.selectionMade) clean.selectionMade=true;
  return clean;
}
function flushSceneDraft() {
  if (sceneDraftTimer) { clearTimeout(sceneDraftTimer); sceneDraftTimer=null; }
  const form = typeof document !== 'undefined' ? document.getElementById('sceneCreationForm') : null;
  if (form && typeof captureSceneDraft==='function') {
    const memberId=form.dataset.memberId, realm=form.dataset.realm;
    if (sceneOwner(memberId,realm)) scheduleSceneDraft(memberId,realm,sceneDraftWithAuthoritativeMetadata(memberId,realm,captureSceneDraft(realm,form)));
    if (sceneDraftTimer) { clearTimeout(sceneDraftTimer); sceneDraftTimer=null; }
  }
  let ok=true;
  for (const [key,item] of sceneDraftCache) if (item.dirty) {
    const [memberId,realm]=key.split(':');
    if (!sceneOwner(memberId,realm) || !storeSceneDraft(memberId,realm,item.draft)) ok=false;
  }
  return ok;
}
function resetSceneDraftCache() {
  if (sceneDraftTimer) clearTimeout(sceneDraftTimer);
  if (typeof resetSceneEditSession==='function') resetSceneEditSession();
  sceneDraftTimer=null;scenePointerEdit=false;sceneActiveKey='';sceneDraftCache.clear();
}
function hasPendingSceneDraft() {
  return !!sceneDraftTimer || scenePointerEdit || [...sceneDraftCache.values()].some(item=>item.dirty);
}
function sceneSameContent(work,draft,realm) {
  return work.memberId===currentMember().id && work.realm===realm && work.kind==='creation' &&
    work.creation && creationContentKey(realm,{title:work.title,note:work.note,payload:work.creation.payload})===creationContentKey(realm,draft);
}
function beginSceneRevision(memberId,workId,{replace=false}={}) {
  if (!WORLD_MEMBERS.includes(memberId) || currentMember().id!==memberId) return {ok:false,reason:'只能以当前成员身份改版'};
  const found=findUniqueWork(state.works||[],workId);
  if (found.status!=='ok') return {ok:false,reason:'原作不存在或来源不唯一'};
  const work=found.work,realm=work.realm;
  if (!sceneOwner(memberId,realm)) return {ok:false,reason:'只能改版自己的场景作品'};
  const next=revisionDraft(work,memberId);
  if (!next) return {ok:false,reason:'原作无法载入改版'};
  if (!flushSceneDraft()) return {ok:false,reason:'当前草稿尚未保存'};
  const current=getSceneDraft(memberId,realm);
  const hasDraft=current && (creationContentKey(realm,current)!==creationContentKey(realm,newSceneDraft(realm)) || current.selectionMade || current.revisionOf);
  if (hasDraft && !replace) return {ok:false,needsConfirm:true,realm,reason:'已有草稿，确认替换后再改版'};
  if (!scenePersistDraft(memberId,realm,next)) return {ok:false,realm,reason:'改版草稿保存失败'};
  sceneDraftCache.set(sceneKey(memberId,realm),{draft:next,dirty:false});
  return {ok:true,realm};
}
function collectSceneWork(memberId,realm,draft) {
  if (!sceneOwner(memberId,realm)) return {ok:false,reason:'只能以当前成员身份收藏'};
  const clean=sceneGuardContributions(memberId,realm,sceneDraftWithAuthoritativeMetadata(memberId,realm,draft));
  const key=sceneKey(memberId,realm);
  sceneDraftCache.set(key,{draft:clean,dirty:true});
  if (clean.revisionOf) {
    const found=findUniqueWork(state.works||[],clean.revisionOf);
    const baseline=found.status==='ok' ? revisionDraft(found.work,memberId) : null;
    if (!baseline || found.work.realm!==realm) return {ok:false,reason:'原作不存在或不能改版'};
    if (creationContentKey(realm,clean)===creationContentKey(realm,baseline)) return {ok:false,reason:'改版内容还没有变化'};
  }
  if (!creationReady(realm,clean)) return {ok:false,reason:'先填写或选择一点自己的内容，再收藏作品'};
  if ((state.works||[]).some(work=>sceneSameContent(work,clean,realm))) return {ok:false,reason:'重复作品'};
  let work;
  try { work=makeCreationWork(memberId,realm,clean,uid(),new Date().toISOString()); }
  catch { return {ok:false,reason:'作品内容无法保存'}; }
  const previous=state;
  const empty=newSceneDraft(realm);
  const next={...state,worldVersion:WORLD_VERSION,works:[...(state.works||[]),work],worldDrafts:{...(state.worldDrafts||{}),[memberId]:{...(state.worldDrafts?.[memberId]||{}),[realm]:empty}}};
  state=next;
  try { if (!saveState()) {state=previous;return {ok:false,reason:'保存失败，草稿仍保留'};} }
  catch {state=previous;return {ok:false,reason:'保存失败，草稿仍保留'};}
  sceneDraftCache.set(key,{draft:empty,dirty:false});
  return {ok:true,id:work.id};
}
function worldSceneWorks(realm,memberId='all') {
  return (state.works||[]).filter(work=>(realm==='all'||work.realm===realm) && (memberId==='all'||work.memberId===memberId)).slice().sort((a,b)=>String(b.time||'').localeCompare(String(a.time||'')));
}
