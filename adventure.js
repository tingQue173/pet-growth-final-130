// Original, offline-first activities. All rewards use the existing family ledger.
const REALMS = [
  { id: 'story', name: '故事森林', icon: '📚', color: '#42745d', soft: '#e8efda', label: '想象 · 表达', line: '每一片叶子，都藏着还没讲完的故事。', x: 23, y: 28 },
  { id: 'maker', name: '奇想工坊', icon: '🛠️', color: '#b97142', soft: '#f7e5cf', label: '创作 · 解决问题', line: '把“如果可以”变成手里的小发明。', x: 49, y: 25 },
  { id: 'courage', name: '勇气山丘', icon: '🏕️', color: '#7b7392', soft: '#ece5f3', label: '自主 · 专注', line: '勇敢不是一次成功，而是愿意再试一步。', x: 78, y: 32 },
  { id: 'nature', name: '发现海湾', icon: '🔎', color: '#487f8a', soft: '#dfeef0', label: '好奇 · 观察', line: '带着一个问题，去发现身边的小宇宙。', x: 24, y: 66 },
  { id: 'kindness', name: '暖心花园', icon: '🌷', color: '#a36b72', soft: '#f4e3e3', label: '协作 · 感受', line: '认真听见彼此，让一家人的花园开花。', x: 51, y: 68 },
  { id: 'life', name: '自理小镇', icon: '🏡', color: '#8b7e42', soft: '#f3edd7', label: '生活 · 责任', line: '自己的小事情，也能变成了不起的冒险。', x: 78, y: 69 }
];

