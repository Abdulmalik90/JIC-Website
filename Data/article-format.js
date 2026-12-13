/* Portal Editorial Formatter — safe lightweight Markdown renderer shared by web and PWA. */
(function (global) {
  'use strict';

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function safeUrl(raw) {
    try {
      const url = new URL(String(raw).trim());
      return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }

  function isPostImage(raw) {
    try {
      const url = new URL(String(raw).trim());
      return url.protocol === 'https:' && url.hostname.toLowerCase() === 'i.postimg.cc' && /\.(?:webp|png|jpe?g|gif|avif)$/i.test(url.pathname);
    } catch (_) { return false; }
  }

  function decorateText(raw) {
    return escapeHTML(raw)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
      .replace(/__([^_\n]+)__/g, '<strong>$1</strong>')
      .replace(/_([^_\n]+)_/g, '<em>$1</em>');
  }

  function inline(raw) {
    const source = String(raw ?? '');
    // Match Markdown links/images and plain URLs. Image URLs are classified before
    // the generic-link rule so a Postimages direct image can never become a button.
    const linkPattern = /(!?)\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>]+)/g;
    const parts = [];
    let cursor = 0;
    for (const match of source.matchAll(linkPattern)) {
      const start = match.index;
      parts.push(decorateText(source.slice(cursor, start)));
      const isMarkdown = match[3] !== undefined;
      let rawUrl = isMarkdown ? match[3] : match[4];
      let trailing = '';
      if (!isMarkdown) {
        const clean = rawUrl.replace(/[.,،؛!?؟)\]]+$/, '');
        trailing = rawUrl.slice(clean.length);
        rawUrl = clean;
      }
      const url = safeUrl(rawUrl);
      if (url && isPostImage(url)) {
        const alt = isMarkdown ? match[2].trim() : 'صورة توضيحية داخل المقالة';
        parts.push(`<span class="article-inline-image article-inline-image-inline"><button type="button" class="article-image-trigger" data-preview-image="${escapeHTML(url)}" aria-label="تكبير الصورة"><img src="${escapeHTML(url)}" alt="${escapeHTML(alt)}" loading="lazy" decoding="async"><span class="image-zoom-hint" aria-hidden="true">⤢</span></button></span>${escapeHTML(trailing)}`);
      } else if (url && !match[1]) {
        const label = isMarkdown ? match[2].trim() : 'اضغط للتفاصيل';
        parts.push(`<a class="madkhal-link-button" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span><span>${decorateText(label)}</span></a>${escapeHTML(trailing)}`);
      } else {
        parts.push(decorateText(match[0]));
      }
      cursor = start + match[0].length;
    }
    parts.push(decorateText(source.slice(cursor)));
    return parts.join('');
  }

  function parseTableRow(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
  }

  function isTableDivider(line) {
    return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  }

  function format(value) {
    const lines = String(value ?? '').replace(/\r\n?/g, '\n').split('\n');
    const output = [];
    let paragraph = [];
    let list = [];
    let listType = '';

    const flushParagraph = () => {
      if (!paragraph.length) return;
      output.push(`<p>${paragraph.map(inline).join('<br>')}</p>`);
      paragraph = [];
    };
    const flushList = () => {
      if (!list.length) return;
      output.push(`<${listType}>${list.map(item => `<li>${inline(item)}</li>`).join('')}</${listType}>`);
      list = [];
      listType = '';
    };
    const flushAll = () => { flushParagraph(); flushList(); };

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const line = rawLine.trim();
      if (!line) { flushAll(); continue; }

      if (isPostImage(line)) {
        flushAll();
        const url = safeUrl(line);
        output.push(`<figure class="article-inline-image"><button type="button" class="article-image-trigger" data-preview-image="${escapeHTML(url)}" aria-label="تكبير الصورة"><img src="${escapeHTML(url)}" alt="صورة توضيحية داخل المقالة" loading="lazy" decoding="async"><span class="image-zoom-hint" aria-hidden="true">⤢</span></button></figure>`);
        continue;
      }

      if (i + 1 < lines.length && line.includes('|') && isTableDivider(lines[i + 1])) {
        flushAll();
        const headers = parseTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim()) {
          rows.push(parseTableRow(lines[i]));
          i++;
        }
        i--;
        output.push(`<div class="article-table-wrap"><table class="article-table"><thead><tr>${headers.map(cell => `<th>${inline(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${headers.map((_, index) => `<td>${inline(row[index] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }

      if (/^(---+|\*\*\*+|___+)$/.test(line)) {
        flushAll(); output.push('<hr class="article-divider">'); continue;
      }

      const heading = line.match(/^(#{2,3})\s+(.+)$/);
      if (heading) {
        flushAll();
        const level = heading[1].length;
        output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
        continue;
      }

      if (/^>\s?/.test(line)) {
        flushAll();
        const quote = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, '').trim());
          i++;
        }
        i--;
        output.push(`<blockquote>${quote.map(inline).join('<br>')}</blockquote>`);
        continue;
      }

      const bullet = line.match(/^[-*]\s+(.+)$/);
      const numbered = line.match(/^\d+[.)]\s+(.+)$/);
      if (bullet || numbered) {
        flushParagraph();
        const nextType = bullet ? 'ul' : 'ol';
        if (listType && listType !== nextType) flushList();
        listType = nextType;
        list.push((bullet || numbered)[1]);
        continue;
      }

      flushList();
      paragraph.push(line);
    }
    flushAll();
    return output.join('\n');
  }

  function parseSources(value) {
    const lines = String(value ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const result = [];
    for (const line of lines) {
      let label = '', rawUrl = '';
      const markdown = line.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      const separated = line.match(/^(.+?)\s*\|\s*(https?:\/\/\S+)$/);
      const bare = line.match(/^(https?:\/\/\S+)$/);
      if (markdown) { label = markdown[1].trim(); rawUrl = markdown[2]; }
      else if (separated) { label = separated[1].trim(); rawUrl = separated[2]; }
      else if (bare) {
        rawUrl = bare[1];
        try { label = new URL(rawUrl).hostname.replace(/^www\./, ''); } catch (_) { label = 'المصدر'; }
      } else continue;
      const url = safeUrl(rawUrl);
      if (url && label) result.push({ label, url });
    }
    return result;
  }

  function plainText(value) {
    return String(value ?? '')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/^>\s?/gm, '')
      .replace(/[|*_`~]/g, ' ')
      .replace(/[-]{3,}/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function readingMinutes(value) {
    const words = plainText(value).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 180));
  }

  function previewImage(url, alt = '') {
    if (!safeUrl(url)) return;
    const existing = document.getElementById('portal-photo-viewer');
    if (existing) existing.close();
    const dialog = document.createElement('dialog');
    dialog.id = 'portal-photo-viewer';
    dialog.setAttribute('aria-label', 'عارض الصور');
    dialog.innerHTML = `<div class="pv-toolbar"><button type="button" data-close aria-label="إغلاق">×</button><div class="pv-tools"><button type="button" data-minus aria-label="تصغير">−</button><button type="button" data-reset aria-label="الحجم الأصلي">100%</button><button type="button" data-plus aria-label="تكبير">+</button></div></div><div class="pv-stage" tabindex="0" aria-label="الصورة، يمكن تحريكها عند التكبير"><div class="pv-canvas"><img draggable="false" alt=""></div></div>`;
    document.body.append(dialog);
    const stage = dialog.querySelector('.pv-stage'), canvas = dialog.querySelector('.pv-canvas'), img = dialog.querySelector('img'), reset = dialog.querySelector('[data-reset]');
    let scale = 1, baseWidth = 0, baseHeight = 0, points = new Map(), pinch = null, drag = null;
    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
    function zoom(next, x = stage.clientWidth/2, y = stage.clientHeight/2) {
      if (!baseWidth) return;
      const old = scale, oldW = canvas.offsetWidth, oldH = canvas.offsetHeight;
      const fx = (stage.scrollLeft + x - (oldW-baseWidth*old)/2)/(baseWidth*old);
      const fy = (stage.scrollTop + y - (oldH-baseHeight*old)/2)/(baseHeight*old);
      scale = clamp(next, 1, 5);
      img.style.width = `${baseWidth*scale}px`; img.style.height = `${baseHeight*scale}px`;
      canvas.style.width = `${Math.max(stage.clientWidth,baseWidth*scale)}px`;
      canvas.style.height = `${Math.max(stage.clientHeight,baseHeight*scale)}px`;
      stage.scrollLeft = fx*baseWidth*scale + (canvas.offsetWidth-baseWidth*scale)/2-x;
      stage.scrollTop = fy*baseHeight*scale + (canvas.offsetHeight-baseHeight*scale)/2-y;
      reset.textContent = `${Math.round(scale*100)}%`;
      stage.classList.toggle('zoomed',scale>1);
      dialog.querySelector('[data-minus]').disabled = scale<=1;
      dialog.querySelector('[data-plus]').disabled = scale>=5;
    }
    function fit() {
      if (!img.naturalWidth) return;
      const ratio = Math.min(stage.clientWidth/img.naturalWidth,stage.clientHeight/img.naturalHeight,1);
      baseWidth = Math.max(1,img.naturalWidth*ratio); baseHeight = Math.max(1,img.naturalHeight*ratio);
      zoom(1);
    }
    const onResize = () => fit();
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    dialog.querySelector('[data-plus]').onclick = () => zoom(scale*1.35);
    dialog.querySelector('[data-minus]').onclick = () => zoom(scale/1.35);
    reset.onclick = () => zoom(1);
    stage.addEventListener('wheel',e=>{e.preventDefault(); const b=stage.getBoundingClientRect();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-b.left,e.clientY-b.top);},{passive:false});
    stage.addEventListener('dblclick',e=>{const b=stage.getBoundingClientRect();zoom(scale>1?1:2.5,e.clientX-b.left,e.clientY-b.top);});
    stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1) drag={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop};if(points.size===2){const [a,b]=points.values();pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),scale};drag=null;}});
    stage.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&pinch){const [a,b]=points.values(), rect=stage.getBoundingClientRect();zoom(pinch.scale*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.distance),(a.x+b.x)/2-rect.left,(a.y+b.y)/2-rect.top);}else if(drag&&scale>1){stage.scrollLeft=drag.left+drag.x-e.clientX;stage.scrollTop=drag.top+drag.y-e.clientY;}});
    const end=e=>{points.delete(e.pointerId);pinch=null;drag=null;};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('lostpointercapture',end);
    dialog.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoom(scale*1.35);if(e.key==='-')zoom(scale/1.35);if(e.key==='0')zoom(1);});
    const previousOverflow = document.body.style.overflow;
    dialog.addEventListener('close',()=>{window.removeEventListener('resize',onResize);document.body.style.overflow=previousOverflow;dialog.remove();},{once:true});
    img.onload=fit;img.onerror=()=>{img.alt='تعذر تحميل الصورة';};img.alt=alt;dialog.showModal();document.body.style.overflow='hidden';img.src=url;if(img.complete)fit();window.addEventListener('resize',onResize);
  }

  global.PortalArticleFormatter = { format, inline, parseSources, plainText, readingMinutes, safeUrl, isPostImage, previewImage };
})(window);
