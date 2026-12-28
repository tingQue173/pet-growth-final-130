// Cosmetic companions share one scoring system. Switching never changes game progress.
const PET_TYPES = [
  { id: 'turtle', name: '小乌龟', emoji: '🐢', scene: '#eaf2df', tagline: '一步一步，慢慢变棒', stages: ['小芽龟', '围兜龟', '斑斓龟', '探索龟', '花冠龟', '星光龟', '飞扬龟', '勇气龟', '守护龟', '皇冠龟'] },
  { id: 'elephant', name: '大象', emoji: '🐘', scene: '#e6eff7', tagline: '大大耳朵，满满温柔', stages: ['萌芽象', '围兜象', '斑斓象', '探索象', '花冠象', '星光象', '飞扬象', '勇气象', '守护象', '皇冠象'] },
  { id: 'seal', name: '海狮', emoji: '🦭', scene: '#e4f2f0', tagline: '抬起小脑袋，好奇看世界', stages: ['萌芽海狮', '围兜海狮', '斑斓海狮', '探索海狮', '花冠海狮', '星光海狮', '飞扬海狮', '勇气海狮', '守护海狮', '皇冠海狮'] },
  { id: 'lion', name: '狮子', emoji: '🦁', scene: '#fff0d6', tagline: '小小勇气，大大梦想', stages: ['萌芽狮', '围兜狮', '斑斓狮', '探索狮', '花冠狮', '星光狮', '飞扬狮', '勇气狮', '守护狮', '皇冠狮'] },
  { id: 'tiger', name: '老虎', emoji: '🐯', scene: '#fce9dc', tagline: '带着好奇，勇敢探索', stages: ['萌芽虎', '围兜虎', '斑斓虎', '探索虎', '花冠虎', '星光虎', '飞扬虎', '勇气虎', '守护虎', '皇冠虎'] }
];
const GROWTH_STAGE_NAMES = ['萌芽伙伴', '围兜伙伴', '斑斓伙伴', '探索伙伴', '花冠伙伴', '星光伙伴', '飞扬伙伴', '勇气伙伴', '守护伙伴', '皇冠伙伴'];
const PET_GROWTH_LOOKS = Object.freeze([
  {key:'sprout',scale:.76,note:'小小的身体，嫩嫩的小芽'},
  {key:'bib',scale:.79,note:'长大一点，戴上亮亮的小围兜'},
  {key:'patterns',scale:.82,note:'身体更结实，长出漂亮的新花纹'},
  {key:'backpack',scale:.85,note:'背上小背包，去发现新世界'},
  {key:'flower-crown',scale:.88,note:'戴上大花冠，像春天一样精神'},
  {key:'star',scale:.91,note:'收获闪亮星星，花纹也亮起来'},
  {key:'ribbon',scale:.94,note:'新披肩迎风飞扬，四肢越来越有力'},
  {key:'cape',scale:.97,note:'披上勇气斗篷，迈出稳稳的一步'},
  {key:'shield',scale:1,note:'拿起守护盾，陪伴家人一起成长'},
  {key:'crown',scale:1.03,note:'戴上属于努力的皇冠，成为闪耀的伙伴'}
].map(look=>Object.freeze(look)));
function petGrowthLook(stage) { return PET_GROWTH_LOOKS[Math.max(0,Math.min(9,stage))]; }
function petGrowthTransform(stage) {
  const scale = petGrowthLook(stage).scale;
  // The feet stay on the same ground while the whole animal grows.
  return `translate(120 166) scale(${scale}) translate(-120 -166)`;
}

