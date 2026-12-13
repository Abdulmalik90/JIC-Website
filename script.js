/* Portal — page-specific entry points; never run home handlers on inner pages. */
if (document.documentElement.classList.contains("portal-home")) {
(() => {
/* ============================================================
   MADKHAL — Home Page script.js
   ============================================================ */

/* ══════════════════════════════════════════════════════════
   RENDER: NEWS (Horizontal Cards)
   ══════════════════════════════════════════════════════════ */
/* الستــــارة PWA */

/* ══════════════════════════════════════════════════════════
   RENDER: NEWS (Clickable Cards)
   ══════════════════════════════════════════════════════════ */
async function renderNews() {
 const track=document.getElementById('news-track'); if(!track)return;
 const status=document.createElement('p'); status.className='feed-status'; status.setAttribute('role','status'); status.textContent='جاري تحميل المدونة…'; track.replaceChildren(status);
 const data=await PortalNews.fetch(); track.replaceChildren();
 if(!data || !data.length){status.textContent=data?'ما فيه مقالات منشورة حالياً':'تعذّر تحميل المدونة. '; if(!data){const retry=document.createElement('button');retry.textContent='إعادة المحاولة';retry.onclick=renderNews;status.append(retry);}track.append(status);track.dispatchEvent(new Event('feedchange'));return;}
 for(const article of data.slice(0,6)){
 const card=document.createElement('a');card.className='card-horizontal news-entry';card.href='./Updates/article.html?id='+encodeURIComponent(article.id)+'&idx='+encodeURIComponent(article.index);
 const fallback=()=>{const e=document.createElement('div');e.className='card-news-img news-placeholder';e.textContent='مدخل';return e;};
 let cover; try{const u=new URL(article.cover);if(['https:','http:'].includes(u.protocol))cover=u.href;}catch(e){}
 if(cover){const img=document.createElement('img');img.className='card-news-img';img.src=cover;img.alt='';img.loading='lazy';img.onerror=()=>img.replaceWith(fallback());card.append(img);}else card.append(fallback());
 const copy=document.createElement('div');copy.className='news-copy'; const excerpt=window.PortalArticleFormatter?.plainText(article.body)||article.body||''; for(const [tag,cls,value] of [['span','news-item__tag',article.tag||'مقالات'],['h3','tool-card__title',article.title],['p','tool-card__body',excerpt.slice(0,90)+(excerpt.length>90?'…':'')],['p','news-item__meta',article.date]]){const e=document.createElement(tag);e.className=cls;e.textContent=value;copy.append(e);}card.append(copy);track.append(card);
 } if(PortalNews.isCached()){const note=document.createElement('p');note.className='feed-status cached-note';note.textContent='آخر نسخة من المدونة محفوظة · تعذّر الاتصال';track.prepend(note);} track.dispatchEvent(new Event('feedchange'));
}

/* ══════════════════════════════════════════════════════════
   RENDER: CALENDAR EVENTS (Safe Date Fix + Adjusted Spacing)
   ══════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════
   RENDER: CALENDAR EVENTS (Fix Spacing Issue)
   ══════════════════════════════════════════════════════════ */
function renderCalendarEvents() {
  const track = document.getElementById('events-track');
  if (!track) return;
  const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const dayNumber = value => Date.parse(value + 'T00:00:00Z') / 86400000;
  const currentDay = dayNumber(today);
  const upcoming = (typeof getAllEvents === 'function' ? getAllEvents() : [])
    .filter(ev => /^\d{4}-\d{2}-\d{2}/.test(String(ev.date)) && dayNumber(ev.date.slice(0,10)) >= currentDay)
    .sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  track.replaceChildren();
  upcoming.forEach(ev=>{
    const date = ev.date.slice(0,10), remaining = dayNumber(date)-currentDay;
    const el = document.createElement('article'); el.className='home-event';
    const tile=document.createElement('div'); tile.className='event-date-tile';
    const day=document.createElement('strong'); day.textContent=date.slice(8,10);
    const month=document.createElement('span'); month.textContent=new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',month:'short',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')); tile.append(day,month);
    const copy=document.createElement('div');copy.className='event-text';
    const title=document.createElement('h3');title.textContent=ev.title||'موعد قادم';
    const meta=document.createElement('p');meta.textContent=(ev.day||'')+' · '+date;copy.append(title,meta);
    const status=document.createElement('span');status.className='event-status'+(remaining===0?' event-today':'');status.textContent=remaining===0?'اليوم':remaining===1?'غداً':'بعد '+remaining+' يوم';
    el.append(tile,copy,status);track.append(el);
  });
  if(!upcoming.length){const p=document.createElement('p');p.className='feed-status';p.textContent='لا توجد مواعيد قادمة حالياً';track.append(p);}
}

/* ══════════════════════════════════════════════════════════
   COUNTDOWN TIMER LOGIC (Fix)
   ══════════════════════════════════════════════════════════ */
function startCountdowns() {
  const timers = document.querySelectorAll('.countdown-timer');
  if (timers.length === 0) return;

  function updateAllTimers() {
    const now = new Date().getTime();
    timers.forEach(timer => {
      const targetDate = parseInt(timer.getAttribute('data-date'));
      if (isNaN(targetDate)) return;

      const distance = targetDate - now;

      // إذا انتهى الوقت
      if (distance < 0) {
        timer.innerHTML = '<div class="cd-box"><span class="cd-num" style="color:var(--clr-success); font-size:1rem;">تم الحدث ✓</span></div>';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

      const daysEl = timer.querySelector('.days');
      const hoursEl = timer.querySelector('.hours');
      const minutesEl = timer.querySelector('.minutes');

      if (daysEl) daysEl.innerText = days.toString().padStart(2, '0');
      if (hoursEl) hoursEl.innerText = hours.toString().padStart(2, '0');
      if (minutesEl) minutesEl.innerText = minutes.toString().padStart(2, '0');
    });
  }

  // تشغيلها فوراً أول مرة عشان ما تصفر
  updateAllTimers();
  // وبعدين تحدث كل ثانية
  setInterval(updateAllTimers, 1000);
}

/* ══════════════════════════════════════════════════════════
   THEME SYSTEM
   ══════════════════════════════════════════════════════════ */
const html           = document.documentElement;
const themeToggle    = document.getElementById("themeToggle");
const themeToggleMb  = document.getElementById("themeToggleMobile");
const themeIcon      = document.getElementById("themeIcon");
const themeIconMb    = document.getElementById("themeIconMobile");
const themeLabel     = document.getElementById("themeLabel");

const THEME_ICONS  = { dark: "☀️", light: "🌙" };
const THEME_LABELS = { dark: "التبديل للوضع النهاري", light: "التبديل للوضع الليلي" };

let currentTheme = document.documentElement.dataset.theme || "light";
applyTheme(currentTheme, false);

function applyTheme(theme, animate = true) {
  currentTheme = theme;
  html.setAttribute("data-theme", theme);
  try { localStorage.setItem("madkhal-theme", theme); } catch (_) {}
  themeToggle?.setAttribute("aria-label", THEME_LABELS[theme]);

  const icon  = THEME_ICONS[theme];
  const label = THEME_LABELS[theme];

  if (animate) {
    [themeIcon, themeIconMb].filter(Boolean).forEach(el => {
      el.style.transform = "rotate(360deg) scale(0)";
      el.style.opacity   = "0";
    });
    setTimeout(() => {
      [themeIcon, themeIconMb].filter(Boolean).forEach(el => {
        el.textContent  = icon;
        el.style.cssText = "transform:rotate(0deg) scale(1); opacity:1; transition: transform .4s cubic-bezier(.34,1.56,.64,1), opacity .3s ease;";
      });
    }, 200);
  } else {
    [themeIcon, themeIconMb].filter(Boolean).forEach(el => el.textContent = icon);
  }

  if (themeLabel) themeLabel.textContent = label;
}

function toggleTheme() { applyTheme(currentTheme === "dark" ? "light" : "dark"); }
themeToggle?.addEventListener("click", toggleTheme);
themeToggleMb?.addEventListener("click", toggleTheme);
document.addEventListener("keydown", e => { if (e.shiftKey && e.key === "D") toggleTheme(); });

/* ══════════════════════════════════════════════════════════
   HEADER SCROLL
   ══════════════════════════════════════════════════════════ */
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 40);
}, { passive: true });

