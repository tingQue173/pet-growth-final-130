// The two expression workbenches share the scene shell but own their content.
const composeCharacters=[['whale','鲸鱼'],['rabbit','兔子'],['bird','小鸟']];
const composeSymbols=[['cloud','云朵'],['star','星星'],['tree','树'],['house','小屋'],['boat','小船'],['heart','爱心']];
const composeMoods=[['thanks','谢谢'],['sun','晴天'],['rain','下雨'],['cloud','云朵']];
const composeDecorations=[['flower','花朵'],['heart','爱心'],['star','星星']];
const composeMemberNames={dad:'爸爸',mom:'妈妈',brother:'哥哥',sister:'妹妹'};
const composeMoodLabel=Object.fromEntries(composeMoods);
function composeHidden(name,value) {
  return `<input type="hidden" name="${sceneE(name)}" value="${sceneE(value)}">`;
}
function composeChoiceArt(name,value) {
  const memberArt={dad:'tree',mom:'flower',brother:'boat',sister:'star'};
  const moodArt={thanks:'heart',sun:'star',rain:'cloud',cloud:'cloud'};
  const kind=name==='recipient'?memberArt[value]:name==='mood'?moodArt[value]:value;
  return worldObjectSVG(kind);
}
function composeChoices(name,values,current,label) {
  return `<div class="scene-choices" role="group" aria-label="${sceneE(label)}">${values.map(([value,text])=>sceneChoice(name,value,text,value===current,composeChoiceArt(name,value))).join('')}</div>${composeHidden(name,current)}`;
}
function storyBookMarkup(draft) {
  const p=draft.payload;
  const character=Object.fromEntries(composeCharacters)[p.character];
  return `<div class="scene-book" aria-label="三格故事"><p class="scene-book-lead">${worldObjectSVG(p.character)}<span>主角：${sceneE(p.name||character)}${p.wish?` · 愿望：${sceneE(p.wish)}`:''}</span></p><div class="scene-book-pages">${p.frames.map((frame,i)=>`<article class="scene-book-frame"><strong>第 ${i+1} 格</strong>${worldObjectSVG(frame.symbol)}<p>${sceneE(frame.text||'这一格还没有文字，可以用手势或指图来讲。')}</p></article>`).join('')}</div></div>`;
}
function kindnessCardMarkup(draft,memberId) {
  const p=draft.payload;
  const mood=composeMoods.some(([value])=>value===p.mood)?p.mood:'thanks';
  const author=composeMemberNames[memberId]||'家人';
  return `<article class="scene-live-card scene-card-${mood}" aria-label="暖心卡片预览"><div class="scene-card-top"><span>${sceneE(composeMoodLabel[mood])}卡</span>${worldObjectSVG(p.decoration)}</div><p>送给 <strong>${sceneE(composeMemberNames[p.recipient]||'家人')}</strong></p><blockquote>${sceneE(p.message||'在这里写一句想说的话。')}</blockquote><p class="scene-card-sign">来自 ${sceneE(author)}</p>${p.contributions.length?`<div class="scene-card-voices">${p.contributions.map(item=>`<p><strong>${sceneE(composeMemberNames[item.memberId]||'家人')}：</strong>${sceneE(item.text)}</p>`).join('')}</div>`:''}</article>`;
}
function renderComposePreview(realm,draft,memberId) {
  if(realm==='story') return storyBookMarkup(draft);
  if(realm==='kindness') return kindnessCardMarkup(draft,memberId);
  return '';
}
function renderComposeSections(realm,draft,memberId) {
  const p=draft.payload;
  if(realm==='story') return [
    `<h3>一、点选故事主角</h3><div class="scene-story-cast">${composeChoices('character',composeCharacters,p.character,'故事主角')}</div>${memberId==='sister'?`<details class="scene-adult-note"><summary>大人可以帮忙写名字与愿望（可选）</summary>${sceneField('name','主角的名字',p.name,80,'给主角起个名字')}${sceneField('wish','主角的愿望',p.wish,180,'它想去哪里？')}</details>`:`${sceneField('name','主角的名字',p.name,80,'给主角起个名字')}${sceneField('wish','主角的愿望',p.wish,180,'它想去哪里？')}`}`,
    `<h3>二、摆好三格画面</h3><p>每格选一个图案，再写一句话。用上下按钮调整顺序。</p>${p.frames.map((frame,i)=>`<div class="scene-frame"><strong>第 ${i+1} 格</strong>${composeChoices(`frames.${i}.symbol`,composeSymbols,frame.symbol,`第 ${i+1} 格图案`)}${memberId==='sister'?`<details class="scene-adult-note"><summary>大人可以帮忙写这一格（可选）</summary>${sceneArea(`frames.${i}.text`,'这一格发生了什么',frame.text,180)}</details>`:sceneArea(`frames.${i}.text`,'这一格发生了什么',frame.text,180)}<div class="scene-row">${sceneButton('frame-up','向前移',String(i),i===0?'disabled':'')}${sceneButton('frame-down','向后移',String(i),i===2?'disabled':'')}</div></div>`).join('')}<div data-scene-preview="story">${storyBookMarkup(draft)}</div>`,
    `<h3>三、讲给家人听</h3><p>三格都在下面。可以用文字、动作或指图来讲自己的故事。</p><div data-scene-preview="story">${storyBookMarkup(draft)}</div>`
  ];
  if(realm==='kindness') {
    const others=WORLD_MEMBERS.filter(id=>id!==memberId).map(id=>{
      const text=p.contributions.find(item=>item.memberId===id)?.text||'';
      if(parentIsUnlocked()) return sceneArea(`contributions.${id}.text`,`${composeMemberNames[id]}的心意`,text,200);
      return text?`<p class="scene-locked-voice"><strong>${sceneE(composeMemberNames[id])}：</strong>${sceneE(text)}</p>`:'';
    }).join('');
    return [
      `<h3>一、送给谁</h3>${composeChoices('recipient',Object.entries(composeMemberNames),p.recipient,'收卡人')}<h4>选一种心情</h4>${composeChoices('mood',composeMoods,p.mood,'卡片心情')}<div data-scene-preview="kindness">${kindnessCardMarkup(draft,memberId)}</div>`,
      `<h3>二、装饰卡片</h3>${composeChoices('decoration',composeDecorations,p.decoration,'小装饰')}${sceneParentNote(memberId,sceneArea('message','想对对方说的话',p.message,240,'一句感谢或祝福'))}<div data-scene-preview="kindness">${kindnessCardMarkup(draft,memberId)}</div>`,
      `<h3>三、写下各自的心意</h3><p>自己的心意由当前成员填写；家长解锁后可按名字补充其他成员的心意。</p>${sceneParentNote(memberId,sceneArea(`contributions.${memberId}.text`,'我的心意',p.contributions.find(item=>item.memberId===memberId)?.text||'',200)+others)}<div data-scene-preview="kindness">${kindnessCardMarkup(draft,memberId)}</div>`
    ];
  }
  return null;
}
