// Navigation and exhibition use real works; filtering never changes authorship.
const worldView={realm:'story',galleryMember:'all',galleryRealm:'all',galleryQuery:'',galleryReceived:false,galleryLimit:20,frame:0,workId:null};
function worldButton(action,id,label,cls='secondary-button') { return `<button type="button" class="${cls}" data-action="${action}" data-id="${escapeHTML(id)}">${label}</button>`; }
function worldWorkCard(work) {
  return `<button class="world-work" data-action="world-work" data-id="${escapeHTML(work.id)}">${worldWorkPreview(work)}<strong>${escapeHTML(work.title)}</strong><small>${escapeHTML(getMember(work.memberId)?.name||'家人')} · ${escapeHTML(worldScene(work.realm)?.title|| (work.kind==='artwork'?'自由创作':'真实活动记录'))}</small></button>`;
}
function worldWorkPreview(work,marker=false) {
  if(work.creation) {
    try {
      const creation=work.creation;
      if(![1,2].includes(creation.schemaVersion)||!worldScene(creation.type)||creation.type!==work.realm) throw Error('unsupported preview');
      validateBySchema(WORLD_PAYLOAD_SCHEMAS[creation.type],creation.payload,'preview');
      return marker?worldCreationMarkerSVG(creation):creationPreviewSVG({...creation,title:work.title});
    } catch {return `<span class="world-preview-fallback">${worldObjectSVG('book')}<span>预览暂不可用</span></span>`;}
  }
  return `<span class="world-preview-fallback">${worldObjectSVG(work.kind==='artwork'?'star':'book')}<span>${work.kind==='artwork'?'自由作品':'活动纪念'}</span></span>`;
}
function worldShelf(works) { return works.length?`<div class="world-shelf">${works.map(worldWorkCard).join('')}</div>`:'<p class="world-empty">展台等着你的第一份作品。慢慢试，留下自己的想法。</p>'; }
function worldTodayTask() { return selectedToday().map(id=>state.tasks.find(t=>t.id===id)).find(t=>t&&!isTaskDone(t))||suggestedToday()[0]; }
function worldCreationStart(memberId) {
  const scene=WORLD_SCENES.find(s=>creationReady(s.id,getSceneDraft(memberId,s.id)));
  return {realm:scene?.id||'kindness',draft:!!scene};
}
function worldSavedWorks(realm='all',limit=3) {
  return selectGalleryWorks(growthSource().works,{realm,limit}).items;
}
const worldSceneObjects={story:'book',maker:'tool',courage:'flag',nature:'boat',kindness:'flower',life:'house'};
function worldSceneEntries(memberId) {
  return WORLD_SCENES.map(scene=>{
    const draft=creationReady(scene.id,getSceneDraft(memberId,scene.id));
    return `<button type="button" class="world-scene-entry" data-action="world-enter" data-id="${scene.id}" ${draft?`data-own-draft="${scene.id}"`:''}>${worldObjectSVG(worldSceneObjects[scene.id])}<span><strong>${scene.title}</strong><small>${draft?'接着做 · 我的草稿':scene.subtitle}</small></span></button>`;
  }).join('');
}
function worldMapMarkers() {
  return WORLD_SCENES.map(scene=>{const a=WORLD_ART_LAYOUT.anchors[scene.id];return `<div class="world-map-works" data-realm="${scene.id}" style="left:${a.x/12}%;top:calc(${a.y/9}% - 128px)" aria-label="${scene.title}最近三件作品">${worldSavedWorks(scene.id).map(work=>`<button type="button" class="world-marker" data-action="world-work" data-id="${escapeHTML(work.id)}" aria-label="${escapeHTML(work.title)} · ${escapeHTML(getMember(work.memberId)?.name||'家人')}" title="${escapeHTML(work.title)} · ${escapeHTML(getMember(work.memberId)?.name||'家人')}">${worldWorkPreview(work,true)}<strong>${escapeHTML(work.title)}</strong><small>${escapeHTML(getMember(work.memberId)?.name||'家人')}</small></button>`).join('')}</div>`;}).join('');
}
function renderWorldHome() {
  const member=currentMember(),pet=getPetType(member.petType),start=worldCreationStart(member.id);
  const recent=worldSavedWorks(),memories=buildMemories(growthSource(),member.id),leaves=memories.slice(0,3);
  return `<div class="world-home">
    <section class="world-intro"><button type="button" class="world-companion" data-role="companion" data-action="member-detail" data-id="${member.id}" aria-label="${escapeHTML(member.name)}的伙伴成长详情">${petSVG(member,true)}<span>${escapeHTML(member.name)}的伙伴 · ${pet.name}<small>${member.alive?'查看成长详情 →':'休眠中 · 查看成长详情'}</small></span></button><div class="world-creative-start"><h2>${start.draft?'接着做我的作品':'给家人做一张心情卡'}</h2><p>${start.draft?`${worldScene(start.realm).title}里，想法还等着你。`:'选一个收卡人，放上一点心意。'}</p>${worldButton('world-enter',start.realm,start.draft?'接着做':'开始做心情卡','primary-button')}</div><div class="world-backpack">${worldButton('world-page','tasks','今日背包 →')}<small>现实中的小任务</small></div></section>
    ${renderBattleHomeCard()}<section class="world-map-section" aria-label="六个世界地图"><div class="world-map world-art-frame">${worldLandscapeSVG()}${WORLD_SCENES.map(scene=>{const a=WORLD_ART_LAYOUT.anchors[scene.id];return `<button class="world-zone" style="left:${a.x/12}%;top:${a.y/9}%" data-action="world-enter" data-id="${scene.id}">${worldObjectSVG(worldSceneObjects[scene.id])}${scene.title}</button>`;}).join('')}${worldMapMarkers()}</div></section>
    <section class="world-growth" aria-label="我的回忆树"><div class="world-growth-heading">${worldObjectSVG('tree')}<h3>${escapeHTML(member.name)}的回忆树</h3></div><p>${leaves.length?'这些叶子，来自已经保存的记录。':'小树等着你的第一片叶子。'}</p><div class="world-growth-leaves">${leaves.map(entry=>worldButton('growth-memory',entry.key,escapeHTML(entry.title),'memory-leaf')).join('')}</div>${worldButton('growth-timeline',member.id,'去看回忆树与时间线')}</section>
    <section class="world-entries" aria-label="六个场景与我的草稿"><div class="section-heading"><h3>想去哪里玩？</h3><p>有草稿的地方，可以接着做。</p></div><div class="world-mobile-realms">${worldSceneEntries(member.id)}</div></section>
    <section class="world-recent"><div class="section-heading"><h3>小岛上，新长出的故事</h3>${worldButton('world-gallery','','打开作品长廊')}</div>${worldShelf(recent)}</section>
    <section class="world-friends"><div class="section-heading"><h3>选一位伙伴，一起出发</h3><p>伙伴会陪着成长，已有积分和记录都会保留。</p></div><div class="world-lineup">${PET_TYPES.map(p=>`<button class="world-friend" data-action="world-pet" data-id="${p.id}" aria-pressed="${p.id===pet.id}">${petSVG({...member,petType:p.id},true)}<strong>${p.name}</strong><small>${p.tagline}</small></button>`).join('')}</div></section></div>`;
}
function worldSceneCompanion(member,realm) {
  const phase=sceneFeedback.get(`${member.id}:${realm}`)||'start';
  return `<div class="scene-companion" data-role="companion" data-phase="${phase}">${petSVG(member,true)}<div><span>你的伙伴 · ${getPetType(member.petType).name}${member.alive?'':' · 休眠中'}</span><p data-companion-message role="status">${worldCompanionMessage(realm,phase)}</p></div></div>`;
}
function renderWorldScene() {
  const scene=worldScene(worldView.realm)||WORLD_SCENES[0],member=currentMember();
  const hosts=scene.host==='all'?PET_TYPES:PET_TYPES.filter(p=>p.id===scene.host);
  return `<div class="world-scene" data-realm="${scene.id}"><div class="world-return">${worldButton('world-home','','← 小岛')}</div><section class="world-room"><div class="world-room-landscape" aria-hidden="true">${sceneLandscapeSVG(scene.id)}</div><div class="world-room-title"><h2>${scene.title}</h2><div class="world-hosts" data-role="host">${hosts.map(p=>`<span>${petSVG({...member,petType:p.id},true)}${hosts.length===1?`<small>主持 · ${p.name}</small>`:''}</span>`).join('')}${hosts.length>1?'<small>主持 · 五位伙伴</small>':''}</div></div></section>${renderSceneWorkbench(scene.id,worldSceneCompanion)}<section class="world-activities"><h3>也可以，把冒险带到生活里</h3><p>四个真实活动，打开后可看完整步骤与示例。</p><div>${MISSIONS.filter(m=>m.realm===scene.id).map(m=>worldButton('open-mission',m.id,`${worldObjectSVG(worldSceneObjects[scene.id])} ${escapeHTML(m.title)}<small>${m.minutes} 分钟 · 看玩法与示例</small>`)).join('')}</div></section><section><h3>这里的作品展台</h3>${worldShelf(worldSavedWorks(scene.id,6))}</section></div>`;
}
function renderWorldGallery() {
  return `<section class="world-gallery"><div class="world-return">${worldButton('world-home','','← 回到小岛')}</div><h2>每个想法，都有自己的位置</h2><p>正在以${escapeHTML(currentMember().name)}身份创作。下面的筛选只改变看见的作品。</p><div class="world-filters" aria-label="作品作者">${['all',...state.members.map(m=>m.id)].map(id=>`<button class="secondary-button" data-action="gallery-member" data-id="${id}" aria-pressed="${worldView.galleryMember===id}">${id==='all'?'全家':escapeHTML(getMember(id).name)}</button>`).join('')}</div><div class="world-filters" aria-label="作品世界">${[{id:'all',title:'全部作品'},...WORLD_SCENES].map(s=>`<button class="secondary-button" data-action="gallery-realm" data-id="${s.id}" aria-pressed="${worldView.galleryRealm===s.id}">${s.title}</button>`).join('')}</div><button type="button" class="secondary-button" data-action="gallery-received" aria-pressed="${worldView.galleryReceived}">收到的心意</button>${worldButton('gallery-reset','','清除筛选')}<label class="gallery-search">搜索作品名字或内容<input id="gallerySearch" type="search" value="${escapeHTML(worldView.galleryQuery)}" placeholder="找一段记忆"></label><div id="galleryResults">${renderGalleryResults()}</div></section>`;
}
function renderGalleryResults(){
  const selection=selectGalleryWorks(growthSource().works,{memberId:worldView.galleryMember,realm:worldView.galleryRealm,query:worldView.galleryQuery,recipientId:worldView.galleryReceived?currentMember().id:null,limit:worldView.galleryLimit});
  const labels=[worldView.galleryMember==='all'?'全家作品':`${getMember(worldView.galleryMember)?.name||'家人'}的作品`,worldView.galleryRealm==='all'?'全部世界':worldScene(worldView.galleryRealm)?.title,worldView.galleryReceived?`收到的心意：送给${currentMember().name}`:'',worldView.galleryQuery?`搜索：${worldView.galleryQuery}`:''].filter(Boolean);
  const months=new Map();
  for(const work of selection.items) {
    const month=memoryWorkDate(work.time)?.slice(0,7)||'';
    if(!months.has(month))months.set(month,[]);
    months.get(month).push(work);
  }
  const groups=[...months].sort(([a],[b])=>a===b?0:!a?1:!b?-1:b.localeCompare(a));
  const shelves=groups.map(([month,works])=>`<section class="gallery-month"><h3>${month?`${month.slice(0,4)}年${Number(month.slice(5))}月`:'时间未记录'}</h3>${worldShelf(works)}</section>`).join('');
  return `<p class="gallery-filter-summary" role="status">${escapeHTML(labels.join(' · '))} · 共 ${selection.total} 件</p>${shelves||worldShelf([])}${selection.hasMore?worldButton('gallery-more','','再看 20 件作品'):''}`;
}
function initWorldGallery(){
  const input=document.getElementById('gallerySearch');if(!input||input.dataset.bound==='1')return;
  input.dataset.bound='1';input.addEventListener('input',()=>{worldView.galleryQuery=input.value;worldView.galleryLimit=20;const results=document.getElementById('galleryResults');if(results)results.innerHTML=renderGalleryResults();});
}
function restoreWorldControl(action,id){
  const nodes=content.querySelectorAll('[data-action]');
  const target=Array.from(nodes).find(node=>node.dataset.action===action&&(id===undefined||String(node.dataset.id||'')===String(id||'')));
  if(target)target.focus();else content.focus({preventScroll:true});
}
function renderWorldMore() {
  return `<section class="world-more"><h2>家长工具与更多玩法</h2><p>先选好几件适合孩子的小事，再回到宠物小院。</p><div>${[['parents','🔐 管理任务、今日选择与家庭积分'],['overview','🐾 回到宠物小院'],['tasks','✓ 今日任务 · 孩子打卡'],['history','📖 成长手账与周回顾'],['rewards','🎁 愿望宝藏'],['gallery','🖼 家庭作品馆'],['memories','🌳 成长回忆树'],['battle','✦ 打怪闯关'],['explore','🧭 原有活动与场景'],['studio','🎨 自由创意工作室']].map(([id,label])=>worldButton('world-page',id,label)).join('')}${worldButton('open-backups','','家庭档案 · 备份与同步')}${worldButton('play-guide','','怎么玩 · 家长陪伴指南')}</div>${WORLD_DEMO?'<p>演示使用临时虚构记录，家长管理、PIN、备份和同步已停用。</p><a class="secondary-button" href="?demo=1">重置演示小岛</a> <a href="?">回到家庭小岛</a>':'<a class="secondary-button" href="?demo=1">进入演示小岛（不读取家庭档案）</a>'}</section>`;
}
function openWorldWork(id) {
  const found=findUniqueWork(growthSource().works,id);
  if(found.status!=='ok'){growthNotice(found.status==='conflict'?'这份作品的来源不唯一，暂时无法打开。':'这份作品已不存在。');return;}
  const work=found.work;
  if(worldView.workId!==id)worldView.frame=0;
  worldView.workId=id;
  const detail=work.creation?renderCreationDetail(work,{paged:true,frame:worldView.frame}):`${work.strokes?.length?`<div class="drawing-board">${doodleSVG(work.strokes)}</div>`:`<div class="work-detail-icon">${escapeHTML(work.icon||'🌱')}</div>`}<p class="work-story">${escapeHTML(work.note||'这份作品没有保存详细文字。')}</p>`;
  const createdAt=memoryWorkDate(work.time)?new Date(work.time):null;
  const timeLabel=createdAt&&Number.isFinite(createdAt.getTime())?`<time datetime="${createdAt.toISOString()}">创作于 ${escapeHTML(createdAt.toLocaleString('zh-CN',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}))}</time>`:'<span>创作时间未记录</span>';
  const canRevise=revisionDraft(work,currentMember().id)!==null;
  const compatibility=work.creation&&!validRevisionId(work.id)?'<p class="work-compatibility">这份作品的旧标识不受新版来源引用支持，仍可查看与下载，暂不能继续改版。</p>':'';
  modalContent.innerHTML=`<div class="work-detail"><h2 id="modalTitle">${escapeHTML(work.title)}</h2><p>${escapeHTML(getMember(work.memberId)?.name||'家人')} · ${work.creation?'场景创作':'作品与发现'} · ${timeLabel}</p>${detail}${compatibility}<div class="modal-actions">${canRevise?worldButton('growth-revise',id,'再改一个版本'):''}${work.revisionOf?worldButton('growth-compare',id,'对照前一个版本'):''}<button class="secondary-button" data-modal-action="export-work" data-id="${escapeHTML(work.id)}">下载纪念卡</button><button class="primary-button" data-modal-action="cancel">收好作品</button></div></div>`;showDialog();
}
function handleWorldAction(action,id,button) {
  if(action==='open-mission'){openMission(id);return true;}
  if(action==='play-guide'){openPlayGuide();return true;}
  if(action==='world-enter') {if(!worldScene(id))return true;if(!flushWorldDrafts())return true;worldView.realm=id;switchPage('scene');}
  else if(action==='world-home')switchPage('overview');
  else if(action==='world-gallery')switchPage('gallery');
  else if(action==='world-more')switchPage('more');
  else if(action==='world-page')switchPage(id);
  else if(action==='world-start'){const task=worldTodayTask();if(task)openTaskGuide(task.id);else switchPage('tasks');}
  else if(action==='world-pet'){if(!flushWorldDrafts())return true;if(changeMemberPet(currentMember().id,id))saveAndRender();}
  else if(action==='gallery-member'){if(id==='all'||getMember(id)){worldView.galleryMember=id;worldView.galleryLimit=20;render();restoreWorldControl(action,id);}}
  else if(action==='gallery-realm'){if(id==='all'||worldScene(id)){worldView.galleryRealm=id;worldView.galleryLimit=20;render();restoreWorldControl(action,id);}}
  else if(action==='gallery-received'){worldView.galleryReceived=!worldView.galleryReceived;worldView.galleryLimit=20;render();restoreWorldControl(action,id);}
  else if(action==='gallery-reset'){Object.assign(worldView,{galleryMember:'all',galleryRealm:'all',galleryQuery:'',galleryReceived:false,galleryLimit:20});render();restoreWorldControl(action,id);}
  else if(action==='gallery-more'){worldView.galleryLimit+=20;render();restoreWorldControl(action,id);}
  else if(action==='world-work'){worldView.frame=0;openWorldWork(id);}
  else if(action==='world-book-prev'||action==='world-book-next'){if(id&&id!==worldView.workId)return true;worldView.frame=Math.max(0,Math.min(2,worldView.frame+(action==='world-book-next'?1:-1)));openWorldWork(worldView.workId);const target=modalContent.querySelector(`[data-action="${action}"]:not(:disabled)`)||modalContent.querySelector('[data-action^="world-book-"]:not(:disabled)');target?.focus();}
  else return false;
  return true;
}
function flushWorldDrafts() { const studio=flushStudioDraft();const scene=flushSceneDraft();if(studio===false||!scene){showToast('草稿还未保存，请保持页面打开并先导出备份','error');return false;}return true; }
function worldExportState() {
  const copy=JSON.parse(JSON.stringify(state));
  for(const member of state.members) for(const scene of WORLD_SCENES) {
    copy.worldDrafts[member.id]={...copy.worldDrafts[member.id],[scene.id]:getSceneDraft(member.id,scene.id)};
  }
  return copy;
}