// Each activity is original, open ended and usable at different ability levels.
const MISSIONS = [
  { id: 'cloud-story', realm: 'story', title: '云朵里住着谁？', icon: '☁️', minutes: 8, materials: '一张纸、喜欢的画笔', desc: '把一团云变成角色，为它想一个小故事。', steps: ['画一团随意的云，看看它像什么。', '给它起名字，想想它最想做什么。', '画或讲出一件发生在它身上的事。'], brother: '试着加上“因为……所以……”，让故事多一个转折。', sister: '指着云、做动作或说一个词，家人帮你接着讲。', parent: '跟着孩子的想法追问“后来呢？”，不替孩子决定结局。' },
  { id: 'three-objects', realm: 'story', title: '三样东西的奇遇', icon: '🧸', minutes: 10, materials: '三个安全的日常物品', desc: '让三个普通物品成为故事里的好朋友。', steps: ['选三样物品，分别给它们一个角色。', '想象它们一起遇到了什么小麻烦。', '轮流接一句，想出属于你们的结局。'], brother: '写下开头、遇到的问题和结局三个关键词。', sister: '选一个物品，用声音或动作演它的角色。', parent: '接受意想不到的答案；每人轮到时都可以改变剧情。' },
  { id: 'sound-theatre', realm: 'story', title: '客厅声音剧场', icon: '🎵', minutes: 8, materials: '纸张、空盒子或双手', desc: '用身边的声音，为自己的故事配音。', steps: ['找出两种轻轻制造的有趣声音。', '想想它们像雨声、脚步还是新声音。', '讲或演一小段故事，邀请家人来配音。'], brother: '先画三格分镜，再安排声音出现的位置。', sister: '模仿喜欢的声音，也可以拍手、指图或做动作。', parent: '不比较发音准确度，重点是轮流、表达和倾听。' },
  { id: 'tiny-book', realm: 'story', title: '一本属于我的故事书', icon: '📖', minutes: 15, weekly: true, materials: '四张纸、画笔', desc: '用四次小创作，完成一本没有标准答案的书。', steps: ['第 1 次：创造主角；第 2 次：画它住的地方。', '第 3 次：画一次奇遇；第 4 次：想出结局。', '每次完成一页就推进一次，最后读给家人听。'], brother: '每页写几句自己看得清的话，挑一处改得更清楚。', sister: '画画、贴纸、指图或口述，家人可以按原话代写。', parent: '每次只做一页；保留孩子的表达，不追求漂亮的成品。' },
  { id: 'paper-bridge', realm: 'maker', title: '一张纸的桥梁工程', icon: '🌉', minutes: 15, materials: '纸张、两个纸杯、几个积木', desc: '试两种折法，看看纸桥怎样站得更稳。', steps: ['用两个纸杯做桥墩，把纸架在中间。', '放上一块积木，观察纸桥怎样变化。', '换一种折法再试，说说哪里不同。'], brother: '画下两次方案，解释你为什么做这个改动。', sister: '选桥的颜色，帮忙放一块积木，指出哪里弯了。', parent: '让孩子先猜再试；只放轻小物品，勿使用尖锐材料。' },
  { id: 'box-machine', realm: 'maker', title: '纸盒变身发明家', icon: '📦', minutes: 20, materials: '干净纸盒、画笔、胶带', desc: '把纸盒变成能解决一个小问题的机器。', steps: ['发现一个想解决的小问题。', '画出机器的按钮和神奇功能。', '做一个简单模型，演示它怎么帮忙。'], brother: '写一份三句使用说明，再听一个改进建议。', sister: '用涂画或贴纸装饰，按按钮表演它的功能。', parent: '裁剪由成人协助；先听发明目的，再一起找可行做法。' },
  { id: 'new-creature', realm: 'maker', title: '发明一种新动物', icon: '🐾', minutes: 12, materials: '纸、笔或积木', desc: '组合熟悉的特点，创造从没见过的伙伴。', steps: ['选择两种你喜欢的动物特点。', '画或搭出新动物，给它起名字。', '介绍它住哪里、吃什么、有什么本领。'], brother: '解释一个身体特点怎样帮助它生活。', sister: '指一指、学一学动作，用喜欢的方式介绍它。', parent: '把“像不像”换成“它还会做什么”。' },
  { id: 'maker-project', realm: 'maker', title: '我的小发明展', icon: '🚀', minutes: 15, weekly: true, materials: '家中安全的可重复使用材料', desc: '选题、搭建、测试、分享，四次完成一个小项目。', steps: ['第 1 次：选问题并画想法；第 2 次：搭原型。', '第 3 次：试一试，改一个地方。', '第 4 次：办一场家庭发布会，分享过程。'], brother: '每次先决定一件要做的事，结束后自己核对。', sister: '负责挑材料、装饰或演示，动作和指图也算分享。', parent: '不包办，也不按精美程度评分；记录尝试和修改。' },
  { id: 'five-senses', realm: 'nature', title: '五感小侦探', icon: '🍃', minutes: 10, materials: '一处熟悉安全的户外地方', desc: '慢下来，找到平常没有注意到的细节。', steps: ['和家人找三种不同的颜色或形状。', '安静听一会儿，发现一种新的声音。', '画或说出你最想带回家的发现。'], brother: '提出一个“为什么”，先给出自己的猜想。', sister: '指一指发现的东西，家人帮忙说出词语。', parent: '不品尝陌生植物，不触摸未知动物，全程陪同。' },
  { id: 'float-boat', realm: 'nature', title: '谁能浮起来？', icon: '⛵', minutes: 12, materials: '浅水盆、成人选好的大块安全物品', desc: '先猜再观察，一起发现漂浮的小秘密。', steps: ['选三样安全物品，猜猜哪样会浮起来。', '在成人陪同下轻放入浅水盆观察。', '把结果画下来，和最初的猜想比一比。'], brother: '试着只改变物品的一处，再观察一次。', sister: '用手势预测“上面”或“下面”，指出实际结果。', parent: '全程看护水盆，结束后立即倒空；不用小零件。' },
  { id: 'shadow-friend', realm: 'nature', title: '影子也会讲故事', icon: '🌤️', minutes: 10, materials: '墙面、光源和双手', desc: '改变手与光的距离，发现影子的变化。', steps: ['在墙上做一个手影，想象它像什么。', '移动双手，看看大小发生什么变化。', '用两个手影表演一次相遇。'], brother: '猜一猜距离怎样影响影子，再试着解释。', sister: '动一动手，模仿一个喜欢的影子角色。', parent: '光源不直射眼睛，不使用蜡烛或高温灯具。' },
  { id: 'nature-journal', realm: 'nature', title: '一周发现小手账', icon: '🌱', minutes: 8, weekly: true, materials: '一盆植物或窗外固定景物、纸笔', desc: '观察同一个地方四次，留住细小的变化。', steps: ['第 1 次：选观察对象，画下今天的样子。', '第 2、3 次：各发现一处变化或相同之处。', '第 4 次：把四次记录放在一起分享。'], brother: '写日期和一个观察词，区分“看见的”和“猜的”。', sister: '选颜色、指变化、贴一张自己画的小图。', parent: '即使没有明显变化也能完成，观察本身值得记录。' },
  { id: 'first-step', realm: 'courage', title: '我是今天的小队长', icon: '🧭', minutes: 5, materials: '纸笔，或直接口头商量', desc: '自己选一件事，决定第一步从哪里开始。', steps: ['从两件小事里选今天想先做的一件。', '把第一步说出来、画下来或指给家人看。', '自己开始，结束后看看计划完成了什么。'], brother: '家长少提醒一次，自己检查所需物品。', sister: '在两个图片或物品中选一个，做出第一步。', parent: '给两个都可接受的选项，等孩子自己决定。' },
  { id: 'focus-island', realm: 'courage', title: '专注小岛的十分钟', icon: '⏳', minutes: 10, materials: '一件自己想做的事', desc: '给喜欢的事情一小段完整的时间。', steps: ['选画画、搭建、阅读等一件小事。', '约定适合自己的短时长，把无关物品收起。', '专心尝试一段时间，再说说做到了什么。'], brother: '自己安排开始与休息，不以坐得久作为目标。', sister: '从几分钟开始，和家人轮流玩同一个游戏。', parent: '允许休息和求助；关注投入过程，不强迫坚持。' },
  { id: 'another-way', realm: 'courage', title: '再试一种办法', icon: '🧩', minutes: 10, materials: '一项遇到小困难的拼图或搭建', desc: '遇到卡住的地方，给自己找另一条路。', steps: ['指出哪里卡住了，先停一停。', '想另一种办法，或向家人提出具体求助。', '试一次新办法，说说学到了什么。'], brother: '用一句话说明前后两种方法有什么不同。', sister: '换一块积木、换一个动作，或者指给家人帮忙。', parent: '尝试过就算完成，不要求最后一定成功。' },
  { id: 'clear-writing', realm: 'courage', title: '给家人的小小留言', icon: '✏️', minutes: 8, materials: '纸和画笔', desc: '让一份想法清楚地传达给家人。', steps: ['想一件想告诉家人的事。', '用字、画或符号做一张留言卡。', '请家人读读看，自己改一处更清楚的地方。'], brother: '认真写几行自己和家人都能看清的字。', sister: '画一笔、指一图或口述，由家人代写原话。', parent: '关注表达是否被理解，不比较字迹与发音。' },
  { id: 'gratitude-post', realm: 'kindness', title: '谢谢你的小邮局', icon: '💌', minutes: 8, materials: '纸、画笔', desc: '把一件被照顾的小事，变成一封感谢信。', steps: ['想起今天有人帮过你的一件小事。', '画、说或写一张感谢卡。', '亲手送给对方，听听对方的感受。'], brother: '说清楚具体发生了什么，以及为什么感谢。', sister: '画一个图案、送卡片或用动作表示感谢。', parent: '不用要求拥抱或亲吻，尊重孩子的表达方式。' },
  { id: 'feeling-weather', realm: 'kindness', title: '心情天气播报', icon: '🌦️', minutes: 6, materials: '纸笔，可选', desc: '用天气形容心情，让家人更懂你。', steps: ['选一种天气，代表你现在的感觉。', '说、画或指一指发生了什么。', '选一种自己需要的帮助或休息方式。'], brother: '试着说“我感到……我希望……”。', sister: '指向晴天或雨天，也可以画、做表情。', parent: '每种心情都可以被接纳，不把好心情作为得分条件。' },
  { id: 'team-build', realm: 'kindness', title: '一起建一座小城', icon: '🏘️', minutes: 20, materials: '积木或干净纸盒', desc: '听听彼此的点子，把不同想法放进一座城。', steps: ['每人说出或指出想建的一个地方。', '商量每个人负责什么，轮流借用材料。', '连接你们的作品，带家人参观。'], brother: '主动问一次对方想法，再协商一个共同决定。', sister: '自己挑一个部分，摆放、指图或命名。', parent: '全家都能参与，各自完成自己的部分再打卡。' },
  { id: 'family-show', realm: 'kindness', title: '周末家庭小舞台', icon: '🎭', minutes: 10, weekly: true, materials: '玩偶、故事卡或日常安全物品', desc: '四次准备，一起完成一场快乐的小演出。', steps: ['第 1 次：选主题；第 2 次：分工做道具。', '第 3 次：试演，商量一个改动。', '第 4 次：演给家人看，说一句具体的欣赏。'], brother: '自己安排一小段流程，给每人留下表达机会。', sister: '声音、动作、指图和出示道具都是表演。', parent: '孩子可以随时换角色或退到幕后，不强迫公开表达。' },
  { id: 'toy-homes', realm: 'life', title: '给玩具设计一个家', icon: '🧺', minutes: 10, materials: '一盒玩具、纸做的标签', desc: '自己决定分类方法，让整理也有创意。', steps: ['只选一小盒玩具，想一个分类办法。', '画标签，为每类玩具找到固定位置。', '放好后试着找回一个玩具，检查是否方便。'], brother: '设计一份自己能看懂的整理清单。', sister: '先分两类，指一指玩具该回哪个家。', parent: '接受按颜色、故事角色等不同分类方式。' },
  { id: 'tomorrow-bag', realm: 'life', title: '明天出发的探险包', icon: '🎒', minutes: 8, materials: '明天需要的书包或随身袋', desc: '提前准备需要的东西，给明天一点从容。', steps: ['想想明天要去哪里、需要什么。', '照自己的清单准备物品。', '自己检查一次，放在容易找到的位置。'], brother: '独立核对书本、文具和水杯，遗漏时再求助。', sister: '从两个物品中选需要的，自己放入袋子。', parent: '用提问代替包办，清单可用实物照片或图画。' },
  { id: 'snack-designer', realm: 'life', title: '餐桌上的小设计师', icon: '🍽️', minutes: 12, materials: '成人准备好的食物和安全餐具', desc: '用颜色和形状设计一份家庭小点心。', steps: ['商量想做什么，清洁双手。', '用现成食物拼一个图案或摆好餐具。', '分享设计想法，再一起整理桌面。'], brother: '先画草图或列材料，负责一段完整步骤。', sister: '摆放大块食物或餐具，指认喜欢的颜色。', parent: '核对过敏与吞咽安全，成人负责刀具、热源和切割。' },
  { id: 'move-inventor', realm: 'life', title: '发明一场运动游戏', icon: '🪁', minutes: 15, materials: '安全空地、软球或纸标记', desc: '自己定一个简单规则，邀请家人一起动起来。', steps: ['清出安全空间，选喜欢的动作。', '商量一条容易理解的规则，演示一遍。', '一起玩几轮，最后改进一条规则。'], brother: '让规则能照顾不同能力的参与者。', sister: '选动作、轮流玩，用动作表达下一步。', parent: '不按输赢打分，感觉疲劳或不舒服就休息。' }
];

