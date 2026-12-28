// Read-only authored examples, never user achievements or sources of points.
// Each example has a finished result and concrete process beats, not an answer key.
const PLAYBOOKS = {
  'cloud-story': { title: '小鲸鱼把星星送回家', result: '云朵里住着一只叫泡泡的小鲸鱼。一天，一颗迷路的星星掉在它的背上。泡泡用云做了一架软软的梯子，陪星星找到月亮。星星说：“谢谢你，明晚我来给你讲故事。”', frames: [['看形状，找主角','我画了一团长长的云，添上尾巴和眼睛：它变成了小鲸鱼泡泡。','☁️ 🐳'],['给它一个小麻烦','一颗星星迷路了。泡泡想帮助它，可是月亮太高了。','🐳 ⭐'],['想办法，留结尾','泡泡搭起云梯，把星星送回家。它们约好明晚再见。','☁️ 🪜 🌙']], prompt: '你的云像谁？它想帮助谁？你想让故事怎么结束？' },
  'three-objects': { title: '杯子船长和纸巾小帆', result: '杯子是船，勺子是船长，纸巾是帆。小船被“沙发海浪”挡住了。勺子船长请纸巾张开翅膀，杯子慢慢绕过海浪，给熊宝宝送去一封信。我们还给它起名叫“绕一绕号”。', frames: [['三样东西有角色','拿一个轻杯子、一把圆头勺和一张纸巾，分别扮演船、船长和帆。','🥤 🥄 🧻'],['轮流接一句','爸爸说“前面有大浪”，孩子接“我们绕过去”，妈妈用手做海浪。','🌊 ⛵'],['演自己的结局','把杯子慢慢移到玩偶旁边：送信成功！也可以让船去另一个地方。','🧸 💌']], prompt: '选哪三样安全物品？它们是谁？一起遇到了什么？' },
  'sound-theatre': { title: '小熊回家的雨天', result: '第一幕：小熊出门，手指轻敲桌面，发出“嗒、嗒”的脚步声。第二幕：轻轻揉纸，是小雨“沙沙”。第三幕：双手拍一下，小熊推开家门说“我回来啦”。三种声音配成了一个短故事。', frames: [['先找两种声音','用手指轻敲桌子，再轻揉纸张。听听哪个像脚步，哪个像雨。','🤏 🎵'],['给故事排位置','纸上画出“出门—下雨—回家”三格；哥哥讲，妹妹选一处配音。','🐻 🌧️ 🏡'],['合作演一遍','慢慢讲，在约定的位置加声音；最后互换角色，再演自己的版本。','🎭 👏']], prompt: '你的故事有哪三幕？每一幕想加什么轻轻的声音？' },
  'tiny-book': { title: '《小种子的旅行》四页书', result: '第 1 页：一颗种子想找新家。第 2 页：风把它送进花盆。第 3 页：下雨后它探出小芽。第 4 页：它长成一株小花，给路过的小虫遮太阳。四页有涂画、有口述，也有哥哥写的一句话。', frames: [['第一次：创造主角','画一颗种子，给它画表情；由孩子决定它想去哪里。','🌱 ✏️'],['第二、三次：接着画','分别画它住的地方、遇到的事情，每次只做一页。','🪴 🌧️'],['第四次：读给家人','画结尾，把四页按顺序放好，指图或讲给家人听。','📖 🌼']], prompt: '四页各画什么？主角、地方、奇遇、结尾由你来决定。' },
  'paper-bridge': { title: '平纸桥和折扇桥', result: '第一次把平纸架在两个杯子上，放一块积木，纸向下弯了。第二次将同一张纸折成折扇形，再架上去。我们发现这次纸桥更能保持形状。发现记录：“改了折法，桥的样子和承托表现不同。”你的材料可能有不同结果。', frames: [['先试平纸桥','用两个纸杯作桥墩，放上平纸和一块轻积木，观察变化。','🥤 📄 🥤'],['只改折法','杯子位置不动，把纸折成折扇形，再放同一块积木。','📄 🪭'],['画下真实发现','画两次看到的样子；如果没有更稳，也把结果如实记下来。','🔎 📝']], prompt: '第一次怎样？改了什么？第二次真的看见了什么？' },
  'box-machine': { title: '玩具回家分类机', result: '一个旧纸盒变成“玩具回家机”：上面画笑脸，前面贴红、蓝、黄三个大色块，里面分三个格。玩时把大积木送进同色的家。使用说明：先看颜色；再选小门；把玩具放进去。它不是电动机器，而是我们边整理边表演的小发明。', frames: [['发现一个小问题','积木收完总是找不到喜欢的颜色，我想做一个分颜色的小家。','🧱 ❔'],['画功能，再动手','用画笔画三扇门，成人帮助处理纸盒边缘，里面用纸板分格。','📦 🖍️'],['测试一次再改进','放入几块大积木；发现门太小，就请成人扩大，或直接用敞口盒。','🟥 🟦 🟨']], prompt: '你想解决什么小问题？纸盒有什么功能？试过后想改哪里？' },
  'new-creature': { title: '长着叶子耳朵的云兔', result: '我发明了“云兔”：有兔子的长耳朵和小鸟的翅膀，耳朵像叶子。它住在树冠上，吃露水做的小点心。下雨时它张开叶耳，给朋友挡雨。我最喜欢它的耳朵，因为这个特点能帮助朋友。', frames: [['组合两个特点','挑兔耳和鸟翅，把两个熟悉的特点放在一起。','🐰 🪽'],['画出自己的版本','先画大形状，再添耳朵和翅膀；颜色可以自己选。','🖍️ 🍃'],['介绍它的本领','给它起名字，讲或指出它住哪儿、怎样帮助朋友。','🌳 ☔']], prompt: '你想组合哪些特点？它叫什么？一个身体特点能做什么？' },
  'maker-project': { title: '小小桌面收纳站', result: '第 1 次我发现画笔总滚走，画了一个收纳站。第 2 次用安全纸盒做原型。第 3 次放进画笔测试，发现容易倒，就加宽底座。第 4 次在家庭小展上展示前后两版。我学到：第一版不稳，也可以慢慢改。', frames: [['选题与第一版','先说清想解决的问题，下一次做出一个能试用的简单模型。','💡 📦'],['测试与修改','放进真正要收的物品，观察哪里不方便，只改一个地方。','🔎 🛠️'],['展示过程','展示草图、第一版和修改后版本，说出“我改了什么”。','🚀 🖼️']], prompt: '我要解决……第一版是……我试过后改了……' },
  'five-senses': { title: '花园里的三种绿', result: '我在熟悉的花园里看见深绿的叶子、浅绿的小芽和带白点的叶片，听见风吹树叶的沙沙声。我画了一片带白点的叶子。我的问题是：“它为什么有白点？”这只是观察和问题，不急着把猜想当答案。', frames: [['先看再找','和大人找三种颜色或形状，用手指指出来，不采摘陌生植物。','🍃 🌱'],['安静听一听','站在安全位置听一小会儿，选一个有意思的声音。','👂 🌬️'],['留一条发现','画、说或指一指最喜欢的发现；家长可按原话记录。','📝 🔎']], prompt: '我看见……我听见……我还想知道……' },
  'float-boat': { title: '浅水盆里的小船观察', result: '我们先猜大木块、小塑料碗和石头会怎样，再在成人看护下逐个轻放进浅水盆。这个范本里，木块与空碗浮着，石头沉下去。后来给碗里慢慢加水，观察到它的位置变低了。实际结果由自己的材料决定，猜错也很有趣。', frames: [['猜一猜','成人选不易吞咽的大块物品，孩子用“上面 / 下面”表达预测。','🪵 🥣 🪨'],['一个个试','成人全程看护浅水盆，每次只放一个，观察实际位置。','⛵ 💧'],['记录并收尾','用画或词语记真实结果，结束后成人马上倒空水盆。','📝 🧺']], prompt: '我猜……实际看见……下次想只改变……' },
  'shadow-friend': { title: '小兔影子去散步', result: '我的两根手指变成兔耳。手靠近光源时，墙上的兔子变大；换个位置又变小。妹妹用手指扮小鸟，两个影子在墙上相遇。我们编了一句：“大兔子，慢慢走，等等小鸟好朋友。”', frames: [['试一个手影','用安全、低温光源照墙，手摆出喜欢的形状，光不照眼睛。','✋ 🐰'],['移动看看','慢慢改变手的位置，观察影子的大小和清楚程度。','🔦 🌗'],['让影子相遇','两个人各扮一个角色，演一个短短的相遇故事。','🐰 🐦']], prompt: '影子像谁？移动后有什么变化？它们见面会说什么？' },
  'nature-journal': { title: '窗边绿豆的四次记录', result: '我在四个不同日期画了窗边植物。第一次看到两片叶子；第二次叶子颜色相似；第三次我觉得茎可能变长了；第四次并排看图，再请家人帮忙比较。记录里把“看到两片叶子”和“我觉得长高了”分开写。', frames: [['第一次定地点','选固定、安全的观察对象，画下当天样子，写或请大人写日期。','🪴 📅'],['中间两次再看','每次找一个相同或不同的地方，没有明显变化也如实记录。','🔎 🍃'],['第四次放一起','把四张图并排看，分享一个看见的事实和一个想问的问题。','📒 ❔']], prompt: '日期……我看见……我猜……还想再观察……' },
  'first-step': { title: '我的积木出发计划', result: '我在“先看书”和“先搭车库”里选了搭车库。第一步是把要用的大积木放在垫子上。我真的拿出了积木，开始搭第一面墙。最后我发现底座太窄，打算下一轮换个摆法。', frames: [['自己选择','从两个能接受的选项中选一个，不由大人替孩子决定。','📖 🧱'],['说清第一步','“我要先拿出大积木”，用口述、画或动作表达。','🧭 📝'],['真的开始','完成第一小步，回看做到了什么，而不是只勾选计划。','🧱 ✅']], prompt: '我想先做……第一步是……我已经尝试了……' },
  'focus-island': { title: '只搭一座小小车库', result: '我决定这一轮只搭车库的一面墙。把其他玩具收远，和家人约好一小段时间。中途分心了，我回到这面墙继续试。结束时我把剩下的积木收好，说：“今天这一面墙能站起来了。”', frames: [['缩小目标','只做一小部分，把无关物品放远，按状态约一个短时段。','🎯 🧱'],['尝试并回来','专心尝试；分心后回到当前一步，需要休息就休息。','⏳ 🌱'],['结束后回看','说、指或画自己做到了什么，留下一点真实发现。','🏠 📝']], prompt: '这一轮只做……分心后我……结束时我发现……' },
  'another-way': { title: '总倒的小塔有了大脚', result: '我把积木一块块向上堆，小塔总倒。停下来后，我想到把下面摆宽一点。第二次我用两块积木做“脚”，再往上放。它站得更久了。如果还倒，我也可以请家人扶住，继续找原因。', frames: [['指出卡点','“塔总往这边倒”，先描述困难，不给自己贴标签。','🧱 💭'],['选另一条路','换底座、换顺序，或者提出一个具体求助。','🛤️ 🤝'],['试过就有发现','再试一次，比较哪里不同，不以成功与否决定分数。','🏗️ 🔎']], prompt: '我卡在……换了……这次我看见……' },
  'clear-writing': { title: '一张让人看懂的留言', result: '我的留言是：“妈妈，我把蓝色书放回书架第二层啦。——哥哥”。先写一版，请家人读一读。发现“蓝”字不清楚，就只改那一个字。妹妹也画了一本蓝书，指给妈妈看。不同表达都能传递心意。', frames: [['想清楚要说什么','选一件真实小事：放好了书、想邀请家人散步等。','💭 📖'],['写或画留言','哥哥少量清楚地写；妹妹可画、指图或由大人代写原话。','✏️ 💌'],['检查能否看懂','请家人读读或说出看懂的意思，自选一处改清楚。','👀 ✅']], prompt: '我想告诉……事情是……我改清楚的一处是……' },
  'gratitude-post': { title: '谢谢你等我穿好鞋', result: '我画了两双小鞋子，写：“谢谢爸爸今天等我慢慢穿鞋，还教我分左右。我下次还想自己试。”我把卡片放在爸爸桌上，听他说收到了。感谢不一定要用拥抱，也可以画画或说一句具体的话。', frames: [['找一件具体小事','想起有人怎样帮助过自己，指图或讲一讲发生了什么。','👟 🤝'],['做一张感谢卡','画一个相关图案，写或请家人代写自己的表达。','🖍️ 💌'],['选择舒服的送法','亲手递给对方，或放到约好的位置，不强迫身体接触。','🌷 😊']], prompt: '谢谢……因为你……我当时觉得……' },
  'feeling-weather': { title: '今天的心里有一朵雨云', result: '我的积木被碰倒了，所以心里像下雨。我画了一朵灰云，说：“我有点生气，想先安静一会儿。”后来我请家人一起把底座摆好。雨云不需要马上消失，被听见就是一个好的开始。', frames: [['选心情天气','晴天、雨云、风都可以，也可以自己画一种天气。','☀️ 🌧️'],['表达发生了什么','说、画或用表情动作表达，不把“不开心”当做错事。','💬 🎨'],['选需要的帮助','可以休息、喝水、请人听听，或一起想下一步。','🍵 🤝']], prompt: '我的心情像……发生了……我希望……' },
  'team-build': { title: '一座有图书馆也有动物园的小城', result: '哥哥想建图书馆，妹妹想给小熊一个家。我们各自做一部分，再用积木路连接起来。路太窄时，大家商量把路加宽。小城保留了每个人的点子，不是谁指挥其他人照做。', frames: [['每人留一个点子','轮流说或指想建的地方，先听见每个人。','📚 🧸'],['分工搭一部分','各自挑一项能做的小步骤，需要借材料就先商量。','🧱 🤝'],['连接并带人参观','连上小路，轮流介绍自己的部分，一起改进一处。','🏘️ 🛤️']], prompt: '每个人想建……我负责……我们一起商量了……' },
  'family-show': { title: '森林邮局的小演出', result: '我们用四次准备了一场“森林邮局”：先选角色，再做纸信封，第三次试演并缩短太长的台词，最后演给家人看。妹妹只负责递信和做一个声音，爸爸当布景助手。台前、幕后都算参与。', frames: [['前两次：选题与准备','先商量角色，再分别准备简单道具，照顾每个人的兴趣。','🎭 💌'],['第三次：试演改一处','走一遍流程，发现太难的地方就简化，不强迫背台词。','🎬 🛠️'],['第四次：开心分享','表演或介绍幕后准备，说一句具体的欣赏。','👏 🌷']], prompt: '主题是……我的角色或工作是……我们改进了……' },
  'toy-homes': { title: '红积木与蓝积木的小房间', result: '我们只整理一盒大积木。孩子决定按颜色分，画红、蓝两个图标，贴在两个低盒子上。放好后，家人问“蓝积木住哪儿？”孩子指给我们看。能找到东西，就是这次整理的小成果。', frames: [['选小范围和分法','只拿一小盒玩具，让孩子选按颜色、形状还是故事角色分。','🧱 🟥'],['给盒子做图标','画大而清楚的图，不需要写字；成人处理粘贴。','📦 🖍️'],['放好，再找一件','把玩具送回家，试着找回喜欢的一件，看看是否方便。','🟦 🧺']], prompt: '我想按……分类，标签画……这样找东西……' },
  'tomorrow-bag': { title: '我的公园出发包', result: '明天去公园，我用图画清单列了水杯、帽子和纸巾。自己把物品放进袋子，再照图核对。发现漏了帽子，就补上。大人检查安全用品，孩子只负责适合自己的部分。', frames: [['想想要去哪里','根据明天的安排，和家人商量真正需要的物品。','🌳 🎒'],['照图准备','按自己的图画或文字清单拿取物品，需要时求助。','🧢 🥤'],['自己检查一遍','看清单、指实物，漏了就补；把包放在固定位置。','📝 ✅']], prompt: '明天去……需要……我检查后发现……' },
  'snack-designer': { title: '会笑的点心小太阳', result: '成人准备好适合孩子食用的食物并处理大小，我们洗手后在盘子上拼了一个太阳：中间是圆形，周围排出光芒。妹妹挑颜色，哥哥先画布局。分享时我们讲了想法，最后一起收好餐具。食物由成人核对过敏与吞咽安全。', frames: [['先商量并清洁','成人确认食物安全，大家洗手，孩子挑喜欢的颜色和形状。','🧼 🍽️'],['摆一个图案','用准备好的安全食物拼太阳、房子等，不接触刀具或热源。','☀️ 🎨'],['分享与整理','讲讲自己的设计，尊重食欲与选择，再收好餐具。','💬 🧺']], prompt: '我想摆成……选了这些颜色……下次想试……' },
  'move-inventor': { title: '小动物红绿灯', result: '我们发明了“动物红绿灯”：大人举绿色纸时像小熊走路，举红色纸时轻轻停住。妹妹挑下一种动物，哥哥把规则改成大家都能做的动作。没有淘汰，也不按输赢计分。', frames: [['清场地，选动作','成人检查防滑和空间，孩子选安全、舒服的动作。','🐻 🐾'],['只定一条简单规则','示范“绿走红停”，先慢慢玩一轮，大家可以提建议。','🟢 🔴'],['一起改玩法','换一种动物或放慢节奏，让每个人都能参加。','🐢 🤝']], prompt: '我们的动作是……规则是……为了让大家都能玩，我改了……' }
};

