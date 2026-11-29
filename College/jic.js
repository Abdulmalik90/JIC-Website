/* Weighted admission calculator: original 20 / 30 / 50 formula. */
(()=>{
  const form=document.getElementById('calcForm'); if(!form)return;
  const fields=[['gpa',20],['qudrat',30],['tahsili',50]].map(([id,weight])=>({input:document.getElementById(id),slider:form.querySelector(`[data-for="${id}"]`),part:form.querySelector(`[data-contribution="${id}"]`),weight}));
  const result=document.getElementById('calcResult'), score=document.getElementById('resultScore'), badge=document.getElementById('resultBadge'),note=document.getElementById('resultNote'),ring=document.getElementById('resultRing'),error=document.getElementById('calcError');
  const valid=f=>f.input.value.trim()!==''&&Number.isFinite(f.input.valueAsNumber)&&f.input.valueAsNumber>=0&&f.input.valueAsNumber<=100;
  function hideResult(){result.hidden=true;score.textContent='—';badge.textContent='';note.textContent='';ring.style.setProperty('--score','0%');}
  function clearError(){error.hidden=true;error.textContent='';fields.forEach(f=>f.input.removeAttribute('aria-invalid'));}
  function refresh(f){const n=f.input.valueAsNumber;f.slider.value=valid(f)?n:0;f.part.textContent=(valid(f)?(n*f.weight/100).toFixed(2):'—')+' من '+f.weight;}
  function calculate(){clearError();const invalid=fields.filter(f=>!valid(f));if(invalid.length){hideResult();error.textContent='أدخل درجة صحيحة من 0 إلى 100 في كل حقل.';error.hidden=false;invalid.forEach(f=>f.input.setAttribute('aria-invalid','true'));invalid[0].input.focus();return false;}
    const n=Math.round(fields.reduce((a,f)=>a+f.input.valueAsNumber*f.weight/100,0)*100)/100;
    score.textContent=n.toFixed(2);ring.style.setProperty('--score',n+'%');
    badge.textContent=n>=86?'ممتاز':n>=67?'جيد':'بحاجة لتحسين';
    note.textContent=n>=86?'موزونتك مرتفعة وفق التقييم الاسترشادي السابق.':n>=67?'قارن نتيجتك بإحصائيات القبول السابقة لمعرفة وضعك.':'إذا عندك فرصة لتحسين درجات القدرات أو التحصيلي، جرّب حساب أثرها.';
    result.hidden=false;return true;
  }
  fields.forEach(f=>{f.input.addEventListener('input',()=>{refresh(f);clearError();if(!result.hidden){if(fields.every(valid))calculate();else hideResult();}});f.slider.addEventListener('input',()=>{f.input.value=f.slider.value;f.input.dispatchEvent(new Event('input'));});refresh(f);});
  form.addEventListener('submit',e=>{e.preventDefault();calculate();});
  form.addEventListener('reset',e=>{e.preventDefault();fields.forEach(f=>{f.input.value='';refresh(f)});clearError();hideResult();fields[0].input.focus();});
  hideResult();
})();