/* ══════════════════════════════════════════════════════════
   BURGER / MOBILE NAV
   ══════════════════════════════════════════════════════════ */
const burger    = document.getElementById("burger");
const mobileNav = document.getElementById("mobileNav");

burger?.addEventListener("click", () => {
  const open = burger.classList.toggle("is-open");
  mobileNav?.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
});

mobileNav?.querySelectorAll(".mobile-nav__link").forEach(link => {
  link.addEventListener("click", () => {
    burger?.classList.remove("is-open");
    mobileNav.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
  });
});

/* ══════════════════════════════════════════════════════════
   DROPDOWN MENUS (desktop keyboard + touch support)
   ══════════════════════════════════════════════════════════ */
document.querySelectorAll(".nav-dropdown").forEach(dd => {
  const btn = dd.querySelector(".nav-link--dropdown");
  btn?.addEventListener("click", () => {
    const isOpen = dd.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", isOpen);
    // Close siblings
    document.querySelectorAll(".nav-dropdown").forEach(other => {
      if (other !== dd) {
        other.classList.remove("is-open");
        other.querySelector(".nav-link--dropdown")?.setAttribute("aria-expanded", "false");
      }
    });
  });
});
document.addEventListener("click", e => {
  if (!e.target.closest(".nav-dropdown")) {
    document.querySelectorAll(".nav-dropdown").forEach(dd => { dd.classList.remove("is-open"); dd.querySelector("button")?.setAttribute("aria-expanded", "false"); });
  }
});