const FEATURED_EXAMPLES = ['cloud-story','box-machine','clear-writing','float-boat','gratitude-post','toy-homes'];
// These are actual strokes supported by the existing studio, not rendered AI images.
// The six pictures demonstrate achievable line drawings and can be reproduced there.
const EXAMPLE_DRAWINGS = {
  story: [
    {color:'#618fa6',points:[[130,156],[144,127],[170,112],[206,109],[241,115],[271,133],[297,141],[315,130],[329,113],[343,142],[340,161],[354,179],[333,187],[310,170],[293,183],[274,205],[248,215],[210,217],[176,205],[146,184],[130,156]]},
    {color:'#3b4650',points:[[169,148]]},{color:'#3b4650',points:[[161,170],[173,176],[187,174]]},
    {color:'#618fa6',points:[[216,112],[220,78],[207,64],[192,70]]},{color:'#618fa6',points:[[220,80],[236,62],[250,68]]},
    {color:'#a17390',points:[[78,219],[70,207],[77,195],[95,193],[105,177],[124,178],[135,189],[150,188],[158,204],[150,219],[78,219]]},
    {color:'#d88b4b',points:[[443,51],[452,76],[480,77],[458,95],[466,121],[444,106],[422,121],[428,95],[407,79],[435,76],[443,51]]},
    {color:'#42745d',points:[[370,234],[430,142]]},{color:'#42745d',points:[[395,246],[455,154]]},
    {color:'#42745d',points:[[383,215],[409,227]]},{color:'#42745d',points:[[399,192],[424,204]]},
    {color:'#42745d',points:[[414,169],[439,181]]}
  ],
  'new-creature': [
    {color:'#a17390',points:[[241,147],[226,130],[229,107],[249,91],[278,91],[300,105],[307,130],[296,148],[304,168],[295,205],[274,224],[242,222],[222,204],[220,177],[241,147]]},
    {color:'#42745d',points:[[244,94],[224,65],[220,27],[243,46],[258,92]]},
    {color:'#42745d',points:[[273,92],[283,51],[309,27],[306,66],[289,98]]},
    {color:'#3b4650',points:[[247,119]]},{color:'#3b4650',points:[[277,119]]},
    {color:'#d88b4b',points:[[258,133],[264,137],[270,133]]},
    {color:'#618fa6',points:[[299,166],[344,133],[391,131],[372,149],[343,171],[302,181]]},
    {color:'#618fa6',points:[[221,165],[192,137],[169,140],[185,162],[219,183]]},
    {color:'#42745d',points:[[175,245],[380,245]]},
    {color:'#a17390',points:[[247,223],[239,237],[260,237]]},{color:'#a17390',points:[[274,224],[269,237],[290,237]]}
  ],
  maker: [
    {color:'#d88b4b',points:[[167,88],[429,88],[429,227],[167,227],[167,88],[192,60],[452,60],[429,88]]},
    {color:'#d88b4b',points:[[429,227],[452,201],[452,60]]},
    {color:'#3b4650',points:[[258,108]]},{color:'#3b4650',points:[[332,108]]},
    {color:'#3b4650',points:[[274,123],[290,133],[309,133],[321,123]]},
    {color:'#d88b4b',points:[[187,154],[247,154],[247,208],[187,208],[187,154]]},
    {color:'#618fa6',points:[[266,154],[326,154],[326,208],[266,208],[266,154]]},
    {color:'#42745d',points:[[345,154],[405,154],[405,208],[345,208],[345,154]]},
    {color:'#618fa6',points:[[82,239],[119,239],[119,273],[82,273],[82,239]]},
    {color:'#42745d',points:[[490,194],[520,236],[467,236],[490,194]]}
  ],
  courage: [
    {color:'#d88b4b',points:[[147,63],[432,63],[432,237],[147,237],[147,63]]},
    {color:'#618fa6',points:[[178,95],[265,95],[265,181],[178,181],[178,95],[219,100],[219,180]]},
    {color:'#42745d',points:[[294,99],[403,99]]},{color:'#42745d',points:[[294,125],[389,125]]},
    {color:'#42745d',points:[[294,151],[405,151]]},{color:'#42745d',points:[[294,177],[367,177]]},
    {color:'#a17390',points:[[199,205],[220,218],[250,193]]}
  ],
  nature: [
    {color:'#618fa6',points:[[76,208],[102,192],[135,208],[168,191],[199,208],[231,192],[265,208],[299,192],[332,208],[365,192],[399,207],[431,192],[468,208],[510,190]]},
    {color:'#d88b4b',points:[[185,173],[397,173],[362,216],[227,216],[185,173]]},
    {color:'#3b4650',points:[[284,172],[284,65]]},
    {color:'#42745d',points:[[278,73],[206,164],[278,164],[278,73]]},
    {color:'#a17390',points:[[294,81],[294,164],[362,164],[294,81]]},
    {color:'#618fa6',points:[[167,246],[198,252],[231,244],[265,250],[299,244],[334,253],[366,244],[400,249]]}
  ],
  kindness: [
    {color:'#d88b4b',points:[[147,48],[447,48],[447,257],[147,257],[147,48]]},
    {color:'#42745d',points:[[296,223],[296,139]]},
    {color:'#42745d',points:[[294,200],[265,181],[249,182],[259,202],[294,214]]},
    {color:'#42745d',points:[[299,181],[323,164],[340,166],[330,183],[299,193]]},
    {color:'#a17390',points:[[291,131],[269,139],[253,125],[254,110],[271,100],[266,80],[280,69],[296,81],[313,70],[330,82],[322,100],[340,111],[337,127],[319,138],[302,133],[291,131]]},
    {color:'#d88b4b',points:[[289,110],[297,103],[305,111],[298,119],[289,110]]},
    {color:'#618fa6',points:[[176,223],[224,223]]},{color:'#618fa6',points:[[361,223],[413,223]]}
  ],
  life: [
    {color:'#d88b4b',points:[[76,121],[263,121],[263,234],[76,234],[76,121],[101,98],[286,98],[263,121]]},
    {color:'#d88b4b',points:[[263,234],[286,208],[286,98]]},
    {color:'#618fa6',points:[[327,121],[511,121],[511,234],[327,234],[327,121],[349,98],[534,98],[511,121]]},
    {color:'#618fa6',points:[[511,234],[534,208],[534,98]]},
    {color:'#d88b4b',points:[[135,150],[194,150],[194,200],[135,200],[135,150]]},
    {color:'#618fa6',points:[[386,150],[446,150],[446,200],[386,200],[386,150]]},
    {color:'#42745d',points:[[180,55],[215,83],[258,33]]},{color:'#42745d',points:[[390,55],[425,83],[469,33]]}
  ]
};