const WORLD_COMPANION_MESSAGES=Object.freeze({
  story:['选一位主角，开始讲故事。','主角或画面已经换好了。','这一格，按你的想法慢慢改。'],
  maker:['选个部件，放到工作桌上。','部件已经放到你的画板上。','位置变了，再看看你的想法。'],
  courage:['选个任务，或写一件小事。','你的选择已经留在路线里。','计划可以慢慢调整。'],
  nature:['选一件物品，记下猜想。','物品与选择已经记在卡片上。','猜想和观察，可以分别补充。'],
  kindness:['选个收卡人，做张心情卡。','卡片已经换上你的选择。','这张卡，慢慢写就好。'],
  life:['点个物品，给它找个家。','物品已经来到整理小镇。','按照自己的规则，换个位置。']
});
function worldCompanionMessage(realm,phase) {
  const messages=WORLD_COMPANION_MESSAGES[realm]||WORLD_COMPANION_MESSAGES.kindness;
  return ({start:messages[0],choose:messages[1],adjust:messages[2],saved:'作品已经保存，可以回到小岛看看。',error:'这次还没保存好，作品先留在这里。',rest:'可以休息一下，想继续时再回来。'})[phase]||messages[0];
}

function getPetType(type) { return PET_TYPES.find(pet => pet.id === (type === 'sea-lion' ? 'seal' : type)) || PET_TYPES[0]; }
function getPetStage(member) {
  const stage = getStage(member.growth);
  return { ...stage, name: getPetType(member.petType).stages[stage.index], note: petGrowthLook(stage.index).note };
}

function changeMemberPet(memberId, petType) {
  const member = getMember(memberId);
  const pet = PET_TYPES.find(item => item.id === petType);
  if (!member || !pet) return false;
  const previous = getPetType(member.petType);
  if (previous.id === pet.id) return true;
  if (typeof confirmBattleExit === 'function' && !confirmBattleExit()) return false;
  member.petType = pet.id;
  state.history.unshift(makeHistory(member.id, 0, '更换动物伙伴', `${previous.name} → ${pet.name}；积分、等级、活力、复活进度和任务均保留`));
  return true;
}

function openPetChooser(memberId) {
  const member = getMember(memberId);
  if (!member) return;
  const current = getPetType(member.petType);
  modalContent.innerHTML = `<span class="section-label">MEET YOUR FRIEND · 遇见喜欢的伙伴</span><h2 id="modalTitle">${member.name}，选一位动物伙伴吧！</h2>
    <p class="modal-intro">现在陪伴你的是${current.name}。每个人都能单独选择，也可以和家人喜欢同一种动物。</p>
    <form id="petChoiceForm"><input type="hidden" name="memberId" value="${member.id}">
      <fieldset class="pet-options"><legend>选择喜欢的小动物</legend>${PET_TYPES.map(pet => `<label class="pet-option" style="--pet-choice-bg:${pet.scene}">
        <input type="radio" name="petType" value="${pet.id}" aria-label="选择${pet.name}" ${pet.id === current.id ? 'checked' : ''} required>
        <span class="pet-option-art" aria-hidden="true">${petSVG({ ...member, petType: pet.id }, true)}</span>
        <strong>${pet.name}</strong><small>${pet.tagline}</small><span class="pet-option-state">${pet.id === current.id ? '目前的伙伴' : '选我做伙伴'}</span>
      </label>`).join('')}</fieldset>
      <p class="pet-choice-note">${icon('heart')} 免费更换，积分和成长全部保留。所有动物使用同一套升级规则；休眠中的伙伴不会因更换而复活。</p>
      ${formActions('确认我的伙伴')}
    </form>`;
  showDialog();
}

function submitPetChoice(data) {
  if (!changeMemberPet(data.memberId, data.petType)) return showToast('请选择有效的成员和动物伙伴', 'error');
  saveAndRender();
  closeModal();
  showToast(`${getMember(data.memberId).name}的小伙伴是${getPetType(data.petType).name}啦！`);
}

