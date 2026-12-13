/* Portal Editorial — website listing and article reader. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const formatter = window.PortalArticleFormatter;
  const grid = document.getElementById('newsGrid');
  const container = document.getElementById('articleContainer');
  let articles = [];
  let activeTag = 'all';
  let loading = false;
  let progressFrame = 0;

  const safeUrl = value => formatter?.safeUrl(value) || '';
  const dateText = value => {
    const d = new Date(value);
    return value && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString('ar-SA-u-ca-gregory', { year:'numeric', month:'long', day:'numeric' })
      : String(value || '');
  };
  const urlFor = article => `article.html?id=${encodeURIComponent(article.id)}&idx=${encodeURIComponent(article.index)}`;
  const summaryFor = body => (formatter?.plainText(body) || '').slice(0, 165);
  const readingLabel = value => { const n = formatter.readingMinutes(value); return n === 1 ? 'دقيقة قراءة' : n === 2 ? 'دقيقتان قراءة' : n >= 3 && n <= 10 ? `${n} دقائق قراءة` : `${n} دقيقة قراءة`; };

  function setMeta(name, content, property = false) {
    if (!content) return;
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    let node = document.head.querySelector(selector);
    if (!node) { node = document.createElement('meta'); node.setAttribute(property ? 'property' : 'name', name); document.head.append(node); }
    node.content = content;
  }

  function updateArticleSEO(article, image) {
    const description = summaryFor(article.body) || article.title;
    const canonical = `${location.origin}${location.pathname}?id=${encodeURIComponent(article.id)}`;
    document.title = `${article.title} | مدونة مدخل`;
    setMeta('description', description);
    setMeta('og:type', 'article', true);
    setMeta('og:site_name', 'مدخل', true);
    setMeta('og:title', article.title, true);
    setMeta('og:description', description, true);
    setMeta('og:url', canonical, true);
    if (image) setMeta('og:image', image, true);
    setMeta('twitter:card', image ? 'summary_large_image' : 'summary');
    setMeta('twitter:title', article.title);
    setMeta('twitter:description', description);
    if (article.date) setMeta('article:published_time', article.date, true);
    let canonicalNode = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalNode) { canonicalNode = document.createElement('link'); canonicalNode.rel = 'canonical'; document.head.append(canonicalNode); }
    canonicalNode.href = canonical;

    const oldSchema = document.getElementById('article-structured-data');
    oldSchema?.remove();
    const schema = document.createElement('script');
    schema.id = 'article-structured-data';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BlogPosting',
      headline: article.title, description,
      image: image ? [image] : undefined,
      datePublished: article.date && !Number.isNaN(new Date(article.date).getTime()) ? new Date(article.date).toISOString() : undefined,
      author: { '@type':'Person', name: article.author || 'مدخل' },
      publisher: { '@type':'Organization', name:'مدخل', url:'https://juportal.online/' },
      mainEntityOfPage: canonical
    });
    document.head.append(schema);
  }

  function showState(root, message, retry = false) {
    root.innerHTML = `<div class="v10-panel feed-message"><p>${esc(message)}</p>${retry ? '<button type="button" class="v10-btn subtle retry-news">إعادة المحاولة</button>' : ''}</div>`;
    root.querySelector('.retry-news')?.addEventListener('click', load);
  }

  function renderFilters() {
    const filters = document.getElementById('tagFilters');
    if (!filters) return;
    const tags = window.PortalNews.categories(articles);
    const options = ['all', ...tags];
    if (!options.includes(activeTag)) activeTag = 'all';
    filters.replaceChildren();
    options.forEach(tag => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.tag = tag;
      button.textContent = tag === 'all' ? 'الكل' : tag;
      button.setAttribute('aria-pressed', String(activeTag === tag));
      filters.append(button);
    });
  }

  function renderGrid() {
    const query = (document.getElementById('searchInput')?.value || '').trim().toLocaleLowerCase('ar');
    const filtered = articles.filter(a => {
      const tagMatch = activeTag === 'all' || String(a.tag || '').trim() === activeTag;
      const haystack = `${a.title} ${a.author} ${a.body} ${a.tag}`.toLocaleLowerCase('ar');
      return tagMatch && haystack.includes(query);
    });
    const meta = document.getElementById('resultsMeta');
    if (meta) meta.textContent = `${filtered.length} من ${articles.length} مقالة`;
    if (!filtered.length) { showState(grid, articles.length ? 'ما لقينا مقالات تطابق بحثك.' : 'ما فيه مقالات منشورة حالياً.'); return; }

    grid.innerHTML = filtered.map((article, index) => {
      const cover = safeUrl(article.cover);
      const excerpt = summaryFor(article.body);
      const featured = index === 0 && !query && activeTag === 'all';
      return `<a href="${urlFor(article)}" class="news-entry${featured ? ' lead-news' : ''}">
        <div class="news-cover">${cover ? `<img src="${esc(cover)}" alt="${esc(article.title)}" loading="lazy" decoding="async">` : '<span class="cover-fallback">مدخل<small>مدونة مدخل</small></span>'}</div>
        <div class="news-copy"><div class="news-meta"><span class="news-tag">${esc(article.tag || 'مقالات')}</span><span>${esc(dateText(article.date))}</span></div>
        <h3>${esc(article.title)}</h3>${excerpt ? `<p class="news-excerpt">${esc(excerpt.slice(0, featured ? 220 : 125))}${excerpt.length > (featured ? 220 : 125) ? '…' : ''}</p>` : ''}
        <div class="news-bottom"><span>${esc(article.author || 'مدخل')} · ${readingLabel(article.body)}</span><strong>اقرأ المقال ←</strong></div></div></a>`;
    }).join('');
    grid.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.remove(), { once:true }));
  }

  function relatedArticles(article) {
    const category = String(article.tag || '').trim();
    let matches = articles.filter(a => a.id !== article.id && category && String(a.tag || '').trim() === category);
    if (matches.length < 3) {
      const additional = articles.filter(a => a.id !== article.id && !matches.some(m => m.id === a.id));
      matches = matches.concat(additional);
    }
    return matches.slice(0, 3);
  }

  function sourcesMarkup(value) {
    const sources = formatter.parseSources(value);
    if (!sources.length) return '';
    return `<section class="article-sources" aria-labelledby="articleSourcesTitle"><h2 id="articleSourcesTitle">المصادر</h2><ul>${sources.map(source => `<li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer"><span class="source-link-icon" aria-hidden="true">↗</span><span>${esc(source.label)}</span></a></li>`).join('')}</ul></section>`;
  }

  function relatedMarkup(article) {
    const items = relatedArticles(article);
    if (!items.length) return '';
    return `<section class="related-articles"><div class="related-heading"><h2>قد يهمك أيضاً</h2><span>من مدونة مدخل</span></div><div class="related-grid">${items.map(item => `<a href="${urlFor(item)}" class="related-card"><span>${esc(item.tag || 'مقالات')}</span><strong>${esc(item.title)}</strong><small>${readingLabel(item.body)} ↗</small></a>`).join('')}</div></section>`;
  }

  function showImage(url, alt = '') { formatter.previewImage(url, alt); }

  function setupProgress() {
    const bar = document.getElementById('readingProgressBar');
    if (!bar) return;
    const update = () => {
      progressFrame = 0;
      const article = document.querySelector('.article-body');
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = article.offsetHeight - window.innerHeight * 0.55;
      const passed = Math.max(0, Math.min(total, -rect.top + window.innerHeight * 0.35));
      const percent = total > 0 ? Math.round((passed / total) * 100) : 100;
      bar.style.width = `${percent}%`;
      bar.parentElement?.setAttribute('aria-valuenow', String(percent));
    };
    const requestUpdate = () => { if (!progressFrame) progressFrame = requestAnimationFrame(update); };
    window.addEventListener('scroll', requestUpdate, { passive:true });
    window.addEventListener('resize', requestUpdate, { passive:true });
    update();
  }

  async function shareArticle(article) {
    const status = container.querySelector('.share-status');
    const shareData = { title:article.title, text:`${article.title} | مدونة مدخل`, url:location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(location.href); status.textContent = 'تم نسخ رابط المقالة.'; status.hidden = false; }
      else { status.textContent = 'انسخ رابط المقالة من شريط العنوان.'; status.hidden = false; }
    } catch (error) {
      if (error?.name !== 'AbortError') { status.textContent = 'ما قدرنا نفتح المشاركة. تقدر تنسخ الرابط من شريط العنوان.'; status.hidden = false; }
    }
  }

  function renderArticle(article) {
    const index = articles.findIndex(a => a.id === article.id);
    const cover = safeUrl(article.cover);
    const body = formatter.format(article.body);
    const sources = sourcesMarkup(article.sources);
    const related = relatedMarkup(article);
    updateArticleSEO(article, cover);
    container.innerHTML = `
      <div class="reading-progress" role="progressbar" aria-label="تقدم القراءة" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="readingProgressBar"></span></div>
      <article class="article-sheet v10-panel">
        <header class="article-heading">
          <div class="news-meta"><span class="news-tag">${esc(article.tag || 'مقالات')}</span><span>${esc(dateText(article.date))}</span><span class="reading-time">◷ ${readingLabel(article.body)}</span></div>
          <h1>${esc(article.title)}</h1>
          <div class="article-byline"><button type="button" class="share-article editorial-share" aria-label="مشاركة المقالة" title="مشاركة المقالة"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/></svg></button></div>
          <p class="share-status" role="status" hidden></p>
          ${PortalNews.isCached() ? '<p class="cache-message">تعذّر الاتصال · تعرض الآن نسخة محفوظة.</p>' : ''}
        </header>
        ${cover ? `<figure class="article-figure"><button type="button" class="poster-button" data-preview-image="${esc(cover)}" aria-label="تكبير صورة الغلاف"><img src="${esc(cover)}" alt="${esc(article.title)}" decoding="async"><span class="cover-fallback" hidden>تعذر تحميل الصورة</span></button><figcaption>اضغط على الصورة لمعاينتها</figcaption></figure>` : ''}
        <div class="article-body">${body || '<p>لا يوجد محتوى لهذه المقالة حالياً.</p>'}</div>
        ${sources}
        <footer class="editorial-author"><span>دوّن بواسطة <strong>${esc(article.author || 'مدخل')}</strong></span></footer>
      </article>
      ${related}
      <nav class="article-nav" aria-label="التنقل بين المقالات">${index > 0 ? `<a href="${urlFor(articles[index - 1])}"><small>← المقالة الأحدث</small><strong>${esc(articles[index - 1].title)}</strong></a>` : ''}${index >= 0 && index < articles.length - 1 ? `<a href="${urlFor(articles[index + 1])}"><small>المقالة الأقدم →</small><strong>${esc(articles[index + 1].title)}</strong></a>` : ''}</nav>
      <a class="club-promo" href="../WebAppPage/index.html"><span>أخبار الأندية أول بأول</span><small>تابعها في تطبيق مدخل ↗</small></a>`;
    setupProgress();
    container.querySelectorAll('[data-preview-image]').forEach(button => button.addEventListener('click', () => showImage(button.dataset.previewImage, button.querySelector('img')?.alt || '')));
    container.querySelector('.share-article')?.addEventListener('click', () => shareArticle(article));
    container.querySelectorAll('.article-body img').forEach(img => {
      img.addEventListener('error', () => img.closest('.article-inline-image')?.remove(), { once:true });
    });
  }

  async function load() {
    if (loading || (!grid && !container)) return;
    loading = true;
    const root = grid || container;
    root.setAttribute('aria-busy', 'true');
    showState(root, 'جاري تحميل المدونة…');
    try {
      const items = await PortalNews.fetch();
      if (!Array.isArray(items)) { showState(root, 'تعذّر الاتصال بمدونة مدخل. حاول مرة ثانية.', true); return; }
      articles = items;
      if (grid) {
        renderFilters();
        const status = document.getElementById('newsStatus');
        if (status) { status.textContent = 'تعذّر الاتصال · تعرض آخر نسخة محفوظة.'; status.hidden = !PortalNews.isCached(); }
        renderGrid();
      } else {
        const params = new URLSearchParams(location.search);
        const id = params.get('id');
        const idx = params.get('idx');
        const article = articles.find(a => String(a.id) === String(id)) || (idx !== null ? articles.find(a => String(a.index) === String(idx)) : null);
        if (!article) { showState(root, 'المقالة غير موجودة. ربما تغيّر الرابط أو حُذفت.'); return; }
        renderArticle(article);
      }
    } catch (error) {
      console.error('Portal Editorial failed:', error);
      showState(root, 'تعذّر عرض محتوى المدونة. حاول مرة ثانية.', true);
    } finally {
      loading = false;
      root.setAttribute('aria-busy', 'false');
    }
  }

  if (grid) {
    const hero = document.querySelector('.blog-hero');
    if (hero && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hero.addEventListener('pointermove', event => {
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${(event.clientX-rect.left)/rect.width*100}%`);
        hero.style.setProperty('--my', `${(event.clientY-rect.top)/rect.height*100}%`);
      });
      hero.addEventListener('pointerleave', () => { hero.style.setProperty('--mx','75%'); hero.style.setProperty('--my','25%'); });
    }
    document.getElementById('searchInput')?.addEventListener('input', renderGrid);
    document.getElementById('tagFilters')?.addEventListener('click', event => {
      const button = event.target.closest('[data-tag]');
      if (!button) return;
      activeTag = button.dataset.tag;
      renderGrid();
      renderFilters();
    });
    document.title = 'مدونة مدخل | مقالات وأدلة طلابية';
  }
  if (grid || container) load();
})();
