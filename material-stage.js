(() => {
  'use strict';
  const box=document.getElementById('slides'), worksheet=document.getElementById('worksheet');
  if (!box || !worksheet) return;
  const file=location.pathname.split('/').pop().replace('.html','');
  const views={
    'specimen-clues':['.case-strip','table','table','.case-strip,table'],
    'hardness':['.diagrams','.diagrams','.diagrams,table','.diagrams,table'],
    'tensile-impact':['.case','.case','.case','.case'],
    'service-damage':['.case','.case','.case','.case'],
    'grain-view':['#printPair','#printPair','#printPair','#printPair','#printPair'],
    'defect-method':['.samples','.samples','table:first-of-type','.samples,table:first-of-type','table:first-of-type,table:last-of-type'],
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
    // 원래 칸 이름은 단추 안에 있다. 읽기와 인쇄용 좌표로 바꾸고 조작 단추를 없앤다.
    if (node.id==='printPair') for (const mark of copy.querySelectorAll('.frame button')) {
      const grid=document.createElement('span');
      grid.className='mat-grid';
      grid.style.left=mark.style.left;
      grid.style.top=mark.style.top;
      grid.append(...mark.childNodes);
      mark.replaceWith(grid);
    }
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
  function addRecap(anchor,questions,why) {
    const review=document.createElement('section');
    review.className='step-recap';
    const d=document.createElement('details');
    const hint=document.createElement('details');
    function node(tag,value) {
      const n=document.createElement(tag);
      n.textContent=value;
      return n;
    }
    d.append(node('summary','같이 복습하자'));
    for (const q of new Set(questions)) d.append(node('p', q));
    hint.append(node('summary','근거 보기'),node('p',why));
    d.append(hint);review.append(d);anchor.before(review);
  }
  const recapStyle=document.createElement('style');
  recapStyle.textContent='.step-recap{padding:10px 14px;margin:.8em 0;border-radius:12px;background:#f4fafa;color:#143742;border:1px solid #a0c6c8;text-align:left;overflow-wrap:anywhere}.step-recap summary{font-weight:750;line-height:1.65;cursor:pointer;padding:.55rem;color:#14545a}.step-recap details details{border-top:1px solid #a0c6c8}.step-recap p{font-size:1rem;color:#173c47;line-height:1.6}.step-recap summary:focus-visible{outline:2px solid #087d84}';
  document.head.append(recapStyle);
  const recapAnswers={"specimen-clues": ["‘왼쪽에 줄이 세 개 보인다’처럼 위치와 개수는 사진을 보고 확인할 수 있습니다. 이 문장은 표현 예시입니다. 실제 17번에는 긴 가로줄 두 개가 보입니다. 표면 무늬만으로 강종과 경도는 알 수 없습니다.", "같은 2초 기록에서 유선 가운데는 뻗는 방향과 도중에 갈라진 곳을 봅니다. 끝에서는 한 줄로 끝나는지 여러 갈래로 터지는지 봅니다. 17번과 24번의 오른쪽 끝을 비교하세요.", "같은 조건의 2초 기록에서 유선 끝의 파열 위치와 모양을 덧붙입니다. 17번은 단순한 유선이 많은 기준 L, 24번은 끝에서 여러 갈래로 갈라지는 기준 H에 가깝습니다. 후보를 좁힐 단서입니다.", "‘31번은 가림 경계 왼쪽에서 유선이 보이고 오른쪽 끝의 파열 여부는 미확인’으로 고칩니다. 끝까지 보이는 같은 조건의 2초 기록이 있어야 17번과 비교할 수 있습니다."], "hardness": ["브리넬 시험입니다. 구형 압입자가 남긴 둥근 자국의 지름을 읽습니다. 비커스는 사각 자국의 두 대각선, 로크웰은 압입 깊이 변화를 이용합니다.", "예시에서 오른쪽 4.5 mm만 쓰면 왼쪽 1.0 mm만큼 크게 읽습니다. 실제 지름은 4.5 − 1.0 = 3.5 mm입니다. 그림 A도 3.5 − 0.5 = 3.0 mm입니다.", "압흔 지름을 비교하기 전에 구 지름, 시험 하중, 유지 시간을 대조합니다. A와 B는 모두 10 mm, 29.42 kN, 12초입니다. C는 시험 하중이 빠져 있습니다.", "A와 B는 같은 조건에서 A의 지름이 3.0 mm, B가 4.0 mm이므로 더 작은 자국을 남긴 A의 경도가 높습니다. C는 2.5 mm이지만 하중이 빠져 있어 A와의 경도 순서는 보류합니다."], "tensile-impact": ["단정할 수 없습니다. 세로축은 공칭 응력(MPa), 가로축은 공칭 변형률(%)입니다. B의 파단점이 더 높지만 가로축 값은 B가 8%, A가 16%입니다.", "10%는 원래 길이의 0.10배입니다. 표점거리 50 mm에 0.10을 곱하면 증가량은 5 mm입니다. 늘어난 뒤의 전체 길이 55 mm와 구별합니다.", "온도까지 맞춰야 재료에 따른 차이를 따져 볼 수 있습니다. 이 표의 A 24 J와 B 36 J는 시험 온도와 시편 치수, 노치 형상이 모두 같아 비교할 수 있습니다.", "두 순위를 바꿔 쓸 수 없습니다. 파단 시 공칭 변형률은 A 16%, B 8%이지만 충격 흡수 에너지는 A 24 J, B 36 J입니다. 시험에서 읽는 양과 하중을 가하는 방식이 다릅니다."], "service-damage": ["사진에서는 균열의 위치와 모양을 읽습니다. 반복 하중의 근거는 K 연결봉이 들어 올리기와 내리기를 12만 회 반복했다는 이력입니다. 두 기록을 함께 봐야 피로 가능성을 검토할 수 있습니다.", "L 지지대의 길이를 같은 온도에서 다시 잽니다. 첫날 100.0 mm에서 10일째 100.3 mm, 20일째 100.6 mm로 늘어 첫날보다 0.6 mm 길어졌습니다.", "빛의 반사만으로 손실량을 정할 수 없습니다. M의 가운데 두께는 5.00 mm에서 4.86 mm로 0.14 mm 줄었고 양옆은 5.00 mm입니다. 이것은 가운데의 두께 감소량입니다.", "K는 반복 굽힘 시험에서 균열이 생길 때까지의 반복수, L은 일정한 온도와 하중에서 시간별 변형을 보는 크리프 시험, M은 미끄럼 마모 시험에서 접촉면의 두께 감소를 확인합니다."], "grain-view": ["접안렌즈 10배는 그대로 두고 대물렌즈를 10배로 바꿉니다. 총배율은 10 × 10 = 100배로 시야 A와 같습니다.", "같은 그림에 인쇄된 눈금 막대의 길이와 그 막대가 나타내는 실제 길이가 필요합니다. 인쇄물에서 잰 길이를 막대 길이로 나눈 뒤 A는 60 μm, B는 30 μm를 곱합니다.", "시편 M7의 시야 A 가운데 점선 사각형이 시야 B입니다. 같은 방향에서 오른쪽 위 사선 무늬와 경계가 만나는 모양을 맞추면 위치가 이어집니다. 배율은 100배에서 200배로 바뀝니다.", "M7의 시야 B 오른쪽 윗칸 C1을 봅니다. 오른쪽 위로 기울어진 선들의 간격을 비교하고, 선이 왼쪽 아래로 이어지다가 다각형 경계에서 끝나는지 확인합니다.", "‘줄무늬가 있다’만으로는 부족합니다. ‘시편 M7, 시야 B, 접안 10배와 대물 20배로 총 200배, C1의 사선이 영역 경계에서 끝남’처럼 적으면 짝이 같은 곳을 찾을 수 있습니다."], "defect-method": ["‘연습 시편 P, 왼쪽 구역의 윗면에 열린 선’으로 적고 왼쪽 윗면에 닿는 위치를 표시합니다. 관찰한 위치만 적고 원인과 실제 깊이는 따로 확인합니다.", "‘윗면에서 흔적을 확인하지 못함, 내부는 미확인’이라고 씁니다. 단면의 가는 윗면에 닿고 나는 재료에 둘러싸여 있습니다. 겉면만 보아 내부 흔적을 배제할 수 없습니다.", "시편 카드의 ‘재료와 검사면’ 칸을 봅니다. B-27은 강자성 압연 강판, A-14는 비자성 알루미늄 합금입니다. 강자성이라는 조건을 확인한 뒤 검사할 위치까지 대조합니다.", "B-27의 의뢰 내용이 ‘오른쪽 두께 중간’입니다. 카드와 그림에서 B-27 번호, 강판의 윗면 방향과 오른쪽 내부 구역을 맞춥니다. 이 의뢰는 표의 초음파탐상 조건을 충족합니다.", "겉면에서 보지 못했다는 사실만으로 내부까지 판정할 수 없습니다. A-14의 윗면 개방부와 B-27의 내부 의심부는 대상 위치가 다릅니다. 내부는 해당 구역에 맞는 검사 기록이 필요합니다."], "test-report": ["시편 번호, 측정량 이름, 단위가 빠졌습니다. 전표 A의 T-18은 최대 힘 18.0 kN을 18,000 N으로 바꾸고 처음 단면적 40.0 mm²로 나누면 인장강도 450 MPa입니다.", "‘전표 B의 20 °C V홈 충격시험에서 시편 번호와 흡수 에너지 32의 단위를 원전표로 확인해 주시겠습니까?’라고 묻습니다. 인수인계표의 빈칸은 두 곳입니다.", "이번 두 시편의 관찰까지만 말합니다. 단면 10 × 10 mm와 깊이 2 mm V홈이 같은 B는 20 °C에서 32 J, C는 −20 °C에서 19 J로 13 J 차이입니다. 조건별 한 개로 재료 전체를 일반화할 수 없습니다.", "B는 C-05, 20 °C, 32 J이고 C는 C-06, −20 °C, 19 J입니다. 충격시험과 V홈은 공통이므로 시편 번호 또는 온도와 흡수 에너지를 함께 적어 대상을 좁힙니다."], "inspection-request": ["서로 다른 두 성질입니다. Q41은 H-41에서 비커스 경도 세 점 각각 220~245 HV10을, I-41에서는 0 °C V 노치 충격 흡수 에너지 22 J 이상을 확인합니다.", "의뢰 번호 Q41과 로트 L41이 같고 함께 열처리한 동반 시편입니다. 경도용 H-41과 충격용 I-41의 번호는 달라도 접수 기록에서 같은 의뢰에 연결됩니다.", "T21의 28 J는 Q42·L42의 I-42 값입니다. Q41의 결과에 섞지 않고 ‘제외한 전표와 이유’에 따로 적습니다. Q41·L41의 I-41에 해당하는 전표는 T24입니다.", "세 값의 평균은 (99 + 106 + 107) ÷ 3 = 104입니다. 그러나 각 값이 100~110이어야 한다면 99가 하한보다 1 작으므로 세 값 모두 통과라고 쓸 수 없습니다.", "T17의 234·239·235 HV10은 모두 범위 안이지만 T24의 19 J는 기준 22 J에 3 J 부족합니다. L41의 다른 채취 위치와 시편 번호, 같은 열처리·측정면의 경도와 0 °C V 노치 충격 기록을 추가로 받아 로트 판정 범위를 다시 검토합니다."]};
  const stageFacts = {
    'specimen-clues':[
      '시편 표면 모식도 17·24·31을 관찰하세요. 아래 인용문은 두 가지 표현을 비교하는 예시입니다.',
      '같은 조건의 2초 기록에서 유선의 방향과 끝의 갈래를 살펴보세요.',
      '2초의 기준편을 대조하세요. L은 단순한 유선이 많고 H는 끝의 여러 갈래 파열이 두드러집니다.',
      '시편 31의 오른쪽은 가림판 뒤에 있습니다. 보인 곳과 보이지 않은 곳을 구분하세요.'
    ],
    hardness:[
      '브리넬·비커스·로크웰 중에서 고르세요. 이 예제는 초경합금 구로 눌러 만든 원형 압흔을 사용합니다.',
      '설명 예시의 두 눈금은 1.0 mm와 4.5 mm입니다. 아래 시편 A·B의 실제 양 끝도 따로 읽으세요.',
      'A와 B의 원형 압흔과 시험 기록을 비교합니다. 이 그림에서 가로·세로 지름은 같습니다.',
      '비교할 쌍은 A와 B, A와 C입니다. A와 B는 가로·세로 지름이 같은 원이며 C의 평균 지름은 2.5 mm입니다.'
    ],
    'grain-view':[
      '시편 M7의 접안렌즈는 10배, 처음 대물렌즈는 5배입니다. 접안렌즈는 그대로 둡니다.',
      '같은 시편 M7입니다. 각 사진의 가로 폭과 사진 아래 굵은 막대의 길이를 같은 자로 재세요.',
      '두 시야는 시편 M7을 같은 방향에서 본 모식도입니다. A의 점선과 B의 경계를 비교하세요.',
      '시편 M7의 시야 B에서 한 결정립 안에 선들이 반복되는 곳을 찾아 칸 이름을 적으세요.',
      '시편 M7입니다. 짝의 기록 “줄무늬가 있다”에 배율과 시야의 칸 이름을 보탭니다.'
    ],
    'defect-method':[
      '연습 시편 P의 위쪽이 윗면입니다. 세 구역 중 하나를 골라 표시합니다.',
      '가와 나의 끝이 바깥 표면에 닿는지 단면에서 확인하세요.',
      '침투탐상과 자분탐상을 검토할 때 시편 번호별로 재질과 검사할 위치를 함께 읽습니다.',
      '시편 카드와 같은 번호의 단면을 대조합니다. 의뢰 위치는 실제 결함이 확인된 위치와 구분합니다.'
    ],
    'test-report':[
      '전표 A의 최대 힘과 처음 단면적을 확인하세요. 1 kN = 1,000 N, 1 N/mm² = 1 MPa입니다.',
      '인수인계표의 충격 32 기록을 보세요. 단위나 시편 번호는 추측하지 않습니다.',
      '시험실 원전표입니다. B와 C는 각 조건에서 시편 한 개씩 시험했습니다.',
      'B와 C 중 하나를 정하고, 전표 기호를 빼고 결과를 읽어 주세요. 짝이 같은 행을 찾는지 확인합니다.'
    ],
    'inspection-request':[
      'Q41 의뢰서에서 경도와 충격 흡수 에너지에 각각 적용할 기준을 찾으세요.',
      '접수 기록에서 동반 시편 H-41과 I-41이 어떤 조건을 공유하는지 짚으세요.',
      '의뢰 Q41에 해당하지 않는 기록은 ‘제외한 전표와 이유’에 따로 적습니다.',
      '별도 연습입니다. Q41 수치와 구별하세요. 세 측정값 각각에 100~110의 허용 범위를 적용합니다.',
      'T17·T21·T24 중 의뢰 Q41과 번호가 일치하는 기록을 대조하세요.'
    ]
  };
  let lastStage;
  function sync() {
    if (!box.isConnected) return;
    const stage=visibleStage();
    if (!stage) return;
    const no=ordinal(stage), selector=views[file][no-1], heading=stage.querySelector('h3');
    if (!selector || !heading || !heading.textContent.trim()) return;
    if (lastStage && lastStage!==stage) lastStage.querySelectorAll('.step-recap details[open]').forEach(d=>{d.open=false;});
    lastStage=stage;
    if (stage.dataset.caseStage!==String(no)) {
      stage.querySelector(':scope > .step-recap')?.remove();
      stage.querySelector(':scope > .material-case')?.remove();
      stage.querySelector(':scope > .slide-activity-nav')?.remove();
      stage.dataset.caseStage=String(no);
      const panel=document.createElement('aside');
      panel.className='material-case';panel.setAttribute('aria-label','이 장에서 함께 읽는 시편 자료');
      const name=document.createElement('strong');name.textContent='이 장에서 읽을 자료';panel.append(name);
      const fact=stageFacts[file]?.[no-1];
      if (fact) {
        const note=document.createElement('p'); note.textContent=fact; panel.append(note);
      }
      if (file==='test-report' && no>=3) {
        panel.append(copyCase(document.querySelector('#sources').content.querySelector('table'),no));
      } else if (file==='inspection-request' && no===4) {
        const sample=document.createElement('table');
        sample.innerHTML='<thead><tr><th>허용 범위</th><th>1회</th><th>2회</th><th>3회</th></tr></thead><tbody><tr><td>100~110</td><td>99</td><td>106</td><td>107</td></tr></tbody>';
        panel.append(sample);
      } else if (!(file==='defect-method' && no<3)) {
        for (const node of worksheet.querySelectorAll(':scope > '+selector.split(',').join(',:scope > ')))panel.append(copyCase(node,no));
      }
      // 공통 장 목차의 제목·첫 설명 문단은 그림이 추가되어도 같게 유지한다.
      const intro = stage.querySelector(':scope > p:not(.prompt):not(#slidePrompt)');
      (intro || heading).after(panel);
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
    prompt.hidden=true;
    const mark=document.createElement('span');stage.append(mark);
    addRecap(mark,[question],recapAnswers[file][no-1]);mark.remove();
    window.SlideActivity.mount({title,url:selection.href,source:[stage.querySelector('.material-case'),...stage.querySelectorAll(':scope > figure.mtsl')],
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
  style.textContent += '.material-question[hidden]{display:none!important}.material-case{max-width:100%;min-width:0;overflow-x:auto;overflow-wrap:anywhere}.material-case>p{margin:.35em 0}.material-case .frame .mat-grid{display:block;box-sizing:border-box;position:absolute;width:33.3333%;height:50%;border:1px dashed #39695e;text-align:left;line-height:1.2}.mat-grid span{background:white;color:#143a3a;font-weight:bold;padding:0 2px;font-size:.8rem}.material-case .frame svg{max-height:none!important;width:100%!important}.material-case .pair figure{margin:0}.material-case .record h4,.material-case .record p{margin:.3rem 0}.material-case svg.case-strip{max-height:116px}.material-case .sample .zones,.material-case .sample output{display:none}.material-case .record-list{display:block}.material-case .pair{display:flex!important}@media print{body.slide-activity-page #slide-activity-record figure.mtsl{display:block!important;margin:1.5mm auto;max-height:44mm}body.slide-activity-page #slide-activity-record figure.mtsl svg{display:block!important;margin:auto;max-width:100%;width:auto;height:auto;max-height:42mm}body.slide-activity-page #slide-activity-record .material-case{overflow:visible;font-size:9.5pt;line-height:1.33}body.slide-activity-page #slide-activity-record .material-case :is(p,h4){margin:.3em 0}body.slide-activity-page #slide-activity-record .material-case .case>svg{max-height:52mm}body.slide-activity-page #slide-activity-record .material-case .frame{width:100%}body.slide-activity-page #slide-activity-record .material-case > table{width:100%}}';
  if (file==='tensile-impact') style.textContent += '@media print{body.slide-activity-page #slide-activity-record>section{padding:2mm!important;margin:2mm 0!important}body.slide-activity-page #slide-activity-record .record p{margin:1.5mm 0!important}body.slide-activity-page #slide-activity-record .material-case{padding:1mm;margin:1mm 0}body.slide-activity-page #slide-activity-record .material-case .case>svg{max-height:45mm}body.slide-activity-page #slide-activity-record figure.mtsl svg{max-height:36mm}}';
  document.head.append(style);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