let adventureView = { realm: 'all', member: 'brother', query: '', duration: 'all', board: 'pending', expanded: false };
let studioMember = 'brother';
let studioDraft = null;
let studioTimer = null;
let studioDrawing = false;
let studioDirty = false;

function realmById(id) { return REALMS.find(realm => realm.id === id) || REALMS[0]; }
function missionById(id) { return MISSIONS.find(mission => mission.id === id); }
function familyWorks() { return Array.isArray(state.works) ? state.works : []; }
function missionTip(mission, memberId) { return isChild(memberId) ? mission[memberId] : mission.parent; }
function memberButtons(selected, action, all = false) {
  return `<div class="exp-member-tabs" role="group" aria-label="选择参与成员">${all ? `<button class="${selected === 'all' ? 'selected' : ''}" data-action="${action}" data-id="all" aria-pressed="${selected === 'all'}">全家</button>` : ''}${state.members.map(m => `<button class="${selected === m.id ? 'selected' : ''}" data-action="${action}" data-id="${m.id}" aria-pressed="${selected === m.id}"><span style="background:${m.soft}">${getPetType(m.petType).emoji}</span>${m.name}</button>`).join('')}</div>`;
}

function renderExpeditionHome() {
  const works = familyWorks();
  const completed = state.tasks.filter(isTaskDone).length;
  const visited = new Set(works.filter(w => w.realm).map(w => w.realm)).size;
  return `<div class="page-panel expedition-home">
    <section class="exp-intro"><div><span class="exp-kicker">THE LITTLE WONDER ISLAND</span><h2>好奇心，是今天的<span>入场券。</span></h2><p>选一片想探索的天地，把一个小小的想法变成现实。</p></div><button class="exp-round-link" data-action="how-to-play">第一次来？<span>看看怎么玩 ↗</span></button></section>
    <section class="world-map" aria-label="六大场景探索地图"><img src="assets/wonder-island.png" alt="故事树屋、发明工坊、勇气山丘、发现海湾、暖心花园与自理小镇组成的童话岛屿" fetchpriority="high"><span class="map-season">✦ 第 01 站 · 从好奇出发</span><div class="map-compass" aria-hidden="true">N<br>✧</div>${REALMS.map((realm, i) => `<button class="map-pin pin-${realm.id} ${adventureView.realm === realm.id ? 'selected' : ''}" style="--pin-x:${realm.x}%;--pin-y:${realm.y}%;--realm:${realm.color}" data-action="explore-realm" data-id="${realm.id}" aria-label="探索${realm.name}" aria-pressed="${adventureView.realm === realm.id}"><span>${realm.icon}</span><b>${realm.name}</b><small>0${i + 1} / ${realm.label}</small></button>`).join('')}<div class="map-caption"><span>☀ 今天适合发现一点新东西</span><b>点击场景，领取你的冒险灵感</b></div></section>
    <div class="exp-status-strip"><span>✦ <strong>${todayTaskStats().done}</strong> 今天完成的小事</span><span>🎨 <strong>${works.length}</strong> 珍藏的作品与发现</span><span>🧭 <strong>${visited} / 6</strong> 留下足迹的场景</span><button data-action="go-tasks">打开我的任务背包 ${icon('arrow')}</button></div>

    <section class="discovery-section" id="discovery"><div class="exp-section-title"><div><span class="exp-kicker">A LITTLE ADVENTURE, YOUR WAY</span><h2>今天，想玩点什么？</h2><p>24 个开放式灵感，选一个喜欢的就出发。</p></div><button class="text-button" data-action="surprise-mission">🎲 帮我挑一个</button></div>
      <p class="owner-note">这些灵感会放进${currentMember().name}的背包；换人请用页面顶部的成员选择。</p>
      <div class="discovery-tools"><div class="realm-tabs" role="group" aria-label="按场景筛选"><button class="${adventureView.realm === 'all' ? 'selected' : ''}" data-action="explore-realm" data-id="all" aria-pressed="${adventureView.realm === 'all'}">整座小岛</button>${REALMS.map(r => `<button class="${adventureView.realm === r.id ? 'selected' : ''}" data-action="explore-realm" data-id="${r.id}" aria-pressed="${adventureView.realm === r.id}">${r.icon} ${r.name}</button>`).join('')}</div><div class="discovery-search"><label>寻找灵感<input id="missionSearch" type="search" value="${escapeHTML(adventureView.query)}" placeholder="试试：故事、积木、表达…"></label><label>时间<select id="missionDuration"><option value="all" ${adventureView.duration === 'all' ? 'selected' : ''}>不限时长</option><option value="short" ${adventureView.duration === 'short' ? 'selected' : ''}>10 分钟以内</option><option value="weekly" ${adventureView.duration === 'weekly' ? 'selected' : ''}>一周小项目</option></select></label></div></div>
      <div id="missionResults">${renderMissionResults()}</div>
    </section>
    <details class="example-drawer"><summary>看看六个完整玩法范本</summary>${renderExampleShelf('island')}</details>
    <section class="studio-invite"><div class="studio-invite-art" aria-hidden="true">✎<span>✦</span></div><div><span class="exp-kicker">IMAGINATION HAS NO RIGHT ANSWER</span><h2>脑袋里的奇思妙想，<br>值得有个自己的展览。</h2><p>摇出一个故事，画下新伙伴，收藏自己的创作。</p></div><button class="primary-button" data-action="go-studio">走进创意工作室 ${icon('arrow')}</button></section>
    <div hidden class="exp-section-title"><div><span class="exp-kicker">OUR LITTLE EXPLORERS</span><h2>四位探险家，一起慢慢长大</h2><p>各自打卡，各自收获。每天各 20 分、每周挑战各 40 分，爸爸妈妈和孩子有相同的成长机会。</p></div><span class="exp-small-note">${completed} 项当前已完成</span></div>

    <section class="family-promise"><span>🌱</span><p><strong>我们的小岛约定</strong>自由选择，允许犯错，认真记录。完成一件也很棒；没做完不会自动扣分。</p><button class="text-button" data-action="play-sources">设计灵感与陪伴指南 ↗</button></section>
  </div>`;
}

function filteredMissions() {
  const query = adventureView.query.trim().toLowerCase();
  return MISSIONS.filter(m => (adventureView.realm === 'all' || m.realm === adventureView.realm) && (adventureView.duration === 'all' || (adventureView.duration === 'weekly' ? m.weekly : m.minutes <= 10 && !m.weekly)) && (!query || [m.title, m.desc, m.materials, realmById(m.realm).label, missionTip(m, adventureView.member)].join(' ').toLowerCase().includes(query)));
}

