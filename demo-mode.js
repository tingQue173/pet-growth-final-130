// Decide before any production storage, parent PIN, or sync code can run.
const WORLD_DEMO = new URLSearchParams(location.search).get('demo') === '1';
function demoWorldState() {
  const demo=seedState();
  demo.members.forEach((member,index)=>{member.name=['演示爸爸','演示妈妈','演示哥哥','演示妹妹'][index];});
  demo.works=WORLD_SCENES.map((scene,index)=>{
    const draft=newSceneDraft(scene.id);draft.title=`演示 · ${scene.workLabel}`;draft.note='这是虚构示例，可以自由修改，不会进入家庭档案。';
    if(scene.id==='story') draft.payload.frames[0].text='小鸟把一颗星星送回天空';
    if(scene.id==='maker') {draft.payload.problem='怎样装下小宝贝';draft.payload.parts=[{kind:'box',x:240,y:120}];}
    if(scene.id==='courage') draft.payload.goal='试着讲一个故事';
    if(scene.id==='nature') draft.payload.rows[0].name='小树叶';
    if(scene.id==='kindness') draft.payload.message='谢谢你陪我一起玩';
    if(scene.id==='life') draft.payload.rule='按用途给玩具找家';
    return makeCreationWork(index%2?'sister':'brother',scene.id,draft,`demo-${scene.id}`,new Date().toISOString());
  });
  return demo;
}
function demoUnavailable() { showToast('演示模式不使用家庭档案、家长 PIN、备份或同步；关闭演示即可回到自己的小岛'); return false; }