function petEyes(x1, x2, y, asleep) {
  if (asleep) return `<g data-pet-part="sleep-eyes" fill="none" stroke="#4b5660" stroke-width="2.8" stroke-linecap="round"><path d="M${x1 - 5} ${y}q5 5 10 0m${x2 - x1 - 10} 0q5 5 10 0"/></g>`;
  return `<g class="pet-eyes" data-pet-part="eyes"><g fill="#394d56"><ellipse cx="${x1}" cy="${y}" rx="5.5" ry="7.5"/><ellipse cx="${x2}" cy="${y}" rx="5.5" ry="7.5"/></g><g fill="#fff"><circle cx="${x1 - 1.5}" cy="${y - 2.5}" r="2"/><circle cx="${x2 - 1.5}" cy="${y - 2.5}" r="2"/></g></g>`;
}

function petAccessories(stage) {
  const pack = stage >= 3 ? `<g data-pet-accessory="backpack"><path d="M49 125q-4-17 13-16 11 1 9 15" fill="none" stroke="#a88860" stroke-width="4"/><rect x="42" y="120" width="35" height="34" rx="10" fill="#dba86c" stroke="#bc8e5e" stroke-width="1.6"/><path d="M44 131h31" stroke="#f2d29c" stroke-width="5"/><rect x="57" y="128" width="7" height="11" rx="2" fill="#ffebad"/></g>` : '';
  const star = stage >= 5 ? `<g data-pet-accessory="star"><path d="m163 123 3 7 8 1-6 5 2 8-7-4-7 4 1-8-6-5 8-1Z" fill="#ffdf77" stroke="#d1ac52" stroke-width="1"/><path d="m49 48 2-7 3 7 7 3-7 2-3 7-2-7-7-2Zm139 5 2-6 2 6 6 2-6 2-2 6-2-6-6-2Z" fill="#e8bd50"/></g>` : '';
  return pack + star + petGrowthHeadwear(stage) + petGrowthShield(stage);
}

function petGrowthBib(stage, turtle = false) {
  if (stage < 1) return '';
  return `<g data-pet-accessory="bib" ${turtle ? 'transform="translate(24 6)"' : ''}><path d="M98 122q22 14 46 0l-5 19-18 15-18-15Z" fill="${stage >= 6 ? '#b4a0d8' : '#6dbcb4'}" stroke="${stage >= 6 ? '#8d77b6' : '#419d98'}" stroke-width="2"/><path d="M103 128q18 10 36 0" fill="none" stroke="#e5faf0" stroke-width="3"/><path d="m114 138 7-5 7 5-7 8Z" fill="#fff1b3"/></g>`;
}

function petGrowthHeadwear(stage, turtle = false) {
  const offset = turtle ? 'transform="translate(34 28)"' : '';
  if (stage >= 9) return `<g data-pet-accessory="crown" ${offset}><path d="m94 45-5-28 18 12 15-22 15 22 18-12-5 28Z" fill="#f5cf65" stroke="#bd9440" stroke-width="2"/><path d="M100 40h44" stroke="#fff0b3" stroke-width="5" stroke-linecap="round"/><path d="m116 29 6-7 6 7-6 7Z" fill="#df869b"/><circle cx="99" cy="28" r="3" fill="#85c5b4"/><circle cx="145" cy="28" r="3" fill="#85c5b4"/></g>`;
  if (stage >= 4) return `<g data-pet-accessory="flower-crown" ${offset}><path d="M87 43q35-19 70 0" fill="none" stroke="#72a573" stroke-width="9" stroke-linecap="round"/>${[98,122,146].map((x,i)=>`<g transform="translate(${x} ${i===1?26:35})"><g fill="${i===1?'#f5b8a3':'#fff1b8'}"><circle cx="-7" cy="-2" r="7"/><circle cx="7" cy="-2" r="7"/><circle cy="-9" r="7"/><circle cy="5" r="7"/></g><circle r="5" fill="#e4ac4e"/></g>`).join('')}</g>`;
  return turtle ? '' : '<path d="M122 43q-16-6-13-15 11 0 13 15 0-17 12-18 3 11-12 18" fill="#9ebd7c"/>';
}