function renderMissionResults() {
  const matching = filteredMissions();
  const curated = !adventureView.expanded && adventureView.realm === 'all' && !adventureView.query.trim() && adventureView.duration === 'all';
  const daySeed = Number(TODAY.replaceAll('-',''));
  const missions = curated ? REALMS.map((r,i) => { const options = matching.filter(m => m.realm === r.id); return options[(daySeed+i)%options.length]; }) : matching;
  return `<div class="results-heading"><p class="result-count" aria-live="polite">为${getMember(adventureView.member).name}${curated ? '精选' : '发现'} ${missions.length} 个灵感 · ${isChild(adventureView.member) ? '按能力选择，家人可以陪同' : '陪伴自己，也陪伴孩子'}</p>${curated ? '<button class="text-button" data-action="expand-missions">浏览全部 24 个 ↗</button>' : ''}</div><div class="mission-grid">${missions.length ? missions.map(m => {
    const realm = realmById(m.realm);
    const added = state.tasks.some(t => t.missionId === m.id && t.catalogMission && t.memberId === adventureView.member);
    return `<button type="button" class="mission-card realm-${m.realm}" style="--realm:${realm.color};--realm-soft:${realm.soft}" data-action="mission-detail" data-id="${m.id}" aria-label="打开活动：${escapeHTML(m.title)}">${exampleIllustration(m,'mission-illustration')}<span class="mission-body"><span class="mission-meta"><span>${m.weekly ? '4 次 · 可跨周项目' : `${m.minutes} 分钟 · 日常灵感`}</span><b>✦ ${m.weekly ? 40 : 5}</b></span><strong class="mission-title">${m.title}</strong><span class="mission-description">${m.desc}</span><span class="mission-tags"><span>${realm.label}</span><span>${added ? '✓ 继续探索' : '自由选择'}</span></span><span class="mission-link">看范本 · 跟着玩 <span>↗</span></span></span></button>`;
  }).join('') : '<div class="exp-empty"><span>🔎</span><h3>这次没有找到合适的灵感</h3><p>换个关键词，或回到整座小岛看看。</p><button class="secondary-button" data-action="clear-explore">查看全部灵感</button></div>'}</div>`;
}

function participantFields(selected) {
  return `<fieldset class="task-participants"><legend>谁来参加？</legend><label class="task-all-option"><input type="checkbox" data-task-all ${selected.length === state.members.length ? 'checked' : ''}>全家参与 · 快速全选</label><div class="task-member-options">${state.members.map(m => `<label><input type="checkbox" name="memberIds" value="${m.id}" ${selected.includes(m.id) ? 'checked' : ''}>${m.name}</label>`).join('')}</div><small>各自拥有一张任务卡，独立完成与计分。</small></fieldset>`;
}

function openMission(id) {
  exampleView = { missionId:id, step:0, memberId:adventureView.member, source:'island' };
  const m = missionById(id); if (!m) return;
  const existing = state.tasks.find(task=>task.catalogMission && task.missionId===id && task.memberId===currentMember().id);
  const realm = realmById(m.realm);
  modalContent.innerHTML = `<div class="mission-detail" style="--realm:${realm.color};--realm-soft:${realm.soft}">${exampleIllustration(m,'example-hero')}<span class="exp-kicker">${realm.name} / ${realm.label}</span><h2 id="modalTitle">${m.title}</h2><p class="modal-intro">${m.desc}</p><div class="mission-facts"><span>◷ ${m.minutes} 分钟${m.weekly ? ' / 每次' : ''}</span><span>✦ ${m.weekly ? '完成四次得 40 分' : '每人 5 成长币'}</span></div>${renderMissionExample(m)}<h3 class="guide-label">准备一点点，轮到自己玩</h3><p class="materials-note">${m.materials}</p><ol class="mission-steps">${m.steps.map(step => `<li>${step}</li>`).join('')}</ol><div class="age-guides"><p><b>哥哥可以这样玩</b>${m.brother}</p><p><b>妹妹可以这样玩</b>${m.sister}</p></div><details class="parent-tip" open><summary>给陪伴的大人</summary><p>${m.parent}</p></details><form id="missionForm"><input type="hidden" name="missionId" value="${m.id}">${parentIsUnlocked() ? participantFields([currentMember().id]) : `<input type="hidden" name="memberIds" value="${currentMember().id}"><p class="owner-note">这项活动将放进${currentMember().name}的背包。</p>`}<div class="modal-actions"><button type="button" class="ghost-button" data-modal-action="cancel">再看看</button><button class="primary-button" type="submit">${existing ? '继续我的这项活动' : '加入我的任务背包'} ${icon('arrow')}</button></div></form></div>`;
  showDialog();
}

function addMission(data) {
  const m = missionById(data.missionId); if (!m) return false;
  const requested = parentIsUnlocked() ? (Array.isArray(data.memberIds) ? data.memberIds : []) : [currentMember().id];
  const ids = [...new Set(requested)].filter(id => getMember(id));
  if (ids.length !== new Set(requested).size) return showToast('参与成员已变化，请重新选择', 'error');
  if (!ids.length) return showToast('先选择至少一位参与者', 'error');
  const existing = state.tasks.filter(t => t.missionId === m.id && t.catalogMission);
  const missing = ids.filter(id => !existing.some(t => t.memberId === id));
  if (!missing.length) { openTaskGuide(existing.find(t=>t.memberId===currentMember().id)?.id || existing[0].id); return false; }
  // A catalog mission keeps one linked group, even when family members join later.
  const groupId = existing[0]?.groupId || uid();
  existing.forEach(t => { t.groupId = groupId; });
  missing.forEach(memberId => {
    state.tasks.unshift({ ...makeTask(memberId, m.title, m.desc, m.weekly ? 40 : 5, m.weekly ? 'long' : 'short', m.icon, 0, m.weekly ? 'weekly' : 'once'), missionId: m.id, catalogMission: true, groupId });
  });
  state.history.unshift(makeHistory(ids[0], 0, '领取场景任务', `${m.title} · ${missing.map(id => getMember(id).name).join('、')}`));
  missing.forEach(memberId=>{ const task=state.tasks.find(t=>t.missionId===m.id&&t.memberId===memberId); if(memberId===currentMember().id) chooseToday(task.id); });
  closeModal(); backpackView = 'today'; state.activePage = 'tasks'; saveAndRender();
  showToast('任务已装进背包，做完后回来记录吧'); return true;
}

