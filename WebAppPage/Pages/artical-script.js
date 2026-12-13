/* Portal PWA — article reader using the shared Google Sheets feed and formatter. */
document.addEventListener('DOMContentLoaded', async () => {
  'use strict';
  const root = document.getElementById('articleContent');
  if (!root) return;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const idx = params.get('idx');
  const formatter = window.PortalArticleFormatter;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const dateText = value => {
    const date = new Date(value);
    return value && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('ar-SA-u-ca-gregory', { weekday:'long', year:'numeric', month:'long', day:'numeric' }) : String(value || '');
  };
  const articleUrl = article => `article.html?id=${encodeURIComponent(article.id)}&idx=${encodeURIComponent(article.index)}`;
  const summary = body => (formatter?.plainText(body) || '').slice(0, 165);
  const readingLabel = body => { const n = formatter?.readingMinutes(body) || 1; return n === 1 ? 'دقيقة قراءة' : n === 2 ? 'دقيقتان قراءة' : n >= 3 && n <= 10 ? `${n} دقائق قراءة` : `${n} دقيقة قراءة`; };

  function meta(name, content, property = false) {
    if (!content) return;
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    let node = document.head.querySelector(selector);
    if (!node) { node = document.createElement('meta'); node.setAttribute(property ? 'property' : 'name', name); document.head.append(node); }
    node.content = content;
  }

  function showError(message) {
    root.innerHTML = `<div class="blog-empty-state"><h2>عذراً</h2><p>${esc(message)}</p><a href="news.html">العودة للمدونة</a></div>`;
  }

  function sourcesMarkup(value) {
    const sources = formatter?.parseSources(value) || [];
    if (!sources.length) return '';
    return `<section class="article-sources" aria-labelledby="appSourcesTitle"><h2 id="appSourcesTitle">المصادر</h2><ul>${sources.map(source => `<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span>${esc(source.label)}</a></li>`).join('')}</ul></section>`;
  }

  function updateSEO(article, cover) {
    const description = summary(article.body) || article.title;
    const canonical = `${location.origin}${location.pathname}?id=${encodeURIComponent(article.id)}`;
    document.title = `${article.title} | مدونة مدخل`;
    meta('description', description);
    meta('og:type', 'article', true);
    meta('og:title', article.title, true);
    meta('og:description', description, true);
    meta('og:url', canonical, true);
    if (cover) meta('og:image', cover, true);
    meta('twitter:card', cover ? 'summary_large_image' : 'summary');
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.append(link); }
    link.href = canonical;
    document.getElementById('appArticleSchema')?.remove();
    const schema = document.createElement('script');
    schema.id = 'appArticleSchema'; schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({ '@context':'https://schema.org', '@type':'BlogPosting', headline:article.title, description, image:cover ? [cover] : undefined, datePublished:article.date && !Number.isNaN(new Date(article.date).getTime()) ? new Date(article.date).toISOString() : undefined, author:{ '@type':'Person', name:article.author || 'مدخل' }, publisher:{ '@type':'Organization', name:'مدخل', url:'https://juportal.online/' }, mainEntityOfPage:canonical });
    document.head.append(schema);
  }

  function bindReader(article) {
    const progress = document.getElementById('appReadingProgress');
    let frame = 0;
    const update = () => {
      frame = 0;
      const body = root.querySelector('.article-body');
      if (!body || !progress) return;
      const rect = body.getBoundingClientRect();
      const total = body.offsetHeight - innerHeight * .55;
      const passed = Math.max(0, Math.min(total, -rect.top + innerHeight * .35));
      const percent = total > 0 ? Math.round(passed / total * 100) : 100;
      progress.style.width = `${percent}%`;
      progress.parentElement?.setAttribute('aria-valuenow', String(percent));
    };
    const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', requestUpdate, { passive:true });
    addEventListener('resize', requestUpdate, { passive:true });
    update();

    root.querySelectorAll('[data-preview-image]').forEach(button => button.addEventListener('click', () => {
      formatter.previewImage(button.dataset.previewImage, button.querySelector('img')?.alt || '');
    }));
    root.querySelectorAll('.article-body img').forEach(img => img.addEventListener('error', () => img.closest('figure')?.remove(), { once:true }));
    root.querySelector('.app-article-share')?.addEventListener('click', async () => {
      const status = root.querySelector('.app-share-status');
      try {
        if (navigator.share) await navigator.share({ title:article.title, text:`${article.title} | مدونة مدخل`, url:location.href });
        else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(location.href); status.textContent = 'تم نسخ رابط المقالة.'; status.hidden = false; }
        else { status.textContent = 'انسخ رابط المقالة من شريط العنوان.'; status.hidden = false; }
      } catch (error) { if (error?.name !== 'AbortError') { status.textContent = 'تعذرت المشاركة. انسخ الرابط من شريط العنوان.'; status.hidden = false; } }
    });
  }

  try {
    if (!id && idx === null) { showError('ما وصلنا رابط المقالة.'); return; }
    if (!window.PortalNews?.fetch) throw new Error('PortalNews data layer unavailable');
    const articles = await window.PortalNews.fetch();
    if (!Array.isArray(articles)) throw new Error('Unable to load feed');
    const article = articles.find(item => String(item.id) === String(id)) || (idx !== null ? articles.find(item => String(item.index) === String(idx)) : null);
    if (!article) { showError('المقالة غير موجودة أو ربما تم حذفها.'); return; }

    const cover = formatter?.safeUrl(article.cover) || '';
    const body = formatter?.format(article.body) || '';
    let related = articles.filter(item => item.id !== article.id && article.tag && item.tag === article.tag);
    if (related.length < 3) related = related.concat(articles.filter(item => item.id !== article.id && !related.some(match => match.id === item.id)));
    related = related.slice(0, 3);
    updateSEO(article, cover);

    root.innerHTML = `
      <div class="app-reading-progress" role="progressbar" aria-label="تقدم القراءة" aria-valuemin="0" aria-valuemax="100"><span id="appReadingProgress"></span></div>
      <article class="app-article-sheet">
        <header class="app-article-heading"><div class="article-meta"><span class="article-badge">${esc(article.tag || 'مقالات')}</span><span>${esc(dateText(article.date))}</span><span>◷ ${readingLabel(article.body)}</span></div>
          <h1>${esc(article.title)}</h1><div class="app-article-byline"><button type="button" class="app-article-share editorial-share" aria-label="مشاركة المقالة" title="مشاركة المقالة"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/></svg></button></div><p class="app-share-status" role="status" hidden></p>
        </header>
        ${cover ? `<figure class="app-article-cover"><button type="button" data-preview-image="${esc(cover)}"><img src="${esc(cover)}" alt="${esc(article.title)}"></button></figure>` : ''}
        <div class="article-body">${body || '<p>لا يوجد محتوى لهذه المقالة حالياً.</p>'}</div>
        ${sourcesMarkup(article.sources)}
        <footer class="editorial-author"><span>دوّن بواسطة <strong>${esc(article.author || 'مدخل')}</strong></span></footer>
      </article>
      ${related.length ? `<section class="app-related-articles"><h2>قد يهمك أيضاً</h2>${related.map(item => `<a href="${articleUrl(item)}"><small>${esc(item.tag || 'مقالات')}</small><strong>${esc(item.title)}</strong><span>${readingLabel(item.body)} ↗</span></a>`).join('')}</section>` : ''}
    `;
    bindReader(article);
  } catch (error) {
    console.error('PWA article load failed:', error);
    showError('تعذّر تحميل المقالة حالياً. تأكد من اتصالك بالإنترنت وحاول مرة ثانية.');
  }
});
