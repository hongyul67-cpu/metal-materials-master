(() => {
  'use strict';
  const box=document.getElementById('slides'), worksheet=document.getElementById('worksheet');
  if (!box || !worksheet) return;
  const file=location.pathname.split('/').pop().replace('.html','');
  const views={
    'specimen-clues':['.case-strip','table','table','.case-strip,table'],
    'hardness':['.diagrams','.diagrams','.diagrams,table','table'],
    'tensile-impact':['.case','.case','.case','.case'],
    'service-damage':['.case','.case','.case','.case'],
    'grain-view':['#printPair','#printPair','#printPair','#printPair','#printPair'],
    'defect-method':['.samples','table:first-of-type','.samples,table:last-of-type','table:last-of-type','table:first-of-type,table:last-of-type'],
    'test-report':['table','table','table','table'],
    'inspection-request':['.request','.request','.request,.record-list','.request,.record-list','.request,.record-list']
  };
  if (!views[file]) return;
  const params=new URLSearchParams(location.search);
  const counter=box.querySelector('#position,#pageNo,#page');
  const next=box.querySelector('#next') || [...box.querySelectorAll('button')].find(b=>/다음/.test(b.textContent));
  const prev=box.querySelector('#prev,#previous') || [...box.querySelectorAll('button')].find(b=>/이전|앞 장/.test(b.textContent));
  function visibleStage() {
    return [...box.querySelectorAll(':scope > article,:scope > .slide')].find(x=>!x.hidden && x.getClientRects().length);
  }
  function ordinal(stage) {
    const match=(counter?.textContent || '').match(/(\d+)\s*\/\s*\d+/);
    if(match)return Number(match[1]);
    return [...box.querySelectorAll(':scope > article,:scope > .slide')].indexOf(stage)+1;
  }
  function copyCase(node,stageNo) {
    const copy=node.cloneNode(true);
    copy.querySelectorAll('script,input,select,textarea,button,[role=status],.screen').forEach(item=>item.remove());
    // 참조선을 가진 SVG의 내부 ID는 그대로 짝을 맞추고 다른 장의 ID와 구별한다.
    if (node.classList.contains('record-list')) copy.querySelectorAll('.record[hidden]').forEach(record=>{record.hidden=false;});
    const all=[copy,...copy.querySelectorAll('*')], ids=new Map();
    for(const element of all)if(element.id)ids.set(element.id,'mat-'+file+'-'+stageNo+'-'+element.id);
    for(const element of all){
      if(element.id)element.id=ids.get(element.id);
      for(const attr of [...element.attributes]){
        if(attr.name==='id')continue;
        let val=attr.value.replace(/url\(#([^)]*)\)/g,(old,id)=>ids.has(id)?'url(#'+ids.get(id)+')':old);
        if(val[0]==='#' && ids.has(val.slice(1)))val='#'+ids.get(val.slice(1));
        if(val!==attr.value)element.setAttribute(attr.name,val);
      }
    }
    return copy;
  }
  function sync() {
    if (!box.isConnected) return;
    const stage=visibleStage();
    if (!stage) return;
    const no=ordinal(stage), selector=views[file][no-1], heading=stage.querySelector('h3');
    if (!selector || !heading || !heading.textContent.trim()) return;
    if (stage.dataset.caseStage!==String(no)) {
      stage.querySelector(':scope > .material-case')?.remove();
      stage.querySelector(':scope > .slide-activity-nav')?.remove();
      stage.dataset.caseStage=String(no);
      const panel=document.createElement('aside');
      panel.className='material-case';panel.setAttribute('aria-label','이 장에서 함께 읽는 시편 자료');
      const name=document.createElement('strong');name.textContent='이 장에서 읽을 자료';panel.append(name);
      for (const node of worksheet.querySelectorAll(':scope > '+selector.split(',').join(',:scope > ')))panel.append(copyCase(node,no));
      stage.append(panel);
    }
    if (!window.SlideActivity || stage.querySelector(':scope > .slide-activity-nav')) return;
    const original=[...stage.children].filter(x=>x!==heading&&!x.matches('small,.material-case,.slide-activity-nav'));
    let prompt=stage.querySelector(':scope > .prompt,:scope > #slideAsk,:scope > #slidePrompt');
    if(!prompt)prompt=[...original].reverse().find(x=>x.matches('p,b') && x.textContent.trim());
    if(!prompt)return;
    prompt.classList.add('material-question');
    const title=heading.textContent.trim(), question=prompt.textContent.trim();
    const selection=new URL(location.pathname,location.href);selection.searchParams.set('observed-stage',String(no));selection.hash='slides';
    const config=window.weekPractice?.mods?.[file+'.html'];let week=config?.[1];
    for(const [w,n] of Object.entries(config?.[3] || {}))if(n<=no)week=Number(w);
    const items=[{label:'금속재료시험 전체 55장과 학생 활동지',url:'slide-order.html'},{label:'금속재료시험 원래 교재 목차',url:'https://hongyul67-cpu.github.io/metal-materials-master/?bp-order=1'}];
    if(week)items.push({label:week+'주 짝 활동·학습지',url:'handout/class-w'+String(week).padStart(2,'0')+'.html'});
    window.SlideActivity.mount({title,url:selection.href,source:[...original,stage.querySelector('.material-case')],
      questions:[question,'짝이 다시 확인할 시편 번호와 그림의 위치, 표 머리글 또는 시험 조건을 적으세요.'],
      items,key:'materials/'+file+'/'+no,anchor:stage.lastElementChild,where:'afterend',
      current:Number(params.get('observed-stage'))===no});
  }
  function start(){
    const target=Number(params.get('observed-stage'));
    if(Number.isInteger(target)&&target>=1&&target<=views[file].length){
      for(let i=0;i<views[file].length&&ordinal(visibleStage())>target&&prev&&!prev.disabled;i++)prev.click();
      for(let i=0;i<views[file].length&&ordinal(visibleStage())<target&&next&&!next.disabled;i++)next.click();
    }
    sync();box.addEventListener('click',sync);
    if(counter)new MutationObserver(sync).observe(counter,{childList:true,characterData:true,subtree:true});
    if(!window.SlideActivity){
      const script=document.createElement('script');
      script.src=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)?'../links/slide-activity.js':'https://hongyul67-cpu.github.io/links/slide-activity.js';
      script.onload=sync;document.head.append(script);
    }
  }
  const style=document.createElement('style');
  style.textContent='.material-case{margin:.5rem 0;padding:.5rem;border:1px solid #9fb3ae;background:#fff;color:#203b38}.material-case>strong{display:block;margin-bottom:.3rem}.material-case svg,.material-case img{display:block;max-width:100%;height:auto;max-height:280px}.material-case .record-list details{display:block}.material-case table{border-collapse:collapse}.material-case td,.material-case th{border:1px solid #9baaa7;padding:.2rem .35rem}@media print{body.slide-activity-page main#slide-activity-record{display:block!important}body.slide-activity-page .material-case{font-size:9pt;padding:2mm;margin:2mm 0}body.slide-activity-page .material-case svg,body.slide-activity-page .material-case img{max-height:46mm;width:auto;max-width:100%}}';
  document.head.append(style);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