function renderAdventureTasksPage() {
  const selected = state.taskFilter || 'all';
  const tasks = state.tasks.filter(t => selected === 'all' || t.memberId === selected);
  const done = tasks.filter(isTaskDone).length;
  const visible = tasks.filter(t => adventureView.board === 'all' || (adventureView.board === 'done' ? isTaskDone(t) : !isTaskDone(t)));
  const daily = visible.filter(t => t.type === 'short');
  const weekly = visible.filter(t => t.type === 'long');
  return `<div class="page-panel"><section class="backpack-banner"><div><span class="exp-kicker">MY ADVENTURE BACKPACK</span><h2>带上一点好奇，<br>今天就从这里开始。</h2><p>一次选一件，按自己的节奏探索。完成以后，把发现带回来。</p><button class="primary-button" data-action="go-explore">去地图找灵感 ↗</button></div><span class="backpack-art" aria-hidden="true">🎒<i>✦</i><b>🧭</b></span></section>
    <div class="exp-section-title"><div><h2>我的任务背包</h2><p>复制喜欢的任务，也可以为全家定制共同目标。</p></div><div class="catalog-entry-actions"><button class="secondary-button button-small" data-action="browse-tasks">日常灵感清单</button><button class="primary-button button-small" data-action="add-task">＋ 定制任务</button></div></div>
    ${memberButtons(selected, 'filter-task', true)}
    ${renderChildProfiles(selected)}
    ${renderParentProfiles(selected)}
    <div class="quota-ribbon">${state.members.map(member => member.id).map(id => `<div><span>${getPetType(getMember(id).petType).emoji} ${getMember(id).name}</span><strong>今日 ${Math.min(20,childEarned(id,'daily'))}<small> / 20</small></strong><span>本周挑战 ${Math.min(40,childEarned(id,'stage'))} / 40</span></div>`).join('')}<p>相同机会，各自成长<br>未完成不自动扣分</p></div>
    <div class="board-tabs" role="group" aria-label="任务状态">${[['pending','待探索',tasks.length-done],['done','已完成',done],['all','全部',tasks.length]].map(([id,label,count]) => `<button class="${adventureView.board === id ? 'selected' : ''}" aria-pressed="${adventureView.board === id}" data-action="board-filter" data-id="${id}">${label} <b>${count}</b></button>`).join('')}</div>
    ${!visible.length ? `<div class="exp-empty"><span>${adventureView.board === 'done' ? '🌱' : '🌤️'}</span><h3>${adventureView.board === 'done' ? '故事才刚刚开始' : '背包轻轻的，休息一下也很好'}</h3><p>${adventureView.board === 'done' ? '真实完成一件小事后，记录会出现在这里。' : '你可以回到地图发现新灵感，或看看已经完成的小事。'}</p><button class="secondary-button" data-action="go-explore">回到探索地图</button></div>` : renderAgeTaskColumns(daily, weekly, selected)}
  </div>`;
}

function guideKey(task) { return task.type === 'long' ? `${task.weekKey || 'once'}-${TODAY}` : TODAY; }
function openTaskGuide(id) {
  const task = state.tasks.find(t => t.id === id); if (!task) return;
  if (task.memberId !== currentMember().id && !selectCurrentMember(task.memberId)) return;
  const m = missionById(task.missionId);
  const agePlan = taskPlanByKey(task.guidePlanKey);
  const guide = task.guide?.key === guideKey(task) && Array.isArray(task.guide.checked) ? task.guide : { checked: [], note: '' };
  const steps = agePlan ? childPlanSteps(agePlan, task) : m?.steps || ['看看任务内容，决定从哪一步开始。', '按自己的节奏尝试，遇到困难可以请家人帮忙。', '回顾做到了什么，把真实完成的努力记下来。'];
  const locked = isTaskDone(task) || task.lastProgressDate === TODAY;
  modalContent.innerHTML = `<div class="task-guide"><span class="exp-kicker">${getMember(task.memberId).name}的冒险时刻</span><h2 id="modalTitle">${escapeHTML(task.title)}</h2><p class="modal-intro">${escapeHTML(task.cycle==='weekly'?'项目进度跨周保留，每天最多推进一次；按自己的节奏完成四次。':task.desc)}</p><button type="button" class="secondary-button" data-modal-action="read-guide" data-id="${task.id}">🔊 请读给我听</button>${agePlan ? `<p class="materials-note">准备：${escapeHTML(agePlan.materials)}</p><details class="guide-adult-support"><summary>完成标准与家长陪伴提示</summary>${childGuideIntro(agePlan, task)}</details>` : ''}${m ? `<p class="materials-note">准备：${m.materials}</p><div class="age-guides"><p><b>适合我的小提示</b>${missionTip(m, task.memberId)}</p></div>` : ''}<form id="guideForm"><input type="hidden" name="taskId" value="${task.id}">${renderGuideSteps(task,steps,guide)}<p class="guide-optional">上面的小步骤可勾选记录，也可以用自己的方式完成。</p><div class="field full"><label>留下一点发现（可选）</label><textarea name="note" maxlength="500" placeholder="我试了什么？哪里很有趣？下次想怎样做？也可以请家人代写。">${escapeHTML(guide.note)}</textarea></div>${locked ? '<p class="guide-optional">今天已完成或已推进，不能重复领取奖励；仍可以补充自己的发现。</p>' : '<label class="honest-check"><input type="checkbox" name="honest" value="yes">我确实做过这次尝试，准备记录啦</label>'}<div class="modal-actions"><button class="secondary-button" type="submit" name="intent" value="save">保存进度</button><button class="primary-button" type="submit" name="intent" value="complete" ${locked ? 'disabled' : ''}>${task.type === 'long' ? '记录这次推进' : '完成并打卡'} ${icon('check')}</button></div></form></div>`;
  showDialog();
}

function submitTaskGuide(data) {
  syncCurrentDay();
  const task = state.tasks.find(t => t.id === data.taskId); if (!task || task.memberId !== currentMember().id) return false;
  const note = String(data.note || '').trim().slice(0,500);
  const checked = (data.steps || []).filter(value => ['0','1','2'].includes(value));
  if (data.intent === 'complete' && data.honest !== 'yes') return showToast('实际尝试后，勾选确认再打卡哦', 'error');
  task.guide = { key: guideKey(task), checked, note };
  if (data.intent !== 'complete') { saveState(); closeModal(); showToast('小步骤和发现已保存，下次接着来'); return true; }

  const stamp = `${task.id}:${TODAY}`;
  const result = completeTask(task.id);
  if (!result) return false;
  // Capture a real completion, not an invented example or extra source of points.
  if (!familyWorks().some(w => w.stamp === stamp)) {
    const mission = missionById(task.missionId);
    state.works = [...familyWorks(), { id: uid(), stamp, memberId: task.memberId, title: task.title, note: note || '今天认真尝试了一次，给自己的努力留个脚印。', realm: mission?.realm || null, icon: task.icon, kind: 'discovery', time: new Date().toISOString() }];
    saveState();
  }
  return true;
}

const STORY_DICE = [
  [['🐢','爱问问题的小乌龟'],['🤖','害羞的机器人'],['🐳','住在云上的小鲸鱼'],['🦊','迷路的狐狸邮差'],['🧙','忘带魔杖的魔法师'],['🌱','会说话的小种子']],
  [['🌙','月亮上的图书馆'],['🌳','会移动的森林'],['🏰','糖果色的小城堡'],['🌊','海底的游乐园'],['☁️','云朵里的学校'],['🏡','家里的秘密角落']],
  [['🗝️','捡到一把神奇钥匙'],['🎈','收到一封没有名字的信'],['🌈','发现彩虹少了一种颜色'],['🎵','听见一首只有自己能听见的歌'],['🌻','想帮一位新朋友'],['🪁','发明了一个意想不到的东西']]
];
const DRAW_COLORS = ['#42745d','#d88b4b','#618fa6','#a17390','#3b4650'];

