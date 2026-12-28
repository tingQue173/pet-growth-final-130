// Build workbenches: pure edits and markup. Storage and transient UI live in world-scenes.
const makerParts=[['box','盒子'],['wheel','轮子'],['button','按钮'],['divider','隔板'],['label','标签']];
const lifeItems=[['ball','球'],['block','积木'],['car','小车'],['bear','小熊'],['book','书'],['duck','小鸭']];
const buildLabel=kind=>Object.fromEntries([...makerParts,...lifeItems])[kind]||'物品';
function nextMakerPosition(parts) {
  const slots=Array.from({length:12},(_,i)=>({x:75+(i%4)*150,y:55+Math.floor(i/4)*95}));
  return slots.map((p,i)=>({...p,i,n:parts.filter(q=>Math.abs(q.x-p.x)<55&&Math.abs(q.y-p.y)<45).length}))
    .sort((a,b)=>a.n-b.n||a.i-b.i).map(({x,y})=>({x,y}))[0];
}
function makerInnerPosition(x,y,boardWidth=600,boardHeight=300,pieceWidth=54,pieceHeight=54) {
  const marginX=Math.min(300,Math.ceil(pieceWidth/2*600/Math.max(pieceWidth,boardWidth)));
  const marginY=Math.min(150,Math.ceil(pieceHeight/2*300/Math.max(pieceHeight,boardHeight)));
  return {x:Math.max(marginX,Math.min(600-marginX,Math.round(Number(x)||0))),y:Math.max(marginY,Math.min(300-marginY,Math.round(Number(y)||0)))};
}
function editBuildDraft(realm,draft,action,id,selected={}) {
  if(realm!=='maker'&&realm!=='life') return {draft,selected,changed:false};
  const clean=normalizeSceneDraft(realm,draft),next={...selected},p=clean.payload;
  let changed=false;
  const index=Number(id);
  if(realm==='maker') {
    if(action==='add-part'&&p.parts.length<12&&makerParts.some(([kind])=>kind===id)) {
      p.parts.push({kind:id,...nextMakerPosition(p.parts)});next.part=p.parts.length-1;changed=true;
    } else if(action==='select-part'&&Number.isInteger(index)&&p.parts[index]) next.part=index;
    else if(action==='delete-part'&&Number.isInteger(next.part)&&p.parts[next.part]) {
      p.parts.splice(next.part,1);next.part=p.parts.length?Math.min(next.part,p.parts.length-1):undefined;changed=true;
    } else if(action==='move-part'&&Number.isInteger(next.part)&&p.parts[next.part]) {
      const delta={left:[-20,0],right:[20,0],up:[0,-20],down:[0,20]}[id];
      if(delta) {
        const part=p.parts[next.part],position=makerInnerPosition(part.x+delta[0],part.y+delta[1],next.boardWidth,next.boardHeight,next.pieceWidth,next.pieceHeight);
        changed=part.x!==position.x||part.y!==position.y;Object.assign(part,position);
      }
    } else if(action==='position-part'&&id&&Number.isInteger(id.index)&&p.parts[id.index]) {
      const part=p.parts[id.index],position=makerInnerPosition(id.x,id.y,next.boardWidth,next.boardHeight,next.pieceWidth,next.pieceHeight);
      changed=part.x!==position.x||part.y!==position.y;Object.assign(part,position);next.part=id.index;
    }
  } else {
    if(action==='add-group'&&p.groups.length<3) {p.groups.push('小屋三');changed=true;}
    else if(action==='add-item'&&p.items.length<12&&lifeItems.some(([kind])=>kind===id)) {
      p.items.push({kind:id,group:-1});next.item=p.items.length-1;changed=true;
    } else if(action==='select-item'&&Number.isInteger(index)&&p.items[index]) next.item=index;
    else if(action==='place-item'&&Number.isInteger(next.item)&&p.items[next.item]&&Number.isInteger(index)&&index>=-1&&index<p.groups.length) {
      changed=p.items[next.item].group!==index;p.items[next.item].group=index;
    } else if(action==='remove-item'&&Number.isInteger(next.item)&&p.items[next.item]) {
      p.items.splice(next.item,1);next.item=p.items.length?Math.min(next.item,p.items.length-1):undefined;changed=true;
    }
  }
  return {draft:clean,selected:next,changed};
}
function buildHidden(name,value) {return `<input type="hidden" name="${name}" value="${sceneE(value)}">`;}
function buildItem(item,index,p,selected) {
  return `<button type="button" class="scene-item" data-action="scene-select-item" data-id="${index}" data-item="${index}" aria-pressed="${selected.item===index}" draggable="true" aria-label="${buildLabel(item.kind)}，${item.group<0?'未分类':`在${sceneE(p.groups[item.group])}`}">${worldObjectSVG(item.kind)}<span>${buildLabel(item.kind)}</span></button>`;
}
function renderBuildSections(realm,draft,memberId) {
  if(realm!=='maker'&&realm!=='life') return null;
  const p=draft.payload,selected=sceneSelection.get(`${memberId}:${realm}`)||{};
  if(realm==='maker') {
    const fields=p.parts.map((part,i)=>buildHidden(`parts.${i}.kind`,part.kind)+buildHidden(`parts.${i}.x`,part.x)+buildHidden(`parts.${i}.y`,part.y)).join('');
    const pieces=p.parts.map((part,i)=>`<button type="button" class="scene-board-piece" data-action="scene-select-part" data-id="${i}" data-piece="${i}" style="left:clamp(27px,${part.x/6}%,calc(100% - 27px));top:clamp(27px,${part.y/3}%,calc(100% - 27px))" aria-pressed="${selected.part===i}" aria-label="部件 ${i+1}：${buildLabel(part.kind)}">${worldObjectSVG(part.kind)}</button>`).join('');
    const layers=p.parts.map((part,i)=>`<li>${sceneButton('select-part',`第 ${i+1} 层：${buildLabel(part.kind)}`,String(i),`aria-pressed="${selected.part===i}"`)}</li>`).join('');
    return [
      `<h3>一、点选部件，放到工作桌</h3><div class="scene-build-tools scene-tool-grid scene-material-tray">${makerParts.map(([id,label])=>sceneButton('add-part',`${worldObjectSVG(id)}<span>${label}</span>`,id)).join('')}</div>${fields}<div class="scene-maker-board" data-scene-board="maker" aria-label="发明画板">${pieces||'<p class="scene-board-empty">你的工作桌 · 从上面的托盘加入一个部件</p>'}</div><p>点选或拖动部件，也可以用方向按钮移动。</p><ol class="scene-layer-list" aria-label="部件图层">${layers}</ol><div class="scene-build-tools">${sceneButton('move-part','向左移动','left')}${sceneButton('move-part','向上移动','up')}${sceneButton('move-part','向下移动','down')}${sceneButton('move-part','向右移动','right')}${sceneButton('delete-part','移除选中部件')}${sceneButton('undo','撤销上一步')}</div>`,
      `<h3>二、发现问题</h3><p>可以用纸盒、积木等安全材料。剪裁、用电或热工具时请大人帮忙。</p>${sceneParentNote(memberId,sceneArea('problem','我想解决什么',p.problem,240,'例如：书总是滑下来'))}`,
      `<h3>三、说说它能做什么</h3>${sceneParentNote(memberId,sceneArea('function','它怎样发挥作用',p.function,240)+sceneArea('improvement','下次想怎么改进',p.improvement,240))}${sceneCheck('tried','我在现实中试过这个想法（仅记录，不算任务完成）',p.tried)}`
    ];
  }
  const fields=p.items.map((item,i)=>buildHidden(`items.${i}.kind`,item.kind)+buildHidden(`items.${i}.group`,item.group)).join('');
  const home=(index,name)=>`<section class="scene-home" data-home="${index}" aria-label="${sceneE(name)}"><h4>${sceneE(name)}</h4><div class="scene-home-items">${p.items.map((item,i)=>item.group===index?buildItem(item,i,p,selected):'').join('')||'<p>还没有物品</p>'}</div>${sceneButton('place-item',index<0?'放回待分类区':`放进${sceneE(name)}`,String(index))}</section>`;
  const prompt=p.items.find(item=>item.group>=0&&item.group<p.groups.length);
  return [
    `<h3>一、点选物品，给它找个家</h3><div class="scene-build-tools scene-tool-grid scene-material-tray">${lifeItems.map(([id,label])=>sceneButton('add-item',`${worldObjectSVG(id)}<span>${label}</span>`,id)).join('')}</div>${fields}<p>选中物品，再点小屋的放入按钮；也可以拖过去。</p><div class="scene-homes">${home(-1,'待分类区')}${p.groups.map((group,i)=>home(i,group||`小屋 ${i+1}`)).join('')}</div><div class="scene-build-tools">${sceneButton('remove-item','移除选中物品')}${sceneButton('undo','撤销上一步')}</div>`,
    `<h3>二、给小屋起名</h3><p>现在的小屋：${p.groups.map(group=>sceneE(group)).join('、')}</p>${sceneParentNote(memberId,p.groups.map((group,i)=>sceneField(`groups.${i}`,`小屋 ${i+1}`,group,40)).join('')+sceneArea('rule','我是怎么分类的',p.rule,240))}${p.groups.length<3?sceneButton('add-group','增加第三间小屋'):''}`,
    `<h3>三、去生活里找一找</h3>${prompt?`<p class="scene-find-prompt">找一找：${buildLabel(prompt.kind)}放在${sceneE(p.groups[prompt.group])}。身边还有类似的物品吗？</p>`:'<p class="scene-find-prompt">小屋还没有已分类的物品。先把一件物品送回家，再来找一找。</p>'}${sceneCheck('tried','我真的找过一件物品（仅记录，不自动完成任务）',p.tried)}`
  ];
}