function petGrowthShield(stage, turtle = false) {
  if (stage < 8) return '';
  return `<g data-pet-accessory="shield" ${turtle ? 'transform="translate(10 2)"' : ''}><path d="M174 123q14 8 28 0v22q-2 16-28 25-25-9-27-25v-22q14 8 27 0Z" fill="#82bdb6" stroke="#e6bf66" stroke-width="4"/><path d="M174 132v27m-17-23 17 8 18-8" fill="none" stroke="#d7f1d7" stroke-width="3"/><path d="m174 137 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#ffe5a1"/></g>`;
}

function petGrowthBackdrop(stage, turtle = false) {
  const halo = stage >= 9 ? '<g data-pet-accessory="halo" fill="none" stroke="#e9c16c"><circle cx="121" cy="99" r="78" stroke-width="3" opacity=".45"/><path d="M31 78h-9m190 0h9M54 28l-7-7m142 7 7-7" stroke-width="4" stroke-linecap="round"/></g>' : '';
  const ribbon = stage >= 6 ? `<g data-pet-accessory="ribbon" fill="#b5a2dc" stroke="#927abf" stroke-width="2"><path d="M106 116Q70 102 26 118l16 14-12 15q46-11 78-20Z"/><path d="M136 116q37-15 77 2l-15 14 12 15q-45-12-76-20Z"/><path d="M41 123q33-8 57-3m48 0q27-7 51 3" fill="none" stroke="#e3d7fa" stroke-width="4"/></g>` : '';
  const cape = stage >= 7 ? `<g data-pet-accessory="cape"><path d="${turtle ? 'M120 104c-31 5-55 25-70 60 42-6 76 8 111-7-10-27-15-40-41-53Z' : 'M91 107q-35 17-45 58 40-10 75 5 29-13 66-8-9-35-43-53Z'}" fill="#e58f86" stroke="#c57873" stroke-width="2"/><path d="M54 158q33-6 67 7 27-12 57-9" fill="none" stroke="${stage >= 8 ? '#ffe49b' : '#f9c1ab'}" stroke-width="5"/></g>` : '';
  return halo + ribbon + cape;
}

function elephantBody(id, asleep, stage = 0) {
  const earScale = (.82 + stage * .03).toFixed(2);
  const trunkScale = (.78 + stage * .025).toFixed(3);
  return `<path data-pet-part="tail" d="M70 133q-27 8-29-9" fill="none" stroke="#91a9c1" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="118" cy="135" rx="52" ry="29" fill="url(#${id}-body)"/><g fill="#abc1d7" stroke="#98aec7" stroke-width="1"><rect x="79" y="133" width="24" height="30" rx="11"/><rect x="139" y="133" width="24" height="30" rx="11"/></g>
    ${petGrowthBib(stage)}<g data-pet-anatomy="growing-ears" transform="translate(124 88) scale(${earScale}) translate(-124 -88)">
    <g fill="url(#${id}-body)" stroke="#93acc7" stroke-width="1.5"><ellipse cx="76" cy="88" rx="29" ry="37" transform="rotate(-16 76 88)"/><ellipse cx="172" cy="88" rx="29" ry="37" transform="rotate(16 172 88)"/></g>
    <g fill="#d8c7d5"><ellipse cx="75" cy="90" rx="18" ry="25" transform="rotate(-16 75 90)"/><ellipse cx="173" cy="90" rx="18" ry="25" transform="rotate(16 173 90)"/></g>
    ${stage >= 2 ? `<g data-pet-marking="ear-pattern" fill="none" stroke="${stage >= 5 ? '#fff0b6' : '#a98ec0'}" stroke-width="4" stroke-linecap="round"><path d="M64 78q15-13 24 2m-24 12q14-11 24 1m72-13q13-15 25-1m-25 14q14-11 25-1"/></g>` : ''}</g>
    <path d="M84 87c-2-29 15-44 40-44 28 0 44 18 41 46-2 31-16 41-40 40-26 0-39-15-41-42Z" fill="url(#${id}-body)" stroke="#9eb6cf" stroke-width="1.5"/>
    <ellipse cx="95" cy="106" rx="9" ry="5" fill="#dfaab3" opacity=".65"/><ellipse cx="154" cy="106" rx="9" ry="5" fill="#dfaab3" opacity=".65"/>
    ${petEyes(106, 145, 90, asleep)}<g data-pet-part="trunk"><g data-pet-anatomy="growing-trunk" transform="translate(116 108) scale(1 ${trunkScale}) translate(-116 -108)"><path d="M116 111c0 22 5 38 20 37 14-1 22-11 17-20" fill="none" stroke="#8ca8c6" stroke-width="20" stroke-linecap="round"/><path d="M115 108c0 20 7 35 20 34 11-1 17-7 15-15" fill="none" stroke="#b9d0e4" stroke-width="15" stroke-linecap="round"/><path d="M115 123h9m-6 9 8-1" stroke="#8daac8" stroke-width="2" stroke-linecap="round"/></g></g>
    <path d="M99 59q10-9 22-8" fill="none" stroke="#eff6fb" stroke-width="5" stroke-linecap="round" opacity=".8"/><g fill="#dce5ef"><ellipse cx="88" cy="158" rx="3" ry="3"/><ellipse cx="96" cy="158" rx="3" ry="3"/><ellipse cx="147" cy="158" rx="3" ry="3"/><ellipse cx="155" cy="158" rx="3" ry="3"/></g>`;
}

