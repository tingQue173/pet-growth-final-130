// Functional, original SVG process diagrams. These illustrate actions, not child work.
function tutorialDiagram(id, step = 2) {
  const s = Math.max(0, Math.min(2, step));
  const rect = (x,y,w,h,color='#eed7b3') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${color}"/>`;
  const label = (x,y,text,size=18) => `<text x="${x}" y="${y}" font-size="${size}" stroke="none" fill="#344c43" text-anchor="middle">${escapeHTML(text)}</text>`;
  const block = (x,y,color) => rect(x,y,42,38,color);
  let body = '';
  if (id==='cloud-story') {
    body = '<path d="M60 147Q35 98 87 97Q98 51 137 83Q176 57 189 96Q228 87 233 126L271 101L256 143L273 166L230 160Q190 198 115 181Q77 178 60 147Z" fill="#c1ddea"/>';
    body += '<circle cx="94" cy="123" r="4" fill="#344c43"/><path d="M83 145Q98 159 113 145" fill="none"/>';
    if(s>0) body+='<path d="m350 48 9 25 27 1-21 16 7 26-22-15-22 15 7-26-21-16 27-1Z" fill="#f5d573"/>';
    if(s===2) body+='<path d="M275 213 347 125M293 222 365 134M286 198 304 207M302 178 320 187M319 158 337 167" fill="none"/><path d="M436 31Q405 66 443 84Q396 98 390 59Q390 32 436 31Z" fill="#f5d573"/>';
  } else if(id==='box-machine') {
    body=s===0 ? block(110,120,'#d78373')+block(174,91,'#7ca6bb')+block(216,153,'#e0bd5f')+label(330,116,'怎么找？',28) : rect(103,54,268,168)+ '<circle cx="187" cy="81" r="4"/><circle cx="285" cy="81" r="4"/><path d="M205 94Q233 118 261 94" fill="none"/>' + [0,1,2].map((i)=>rect(120+i*81,131,66,69,['#d78373','#7ca6bb','#e0bd5f'][i])+label(153+i*81,178,['红','蓝','黄'][i])).join('');
    if(s===2) body += block(395,128,'#7ca6bb')+'<path d="M395 113 307 113m12-9-12 9 12 9" fill="none"/>';
  } else if(id==='clear-writing') {
    body=rect(67,37,348,191,'#fffdf5')+label(241,74,'给妈妈的留言',21);
    if(s>0) body+=rect(91,103,75,63,'#9bbccc')+label(287,122,'蓝色书放回')+label(286,155,'书架第二层啦');
    if(s===2) body+='<path d="M204 126H239M360 190l12 12 22-29" fill="none" stroke="#49754f"/>'+label(242,210,'请家人读读看',16);
  } else if(id==='float-boat') {
    if(s===0) body=block(90,91,'#cfaa78')+'<path d="M204 94Q245 179 286 94Z" fill="#c1ddea"/><ellipse cx="358" cy="116" rx="31" ry="22" fill="#a9aaa5"/>'+label(242,198,'先猜：浮在上面？沉到下面？');
    else body='<path d="M57 82H436L414 218H80Z" fill="#c9e5ec"/><path d="M65 111Q111 92 155 111T245 111T335 111T428 111" fill="none" stroke="#527f93"/>'+rect(112,94,58,34,'#cfaa78')+'<path d="M226 94Q260 157 294 94Z" fill="#fffdf5"/><ellipse cx="351" cy="194" rx="28" ry="17" fill="#999e96"/>';
    if(s===2) body+=label(243,252,'记下真实结果 · 大人倒空水盆',16);
  } else if(id==='gratitude-post') {
    if(s===0) body='<path d="M92 103v53h107q28-45-47-36l-8-17ZM264 103v53h107q28-45-47-36l-8-17Z" fill="#dab49a"/>'+label(242,211,'谢谢你等我慢慢穿好鞋');
    else body=rect(117,48,254,159,'#fff8e9')+label(244,100,'谢谢你等我',28)+'<path d="m209 137 10 19 24-45m20 49 9 13 17-26" fill="none" stroke="#587c58"/>';
    if(s===2) body+='<path d="M70 221H427"/>'+label(246,244,'放到约好的位置，也是一种送法',16);
  } else if(id==='toy-homes') {
    body = s===0 ? block(100,81,'#d78373')+block(211,115,'#7ca6bb')+block(151,166,'#7ca6bb')+block(304,152,'#d78373') : rect(57,95,171,134,'#f0dad1')+rect(267,95,171,134,'#d7e6ee')+label(144,124,'红色的家')+label(351,124,'蓝色的家');
    if(s===2) body+=block(84,166,'#d78373')+block(145,166,'#d78373')+block(296,166,'#7ca6bb')+block(357,166,'#7ca6bb');
  }
  if(!body) return '';
  return `<svg class="tutorial-diagram" viewBox="0 0 490 275" role="img" aria-label="${escapeHTML(PLAYBOOKS[id].frames[s][0])}的操作图示" xmlns="http://www.w3.org/2000/svg"><rect width="490" height="275" rx="20" fill="#fbf7e9"/><g stroke="#47655a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" font-family="sans-serif">${body}</g></svg>`;
}
function activityCover(mission) {
  if (FEATURED_EXAMPLES.includes(mission.id)) return tutorialDiagram(mission.id,2);
  if (mission.id==='new-creature') return doodleSVG(EXAMPLE_DRAWINGS['new-creature']);
  return `<svg class="activity-pictogram" viewBox="0 0 490 275" role="img" aria-label="${escapeHTML(mission.title)}玩法卡" xmlns="http://www.w3.org/2000/svg"><rect width="490" height="275" rx="20" fill="${realmById(mission.realm).soft}"/><path d="M42 219Q127 168 201 214T443 195" fill="none" stroke="${realmById(mission.realm).color}" stroke-width="3"/><circle cx="245" cy="108" r="70" fill="#fffdf5"/><text x="245" y="136" font-size="76" text-anchor="middle">${mission.icon}</text><text x="245" y="246" font-size="21" text-anchor="middle" fill="#344c43" font-family="sans-serif">${escapeHTML(mission.materials.split('、')[0].slice(0,19))}</text></svg>`;
}
function renderGuideSteps(task, steps, guide) {
  return `<div class="guide-step-tabs" role="group" aria-label="一次看一个步骤">${steps.map((_,i)=>`<button type="button" data-modal-action="guide-step" data-id="${i}" aria-pressed="${i===0}">第 ${i+1} 步</button>`).join('')}</div>${steps.map((step,i)=>`<section class="guide-step-panel" data-guide-step="${i}" ${i?'hidden':''}><span class="step-number" aria-hidden="true">${i+1}</span><h3>${escapeHTML(step)}</h3>${FEATURED_EXAMPLES.includes(task.missionId)?`<details><summary>看看这个步骤的一种示例</summary>${tutorialDiagram(task.missionId,i)}<p>图示只是一个例子，你可以做不同的版本。</p></details>`:''}<label class="honest-check"><input type="checkbox" name="steps" value="${i}" ${guide.checked.includes(String(i))?'checked':''}> 我尝试过这一步</label><p>可以用动作、指图或口述表达，也可以请家人帮忙；需要时休息。</p></section>`).join('')}`;
}