function exampleDrawing(mission) {
  if (!FEATURED_EXAMPLES.includes(mission.id) && mission.id !== 'new-creature') return '';
  return `<figure class="example-drawing">${doodleSVG(EXAMPLE_DRAWINGS[mission.id] || EXAMPLE_DRAWINGS[mission.realm] || [])}<figcaption>画板能画出的简笔画参考 · 画几笔、说一个想法也很好</figcaption></figure>`;
}
let exampleView = { missionId: null, step: 0, memberId: 'brother', source: 'island' };

function exampleIllustration(mission, className = '') {
  const realm = realmById(mission.realm);
  return `<span class="activity-cover ${className}">${activityCover(mission)}</span>`;
}
function renderExampleShelf(source = 'island') {
  const ids = source === 'studio' ? ['cloud-story','new-creature','gratitude-post'] : FEATURED_EXAMPLES;
  return `<section class="example-shelf" aria-label="玩法范本馆"><div class="exp-section-title"><div><span class="exp-kicker">SEE ONE IDEA. MAKE IT YOUR OWN.</span><h2>先看一个范本，再玩出自己的版本</h2><p>这些是原创示例，不是孩子的作品，也不是标准答案。看范本不加分。</p></div></div><div class="example-shelf-grid">${ids.map(id => { const mission = missionById(id), example = PLAYBOOKS[id]; return `<button type="button" class="example-shelf-card" data-action="example-detail" data-id="${id}" data-example-source="${source}" aria-label="观看范本：${escapeHTML(example.title)}">${source === 'studio' ? `<span class="studio-example-art">${doodleSVG(EXAMPLE_DRAWINGS[mission.id] || EXAMPLE_DRAWINGS[mission.realm])}</span>` : exampleIllustration(mission)}<span class="example-shelf-copy"><small>${realmById(mission.realm).name} · 完整范本</small><strong>${example.title}</strong><span>看成品 · 看过程 · 自己试 ↗</span></span></button>`; }).join('')}</div></section>`;
}
function renderExampleProcess(id, step = 0) {
  const example = PLAYBOOKS[id]; if (!example) return '';
  const position = Math.max(0, Math.min(example.frames.length - 1, step));
  const [title,text,symbols] = example.frames[position];
  return `<div class="example-process" data-example-id="${id}"><div class="example-process-tabs" role="group" aria-label="范本演示步骤">${example.frames.map((frame,i) => `<button type="button" data-modal-action="example-step" data-id="${i}" aria-pressed="${i === position}" class="${i === position ? 'selected' : ''}">${i + 1}<span>${frame[0]}</span></button>`).join('')}</div><div class="example-process-scene" aria-live="polite">${FEATURED_EXAMPLES.includes(id) ? tutorialDiagram(id,position) : `<span class="example-props" aria-hidden="true">${symbols}</span>`}<div><small>演示 ${position + 1} / ${example.frames.length}</small><h4>${title}</h4><p>${text}</p></div></div><div class="example-process-nav"><button type="button" class="secondary-button button-small" data-modal-action="example-step" data-id="${position - 1}" ${position === 0 ? 'disabled' : ''}>← 上一步</button><span>这是玩法示例，不是打卡记录</span><button type="button" class="secondary-button button-small" data-modal-action="example-step" data-id="${position + 1}" ${position === example.frames.length - 1 ? 'disabled' : ''}>下一步 →</button></div></div>`;
}
function renderMissionExample(mission) {
  const example = PLAYBOOKS[mission.id]; if (!example) return '';
  return `<section class="mission-example">${exampleDrawing(mission)}<div class="example-result"><span class="example-badge">完整范本 · 不是标准答案</span><h3>${example.title}</h3><p>${example.result}</p></div><h3 class="guide-label">这个范本是怎样做出来的？</h3><div id="exampleProcess">${renderExampleProcess(mission.id)}</div><div class="example-your-turn"><b>轮到你的想象力</b><p>${example.prompt}</p><small>不必复制示例的精美程度，按自己的能力选择。</small></div><div class="age-guides example-levels"><p><b>简单版本 · 先玩起来</b>${mission.sister}</p><p><b>进一步尝试 · 自己决定</b>${mission.brother}</p></div></section>`;
}
function openExample(id, source = 'island') {
  const mission = missionById(id), example = PLAYBOOKS[id]; if (!mission || !example) return;
  exampleView = { missionId:id, step:0, memberId:source === 'studio' ? studioMember : adventureView.member, source };
  modalContent.innerHTML = `<div class="example-modal">${exampleIllustration(mission,'example-hero')}<span class="exp-kicker">原创玩法范本 · 只看示例不计分</span><h2 id="modalTitle">${example.title}</h2><p class="modal-intro">先看看一种完成后的样子，再看看怎样一步步做出来。你的版本可以完全不同。</p><button type="button" class="secondary-button" data-modal-action="read-example" data-id="${id}">🔊 听一听这个故事</button>${renderMissionExample(mission)}<div class="modal-actions"><button type="button" class="secondary-button" data-modal-action="example-mission" data-id="${id}">查看这项活动</button><button type="button" class="primary-button" data-modal-action="example-start" data-id="${id}">用起步问题开始我的创作 ↗</button></div><p class="guide-optional">只带走三个起步问题，不复制范本成品；已有草稿不会被覆盖，也不会自动生成作品或积分。</p></div>`;
  showDialog();
}
function startFromExample(id) {
  const example = PLAYBOOKS[id]; if (!example) return false;
  if (typeof confirmBattleExit === 'function' && !confirmBattleExit()) return false;
  flushStudioDraft();
  if (state.activePage === 'studio') persistStudioDraft();
  const memberId = exampleView.memberId;
  const saved = structuredDraft(state.studioDrafts?.[memberId]);
  if (saved.title || saved.note || saved.strokes.length) { showToast(`${getMember(memberId).name}已有草稿，已为你保留。先收藏原作品，再开始新的创作。`, 'error'); return false; }
  if (!selectCurrentMember(memberId, false)) return false;
  studioDraft = { ...newStudioDraft(), note: `我的起步问题（按自己的想法改写）：\n${example.prompt}` };
  state.studioDrafts = { ...(state.studioDrafts || {}), [memberId]: structuredDraft(studioDraft) };
  closeModal(); switchPage('studio');
  return true;
}
function handleExampleModalAction(action, id) {
  if (action === 'example-step') {
    const example = PLAYBOOKS[exampleView.missionId];
    const next = Number(id);
    if (!example || !Number.isInteger(next) || next < 0 || next >= example.frames.length) return true;
    exampleView.step = next;
    const host = document.getElementById('exampleProcess');
    if (host) { host.innerHTML = renderExampleProcess(exampleView.missionId,next); host.querySelector(`[data-modal-action="example-step"][data-id="${next}"]`)?.focus(); }
    return true;
  }
  if (action === 'example-mission') { adventureView.member = exampleView.memberId; openMission(id); return true; }
  if (action === 'example-start') { startFromExample(id); return true; }
  return false;
}
