(()=>{
  const ok = matchMedia('(hover: hover) and (pointer: fine)'); if(!ok.matches || window.scrollBar1) return;
  const st = document.createElement('style');
  st.textContent = `*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}
#bar1{position:fixed;z-index:2147483000;width:14px;left:0;top:0;opacity:0;pointer-events:none;transition:opacity .25s;touch-action:none;cursor:default}
#bar1.on{opacity:1;pointer-events:auto}
#bar1:before{content:'';position:absolute;top:0;bottom:0;right:3px;width:6px;border-radius:999px;background:var(--muted);box-shadow:0 0 0 1px var(--white)}
#bar1:hover:before,#bar1.grab:before{width:8px;right:2px;background:var(--ink)}
@media print{#bar1{display:none}}`;
  document.head.append(st);
  const bar = document.createElement('div'); bar.id = 'bar1'; bar.setAttribute('aria-hidden', 'true');
  const root = document.scrollingElement || document.documentElement, tops = new WeakMap();
  let el = null, over = false, grab = null, off = 0, raf = 0, watch = 0, g = null;
  const isRoot = e=> e===root, can = e=> e.scrollHeight - e.clientHeight > 4 && (isRoot(e) ? getComputedStyle(root).overflowY!=='hidden' : /auto|scroll/.test(getComputedStyle(e).overflowY));
  const hide = ()=>{ clearTimeout(off); clearInterval(watch); watch = 0; el = null; grab = null; bar.classList.remove('on', 'grab'); };
  const later = ()=>{ clearTimeout(off); off = setTimeout(()=>{ if(over || grab) later(); else hide(); }, 1000); };
  /* 動く所の右端に、長さと位置を合わせる */
  function place(){
    raf = 0; if(!el) return;
    const r = isRoot(el) ? {top: 0, bottom: innerHeight, right: document.documentElement.clientWidth, height: innerHeight} : el.getBoundingClientRect(), ch = el.clientHeight, sh = el.scrollHeight;
    if(!el.isConnected || r.height < 40 || sh - ch <= 4) return hide();
    const pad = isRoot(el) ? 3 : 4 + (parseFloat(getComputedStyle(el).borderTopRightRadius) || 0), t = Math.max(0, r.top) + pad, len = Math.min(innerHeight, r.bottom) - 4 - t, h = Math.max(36, len * ch / sh);
    g = {range: len - h, max: sh - ch};
    bar.style.height = h + 'px'; bar.style.transform = `translate(${r.right - 14}px,${t + g.range * Math.min(1, Math.max(0, el.scrollTop / g.max))}px)`;
  }
  /* 出ているあいだに画面が閉じたり、別の画面が上に重なったら、バーも消す */
  const check = ()=>{ if(!el || grab) return; const r = bar.getBoundingClientRect(), x = document.elementsFromPoint(r.left + 2, r.top + r.height / 2).find(e=> e!==bar); if(!isRoot(el) && !(x && el.contains(x))) return hide(); place(); };
  function show(e){ if(!bar.isConnected) document.body.append(bar); el = e; if(!raf) raf = requestAnimationFrame(place); bar.classList.add('on'); if(!watch) watch = setInterval(check, 150); later(); }
  addEventListener('scroll', e=>{
    const x = e.target===document ? root : e.target, top = x.scrollTop; if(top===undefined || top===(tops.get(x) || 0)) return;   // 横に動いただけなら出さない
    tops.set(x, top); if(x===el){ if(!raf) raf = requestAnimationFrame(place); later(); } else if(!grab && can(x)) show(x);
  }, {capture: true, passive: true});
  /* 右端に乗せたとき。地図の上では調べない */
  let wait = 0;
  addEventListener('pointermove', e=>{
    if(e.pointerType==='touch' || e.buttons || e.target===bar || wait) return; wait = 1; setTimeout(()=>{ wait = 0; }, 60);
    if(e.target.closest?.('.leaflet-container')) return;
    for(let x = e.target; x instanceof Element; x = x.parentElement){ if(x===root || x===document.body) break; const r = x.getBoundingClientRect(); if(r.right - e.clientX < 14 && r.right >= e.clientX && can(x)) return show(x); }
    if(document.documentElement.clientWidth - e.clientX < 14 && can(root)) show(root);
  }, {passive: true});
  bar.addEventListener('pointerenter', ()=>{ over = true; }); bar.addEventListener('pointerleave', ()=>{ over = false; later(); });
  bar.addEventListener('pointerdown', e=>{ if(e.button || !el) return; e.preventDefault(); place(); bar.setPointerCapture(e.pointerId); grab = {y: e.clientY, top: el.scrollTop}; bar.classList.add('grab'); });
  bar.addEventListener('pointermove', e=>{ if(grab && el && g.range > 0) el.scrollTo({top: grab.top + (e.clientY - grab.y) / g.range * g.max, behavior: 'instant'}); });
  for(const n of ['pointerup', 'pointercancel']) bar.addEventListener(n, ()=>{ grab = null; bar.classList.remove('grab'); later(); });
  // バーの上でホイールを回したときも、下の画面を動かす
  bar.addEventListener('wheel', e=>{ if(el) el.scrollTop += e.deltaMode ? e.deltaY * 16 : e.deltaY; }, {passive: true});
  addEventListener('resize', ()=>{ if(el) place(); });
  window.scrollBar1 = {hide};
})();
