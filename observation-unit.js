'use strict';
const slides = [...document.querySelectorAll('#slides article')];
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
let slide = 0;
function showSlide(index) {
  slide = index;
  slides.forEach((article, i) => { article.hidden = i !== slide; });
  document.querySelector('#position').textContent = (slide + 1) + ' / ' + slides.length;
  prev.disabled = slide === 0;
  next.disabled = slide === slides.length - 1;
}
prev.onclick = () => showSlide(slide - 1);
next.onclick = () => showSlide(slide + 1);
showSlide(0);
document.querySelector('#print').onclick = () => window.print();
const form = document.querySelector('#answer');
const read = name => form.elements.namedItem(name).value.trim();
let previous = '', id = '';
form.onsubmit = event => {
  event.preventDefault();
  for (const field of form.querySelectorAll('[required]')) {
    if (!field.value.trim()) {
      field.setCustomValidity('내용을 입력하세요.');
      field.reportValidity();
      field.oninput = () => field.setCustomValidity('');
      return;
    }
  }
  const answers = [...form.querySelectorAll('textarea')].map(el => el.labels[0].textContent.trim()+' · '+el.value.trim());
  const content = {type:form.dataset.answerType,tool:form.dataset.tool,task:form.dataset.task,
    cls:read('cls'),num:read('num'),name:read('student'),answers};
  const signature = JSON.stringify(content);
  if (signature !== previous) { id = crypto.randomUUID(); previous = signature; }
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify({...content,id},null,2)],{type:'application/json'}));
  link.href = url;
  link.download = [content.cls,content.num,content.name,content.tool].join('_').replace(/[<>:"/\\|?*]/g,'_')+'.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),30000);
  document.querySelector('#status').textContent='답안 파일을 내려받았습니다. 선생님이 안내한 곳에 제출하세요.';
};
