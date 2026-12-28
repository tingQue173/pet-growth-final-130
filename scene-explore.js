// Courage plans and observation cards. Rendering and route selection have no scoring effects.
const exploreChoices=[['start','先开始一点','flag'],['help','请人帮忙','heart'],['rest','休息一下','cloud'],['change','换个办法','wheel']];
const exploreMaterials=[['纸船','boat'],['树叶','tree'],['小木块','box']];
const exploreGuess={unknown:'还不确定',float:'会浮',sink:'会沉'};
const exploreObserved={untried:'还没试',unknown:'试过但不确定',float:'浮起来',sink:'沉下去'};
const exploreSafety='成人全程看护；只用成人确认安全的物品，不使用小零件；结束倒空水盆。';

function exploreOwnedTask(memberId,taskId) {
  if(!taskId||typeof taskId!=='string') return null;
  const matches=(state.tasks||[]).filter(task=>task?.id===taskId);
  return matches.length===1&&matches[0].memberId===memberId?matches[0]:null;
}
function sceneRealActivity(memberId,realm,draft) {
  if(!WORLD_MEMBERS.includes(memberId)||!worldScene(realm)) return null;
  const task=realm==='courage'&&exploreOwnedTask(memberId,draft?.payload?.taskId);
  if(task) return {kind:'task',id:task.id};
  const missionId=worldScene(realm).missionId;
  return missionId?{kind:'mission',id:missionId}:null;
}
function exploreHidden(name,value) {
  return `<input type="hidden" name="${sceneE(name)}" value="${sceneE(value)}">`;
}
function exploreChoiceGroup(name,values,current,label) {
  return `<div class="scene-choices" role="group" aria-label="${sceneE(label)}">${values.map(([value,text,art])=>sceneChoice(name,value,text,value===current,art?worldObjectSVG(art):'')).join('')}</div>${exploreHidden(name,current)}`;
}
function exploreMaterialCard(row,index,phase) {
  const name=row.name.trim()||`物品 ${index+1}`;
  const status=`<div class="scene-observation-status"><span>猜想：${sceneE(exploreGuess[row.guess])}</span><span>实际观察：${sceneE(exploreObserved[row.observed])}</span></div>`;
  const choices=phase==='guess'?exploreChoiceGroup(`rows.${index}.guess`,[['unknown','还不确定','cloud'],['float','会浮','boat'],['sink','会沉','box']],row.guess,`${name}的猜想`):phase==='observed'?exploreChoiceGroup(`rows.${index}.observed`,[['untried','还没试','cloud'],['unknown','试过但不确定','heart'],['float','浮起来','boat'],['sink','沉下去','box']],row.observed,`${name}的实际观察`):'';
  return `<article class="scene-observation-card" data-material-row="${index}"><h4>${sceneE(name)}</h4>${status}${choices}</article>`;
}
function renderExplorePreview(draft) {
  return draft.payload.rows.map((row,index)=>exploreMaterialCard(row,index,'')).join('');
}
function exploreCourageRoute(p) {
  return `<div class="scene-courage-route" role="list" aria-label="三个计划步骤">${p.steps.map((step,index)=>`<div class="scene-plan-stop" data-plan-stop="${index+1}" data-written="${Boolean(step.trim())}" role="listitem">${worldObjectSVG('flag')}<span><strong>第 ${index+1} 站</strong>${sceneE(step.trim()||'这一步还没写，想好了再补上')}</span></div>`).join('')}</div>`;
}
function renderExploreSections(realm,draft,memberId) {
  if(realm!=='courage'&&realm!=='nature') return null;
  const p=draft.payload;
  if(realm==='courage') {
    const tasks=(state.tasks||[]).filter(task=>exploreOwnedTask(memberId,task.id)===task);
    const task=exploreOwnedTask(memberId,p.taskId);
    const taskOptions=[['','自己写目标'],...tasks.map(item=>[item.id,item.title])];
    if(p.taskId&&!task) taskOptions.push([p.taskId,'关联任务已不存在或不属于我']);
    const feedback={start:'从一小步开始就好。',help:'可以请家人帮忙，一起想下一步。',rest:'先休息一下，准备好了再回来。',change:'换个办法也是在尝试。'}[p.choice];
    return [
      `<h3>一、选一件想尝试的事</h3>${sceneSelect('taskId','我的已有任务',taskOptions,p.taskId)}${sceneParentNote(memberId,sceneArea('goal','我想尝试的小目标（可选）',p.goal,240,'例如：自己整理书包'))}<p>这是路线计划；选任务不会把它标成完成。</p>`,
      `<h3>二、铺好三站小路</h3><p>写下打算怎么做，路线会按你写下的步骤亮起；这不是现实完成记录。</p>${sceneParentNote(memberId,p.steps.map((step,index)=>sceneField(`steps.${index}`,`第 ${index+1} 站计划`,step,180,'可以很小的一步')).join(''))}${exploreCourageRoute(p)}`,
      `<h3>三、想想遇到难处怎么办</h3><p>开始、求助、休息、换办法都可以。选一个，不需要写字。</p>${exploreChoiceGroup('choice',exploreChoices,p.choice,'遇到难处时的选择')}<p class="scene-choice-feedback" role="status">${sceneE(feedback)}</p>${sceneCheck('tried','我实际试过这条路线（只作尝试记录）',p.tried)}<p class="scene-record-note"><strong>路线计划：</strong>这些站点是打算做的事。<strong>现实记录：</strong>完成任务要到原任务引导里由本人确认；勾选尝试不会发分。</p>${exploreCourageRoute(p)}`
    ];
  }
  const cards=phase=>p.rows.map((row,index)=>exploreMaterialCard(row,index,phase)).join('');
  return [
    `<h3>一、点选物品，开始观察卡</h3>${p.rows.map((row,index)=>`<div class="scene-material-entry"><div class="scene-material-shortcuts" role="group" aria-label="物品 ${index+1} 快捷命名">${exploreMaterials.map(([name,art])=>`<button type="button" class="scene-choice" data-action="scene-material" data-id="${index}" data-material="${sceneE(name)}" aria-pressed="${row.name===name}">${worldObjectSVG(art)}<span>${sceneE(name)}</span></button>`).join('')}</div><p>物品 ${index+1}：${sceneE(row.name||'还未选择')}</p>${sceneParentNote(memberId,sceneField(`rows.${index}.name`,`物品 ${index+1} 的名字`,row.name,100,'也可以写自己的物品'))}</div>`).join('')}<div data-scene-preview="nature">${renderExplorePreview(draft)}</div>`,
    `<h3>二、先猜一猜</h3><p>猜想与实际观察分开记录；不知道也可以。每张卡都保留物品名字。</p>${cards('guess')}`,
    `<h3>三、再记录实际观察</h3><p class="scene-safety">${exploreSafety}</p><p>还没试就选“还没试”；试过但没看清，可以选“不确定”。没有自动浮沉动画或标准答案。</p>${cards('observed')}${sceneParentNote(memberId,sceneArea('discovery','我发现了什么（可选）',p.discovery,240))}`
  ];
}