function newStudioDraft() { return { title: '', note: '', dice: [0,0,0], strokes: [], color: DRAW_COLORS[0] }; }
function currentStudioDraft() {
  if (!studioDraft) studioDraft = structuredDraft(state.studioDrafts?.[studioMember]);
  return studioDraft;
}
function structuredDraft(value) {
  const draft = newStudioDraft();
  if (!value || typeof value !== 'object') return draft;
  draft.title = String(value.title || '').slice(0,40);
  draft.note = String(value.note || '').slice(0,1500);
  draft.dice = [0,1,2].map(i => Number.isInteger(value.dice?.[i]) && value.dice[i] >= 0 && value.dice[i] < STORY_DICE[i].length ? value.dice[i] : 0);
  draft.strokes = sanitizeStrokes(value.strokes);
  if (DRAW_COLORS.includes(value.color)) draft.color = value.color;
  return draft;
}
function sanitizeStrokes(strokes) {
  return (Array.isArray(strokes) ? strokes : []).slice(0,24).filter(s => s && DRAW_COLORS.includes(s.color) && Array.isArray(s.points)).map(s => ({ color: s.color, points: s.points.slice(0,100).filter(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).map(p => [Math.max(0,Math.min(600,Math.round(p[0]))), Math.max(0,Math.min(300,Math.round(p[1])))]) })).filter(s => s.points.length);
}
function doodleSVG(strokes, interactive = false) {
  const safe = sanitizeStrokes(strokes);
  return `<svg ${interactive ? 'id="doodleCanvas" tabindex="0"' : ''} viewBox="0 0 600 300" role="img" aria-label="${interactive ? '自由涂鸦画板；可用鼠标或手指画画，也可使用下方形状按钮' : '我的原创涂鸦'}"><rect width="600" height="300" fill="#fffdf7"/>${safe.map(s => s.points.length === 1 ? `<circle cx="${s.points[0][0]}" cy="${s.points[0][1]}" r="3" fill="${s.color}"/>` : `<polyline points="${s.points.map(p => p.join(',')).join(' ')}" fill="none" stroke="${s.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
}

function renderStudioPage() {
  const draft = currentStudioDraft();
  const works = familyWorks().filter(w => w.memberId === studioMember).slice().reverse();
  return `<div class="page-panel studio-page"><section class="studio-header"><div><span class="exp-kicker">THE IMAGINATION STUDIO</span><h2>这里，没有标准答案。</h2><p>给故事一个开头，把结尾交给你的想象力。</p></div><span aria-hidden="true">✎</span></section><p class="owner-note">现在为${currentMember().name}创作；换成员后，会保留各自的草稿。</p>
    ${renderExampleShelf('studio')}
    <div class="studio-layout"><section class="studio-desk"><div class="panel-title"><h2>故事灵感机</h2><button class="text-button" data-action="roll-story">🎲 换一组灵感</button></div><div class="story-dice">${draft.dice.map((index,i) => `<button class="dice-card" data-action="roll-one" data-id="${i}" aria-label="更换${['主角','地点','奇遇'][i]}"><small>${['01 / 一位主角','02 / 一个地方','03 / 一次奇遇'][i]}</small><span aria-hidden="true">${STORY_DICE[i][index][0]}</span><b>${STORY_DICE[i][index][1]}</b><em>点我换一个 ↻</em></button>`).join('')}</div><p class="studio-tip">可以用这三个线索，也可以完全按自己的想法来。${studioMember === 'sister' ? '指图、动作和口述都可以，请家人帮你记下来。' : '画一画、说一说、写一写，选舒服的方式。'}</p>
      <form id="artworkForm"><div class="field"><label for="artworkTitle">给作品起个名字</label><input id="artworkTitle" name="title" maxlength="40" value="${escapeHTML(draft.title)}" placeholder="例如：云朵邮差的第一封信" required></div><div class="field"><label for="artworkNote">我的故事 / 想法</label><textarea id="artworkNote" name="note" maxlength="1500" rows="5" placeholder="有一天……后来……我还想试试……">${escapeHTML(draft.note)}</textarea></div><div class="drawing-title"><b>灵感画板 <small>也可以直接画下来</small></b><button type="button" class="text-button" data-action="undo-doodle">↶ 撤回一笔</button></div><div class="drawing-board">${doodleSVG(draft.strokes,true)}</div><div class="drawing-tools"><div role="group" aria-label="画笔颜色">${DRAW_COLORS.map((color,i) => `<button type="button" class="color-swatch ${draft.color === color ? 'selected' : ''}" style="--swatch:${color}" data-action="draw-color" data-id="${color}" aria-label="${['森林绿','暖橘色','海湾蓝','葡萄紫','深灰色'][i]}画笔" aria-pressed="${draft.color === color}"></button>`).join('')}</div><div class="shape-tools"><span>加个形状</span><button type="button" data-action="stamp-doodle" data-id="star" aria-label="画一颗星星">☆</button><button type="button" data-action="stamp-doodle" data-id="house" aria-label="画一座小屋">⌂</button><button type="button" data-action="stamp-doodle" data-id="circle" aria-label="画一个圆">○</button></div></div><div class="studio-save"><span id="draftStatus" role="status">草稿会自动保存 · 创作不额外加分</span><button type="submit" class="primary-button">收藏到${getMember(studioMember).name}的作品集 ${icon('arrow')}</button></div></form>
    </section><aside class="studio-side"><div class="creative-note"><span>💡</span><h3>给想象力加一点魔法</h3><p>如果主角变得很小呢？<br>如果结局倒过来呢？<br>如果普通物品会说话呢？</p><div>先听自己的想法，再邀请家人补充。</div></div><div class="creative-note parent-note"><span>🌱</span><h3>陪伴，可以这样说</h3><p>“你是怎么想到的？”<br>“你最喜欢哪一部分？”<br>“下次还想试什么？”</p><div>欣赏选择、尝试与修改的过程。</div></div></aside></div>
    <section class="work-gallery" id="workGallery"><div class="exp-section-title"><div><span class="exp-kicker">LITTLE IDEAS, BIG MEMORIES</span><h2>${getMember(studioMember).name}的作品与发现</h2><p>每个想法都有自己的样子，收藏真实做过的小事。</p></div><span class="exp-small-note">${works.length} 份珍藏</span></div><div class="work-grid">${works.length ? works.map(w => `<button class="work-card" data-action="view-work" data-id="${escapeHTML(w.id)}"><div class="work-cover">${w.creation ? creationPreviewSVG({...w.creation,title:w.title}) : w.strokes?.length ? doodleSVG(w.strokes) : `<span>${escapeHTML(w.icon || '📖')}</span>`}<small>${w.creation ? '场景创作' : w.kind === 'artwork' ? '原创作品' : '冒险发现'}</small></div><div><h3>${escapeHTML(w.title)}</h3><p>${escapeHTML(w.note)}</p><small>${new Date(w.time).toLocaleDateString('zh-CN')} · ${w.realm ? realmById(w.realm).name : '自由创作'}</small></div></button>`).join('') : '<div class="exp-empty"><span>🎨</span><h3>这里正等着第一个奇妙想法</h3><p>收藏上面的创作，或完成一次带引导的任务，发现就会留在这里。</p></div>'}</div></section></div>`;
}