/* ══════════════════════════════════════════════════════════
   ACTIVE NAV ON SCROLL
   ══════════════════════════════════════════════════════════ */


/* ══════════════════════════════════════════════════════════
   REVEAL ON SCROLL
   ══════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("is-visible");
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* ══════════════════════════════════════════════════════════
   TABS (Majors section)
   ══════════════════════════════════════════════════════════ */
document.querySelectorAll(".majors-card").forEach(card => {
  const tabs   = card.querySelectorAll(".tab-btn");
  const panels = card.querySelectorAll(".tab-panel");

  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("tab-btn--active"));
      panels.forEach(p => p.classList.remove("tab-panel--active"));
      btn.classList.add("tab-btn--active");
      const target = card.querySelector(`#${btn.dataset.target}`);
      target?.classList.add("tab-panel--active");
    });
  });
});

/* ══════════════════════════════════════════════════════════
   COOKIE NOTICE
   ══════════════════════════════════════════════════════════ */
(function initCookie() {
  const notice = document.getElementById("cookieNotice");
  const btn    = document.getElementById("cookieAccept");
  if (!notice) return;
  if (localStorage.getItem("madkhal-cookie-ok")) {
    notice.classList.add("is-hidden");
    return;
  }
  btn?.addEventListener("click", () => {
    localStorage.setItem("madkhal-cookie-ok", "1");
    notice.style.transition = "opacity .4s ease, transform .4s ease";
    notice.style.opacity    = "0";
    notice.style.transform  = "translateY(10px)";
    setTimeout(() => notice.classList.add("is-hidden"), 420);
  });
})();

/* ══════════════════════════════════════════════════════════
   BACK TO TOP
   ══════════════════════════════════════════════════════════ */
const backToTop = document.getElementById("backToTop");
window.addEventListener("scroll", () => {
  backToTop?.classList.toggle("is-visible", window.scrollY > 400);
}, { passive: true });
backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ══════════════════════════════════════════════════════════
   SMOOTH ANCHOR SCROLL
   ══════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (target) {
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
    }
  });
});

