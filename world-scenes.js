// Six small workbenches. All persisted content passes through normalizeSceneDraft.
const sceneSteps = new Map();
const sceneSelection = new Map();
const sceneUndo = new Map();
let sceneFormKey='';
let scenePointerCleanup=null;
let sceneBoundForm=null;
let sceneTextEdit=null;
function resetSceneEditSession() {
  // Cancel pointer listeners without capturing or persisting the replaced form.
  sceneExitBuild(sceneFormKey);
  sceneUndo.clear();sceneSelection.clear();sceneSteps.clear();
  sceneBoundForm=null;sceneFormKey='';
  sceneResult.clear();sceneFeedback.clear();sceneResultAnimation.clear();sceneResultReplaceConfirm.clear();sceneResultViewKey='';
}
function scenePushUndo(key,draft) {
  const stack=sceneUndo.get(key)||[];
  stack.push(normalizeSceneDraft(key.split(':')[1],draft));
  if(stack.length>30) stack.shift();
  sceneUndo.set(key,stack);
}
function sceneExitBuild(key) {
  if(scenePointerCleanup) {scenePointerCleanup();scenePointerCleanup=null;}
  sceneTextEdit=null;
  if(key) {sceneUndo.delete(key);sceneSelection.delete(key);}
}
const sceneResult = new Map();
const sceneFeedback = new Map();
const sceneResultAnimation = new Set();
const sceneResultReplaceConfirm = new Set();
let sceneResultViewKey='';
const sceneMemberNames={dad:'爸爸',mom:'妈妈',brother:'哥哥',sister:'妹妹'};
const scenePieceNames={cloud:'云朵',star:'星星',tree:'树',house:'小屋',boat:'小船',heart:'爱心',box:'盒子',wheel:'轮子',button:'按钮',divider:'隔板',label:'标签',ball:'球',block:'积木',car:'小车',bear:'小熊',book:'书',duck:'小鸭'};
const scenePieceName=kind=>scenePieceNames[kind]||'图案';
const sceneE=value=>escapeHTML(value ?? '');
const sceneOptions=(name,values,current)=>values.map(([value,label])=>`<option value="${sceneE(value)}" ${value===current?'selected':''}>${sceneE(label)}</option>`).join('');
const sceneField=(name,label,value,max=180,placeholder='')=>`<label class="scene-field"><span>${label}</span><input name="${name}" value="${sceneE(value)}" maxlength="${max}" placeholder="${sceneE(placeholder)}"></label>`;
const sceneArea=(name,label,value,max=240,placeholder='')=>`<label class="scene-field"><span>${label}</span><textarea name="${name}" maxlength="${max}" placeholder="${sceneE(placeholder)}">${sceneE(value)}</textarea></label>`;
const sceneParentNote=(memberId,content)=>memberId==='sister'?`<details class="scene-adult-note"><summary>大人可以帮忙记下来（可选）</summary>${content}</details>`:content;
const sceneSelect=(name,label,values,current)=>`<label class="scene-field"><span>${label}</span><select name="${name}">${sceneOptions(name,values,current)}</select></label>`;
const sceneCheck=(name,label,checked)=>`<label class="scene-check"><input type="checkbox" name="${name}" ${checked?'checked':''}><span>${label}</span></label>`;
const sceneButton=(action,label,id='',extra='')=>`<button type="button" class="scene-control" data-action="scene-${action}" data-id="${sceneE(id)}" ${extra}>${label}</button>`;
function sceneChoice(name,value,label,selected,art='') {
  return `<button type="button" class="scene-choice" data-action="scene-choice" data-field="${sceneE(name)}" data-id="${sceneE(value)}" aria-pressed="${selected}">${art}<span>${sceneE(label)}</span></button>`;
}
function sceneChooseDraft(realm,draft,field,value) {
  const clean=normalizeSceneDraft(realm,draft);
  const path=String(field).split('.');
  let schema=WORLD_PAYLOAD_SCHEMAS[realm],target=clean.payload;
  for(let i=0;i<path.length-1;i++) {
    const key=path[i];
    if(schema.kind==='object' && Object.hasOwn(schema.fields,key)) {schema=schema.fields[key];target=target[key];}
    else if(schema.kind==='list' && /^(0|[1-9]\d*)$/.test(key) && Number(key)<target.length) {schema=schema.item;target=target[Number(key)];}
    else return clean;
  }
  const leaf=path.at(-1);
  if(schema.kind!=='object'||!Object.hasOwn(schema.fields,leaf)||schema.fields[leaf].kind!=='choice'||!schema.fields[leaf].values.includes(value)) return clean;
  target[leaf]=value;clean.selectionMade=true;
  return clean;
}
const sceneClampPosition=(x,y)=>({x:Math.max(0,Math.min(600,Math.round(Number(x)||0))),y:Math.max(0,Math.min(300,Math.round(Number(y)||0)))});
function sceneSpecific(realm,draft,memberId) {
  const compose=renderComposeSections(realm,draft,memberId);
  if(compose) return compose;
  const build=renderBuildSections(realm,draft,memberId);
  if(build) return build;
  return renderExploreSections(realm,draft,memberId)||[];
}
function renderSceneWorkbench(realm,companionMarkup) {
  if (!worldScene(realm)) return '';
  const member=currentMember(), key=`${member.id}:${realm}`, draft=getSceneDraft(member.id,realm), step=sceneSteps.get(key)||0;
  if(sceneResultViewKey && sceneResultViewKey!==key) {sceneResult.clear();sceneResultReplaceConfirm.clear();sceneFeedback.clear();sceneResultAnimation.clear();}
  sceneResultViewKey=key;
  const sections=sceneSpecific(realm,draft,member.id);
  const support={story:'材料：想象、声音和画面；小朋友可以请大人读字或一起讲。',maker:'材料：安全的纸盒、积木或画笔；剪裁和工具请大人帮忙。',courage:'材料：一个自己想尝试的小目标；需要时可请家人陪伴。',nature:'用水盆观察时，成人全程看护；只选成人确认安全的物品，不使用小零件；结束倒空水盆。',kindness:'材料：一句心里话；需要时请大人帮忙写字。',life:'材料：身边安全的玩具或图书；拿取高处或重物请大人帮忙。'};
  const reality=`<div class="scene-reality"><h3>带到生活里</h3>${realm==='nature'?`<p class="scene-safety">${exploreSafety}</p>`:''}<p>打开原有活动说明；实际完成由本人在原有任务流程中确认。</p>${sceneButton('real',realm==='courage'&&sceneRealActivity(member.id,realm,draft)?.kind==='task'?'打开我的任务引导':'看真实活动说明')}</div>`;
  return `<div class="scene-workbench" data-realm="${realm}">${companionMarkup?companionMarkup(member,realm):''}<p class="scene-support">${support[realm]}</p><form id="sceneCreationForm" data-member-id="${member.id}" data-realm="${realm}"><div class="scene-steps" role="group" aria-label="创作步骤">${[0,1,2].map(i=>sceneButton('step',`${i+1} · ${['开始','编排','回看'][i]}`,String(i),`aria-pressed="${step===i}"`)).join('')}</div>${sections.map((content,i)=>`<section class="scene-section" ${step===i?'':'hidden'} data-step="${i}">${content}</section>`).join('')}<div class="scene-step-nav">${sceneButton('prev','上一步','',step===0?'disabled':'')}${sceneButton('next','下一步','',step===2?'disabled':'')}${sceneButton('read','读给我听')}</div><details class="scene-draft-preview"><summary>看作品全貌</summary><div class="scene-active-object" data-scene-active="${realm}">${creationPreviewSVG({type:realm,title:draft.title,payload:draft.payload})}</div></details>${reality}<details class="scene-finish"><summary>${member.id==='sister'?'大人可以补充作品名字与备注（可选）':'作品名字与补充说明（可选）'}</summary>${sceneField('title','作品名字',draft.title,40,'给作品取个名字')}${sceneArea('note','补充说明（可选）',draft.note,1500)}</details><p class="scene-score-note">${sceneE(member.name||sceneMemberNames[member.id])}的作品簿 · 创作和收藏不增加成长币，也不会自动记录任务完成。</p><p class="scene-message" role="status" aria-live="polite"></p><button type="submit" class="scene-collect">收藏到我的作品簿</button></form>${renderSceneResult(member.id,realm)}</div>`;
}
function renderSceneResult(memberId,realm) {
  const id=sceneResult.get(`${memberId}:${realm}`);
  if(!id || currentMember().id!==memberId) return '';
  const found=findUniqueWork(growthSource().works,id);
  if(found.status!=='ok'||found.work.memberId!==memberId||found.work.realm!==realm||found.work.kind!=='creation') {sceneResult.delete(`${memberId}:${realm}`);return '';}
  const work=found.work;
  const animate=sceneResultAnimation.delete(`${memberId}:${realm}`);
  return `<section class="scene-result" data-just-saved="${animate}" aria-labelledby="sceneResultTitle"><h2 id="sceneResultTitle" tabindex="-1">${sceneE(work.title)}，已经收藏好了</h2><p>这份${sceneE(worldScene(realm).workLabel)}在你的作品簿里。</p>${renderCreationDetail(work)}${realm==='nature'?`<p class="scene-safety">${exploreSafety}</p>`:''}<div class="scene-row">${sceneButton('result-home','回到小岛')}${sceneButton('result-revise','再改一个版本')}${sceneButton('result-real','带到生活里')}</div></section>`;
}
function captureSceneDraft(realm,form) {
  const owner=form?.dataset?.memberId||currentMember().id;
  if(!sceneOwner(owner,realm)) return normalizeSceneDraft(realm,newSceneDraft(realm));
  const base=getSceneDraft(owner,realm);
  const raw={title:base.title,note:base.note,selectionMade:base.selectionMade,payload:JSON.parse(JSON.stringify(base.payload))};
  if(base.revisionOf) raw.revisionOf=base.revisionOf;
  for (const el of Array.from(form.elements||[])) {
    if (!el.name || (el.type==='checkbox' && !el.checked && !['tried'].includes(el.name))) continue;
    const value=el.type==='checkbox' ? !!el.checked : el.value;
    if (el.name==='title'||el.name==='note') {raw[el.name]=value;continue;}
    const path=el.name.split('.');
    if(['selectionMade','revisionOf','memberId'].includes(path[0])) continue;
    if (path[0]==='contributions') {
      const id=path[1];
      if(path.length!==3||path[2]!=='text'||!WORLD_MEMBERS.includes(id)||(id!==owner&&!parentIsUnlocked())) continue;
      raw.payload.contributions=raw.payload.contributions.filter(item=>item.memberId!==id);
      if(value && String(value).trim()) raw.payload.contributions.push({memberId:id,text:value});
      continue;
    }
    if(path.some(key=>['__proto__','prototype','constructor'].includes(key))) continue;
    let target=raw.payload;
    let schema=WORLD_PAYLOAD_SCHEMAS[realm];
    let valid=true;
    for (let i=0;i<path.length-1;i++) {
      const key=path[i], next=/^\d+$/.test(path[i+1])?[]:{};
      if(schema.kind==='object'&&Object.hasOwn(schema.fields,key)) schema=schema.fields[key];
      else if(schema.kind==='list'&&/^(0|[1-9]\d*)$/.test(key)&&Number(key)<target.length) schema=schema.item;
      else {valid=false;break;}
      if (target[key]===undefined) target[key]=next;
      target=target[key];
    }
    const leaf=path.at(-1);
    if(!valid||!(schema.kind==='object'&&Object.hasOwn(schema.fields,leaf) || schema.kind==='list'&&/^(0|[1-9]\d*)$/.test(leaf)&&Number(leaf)<target.length)) continue;
    target[leaf]=['x','y','group'].includes(leaf) ? Number(value) : value;
  }
  return normalizeSceneDraft(realm,raw);
}
function sceneMessage(form,message,error=false) {
  const node=form?.querySelector('.scene-message');
  if (node) {node.textContent=message;node.classList.toggle('is-error',error);}
}
function sceneForm() {return typeof document!=='undefined'?document.getElementById('sceneCreationForm'):null;}
function sceneRefresh(realm,memberId,draft,action,id,field='',material='') {
  if(['scene-choice','scene-material','scene-add-part','scene-add-item'].includes(action))sceneFeedback.set(`${memberId}:${realm}`,field==='choice'&&id==='rest'?'rest':'choose');
  else if(['scene-move-part','scene-place-item','scene-delete-part','scene-remove-item','scene-undo','scene-frame-up','scene-frame-down','scene-select-part'].includes(action))sceneFeedback.set(`${memberId}:${realm}`,'adjust');
  scheduleSceneDraft(memberId,realm,draft);
  render();
  initWorldScene();
  const form=sceneForm();
  const target=Array.from(form?.querySelectorAll('[data-action]')||[]).find(node=>node.dataset.action===action&&node.dataset.id===String(id||'')&&(!field||node.dataset.field===field)&&(!material||node.dataset.material===material));
  if (target?.focus) target.focus();
}
function handleWorldSceneAction(action,id,button) {
  if (!action?.startsWith('scene-')) return false;
  if(action.startsWith('scene-result-')) {
    const memberId=currentMember().id,realm=worldView.realm;
    if(!renderSceneResult(memberId,realm)) return true;
    if(action==='scene-result-home') switchPage('overview');
    else if(action==='scene-result-real') {
      const found=findUniqueWork(growthSource().works,sceneResult.get(`${memberId}:${realm}`));
      const activity=sceneRealActivity(memberId,realm,found.status==='ok'?found.work.creation:null);
      if(activity?.kind==='task') openTaskGuide(activity.id);
      else if(activity?.kind==='mission') openMission(activity.id);
    }
    else if(action==='scene-result-revise'||action==='scene-result-revise-confirm') {
      const workId=sceneResult.get(`${memberId}:${realm}`);
      if(action==='scene-result-revise')startGrowthRevision(workId);
      else handleGrowthAction('growth-revise-confirm',workId);
    }
    return true;
  }
  const form=sceneForm();
  if (!form) return true;
  const realm=form.dataset.realm, memberId=form.dataset.memberId;
  if (!sceneOwner(memberId,realm)) return true;
  if(realm==='maker'||realm==='life') sceneTextEdit=null;
  const key=`${memberId}:${realm}`, draft=captureSceneDraft(realm,form), p=draft.payload;
  let step=sceneSteps.get(key)||0, selected=sceneSelection.get(key)||{};
  if(action==='scene-real') {
    scheduleSceneDraft(memberId,realm,draft);
    const activity=sceneRealActivity(memberId,realm,draft);
    if(activity?.kind==='task') openTaskGuide(activity.id);
    else if(activity?.kind==='mission') openMission(activity.id);
    return true;
  }
  if(action==='scene-material'&&realm==='nature') {
    const index=Number(id),material=button?.dataset?.material;
    if(Number.isInteger(index)&&index>=0&&index<p.rows.length&&exploreMaterials.some(([name])=>name===material)) {
      p.rows[index].name=material;sceneRefresh(realm,memberId,draft,action,id,'',material);
    }
    return true;
  }
  if(action==='scene-read') {
    const section=form.querySelector?.(`[data-step="${step}"]`);
    readPlayText(section?.textContent?.trim()||`${worldScene(realm).title}。${worldScene(realm).subtitle}`);
    return true;
  }
  if(action==='scene-choice') {
    const field=button?.dataset?.field;
    const changed=sceneChooseDraft(realm,draft,field,id);
    if(changed.selectionMade!==draft.selectionMade || JSON.stringify(changed.payload)!==JSON.stringify(draft.payload)) sceneRefresh(realm,memberId,changed,action,id,field);
    return true;
  }
  if(realm==='maker'||realm==='life') {
    const buildAction=action.slice('scene-'.length);
    if(buildAction==='undo') {
      const previous=sceneUndo.get(key)?.pop();
      if(previous) {sceneSelection.delete(key);sceneRefresh(realm,memberId,previous,action,id);}
      return true;
    }
    if(['add-part','select-part','delete-part','move-part','add-group','add-item','select-item','place-item','remove-item'].includes(buildAction)) {
      if(realm==='maker') {
        const board=form.querySelector?.('[data-scene-board]');
        const bounds=board?.getBoundingClientRect?.();
        const part=board?.querySelector?.('.scene-board-piece');
        const size=part?.getBoundingClientRect?.();
        if(bounds?.width&&bounds?.height) selected={...selected,boardWidth:bounds.width,boardHeight:bounds.height,pieceWidth:size?.width||54,pieceHeight:size?.height||54};
      }
      const edit=editBuildDraft(realm,draft,buildAction,id,selected);
      if(edit.changed) scenePushUndo(key,draft);
      sceneSelection.set(key,edit.selected);
      if(edit.changed||buildAction.startsWith('select-')) sceneRefresh(realm,memberId,edit.draft,action,id);
      return true;
    }
  }
  if (action==='scene-step') step=Math.max(0,Math.min(2,Number(id)||0));
  else if (action==='scene-prev') step=Math.max(0,step-1);
  else if (action==='scene-next') step=Math.min(2,step+1);
  else if (action==='scene-frame-up'||action==='scene-frame-down') {
    const from=Number(id),to=from+(action.endsWith('up')?-1:1);
    if (from>=0&&from<3&&to>=0&&to<3) [p.frames[from],p.frames[to]]=[p.frames[to],p.frames[from]];
  }
  sceneSteps.set(key,step);sceneSelection.set(key,selected);
  sceneRefresh(realm,memberId,draft,action,id);
  return true;
}
function handleWorldSceneSubmit(event) {
  const form=event.target;
  if (form?.id!=='sceneCreationForm') return false;
  event.preventDefault();
  const memberId=form.dataset.memberId,realm=form.dataset.realm;
  const result=collectSceneWork(memberId,realm,captureSceneDraft(realm,form));
  if (!result.ok) {sceneFeedback.set(`${memberId}:${realm}`,'error');sceneUpdateFeedback(form,realm,'error');sceneMessage(form,result.reason,true);return true;}
  sceneFeedback.set(`${memberId}:${realm}`,'saved');
  sceneUndo.delete(`${memberId}:${realm}`);sceneSelection.delete(`${memberId}:${realm}`);
  sceneResult.set(`${memberId}:${realm}`,result.id);
  sceneResultAnimation.add(`${memberId}:${realm}`);
  sceneResultReplaceConfirm.delete(`${memberId}:${realm}`);
  render();initWorldScene();
  const title=typeof document!=='undefined'?document.getElementById('sceneResultTitle'):null;
  title?.focus?.();title?.scrollIntoView?.({block:'start'});
  return true;
}
function initWorldScene() {
  const form=sceneForm();
  const key=form?.dataset?`${form.dataset.memberId}:${form.dataset.realm}`:'';
  if(sceneBoundForm!==form||sceneFormKey!==key) {
    if(sceneFormKey&&sceneFormKey!==key) sceneExitBuild(sceneFormKey);
    else if(scenePointerCleanup) {scenePointerCleanup();scenePointerCleanup=null;}
    sceneFormKey=key;sceneBoundForm=form;
    sceneTextEdit=null;
  }
  if (!form||form.dataset.bound==='1') return;
  form.dataset.bound='1';
  const remember=event=>{if(sceneOwner(form.dataset.memberId,form.dataset.realm)) {
    const draft=captureSceneDraft(form.dataset.realm,form);
    if(['maker','life'].includes(form.dataset.realm) && event?.target?.name && event.target.type!=='hidden') {
      const target=event.target;
      if(sceneTextEdit?.form!==form||sceneTextEdit.target!==target) sceneTextEdit={form,target,recorded:false};
      if(!sceneTextEdit.recorded) {
        const before=getSceneDraft(form.dataset.memberId,form.dataset.realm);
        if(JSON.stringify(before)!==JSON.stringify(draft)) {
          scenePushUndo(`${form.dataset.memberId}:${form.dataset.realm}`,before);
          sceneTextEdit.recorded=true;
        }
      }
    }
    scheduleSceneDraft(form.dataset.memberId,form.dataset.realm,draft);
    sceneFeedback.set(`${form.dataset.memberId}:${form.dataset.realm}`,'adjust');
    sceneUpdateFeedback(form,form.dataset.realm,'adjust');
    const active=form.querySelector?.('[data-scene-active]');
    if(active) active.innerHTML=creationPreviewSVG({type:form.dataset.realm,title:draft.title,payload:draft.payload});
    if(form.dataset.realm==='story'||form.dataset.realm==='kindness') form.querySelectorAll('[data-scene-preview]').forEach(node=>{node.innerHTML=renderComposePreview(form.dataset.realm,draft,form.dataset.memberId);});
    if(form.dataset.realm==='nature') form.querySelectorAll('[data-scene-preview="nature"]').forEach(node=>{node.innerHTML=renderExplorePreview(draft);});
  }};
  form.addEventListener('focusin',event=>{
    if(['maker','life'].includes(form.dataset.realm)&&event.target?.name&&event.target.type!=='hidden') sceneTextEdit={form,target:event.target,recorded:false};
  });
  form.addEventListener('input',remember);
  form.addEventListener('change',remember);
  form.addEventListener('pointerdown',event=>{
    const part=event.target.closest?.('[data-piece]');
    if (!part||form.dataset.realm!=='maker') return;
    const index=Number(part.dataset.piece),board=form.querySelector('[data-scene-board]');
    if (!board) return;
    if(scenePointerCleanup) scenePointerCleanup();
    const original=captureSceneDraft('maker',form);
    if(!original.payload.parts[index]) return;
    const pointerId=event.pointerId;
    let moved=false,active=true;
    scenePointerEdit=true;
    sceneSelection.set(`${form.dataset.memberId}:maker`,{part:index});
    part.setPointerCapture?.(pointerId);
    const move=e=>{
      if(e.pointerId!==pointerId) return;
      const bounds=board.getBoundingClientRect();
      const size=part.getBoundingClientRect?.();
      const position=makerInnerPosition((e.clientX-bounds.left)/bounds.width*600,(e.clientY-bounds.top)/bounds.height*300,bounds.width,bounds.height,size?.width||54,size?.height||54);
      moved=position.x!==original.payload.parts[index].x||position.y!==original.payload.parts[index].y;
      const x=form.elements.namedItem(`parts.${index}.x`),y=form.elements.namedItem(`parts.${index}.y`);
      if(x&&y){x.value=position.x;y.value=position.y;part.style.left=`clamp(27px,${position.x/6}%,calc(100% - 27px))`;part.style.top=`clamp(27px,${position.y/3}%,calc(100% - 27px))`;}
    };
    const cleanup=()=>{
      if(!active) return;
      active=false;
      scenePointerEdit=false;
      part.releasePointerCapture?.(pointerId);
      part.removeEventListener?.('pointermove',move);
      part.removeEventListener?.('pointerup',end);
      part.removeEventListener?.('pointercancel',cancel);
      window.removeEventListener?.('pointerup',end);
      window.removeEventListener?.('pointercancel',cancel);
      if(scenePointerCleanup===cancel) scenePointerCleanup=null;
    };
    const cancel=e=>{
      if(!active) return;
      if(e?.pointerId!==undefined&&e.pointerId!==pointerId) return;
      const x=form.elements.namedItem(`parts.${index}.x`),y=form.elements.namedItem(`parts.${index}.y`);
      const before=original.payload.parts[index];
      if(x&&y){x.value=before.x;y.value=before.y;part.style.left=`clamp(27px,${before.x/6}%,calc(100% - 27px))`;part.style.top=`clamp(27px,${before.y/3}%,calc(100% - 27px))`;}
      cleanup();
    };
    const end=e=>{
      if(!active) return;
      if(e?.pointerId!==undefined&&e.pointerId!==pointerId) return;
      cleanup();
      if(!moved) return;
      const draft=captureSceneDraft('maker',form);
      if(draft.payload.parts[index].x===original.payload.parts[index].x&&draft.payload.parts[index].y===original.payload.parts[index].y) return;
      scenePushUndo(`${form.dataset.memberId}:maker`,original);
      sceneRefresh('maker',form.dataset.memberId,draft,'scene-select-part',String(index));
    };
    scenePointerCleanup=cancel;
    part.addEventListener?.('pointermove',move);
    part.addEventListener?.('pointerup',end);
    part.addEventListener?.('pointercancel',cancel);
    window.addEventListener?.('pointerup',end);
    window.addEventListener?.('pointercancel',cancel);
  });
  form.addEventListener('dragstart',event=>{const item=event.target.closest?.('.scene-item');if(item) {sceneSelection.set(`${form.dataset.memberId}:life`,{item:Number(item.dataset.id)});event.dataTransfer?.setData('text/plain',item.dataset.id);scenePointerEdit=true;}});
  form.addEventListener('dragend',()=>{scenePointerEdit=false;});
  form.addEventListener('dragover',event=>{if(event.target.closest?.('[data-home]'))event.preventDefault();});
  form.addEventListener('drop',event=>{const home=event.target.closest?.('[data-home]');if(home){event.preventDefault();scenePointerEdit=false;handleWorldSceneAction('scene-place-item',home.dataset.home,home);}});
}
function sceneUpdateFeedback(form,realm,phase) {
  const companion=form?.closest?.('.scene-workbench')?.querySelector?.('.scene-companion');
  if(!companion)return;
  companion.dataset.phase=phase;
  const message=companion.querySelector('[data-companion-message]');
  if(message)message.textContent=worldCompanionMessage(realm,phase);
}
function creationDisplaySummary(creation,memberId=currentMember().id) {
  const summary=creationSummary(creation);
  if (creation?.type!=='courage') return summary;
  const taskId=normalizeSceneDraft('courage',{payload:creation.payload}).payload.taskId;
  if (!taskId) return summary;
  const task=exploreOwnedTask(memberId,taskId);
  const title=typeof task?.title==='string'&&task.title.trim()?task.title:'关联任务已不存在';
  return summary.replace(`活动：${taskId}`,()=>`活动：${title}`);
}
function renderCreationDetail(work,{paged=false,frame=0}={}) {
  if (!work?.creation || !worldScene(work.creation.type)) return '';
  const creation=work.creation, realm=creation.type, payload=normalizeSceneDraft(realm,{payload:creation.payload}).payload;
  const p=payload,memberName=id=>typeof getMember==='function'?getMember(id)?.name||sceneMemberNames[id]||'家人':sceneMemberNames[id]||'家人';
  const field=(label,value)=>`<dt>${sceneE(label)}</dt><dd>${sceneE(value||'未填写')}</dd>`;
  let body='';frame=Math.max(0,Math.min(2,Number(frame)||0));
  if(realm==='story')body=`<dl>${field('主角',Object.fromEntries(composeCharacters)[p.character])}${field('名字',p.name)}${field('愿望',p.wish)}</dl>${p.frames.map((item,i)=>paged&&i!==frame?'':`<section class="scene-detail-frame"><h3>第 ${i+1} 格 · ${scenePieceName(item.symbol)}</h3><p>${sceneE(item.text||'这格还没有文字')}</p></section>`).join('')}${paged?`<div class="scene-row"><button type="button" data-action="world-book-prev" data-id="${sceneE(work.id)}" ${frame===0?'disabled':''}>上一格</button><button type="button" data-action="world-book-next" data-id="${sceneE(work.id)}" ${frame===2?'disabled':''}>下一格</button></div>`:''}`;
  else if(realm==='kindness')body=`<p>送给 <strong>${sceneE(memberName(p.recipient))}</strong></p><dl>${field('心情',composeMoodLabel[p.mood])}${field('装饰',scenePieceName(p.decoration)==='图案'?'花朵':scenePieceName(p.decoration))}</dl><blockquote>${sceneE(p.message||'这张卡没有填写留言。')}</blockquote>${p.contributions.map(item=>`<p><strong>${sceneE(memberName(item.memberId))}的心意：</strong>${sceneE(item.text)}</p>`).join('')}`;
  else if(realm==='nature')body=`${p.rows.map((row,i)=>`<section><h3>观察 ${i+1}：${sceneE(row.name||'未命名')}</h3><dl>${field('猜测',{unknown:'未知',float:'会浮',sink:'会沉'}[row.guess])}${field('实际观察',{untried:'未尝试',unknown:'未知',float:'浮起',sink:'沉下'}[row.observed])}</dl></section>`).join('')}<h3>我的发现</h3><p>${sceneE(p.discovery||'还没有填写发现。')}</p>`;
  else if(realm==='maker')body=`<dl>${field('想解决的问题',p.problem)}${field('功能',p.function)}${field('改进想法',p.improvement)}${field('尝试情况',p.tried?'已尝试':'未标记尝试')}</dl><h3>部件</h3><ul>${p.parts.map(part=>`<li>${scenePieceName(part.kind)}（${part.x}, ${part.y}）</li>`).join('')||'<li>未放置部件</li>'}</ul>`;
  else if(realm==='courage')body=`<p>${sceneE(creationDisplaySummary(creation,work.memberId))}</p>`;
  else body=`<h3>分类小屋</h3><ol>${p.groups.map(group=>`<li>${sceneE(group)}</li>`).join('')}</ol><ul>${p.items.map(item=>`<li>${scenePieceName(item.kind)} → ${sceneE(item.group<0?'未分类':p.groups[item.group]||'小屋未记录')}</li>`).join('')}</ul><dl>${field('分类规则',p.rule)}${field('尝试情况',p.tried?'已尝试':'未标记尝试')}</dl>`;
  return `<article class="scene-creation-detail"><div class="scene-preview" aria-hidden="true">${creationPreviewSVG({...creation,title:work.title})}</div><p>作者：${sceneE(memberName(work.memberId))}</p>${body}${work.note?`<h3>补充说明</h3><p>${sceneE(work.note)}</p>`:''}</article>`;
}
