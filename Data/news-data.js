/* Shared published Google Sheets CSV feed for Portal website and PWA. */
window.PortalNews = (() => {
const CSV_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSuoxkfsi2A0UA8P5C95MDgzfhsKWhGPscPmGmNsj7JGZESTOCSSik8yN8CfoUdnCT8exkcIAp7uZJt/pub?gid=695451602&single=true&output=csv';
const KEY='portal-news-cache-v2';let cached=false,inFlight=null;
function parseCSV(text){
 text=String(text).replace(/^\uFEFF/,'');const rows=[];let row=[],field='',quoted=false;
 function endField(){row.push(field.trim());field=''}function endRow(){endField();rows.push(row);row=[]}
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else if(quoted||field===''){quoted=!quoted}else field+=c;}else if(!quoted&&c===',')endField();else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;endRow()}else field+=c;}
 if(quoted)throw new Error('Incomplete CSV');if(field||row.length)endRow();if(!rows.length)return [];
 const headers=rows.shift().map(h=>h.toLowerCase().trim());if(!headers.includes('title')&&!headers.includes('العنوان'))throw new Error('Unexpected feed columns');
 return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]||''])));
}
function mapRows(rows){return rows.filter(r=>r.title||r['العنوان']).map((r,i)=>({id:r.id||String(i),index:i,title:r.title||r['العنوان'],author:r.author||r['الكاتب']||'مَدخل',date:r.date||r['التاريخ']||'',tag:r.tag||r['التصنيف']||r['التاق']||r['الوسم']||r['category']||'',body:r.body||r['الخبر']||r['المحتوى']||'',cover:r.cover||r['الصورة']||'',sources:r.sources||r['المصادر']||''})).reverse()}
async function load(){cached=false;let error;for(let attempt=0;attempt<2;attempt++){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),6500);
 try{const response=await fetch(CSV_URL,{signal:controller.signal,credentials:'omit',redirect:'follow',cache:attempt?'reload':'default'});if(!response.ok)throw new Error(`HTTP ${response.status}`);const text=await response.text();if(/^\s*</.test(text)||!text.trim())throw new Error('Expected CSV');const articles=mapRows(parseCSV(text));try{localStorage.setItem(KEY,JSON.stringify({time:Date.now(),articles}))}catch(_){}return articles;}catch(e){error=e}finally{clearTimeout(timeout)}
 }
 console.warn('Google Sheets feed unavailable:',error);try{const entry=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(entry?.articles)){cached=true;return entry.articles}}catch(_){}return null;
}
function fetchNews(){if(!inFlight)inFlight=load().finally(()=>{inFlight=null});return inFlight;}
return {fetch:fetchNews,parseCSV,isCached:()=>cached};
})();
