/* Website news: shared Google Sheets feed + application Markdown formatter. */
(()=>{
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const DEFAULT_LINK_LABEL = 'اضغط للتفاصيل';
  const linkRegex = /\[([^\]\n]*)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<]+)/g;

  function safeUrl(raw) {
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch (_) { return null; }
  }

  function formatBold(text) {
    return escapeHTML(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function inline(raw) {
    const source = String(raw);
    const output = [];
    let index = 0;
    linkRegex.lastIndex = 0;
    for (const match of source.matchAll(linkRegex)) {
      const start = match.index;
      output.push(formatBold(source.slice(index, start)));
      const markdown = match[2] !== undefined;
      const linkText = markdown ? match[1].trim() : '';
      let rawUrl = markdown ? match[2] : match[3];
      let trailing = '';
      if (!markdown) {
        // Preserve punctuation following standalone URLs.
        const cleaned = rawUrl.replace(/[.,،؛!?؟]+$/, '');
        trailing = rawUrl.slice(cleaned.length);
        rawUrl = cleaned;
      }
      const url = safeUrl(rawUrl);
      if (url) {
        output.push(`<a class="inline-action-btn madkhal-link-button" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span> ${formatBold(linkText || DEFAULT_LINK_LABEL)}</a>${escapeHTML(trailing)}`);
      } else {
        output.push(formatBold(match[0]));
      }
      index = start + match[0].length;
    }
    output.push(formatBold(source.slice(index)));
    return output.join('');
  }

  function formatArticle(value) {
    const lines = String(value ?? '').replace(/\r\n?/g, '\n').split('\n');
    const result = [];
    let paragraph = [], list = [], listType = null;
    const flushParagraph = () => {
      if (paragraph.length) {
        result.push(`<p>${paragraph.map(inline).join('<br>')}</p>`);
        paragraph = [];
      }
    };
    const flushList = () => {
      if (list.length) {
        result.push(`<${listType}>${list.map(item => `<li>${inline(item)}</li>`).join('')}</${listType}>`);
        list = [];
        listType = null;
      }
    };
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) { flushParagraph(); flushList(); continue; }
      const heading = trimmed.match(/^(#{2,3})\s+(.+)$/);
      const bullet = trimmed.match(/^[-*]\s+(.+)$/);
      const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/);
      if (heading) {
        flushParagraph(); flushList();
        result.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`);
      } else if (bullet || numbered) {
        flushParagraph();
        const type = bullet ? 'ul' : 'ol';
        if (listType && listType !== type) flushList();
        listType = type;
        list.push((bullet || numbered)[1]);
      } else {
        flushList(); paragraph.push(trimmed);
      }
    }
    flushParagraph(); flushList();
    return result.join('\n');
  }


const esc=v=>escapeHTML(v??'');
const grid=document.getElementById('newsGrid'),container=document.getElementById('articleContainer');
let data=[],active='all',loading=false;
const urlFor=a=>`article.html?id=${encodeURIComponent(a.id)}&idx=${encodeURIComponent(a.index)}`;
const date=v=>{const d=new Date(v);return v&&!isNaN(d)?d.toLocaleDateString('ar-SA-u-ca-gregory',{year:'numeric',month:'long',day:'numeric'}):v||''};
const snippet=v=>String(v??'').replace(/\[([^\]]*)\]\(https?:\/\/[^\s)]+\)/g,'$1').replace(/https?:\/\/[^\s]+/g,'').replace(/(^|\n)#{1,6}\s*/g,' ').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
function cover(a,cls='news-cover'){const url=safeUrl(a.cover);return `<div class="${cls}">${url?`<img src="${esc(url)}" alt="${esc(a.title)}" loading="lazy" decoding="async">`:''}<span class="cover-fallback" ${url?'hidden':''}>مدخل <small>الأخبار</small></span></div>`;}
function setupImages(root){root.querySelectorAll('img').forEach(img=>{const fail=()=>{img.hidden=true;img.parentElement.querySelector('.cover-fallback')?.removeAttribute('hidden');if(img.parentElement.matches('button'))img.parentElement.disabled=true;};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();});}
function state(root,msg,retry){root.innerHTML=`<div class="v10-panel feed-message"><p>${esc(msg)}</p>${retry?'<button type="button" class="v10-btn subtle retry-news">إعادة المحاولة</button>':''}</div>`;root.querySelector('.retry-news')?.addEventListener('click',load);}
function renderGrid(){const q=document.getElementById('searchInput').value.trim().toLowerCase();const list=data.filter(a=>(active==='all'||(a.tag||'خبر')===active)&&`${a.title} ${a.author} ${a.body} ${a.tag}`.toLowerCase().includes(q));document.getElementById('resultsMeta').textContent=`${list.length} من ${data.length} خبر`;document.getElementById('tagFilters').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tag===active)));if(!list.length){state(grid,data.length?'ما لقينا أخبار تطابق بحثك.':'لا توجد أخبار حالياً.',false);return;}
 grid.innerHTML=list.map((a,i)=>{const excerpt=snippet(a.body),featured=i===0&&!q&&active==='all';return `<a href="${urlFor(a)}" class="news-entry${featured?' lead-news':''}">${cover(a)}<div class="news-copy"><div class="news-meta"><span class="news-tag">${esc(a.tag||'خبر')}</span><span>${esc(date(a.date))}</span></div><h3>${esc(a.title)}</h3>${excerpt?`<p class="news-excerpt">${esc(excerpt.slice(0,featured?220:115))}${excerpt.length>(featured?220:115)?'…':''}</p>`:''}<div class="news-bottom"><span>${esc(a.author)}</span><strong>اقرأ الخبر ←</strong></div></div></a>`}).join('');setupImages(grid);}
function initFilters(){const filters=document.getElementById('tagFilters');filters.replaceChildren();for(const t of ['all',...new Set(data.map(a=>a.tag||'خبر'))]){const b=document.createElement('button');b.type='button';b.dataset.tag=t;b.textContent=t==='all'?'الكل':t;filters.append(b)}if(![...filters.children].some(b=>b.dataset.tag===active))active='all';}
function articleNav(a,label){return a?`<a href="${urlFor(a)}"><small>${label}</small><strong>${esc(a.title)}</strong></a>`:'';}
function renderArticle(a){document.title=`${a.title} | مدخل`;const i=data.indexOf(a),body=formatArticle(a.body),image=safeUrl(a.cover);container.innerHTML=`<article class="article-sheet v10-panel"><header class="article-heading"><div class="news-meta"><span class="news-tag">${esc(a.tag||'خبر')}</span><span>${esc(date(a.date))}</span></div><h1>${esc(a.title)}</h1><div class="article-byline"><span class="article-avatar" aria-hidden="true">${esc((a.author||'م').trim().charAt(0))}</span><span><strong>${esc(a.author||'مدخل')}</strong><small>منصة مدخل</small></span><button type="button" class="v10-btn subtle share-article">مشاركة الخبر ↗</button></div><p class="share-status" role="status" hidden></p>${PortalNews.isCached()?'<p class="cache-message">نسخة محفوظة من الخبر · تعذّر الاتصال.</p>':''}</header>${image?`<figure class="article-figure"><button type="button" class="poster-button" aria-label="تكبير صورة الخبر"><img src="${esc(image)}" alt="${esc(a.title)}"><span class="cover-fallback" hidden>تعذر تحميل الصورة</span></button><figcaption>اضغط على الصورة لعرضها بالحجم الكامل</figcaption></figure>`:''}<div class="article-body">${body||'<p>لا يوجد نص إضافي لهذا الخبر.</p>'}</div></article><nav class="article-nav" aria-label="التنقل بين الأخبار">${articleNav(data[i-1],'→ الخبر الأحدث')}${articleNav(data[i+1],'الخبر الأقدم ←')}</nav><a class="club-promo" href="../WebAppPage/index.html"><span>أخبار الأندية أول بأول</span><small>تابعها في تطبيق مدخل ↗</small></a>`;
 setupImages(container);const poster=container.querySelector('.poster-button');if(poster)poster.addEventListener('click',()=>showImage(image,a.title));container.querySelector('.share-article').addEventListener('click',()=>shareArticle(a));}
let imageDialog;
function showImage(url,title){if(!imageDialog){imageDialog=document.createElement('dialog');imageDialog.className='image-dialog';imageDialog.setAttribute('aria-label','صورة الخبر');imageDialog.innerHTML='<button type="button" aria-label="إغلاق الصورة">×</button><img alt="">';document.body.append(imageDialog);imageDialog.querySelector('button').onclick=()=>imageDialog.close();imageDialog.addEventListener('click',e=>{if(e.target===imageDialog)imageDialog.close()});}const img=imageDialog.querySelector('img');img.src=url;img.alt=title;imageDialog.showModal();}
async function shareArticle(a){const status=container.querySelector('.share-status');try{if(navigator.share){await navigator.share({title:a.title,url:location.href});return;}if(navigator.clipboard){await navigator.clipboard.writeText(location.href);status.textContent='تم نسخ رابط الخبر.';}else throw Error('Clipboard unavailable');}catch(e){if(e.name==='AbortError')return;status.textContent='انسخ رابط الخبر من شريط العنوان.';}status.hidden=false;}
async function load(){if(loading)return;loading=true;const root=grid||container;root.setAttribute('aria-busy','true');if(grid){document.getElementById('newsStatus').hidden=true;document.getElementById('resultsMeta').textContent='';}state(root,'جاري تحميل الأخبار…',false);try{const items=await PortalNews.fetch();if(!Array.isArray(items)){state(root,'تعذّر الاتصال بمصدر الأخبار. تأكد من الاتصال وحاول مرة ثانية.',true);return;}data=items;if(grid){initFilters();const status=document.getElementById('newsStatus');status.textContent='آخر أخبار محفوظة · تعذّر الاتصال.';status.hidden=!PortalNews.isCached();renderGrid();}else{const params=new URLSearchParams(location.search),id=params.get('id'),idx=params.get('idx');const a=data.find(x=>x.id===id)||(!id&&idx!==null?data.find(x=>String(x.index)===idx):null);if(!a){state(root,'الخبر غير موجود. ربما تغيّر الرابط أو تم حذفه.',false);return;}renderArticle(a);}}catch(e){console.error('News display failed',e);state(root,'تعذّر عرض الأخبار. حاول مرة ثانية.',true);}finally{loading=false;root.setAttribute('aria-busy','false');}}
if(grid){document.getElementById('searchInput').addEventListener('input',()=>{if(!loading&&data.length)renderGrid()});document.getElementById('tagFilters').addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(b){active=b.dataset.tag;renderGrid()}});}
if(grid||container)load();
})();