function captureStudioFields() {
  if (!studioDraft) return;
  const title = document.getElementById('artworkTitle');
  const note = document.getElementById('artworkNote');
  if (title) studioDraft.title = title.value.slice(0,40);
  if (note) studioDraft.note = note.value.slice(0,1500);
}
function persistStudioDraft() {
  if (!studioDraft) return;
  captureStudioFields();
  state.studioDrafts = { ...(state.studioDrafts || {}), [studioMember]: structuredDraft(studioDraft) };
  const saved = saveState();
  studioDirty = !saved;
  const label = document.getElementById('draftStatus');
  if (label) label.textContent = saved ? '草稿已保存 · 创作不额外加分' : '本机保存失败，请先导出当前进度';
  return saved;
}
function flushStudioDraft() { if (studioTimer || (studioDraft && state.activePage==='studio')) { clearTimeout(studioTimer); studioTimer = null; return persistStudioDraft(); } return true; }
function scheduleStudioDraft() {
  studioDirty = true;
  captureStudioFields();
  clearTimeout(studioTimer);
  studioTimer = setTimeout(() => { studioTimer = null; persistStudioDraft(); }, 500);
}
function saveArtwork(data) {
  const draft = currentStudioDraft();
  const title = String(data.title || '').trim().slice(0,40);
  const note = String(data.note || '').trim().slice(0,1500);
  const strokes = sanitizeStrokes(draft.strokes);
  if (!title || (!note && !strokes.length)) return showToast('起个名字，再写一点想法或画几笔吧', 'error');
  const signature = JSON.stringify([title,note,strokes]);
  if (familyWorks().some(w => w.memberId === studioMember && w.kind === 'artwork' && JSON.stringify([w.title,w.note,w.strokes]) === signature)) return showToast('这份作品已经收藏过啦，改一点再试试');
  const previous=state;
  Object.assign(draft,{title,note});
  state = {...state,works:[...familyWorks(), { id: uid(), memberId: studioMember, kind: 'artwork', title, note, strokes, dice: [...draft.dice], icon: '🎨', time: new Date().toISOString() }],studioDrafts:{...(state.studioDrafts||{}),[studioMember]:newStudioDraft()}};
  if (!saveState()) {state=previous;studioDirty=true;showToast('作品尚未保存，草稿仍保留；请先导出备份','error');return false;}
  clearTimeout(studioTimer); studioTimer = null;
  studioDraft = newStudioDraft();
  studioDirty=false;
  render(); showToast('作品收藏好啦，你的想法很珍贵');
  document.getElementById('workGallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}
function openWork(id) {
  worldView.frame=0;
  return openWorldWork(id);
}
function exportWork(id) {
  const found=findUniqueWork(growthSource().works,id);if(found.status!=='ok')return;
  const work=found.work;
  const lines = String([work.note,work.creation?creationDisplaySummary(work.creation,work.memberId):''].filter(Boolean).join(' · ')).match(/.{1,24}/gu) || [];
  const drawing = work.creation ? `<g transform="translate(30 155)">${creationPreviewSVG({...work.creation,title:work.title}).replace('<svg ', '<svg width="600" height="320" ')}</g>` : work.strokes?.length ? `<g transform="translate(30 160)">${doodleSVG(work.strokes).replace('<svg ', '<svg width="600" height="300" ')}</g>` : `<text x="330" y="280" text-anchor="middle" font-size="80">${escapeHTML(work.icon || '🌱')}</text>`;
  const height = 550 + lines.length*30;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="${height}" viewBox="0 0 660 ${height}"><rect width="660" height="${height}" rx="28" fill="#f8f4e9"/><g font-family="Microsoft YaHei, sans-serif" fill="#344b3d"><text x="36" y="55" font-size="16">动物升级打怪 · ${escapeHTML(getMember(work.memberId)?.name || '家人')}的创作</text><text x="36" y="108" font-size="25">${escapeHTML(work.title.slice(0,24))}</text>${work.title.length > 24 ? `<text x="36" y="143" font-size="25">${escapeHTML(work.title.slice(24))}</text>` : ''}${drawing}${lines.map((line,i) => `<text x="36" y="${510+i*30}" font-size="20">${escapeHTML(line)}</text>`).join('')}<text x="36" y="${height-22}" font-size="14">${new Date(work.time).toLocaleDateString('zh-CN')} · 每个想法都有自己的样子</text></g></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const a = document.createElement('a'); a.href = url; a.download = '我的冒险纪念卡.svg'; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000); showToast('纪念卡已准备下载');
}

function stampDoodle(shape) {
  const draft = currentStudioDraft();
  if (draft.strokes.length >= 24) return showToast('画板已画满 24 笔，可以撤回一笔或先收藏');
  const x = 110 + draft.strokes.length % 4 * 115, y = 125 + Math.floor(draft.strokes.length / 4) % 2 * 50;
  let points;
  if (shape === 'house') points = [[x-35,y],[x,y-35],[x+35,y],[x+25,y],[x+25,y+40],[x-25,y+40],[x-25,y],[x-35,y]];
  else points = Array.from({length:shape === 'star' ? 11 : 33},(_,i) => { const angle = i * Math.PI * 2 / (shape === 'star' ? 10 : 32)-Math.PI/2; const radius = shape === 'star' && i%2 ? 18 : 40; return [Math.round(x+Math.cos(angle)*radius),Math.round(y+Math.sin(angle)*radius)]; });
  draft.strokes.push({color:draft.color,points}); persistStudioDraft(); render();
}

function bindDoodleBoard() {
  const canvas = document.getElementById('doodleCanvas'); if (!canvas) return;
  let stroke = null;
  const point = event => { const rect = canvas.getBoundingClientRect(); return [Math.round((event.clientX-rect.left)/rect.width*600),Math.round((event.clientY-rect.top)/rect.height*300)]; };
  const repaint = () => { const group = canvas.querySelector('[data-live-stroke]'); if (group && stroke) group.setAttribute('points',stroke.points.map(p => p.join(',')).join(' ')); };
  canvas.addEventListener('pointerdown',event => {
    if (event.button !== 0 || stroke || event.isPrimary === false) return;
    if (currentStudioDraft().strokes.length >= 24) return showToast('画板已画满 24 笔，可以撤回一笔或先收藏');
    event.preventDefault(); canvas.setPointerCapture(event.pointerId);
    studioDrawing = true;
    stroke = {color:currentStudioDraft().color,points:[point(event)]};
    const path = document.createElementNS('http://www.w3.org/2000/svg','polyline');
    path.dataset.liveStroke = 'true'; path.setAttribute('fill','none'); path.setAttribute('stroke',stroke.color); path.setAttribute('stroke-width','5'); path.setAttribute('stroke-linecap','round'); path.setAttribute('stroke-linejoin','round'); canvas.appendChild(path); repaint();
  });
  canvas.addEventListener('pointermove',event => { if (!stroke || stroke.points.length >= 100) return; const p = point(event), last = stroke.points.at(-1); if (Math.abs(p[0]-last[0])+Math.abs(p[1]-last[1]) > 3) { stroke.points.push(p); repaint(); } });
  const finish = () => { if (!stroke) return; if (stroke.points.length === 1) stroke.points.push([stroke.points[0][0]+1,stroke.points[0][1]+1]); repaint(); currentStudioDraft().strokes.push(stroke); stroke = null; studioDrawing = false; canvas.querySelector('[data-live-stroke]')?.removeAttribute('data-live-stroke'); persistStudioDraft(); };
  canvas.addEventListener('pointerup',finish); canvas.addEventListener('pointercancel',finish); canvas.addEventListener('lostpointercapture',finish);
}

function vitalityRuleDescription() {
  return state.settings.dailyEnergyDecay ? '家长已开启每日消耗 5 点活力。' : '休息时活力不会自动减少。';
}
function openPlayGuide(sources = false) {
  modalContent.innerHTML = sources ? `<span class="exp-kicker">FOR THE GROWN-UPS</span><h2 id="modalTitle">让成长发生在游戏里</h2><p class="modal-intro">这些任务是为这个家庭原创设计的活动。下面的成熟产品提供了设计参考，不代表它们对本网站的背书或效果验证。</p><div class="age-guides"><p><b>给选择，也给支持</b>让孩子自己选题，任务按能力调整；困难时可以求助，休息也被允许。</p><p><b>称赞具体的努力</b>聊聊如何开始、怎样修改、发现了什么。作品没有标准答案。</p><p><b>把屏幕当作出发点</b>短暂选任务，在线下观察、搭建、运动与交流，回来记录真实经历。</p></div><div class="source-links"><a href="https://learnenglishkids.britishcouncil.org/parents/helping-your-child/how-start-teaching-kids-english-home" target="_blank" rel="noopener noreferrer">British Council · 在家用儿歌、动作与游戏开启英语 ↗</a><a href="https://www.cdc.gov/act-early/milestones/3-years.html" target="_blank" rel="noopener noreferrer">CDC · 3 岁交流与亲子游戏参考 ↗</a><a href="https://www.cdc.gov/physical-activity-basics/guidelines/children.html" target="_blank" rel="noopener noreferrer">CDC · 学龄前与学龄儿童活动建议 ↗</a><a href="https://www.khanacademy.org/kids" target="_blank" rel="noopener noreferrer">Khan Academy Kids · 角色陪伴与创意游戏 ↗</a><a href="https://ideas.classdojo.com/i/growth-mindset-2/" target="_blank" rel="noopener noreferrer">ClassDojo Big Ideas · 从尝试和错误中学习 ↗</a><a href="https://www.scratchfoundation.org/learn" target="_blank" rel="noopener noreferrer">Scratch Foundation · 想象、创造和分享 ↗</a></div><p class="guide-optional">查阅于 2026 年 10 月。活动建议不等同于专业评估；难度与陪伴方式由家长按实际能力调整。</p><div class="modal-actions"><button class="primary-button" data-modal-action="cancel">一起慢慢来</button></div>` : `<span class="exp-kicker">WELCOME TO WONDER ISLAND</span><h2 id="modalTitle">四小步，开启一家人的冒险</h2><ol class="mission-steps"><li><b>选一片天地。</b>点击地图场景，看看今天想玩什么。</li><li><b>装进任务背包。</b>选自己、指定成员或全家，每个人独立打卡。</li><li><b>真的去试一试。</b>跟着小步骤线下探索，做完后回来记录。</li><li><b>收藏一点发现。</b>把过程留下，也可以去工作室画画、编故事。</li></ol><div class="age-guides"><p><b>成长规则</b>全家每人每日各最多 20 分，每周阶段挑战各最多 40 分。没做完不自动扣分；${vitalityRuleDescription()}</p><p><b>你的存档</b>继续使用原来的浏览器和打开方式。需要手机共同使用时，点击顶部存档按钮查看同步与备份。</p></div><div class="modal-actions"><button class="primary-button" data-modal-action="cancel">准备好啦，出发！</button></div>`;
  showDialog();
}

function handleAdventureAction(action,id) {
  const accepted = ['open-child-plan','expand-missions','explore-realm','explore-member','mission-detail','clear-explore','surprise-mission','go-explore','go-studio','board-filter','task-guide','studio-member','roll-story','roll-one','draw-color','undo-doodle','stamp-doodle','view-work','how-to-play','play-sources'];
  if (!accepted.includes(action)) return false;
  if (action === 'explore-realm') { adventureView.realm = id === 'all' || REALMS.some(r => r.id === id) ? id : 'all'; render(); document.getElementById('discovery')?.scrollIntoView({behavior:'smooth',block:'start'}); }
  if (action === 'explore-member' && getMember(id)) { if (selectCurrentMember(id)) render(); }
  if (action === 'expand-missions') { adventureView.expanded = true; render(); }
  if (action === 'mission-detail') openMission(id);
  if (action === 'clear-explore') { adventureView.realm = 'all'; adventureView.query = ''; adventureView.duration = 'all'; render(); document.getElementById('discovery')?.scrollIntoView({block:'start'}); }
  if (action === 'surprise-mission') { const candidates = filteredMissions(); if (candidates.length) openMission(candidates[Math.floor(Math.random()*candidates.length)].id); else showToast('先清除筛选，再帮你挑一个'); }
  if (action === 'open-child-plan' && CHILD_PROFILES[id]) { if (!selectCurrentMember(id)) return true; backpackView = 'all'; switchPage('tasks'); }
  if (action === 'go-explore') switchPage('explore');
  if (action === 'go-studio') switchPage('studio');
  if (action === 'board-filter') { adventureView.board = ['all','done','pending'].includes(id) ? id : 'pending'; render(); }
  if (action === 'task-guide') openTaskGuide(id);
  if (action === 'studio-member' && getMember(id)) { if (!selectCurrentMember(id)) return true; render(); }
  if (['roll-story','roll-one'].includes(action)) { captureStudioFields(); const draft = currentStudioDraft(); draft.dice = draft.dice.map((value,i) => action === 'roll-story' || i === Number(id) ? (value+1+Math.floor(Math.random()*(STORY_DICE[i].length-1)))%STORY_DICE[i].length : value); persistStudioDraft(); render(); }
  if (action === 'draw-color' && DRAW_COLORS.includes(id)) { captureStudioFields(); currentStudioDraft().color = id; persistStudioDraft(); render(); }
  if (action === 'undo-doodle') { captureStudioFields(); currentStudioDraft().strokes.pop(); persistStudioDraft(); render(); }
  if (action === 'stamp-doodle') { captureStudioFields(); stampDoodle(id); }
  if (action === 'view-work') openWork(id);
  if (action === 'how-to-play' || action === 'play-sources') openPlayGuide(action === 'play-sources');
  return true;
}

function initAdventurePage() {
  const search = document.getElementById('missionSearch');
  const duration = document.getElementById('missionDuration');
  const updateResults = () => { const results = document.getElementById('missionResults'); if (!results) return; results.innerHTML = renderMissionResults(); };
  search?.addEventListener('input',() => { adventureView.query = search.value; updateResults(); });
  duration?.addEventListener('change',() => { adventureView.duration = duration.value; updateResults(); });
  const form = document.getElementById('artworkForm');
  form?.addEventListener('input',scheduleStudioDraft);
  form?.addEventListener('submit',event => { event.preventDefault(); saveArtwork(Object.fromEntries(new FormData(form))); });
  bindDoodleBoard();
}

function resetSyncedStudioDraft() {
  clearTimeout(studioTimer); studioTimer = null; studioDraft = null; studioDrawing = false; studioDirty = false;
}