/* ══════════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  for (const render of [renderNews, renderCalendarEvents]) { try { render(); } catch (error) { console.error(error); } }
  initFeedControls();
});

/* Portal Refined — local shortcuts and command search */
(() => {
 const $ = id => document.getElementById(id);
 const dialog = $('portalCommand'), input = $('commandInput'), results = $('commandResults');
 if (!dialog || !input || !results) return;
 const items = [
 ['حساب الغيابات','./Tools/tools.html#absence-calculator','غياب حرمان'],
 ['حساب المعدل','./Tools/tools.html#gpa-calculator','GPA تراكمي'],
 ['محوّل الدرجات','./Tools/tools.html#grade-converter','درجات'],
 ['مصمم الجداول','./Tools/schedule.html','جدول'],
 ['الإيدوقيت','https://edugate.rcjy.edu.sa/jyup/init','edugate'],
 ['البلاك بورد','https://jic.blackboard.com/','blackboard'],
 ['توزيع الأسابيع','./Document/WeekCalender2026.pdf','تقويم'],
 ['صاحب · أدوات التطبيق','./WebAppPage/Tools/Tools.html','مهام محاضرات'],
 ['المستندات الرسمية','./Library/regulations.html#doc-container','لوائح'],
 ['المستندات المفيدة','./Library/regulations.html#gen-doc-container','ملفات'],
 ['الأسئلة الشائعة','./Library/regulations.html#questions-general-container','أسئلة'],
 ['الأخبار','./Updates/news.html','اخبار'],['موسوعة مدخل','./Library/regulations.html','المكتبة مراجع لوائح'],
 ['التخصصات','./Majors/depMajors.html','خطط'],['الأحداث القادمة','#calendar','مواعيد'],['دليل الكلية','./College/jic.html','JIC'] ];
 const key='portal-desktop-shortcuts-v1';
 let pins=[0,1,3,6]; try { const saved=JSON.parse(localStorage.getItem(key)); if(Array.isArray(saved)) pins=saved.filter(i=>Number.isInteger(i)&&items[i]); } catch(e){}
 let editing=false;
 function link(i){const a=document.createElement('a'); a.href=items[i][1]; a.textContent=items[i][0]; if(/^https:/.test(a.href)&&items[i][1].startsWith('https:')){a.target='_blank';a.rel='noopener';} return a;}
 function shortcuts(){const box=$('portalShortcuts');box.replaceChildren(); pins.forEach(i=>box.append(link(i))); if(!pins.length) box.textContent='ثبّت الخدمات اللي تستخدمها باستمرار.';}
 function render(){results.replaceChildren(); const q=input.value.trim().toLowerCase(); items.forEach((item,i)=>{if(!item)return;if(!item.join(' ').toLowerCase().includes(q))return;const row=document.createElement('div');row.className='command-row';row.append(link(i));const b=document.createElement('button');b.type='button';b.textContent=pins.includes(i)?'إزالة':'تثبيت';b.setAttribute('aria-pressed',String(pins.includes(i)));b.onclick=()=>{pins=pins.includes(i)?pins.filter(x=>x!==i):[...pins,i];try{localStorage.setItem(key,JSON.stringify(pins));}catch(e){} shortcuts();render();};row.append(b);results.append(row);});if(!results.children.length)results.textContent='لا توجد نتائج.';}
 function open(mode=false){editing=mode;$('commandTitle').textContent=editing?'تخصيص الاختصارات':'البحث في مدخل';input.value='';render();if(!dialog.open)dialog.showModal();input.focus();}
 $('portalSearch').onclick=()=>open(); if($('heroSearch')) $('heroSearch').onclick=()=>open();$('editShortcuts').onclick=()=>open(true);$('closeCommand').onclick=()=>dialog.close();input.oninput=render;input.onkeydown=e=>{if(e.key==='Enter'&&!editing){const a=results.querySelector('a');if(a){e.preventDefault();a.click();dialog.close();}}};results.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close();});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});shortcuts();
 $('portalDate').textContent=new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Riyadh'}).format(new Date());
 // Read only: reuse existing companion data on the same origin, never migrate or overwrite.
 try {const state=JSON.parse(localStorage.getItem('madkhal-rafiq-v1'));if(state&&Array.isArray(state.entries)){const box=$('portalCompanion');box.hidden=false;box.textContent='صاحب · '+state.entries.length+' مهمة وملاحظة محفوظة على هذا الجهاز';}}catch(e){}
})();

/* Portal 03: restrained pointer motion and one-time viewport entrance. */
(() => {
  const hero = document.querySelector('.hero__inner');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (hero && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      if (motion.matches) return;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--art-x', ((e.clientX-r.left)/r.width-.5)*22+'px');
      hero.style.setProperty('--art-y', ((e.clientY-r.top)/r.height-.5)*15+'px');
    }, {passive:true});
    hero.addEventListener('pointerleave', () => {hero.style.removeProperty('--art-x');hero.style.removeProperty('--art-y');});
  }
  if ('IntersectionObserver' in window && !motion.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) {e.target.classList.add('portal-enter');observer.unobserve(e.target);}
    }), {threshold:.12});
    document.querySelectorAll('.section-header,.tools-grid,.home-reference-grid,.majors-grid,.survey-banner,.daily-board .slider-wrapper').forEach(el=>observer.observe(el));
  }
})();

// Close navigation on Escape and return focus to its trigger.
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  document.querySelectorAll('.nav-dropdown.is-open').forEach(dd => { dd.classList.remove('is-open'); const b=dd.querySelector('button'); b.setAttribute('aria-expanded','false'); b.focus(); });
  if(burger?.classList.contains('is-open')) { burger.click(); burger.focus(); }
});

