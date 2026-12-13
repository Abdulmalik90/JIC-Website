/* Portal PWA — Editorial feed. Uses the same PortalNews data layer as the website. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const newsGrid = document.getElementById('newsGrid');
  const searchInput = document.getElementById('general-search');
  const filters = document.getElementById('tagFilters');
  let allArticles = [];
  let activeTag = 'all';

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const formatDate = value => {
    const date = new Date(value);
    return value && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('ar-SA-u-ca-gregory', { year:'numeric', month:'short', day:'numeric' }) : String(value || '');
  };
  const summary = value => (window.PortalArticleFormatter?.plainText(value) || '').slice(0, 115);
  const readingLabel = value => { const n = window.PortalArticleFormatter?.readingMinutes(value) || 1; return n === 1 ? 'دقيقة قراءة' : n === 2 ? 'دقيقتان قراءة' : n >= 3 && n <= 10 ? `${n} دقائق قراءة` : `${n} دقيقة قراءة`; };
  const articleUrl = article => `article.html?id=${encodeURIComponent(article.id)}&idx=${encodeURIComponent(article.index)}`;

  function renderFilters() {
    if (!filters) return;
    const tags = [...new Set(allArticles.map(article => String(article.tag || '').trim()).filter(Boolean))];
    const options = ['all', ...tags];
    if (!options.includes(activeTag)) activeTag = 'all';
    filters.replaceChildren();
    options.forEach(tag => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'app-blog-filter';
      button.dataset.tag = tag;
      button.textContent = tag === 'all' ? 'الكل' : tag;
      button.setAttribute('aria-pressed', String(activeTag === tag));
      filters.append(button);
    });
  }

  function renderNews() {
    if (!newsGrid) return;
    const query = (searchInput?.value || '').trim().toLocaleLowerCase('ar');
    const filtered = allArticles.filter(article => {
      const matchesTag = activeTag === 'all' || String(article.tag || '') === activeTag;
      const haystack = `${article.title} ${article.body} ${article.author} ${article.tag}`.toLocaleLowerCase('ar');
      return matchesTag && haystack.includes(query);
    });
    newsGrid.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'blog-empty-state';
      empty.textContent = allArticles.length ? 'ما لقينا مقالات تطابق بحثك.' : 'ما فيه مقالات منشورة حالياً.';
      newsGrid.append(empty);
      return;
    }

    filtered.forEach(article => {
      const card = document.createElement('a');
      card.className = 'blog-card';
      card.href = articleUrl(article);

      const imageWrap = document.createElement('div');
      imageWrap.className = 'blog-img-wrapper';
      const badge = document.createElement('span');
      badge.className = 'blog-category-badge';
      badge.textContent = article.tag || 'مقالات';
      imageWrap.append(badge);
      const imageUrl = window.PortalArticleFormatter?.safeUrl(article.cover) || '';
      if (imageUrl) {
        const image = document.createElement('img');
        image.src = imageUrl;
        image.alt = article.title || 'غلاف المقالة';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => image.remove(), { once:true });
        imageWrap.append(image);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'blog-cover-placeholder';
        placeholder.textContent = 'مدونة مدخل';
        imageWrap.append(placeholder);
      }

      const content = document.createElement('div');
      content.className = 'blog-content';
      const date = document.createElement('div');
      date.className = 'blog-date';
      date.textContent = `${formatDate(article.date)} · ${readingLabel(article.body)}`;
      const title = document.createElement('h3');
      title.className = 'blog-title';
      title.textContent = article.title || 'بدون عنوان';
      const excerpt = document.createElement('p');
      excerpt.className = 'blog-excerpt';
      excerpt.textContent = summary(article.body);
      const author = document.createElement('small');
      author.className = 'blog-author';
      author.textContent = article.author || 'مدخل';
      content.append(date, title, excerpt, author);
      card.append(imageWrap, content);
      newsGrid.append(card);
    });
  }

  async function loadNews() {
    if (!newsGrid) return;
    newsGrid.innerHTML = '<div class="loading-spinner">جاري تحميل المدونة…</div>';
    try {
      if (!window.PortalNews?.fetch) throw new Error('PortalNews data layer is unavailable');
      const data = await window.PortalNews.fetch();
      if (!Array.isArray(data)) throw new Error('Unable to load published feed');
      allArticles = data;
      renderFilters();
      renderNews();
      if (window.PortalNews.isCached()) {
        const note = document.createElement('p');
        note.className = 'blog-cache-note';
        note.textContent = 'تعذّر الاتصال · تعرض آخر نسخة محفوظة.';
        newsGrid.prepend(note);
      }
    } catch (error) {
      console.error('PWA blog feed failed:', error);
      newsGrid.innerHTML = '<p class="blog-empty-state">تعذّر تحميل المدونة. تحقق من الاتصال وحاول مرة ثانية.</p>';
    }
  }

  searchInput?.addEventListener('input', () => {
    const offersGrid = document.getElementById('offersGrid');
    if (offersGrid && offersGrid.style.display !== 'none') {
      const term = searchInput.value.trim().toLocaleLowerCase('ar');
      [...offersGrid.children].forEach(card => { card.style.display = !term || card.textContent.toLocaleLowerCase('ar').includes(term) ? '' : 'none'; });
    } else renderNews();
  });
  filters?.addEventListener('click', event => {
    const button = event.target.closest('[data-tag]');
    if (!button) return;
    activeTag = button.dataset.tag;
    renderFilters();
    renderNews();
  });
  loadNews();
});

// Keep the existing offers tab and search behavior.
function switchSection(sectionId, btnElement) {
  document.querySelectorAll('.switch-btn').forEach(btn => btn.classList.remove('active'));
  btnElement.classList.add('active');
  const newsGrid = document.getElementById('newsGrid');
  const offersGrid = document.getElementById('offersGrid');
  if (newsGrid) newsGrid.style.display = sectionId === 'news' ? 'grid' : 'none';
  if (offersGrid) offersGrid.style.display = sectionId === 'offers' ? 'grid' : 'none';
  const target = document.getElementById(sectionId + 'Grid');
  const tagFilters = document.getElementById('tagFilters');
  if (tagFilters) tagFilters.hidden = sectionId !== 'news';
  const search = document.querySelector('.modern-search-container');
  if (search) search.hidden = sectionId !== 'news';
  target?.classList.remove('fade-in');
  if (target) { void target.offsetWidth; target.classList.add('fade-in'); }
}

function filterContent() {
  const input = document.getElementById('general-search');
  if (!input) return;
  input.dispatchEvent(new Event('input', { bubbles:true }));
}