function sealBody(id, asleep, stage = 0) {
  const flipperScale = (.79 + stage * .025).toFixed(3);
  return `<path d="M141 151q36-13 44 0-3 9-22 8 17 10 7 15-18 5-37-15" fill="#91b8c5" stroke="#7b9faa" stroke-width="1.5"/>
    <path data-anatomy="upright-torso" d="M83 88c-9-24 1-46 29-47 29-2 45 18 37 46-10 29 23 52 7 69-15 16-68 14-82-2-13-17 17-44 9-66Z" fill="url(#${id}-body)" stroke="#91b5c0" stroke-width="1.5"/>
    <path d="M102 106q13-14 27 0l13 39q-23 21-45 0Z" fill="#f5f9f3" opacity=".9"/>
    ${stage >= 2 ? `<g data-pet-marking="sea-spots" fill="${stage >= 5 ? '#e7c36f' : '#6da2b5'}"><ellipse cx="90" cy="126" rx="6" ry="9"/><ellipse cx="145" cy="126" rx="6" ry="9"/><circle cx="83" cy="143" r="5"/><circle cx="151" cy="143" r="5"/></g>` : ''}${petGrowthBib(stage)}
    <g data-anatomy="outer-ears" fill="#aacbd3" stroke="#7eabb8" stroke-width="1.5"><path d="M84 70q-18-21-15-2l7 19 10-3Z"/><path d="M147 69q19-19 14 1l-7 16-9-4Z"/></g>
    <g data-anatomy="long-foreflippers" data-pet-part="flippers" fill="#b3d1db" stroke="#91b5c0" stroke-width="1.5"><g data-pet-anatomy="growing-flippers" transform="translate(116 107) scale(${flipperScale} 1) translate(-116 -107)"><path d="M91 106c-16 4-29 24-36 49-5 18 14 12 25-2 11-12 18-27 19-38"/><path d="M138 107c18 5 25 22 39 45 10 20-9 17-22 4-13-12-19-28-23-40"/>${stage >= 2 ? '<path d="m68 143 10-15m78 0 10 15" fill="none" stroke="#e4f4ed" stroke-width="4" stroke-linecap="round"/>' : ''}</g></g>
    <g fill="#e8b7bf" opacity=".7"><ellipse cx="88" cy="98" rx="8" ry="5"/><ellipse cx="142" cy="98" rx="8" ry="5"/></g>${petEyes(99, 133, 85, asleep)}
    <ellipse cx="107" cy="103" rx="13" ry="10" fill="#f8fbf5"/><ellipse cx="124" cy="103" rx="13" ry="10" fill="#f8fbf5"/><path d="M110 95q6-3 12 0l-6 6Z" fill="#596e79"/><path d="M116 102v5m0 0q-7 6-12 0m12 0q7 6 12 0" fill="none" stroke="#7a8d93" stroke-width="1.6" stroke-linecap="round"/>
    <g stroke="#92a9ae" stroke-width="1.4" stroke-linecap="round"><path d="m97 102-17-4m17 8-18 2m56-6 16-4m-16 8 18 2"/></g><path d="M96 57q10-6 21-5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
}

function catBody(id, asleep, lion, stage = 0) {
  const outline = lion ? '#cea35f' : '#d39a65';
  const maneScale = (.78 + stage * .035).toFixed(3);
  return `<g data-pet-part="tail"><path d="M161 136q40 13 35-14" fill="none" stroke="${lion ? '#d2a064' : '#df9f66'}" stroke-width="8" stroke-linecap="round"/>
    ${lion ? '<path d="M187 118q8-18 17-2 4 9-7 15-13-4-10-13Z" fill="#bc8858"/>' : '<path d="m184 139 5-7m7-1-5-5" stroke="#795d4e" stroke-width="4"/>'}</g>
    <ellipse cx="120" cy="135" rx="44" ry="30" fill="url(#${id}-body)" stroke="${outline}" stroke-width="1.5"/>
    <ellipse cx="120" cy="141" rx="26" ry="21" fill="#fff0d6"/><g fill="url(#${id}-body)" stroke="${outline}" stroke-width="1.2"><ellipse cx="91" cy="154" rx="${15 + stage * .5}" ry="11"/><ellipse cx="149" cy="154" rx="${15 + stage * .5}" ry="11"/></g>
    ${stage >= 2 ? `<g data-pet-marking="${lion ? 'golden-paws' : 'growing-stripes'}" fill="none" stroke="${lion ? '#b9894d' : '#805f49'}" stroke-width="${3 + stage * .12}" stroke-linecap="round"><path d="m80 140 13 5m-15 5 13 4m56-4 13-5m-12 14 14-5"/>${!lion && stage >= 5 ? '<path d="m84 128 14 6m45 0 14-6m32 9 5-5"/>' : ''}</g>` : ''}${petGrowthBib(stage)}
    ${lion ? `<g data-pet-anatomy="growing-mane" transform="translate(124 85) scale(${maneScale}) translate(-124 -85)"><path d="M119 37q15-10 24 3 18-4 22 13 18 3 15 22 13 12 1 27 5 20-15 25-6 17-25 10-16 11-28-1-20 8-26-10-20-3-16-23-16-13-4-28-6-19 13-26 8-19 26-10Z" fill="${stage >= 5 ? '#c88b49' : '#c9945b'}" stroke="#b17e4e" stroke-width="2"/><path d="M83 61q-13 28 1 47m70-55q17 15 16 38" fill="none" stroke="#e1b277" stroke-width="7" stroke-linecap="round" opacity=".55"/>${stage >= 2 ? '<path data-pet-marking="mane-highlights" d="m81 57 9 9m-14 13 11 2m-10 18 10-4m72-38-10 9m18 14-11 1m9 19-10-4" stroke="#ffe0a3" stroke-width="4" stroke-linecap="round"/>' : ''}</g>` : ''}
    <g fill="url(#${id}-body)" stroke="${outline}" stroke-width="2"><circle cx="86" cy="58" r="14"/><circle cx="155" cy="58" r="14"/></g><g fill="#e8b7a8"><circle cx="86" cy="58" r="8"/><circle cx="155" cy="58" r="8"/></g>
    <path d="M80 83c0-28 18-39 40-39 25 0 42 13 42 39 0 31-16 44-41 44-26 0-41-14-41-44Z" fill="url(#${id}-body)" stroke="${outline}" stroke-width="1.5"/>
    ${lion ? '' : '<g fill="#805f49"><path d="m110 45 5 24 5-24Zm13 0 3 21 7-20ZM82 78l18 8-19 2Zm0 19 17-2-13 13Zm78-20-17 9 18 2Zm0 20-17-2 13 13Z"/></g>'}
    <g fill="#e9ae92" opacity=".65"><ellipse cx="92" cy="99" rx="8" ry="5"/><ellipse cx="149" cy="99" rx="8" ry="5"/></g>${petEyes(105, 136, 86, asleep)}
    <ellipse cx="111" cy="107" rx="14" ry="12" fill="#fff4de"/><ellipse cx="130" cy="107" rx="14" ry="12" fill="#fff4de"/><path d="M115 98q6-3 12 0l-6 7Z" fill="#8c6855"/><path d="M121 105v4m0 0q-6 7-12 1m12-1q6 7 12 1" fill="none" stroke="#97745a" stroke-width="1.6" stroke-linecap="round"/>
    <g fill="#ae8c6c"><circle cx="105" cy="106" r="1"/><circle cx="109" cy="111" r="1"/><circle cx="136" cy="106" r="1"/><circle cx="132" cy="111" r="1"/></g><path d="m85 157 1 3m6-3 1 3m50-3 1 3m6-3 1 3" stroke="${outline}" stroke-width="1.4" stroke-linecap="round"/>`;
}

function petSVG(member, decorative = false) {
  const pet = getPetType(member.petType);
  if (pet.id === 'turtle') return turtleSVG(member, decorative).replace('<svg ',`<svg data-pet-type="turtle" data-pet-stage="${getStage(member.growth).index + 1}" data-pet-look="${petGrowthLook(getStage(member.growth).index).key}" data-pet-sleep="${!member.alive}" `);
  const id = `animal-${uid()}`;
  const stage = getStage(member.growth).index;
  const asleep = !member.alive;
  const colors = { elephant: ['#dceaf5', '#b2c9df', '#8da9c6'], seal: ['#f5fbf7', '#d8e9e9', '#b6d3db'], lion: ['#ffe8af', '#efc77c', '#dcb069'], tiger: ['#ffe2b1', '#f3b87d', '#de9c64'] }[pet.id];
  const body = pet.id === 'elephant' ? elephantBody(id, asleep, stage) : pet.id === 'seal' ? sealBody(id, asleep, stage) : catBody(id, asleep, pet.id === 'lion', stage);
  return `<svg class="turtle animal-pet animal-${pet.id}" data-pet-type="${pet.id}" data-pet-stage="${stage + 1}" data-pet-look="${petGrowthLook(stage).key}" data-pet-sleep="${asleep}" viewBox="0 0 240 190" ${decorative ? 'aria-hidden="true"' : `role="img" aria-label="${escapeHTML(member.name)}的${pet.name} · ${getPetStage(member).name}${asleep ? '（休眠中）' : ''}"`}>
    <defs><radialGradient id="${id}-body" cx="35%" cy="22%" r="80%"><stop stop-color="${colors[0]}"/><stop offset=".6" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/></radialGradient></defs>
    <ellipse cx="121" cy="166" rx="${73 * petGrowthLook(stage).scale}" ry="8" fill="#647866" opacity=".11"/>
    <g data-pet-growth="${stage + 1}" transform="${petGrowthTransform(stage)}">${petGrowthBackdrop(stage)}${body}${petAccessories(stage)}</g>${asleep ? '<text x="184" y="54" fill="#829393" font-size="14" font-family="sans-serif">z z</text>' : ''}
  </svg>`;
}