function initFeedControls() {
  document.querySelectorAll('[data-feed]').forEach(group => {
    const track = document.getElementById(group.dataset.feed);
    const prev = group.querySelector('[data-prev]'), next = group.querySelector('[data-next]');
    const cards = () => Array.from(track.querySelectorAll('.card-horizontal'));
    function update() {
      const max = track.scrollWidth-track.clientWidth;
      prev.disabled = Math.abs(track.scrollLeft) < 3;
      next.disabled = Math.abs(track.scrollLeft) >= max-3;
      group.hidden = cards().length < 2 || max < 3;
    }
    function move(delta) { if(cards().length) track.scrollBy({left: -delta * (cards()[0].getBoundingClientRect().width+12), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); }
    prev.onclick = () => move(-1); next.onclick = () => move(1);
    track.addEventListener('scroll', update, {passive:true}); window.addEventListener('resize',update); track.addEventListener('feedchange',update); update();
  });
}

/* Home preview: pointer-responsive highlights, no motion on touch or reduced-motion. */
if(matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)').matches){
 document.querySelectorAll('.motion-surface,.tool-feature,.hero__inner').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--spot-x',`${e.clientX-r.left}px`);el.style.setProperty('--spot-y',`${e.clientY-r.top}px`);},{passive:true});
  el.addEventListener('pointerleave',()=>{el.style.removeProperty('--spot-x');el.style.removeProperty('--spot-y');});
 });
}

})();
} else {
/* Shared interior search and fallback controls for the 404 page. */
(()=>{
const header=document.getElementById('header'); if(!header)return;
const base=new URL(header.querySelector('.header__logo').getAttribute('href'),document.baseURI);
const items=[['الرئيسية','index.html'],['حاسبة المعدل','Tools/tools.html'],['حاسبة الغيابات','Tools/tools.html#abs'],['تحويل الدرجة','Tools/tools.html#conv'],['مصمم الجداول','Tools/schedule.html'],['موسوعة مدخل','Library/regulations.html'],['المستندات الرسمية','Library/regulations.html#doc-container'],['الأدلة الطلابية','Library/regulations.html#gen-doc-container'],['الأسئلة الشائعة','Library/regulations.html#questions-general-container'],['خريطة الموقع','Library/webMap.html'],['دبلوم الكلية','Majors/depMajors.html'],['البكالوريوس','Majors/bMajors.html'],['معهد الجبيل التقني','Majors/JTImajors.html'],['الأخبار','Updates/news.html'],['كلية الجبيل الصناعية','College/jic.html'],['تطبيق مدخل','WebAppPage/index.html']];
// The 404 page has no page-specific script. All other pages retain existing theme/menu handlers.
if(document.querySelector('.error-workspace') || document.body.classList.contains('portal-v10')){
 const theme=document.getElementById('themeToggle'),icon=document.getElementById('themeIcon'),burger=document.getElementById('burger'),menu=document.getElementById('mobileNav');
 const apply=()=>{icon.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';};apply();
 theme.addEventListener('click',()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('madkhal-theme',t)}catch(_){}apply()});
 burger.addEventListener('click',()=>{const open=burger.classList.toggle('is-open');menu.classList.toggle('is-open',open);burger.setAttribute('aria-expanded',String(open))});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{burger.classList.remove('is-open');menu.classList.remove('is-open');burger.setAttribute('aria-expanded','false')}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){burger.classList.remove('is-open');menu.classList.remove('is-open');burger.setAttribute('aria-expanded','false')}if(e.shiftKey&&e.key.toLowerCase()==='d'&&!e.target.matches('input,textarea,select'))theme.click()});
}
const dialog=document.createElement('dialog');dialog.className='shell-search';dialog.setAttribute('aria-label','البحث في مدخل');dialog.innerHTML='<div class="shell-search-head"><strong>البحث في مدخل</strong><button type="button" aria-label="إغلاق">×</button></div><input type="search" placeholder="ابحث عن أداة أو خدمة…" aria-label="بحث"/><div class="shell-search-results"></div>';document.body.append(dialog);
const input=dialog.querySelector('input'),results=dialog.querySelector('.shell-search-results');
function render(){results.replaceChildren();const q=input.value.trim().toLowerCase();for(const [label,url] of items){if(!label.toLowerCase().includes(q))continue;const a=document.createElement('a');a.href=new URL(url,base);a.textContent=label+' ←';results.append(a)}if(!results.children.length)results.textContent='لا توجد نتائج.'}
function open(){input.value='';render();if(!dialog.open)dialog.showModal();input.focus()}
header.querySelector('#portalSearch')?.addEventListener('click',open);dialog.querySelector('button').onclick=()=>dialog.close();input.oninput=render;input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('a')?.click()};dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
})();

}
