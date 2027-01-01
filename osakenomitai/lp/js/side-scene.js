(()=>{
  const B = document.body, LP = B.dataset.side==='lp'; let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;   // calm：止まった絵
  const css = getComputedStyle(document.documentElement), color = n=> css.getPropertyValue(n).trim(), Y = color('--main'), K = color('--ink'), W = color('--white'), TAU = Math.PI * 2;
  const see = (c, a)=> c + Math.round(a * 255).toString(16).padStart(2, '0');   // 色を透かす
  const clamp = (x, a = 0, b = 1)=> Math.min(b, Math.max(a, x)), mix = (a, b, x)=> a + (b - a) * x, ease = x=> 1 - Math.pow(1 - clamp(x), 3), smooth = x=>{ x = clamp(x); return x * x * (3 - 2 * x); };
  const pop = x=>{ x = clamp(x); return x===0 ? 0 : x===1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 8 - .75) * TAU / 3) + 1; };   // ぽんっと出る
  let seed = 7; const rnd = ()=>{ seed = seed + 0x6D2B79F5 | 0; let q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };

  /* ---------- 物の形（js/scene-art.js と同じ形。足元の真ん中が 0,0） ---------- */
  const R = (x, y, w, h, c, r = 0)=>{ const p = new Path2D(); p.roundRect(x, y, w, h, r); return [p, c]; };
  const C = (x, y, r, c)=>{ const p = new Path2D(); p.arc(x, y, r, 0, TAU); return [p, c]; };
  const P = (d, c)=> [new Path2D(d), c];
  const HANDLE = 'M20 -46h10a9 9 0 0 1 9 9v16a9 9 0 0 1 -9 9h-10v-7h8a3 3 0 0 0 3 -3v-14a3 3 0 0 0 -3 -3h-8Z';
  const mug = (body, liq, bar)=> [P(HANDLE, body), R(-22, -56, 44, 56, body, 5), R(-17, -44, 34, 39, liq, 3), R(-9, -38, 5, 27, bar, 2.5), R(4, -38, 5, 27, bar, 2.5), C(-14, -56, 10, body), C(0, -60, 12, body), C(14, -56, 10, body)];
  const bottle = (c, l, h = 74)=> [P(`M-5 -${h}h10v${h * .22}c0 9 8 9 8 20V-3a3 3 0 0 1 -3 3h-20a3 3 0 0 1 -3 -3V-${h * .78 - 20}c0 -11 8 -11 8 -20Z`, c), R(-13, -34, 26, 20, l)];
  const tumbler = (c, l)=> [P('M-13 -36h26l-3 36h-20Z', c), P('M-9.5 -25h19l-2 21h-15Z', l)];
  const tokkuri = (c, l)=> [P('M-9 -72h18v5c0 13 13 17 13 38v22a7 7 0 0 1 -7 7h-30a7 7 0 0 1 -7 -7v-22c0 -21 13 -25 13 -38Z', c), R(-22, -30, 44, 5, l), R(-22, -21, 44, 2.5, l)];
  const cocktail = (c, l)=> [P('M-28 -70h56l-25 30v34h14v6h-34v-6h14v-34Z', c), P('M-18 -64h36l-18 21Z', l), C(10, -72, 5.5, W)];
  const PIN = 'M25 60C16 47 3 38 3 24a22 22 0 0 1 44 0c0 14 -13 23 -22 36Z';
  const put = (c, list, x, y, k = 1, r = 0, ky = k)=>{ c.save(); c.translate(x, y); if(r) c.rotate(r); c.scale(k, ky); for(const [p, f] of list){ c.fillStyle = f; c.fill(p); } c.restore(); };
  const dot = (c, x, y, r)=>{ c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };
  const L1 = see(W, .62), L2 = see(W, .4), MUG_K = mug(Y, L1, W), GLASS_K = tumbler(Y, L1), BOT_K = bottle(Y, L1), TOK_K = tokkuri(Y, L1);   // 白い丸の中の絵
  const PALE = .66, veil = (c, x, y, ww, hh, a)=>{ c.fillStyle = Y; c.fillRect(x, y, ww, hh); c.fillStyle = see(W, a); c.fillRect(x, y, ww, hh); };   // うすい黄色の面。a が大きいほど白い

  /* ---------- 面を用意する ---------- */
  const box = document.createElement('div'); box.id = 'sideArt'; box.setAttribute('aria-hidden', 'true');
  const cs = [0, 1].map(()=>{ const c = document.createElement('canvas'); box.append(c); return c; }), cx = cs.map(c=> c.getContext('2d'));
  B.prepend(box);
  let w, h, S, RX, dpr, logo = null, scene;
  function size(){
    w = document.documentElement.clientWidth; h = innerHeight; S = w < 830 ? 0 : (w - 430) / 2; RX = S + 430; dpr = Math.min(devicePixelRatio || 1, 2);
    cs.forEach((c, i)=>{ c.width = Math.ceil(S * dpr); c.height = Math.ceil(h * dpr); c.style.cssText = `width:${S}px;height:${h}px;left:${i ? RX : 0}px`; });
    const m = document.querySelector('.side-mark'), r = m && m.getBoundingClientRect(), s = document.querySelector('.side .sns')?.getBoundingClientRect();
    logo = r && r.width ? {x: r.left - 14, y: r.top - 14, r: r.right + 14, b: (s ? s.bottom : r.bottom) + 14} : null;
    seed = 7; scene = beer();
  }
  const mouse = {x: -999, y: -999};
  const goal = ()=> LP && !calm ? clamp(scrollY / Math.max(1, document.getElementById('last').offsetTop - h * .35)) : 0;
  let prog = 0;

  /* ---------- ジョッキの中 ---------- */
  function beer(){
    const TOP = h * .06, k = Math.min(1.1, S / 505), area = S * h / 454500, sides = [0, 1];
    const wave = (n, seedR, gap)=> sides.map(i=>{ const l = []; for(let x = -30; x < S + 50;){ const r = (seedR + rnd() * seedR * 1.2); l.push([x + (i ? RX : 0), r, rnd() * TAU, .5 + rnd() * .6]); x += r * gap; } return l; });
    const front = wave(0, 20, 1.12), back = wave(1, 19, 1.25), crown = wave(2, 14, 1.2);
    const far = sides.map(i=> [...Array(Math.round(34 * area))].map(()=> ({x: (i ? RX : 0) + rnd() * S, y: rnd() * h, r: 1.5 + rnd() * 4.5, v: 5 + rnd() * 8, a: rnd() * TAU, ox: 0, oy: 0})));
    const near = sides.map(i=> [...Array(Math.round(16 * area))].map((_, n)=>{ const r = [4, 5, 6, 7, 9, 11, 14][Math.floor(rnd() * 7)]; return {x: (i ? RX : 0) + rnd() * S, y: rnd() * h, r, v: 10 + r * .7 + rnd() * 7, a: rnd() * TAU, full: n % 3===0, ox: 0, oy: 0}; }));
    const bar = [[.05, .13], [.3, .07], [.55, .16], [.86, .08]];
    const big = S < 240 ? [[1, .6, .4, 52, MUG_K, .84, 28], [1, .56, .74, 38, BOT_K, .6, 24]] : [
      [0, .3, .74, 50, GLASS_K, 1.38, 26], [0, .6, .89, 34, TOK_K, .55, 20],
      [1, .68, .36, 74, MUG_K, 1.18, 38], [1, .5, .72, 46, BOT_K, .75, 29]];
    const bigs = big.map(([i, x, y, r, s, z, d], n)=> ({x: (i ? RX : 0) + S * x, y: h * y, r: r * k, s, z: z * k, d: d * k, i, n, ox: 0, oy: 0}));
    const kinds = [[mug(W, Y, W), .3], [bottle(W, L2), .24], [tumbler(W, Y), .42], [tokkuri(W, Y), .24], [cocktail(W, Y), .25]], pinPath = new Path2D(PIN);
    const at = [[.16, .3], [.6, .24], [.42, .52], [.66, .7], [.2, .86]];
    const pins = LP ? sides.flatMap(i=> at.map(([x, y], n)=> ({x: (i ? RX : 0) + S * (i ? 1 - x : x), y: h * y, i, n, t: 0, k: kinds[(n + i * 2) % 5], z: (n % 3===0 ? 1.1 : .9) * Math.max(.75, k)})).filter(p=> i || !logo || !(p.y + 10 > logo.y && p.y - 95 < logo.b))) : [];
    const ground = LP ? sides.map(i=> town(i)) : null;
    let ready = 0;
    /* 飲みほした下から見えてくる街 */
    function town(i){
      const o = document.createElement('canvas'); o.width = S * dpr; o.height = h * dpr; const c = o.getContext('2d'); c.scale(dpr, dpr);
      c.save(); veil(c, 0, 0, S, h, .8); c.restore(); c.translate(S / 2, h / 2); c.rotate(i ? .16 : -.2); c.lineCap = 'round';
      const L = Math.hypot(S, h), ln = (x1, y1, x2, y2, t, s, dash)=>{ c.strokeStyle = s; c.lineWidth = t; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
      for(let a = -L; a < L; a += 74){ ln(a + rnd() * 22, -L, a + rnd() * 22, L, 9, W); ln(-L, a + rnd() * 22, L, a + rnd() * 22, 9, W); }
      for(let n = 0; n < 60; n++){ const x = (rnd() - .5) * L, y = (rnd() - .5) * L; ln(x, y, x + (rnd() > .5 ? 74 : 0), y + 50, 5, W); }
      ln(-L, -h * .12, L, h * .1, 24, W); ln(-L, -h * .12, L, h * .1, 17, see(Y, .5)); ln(S * .1, -L, -S * .16, L, 24, W); ln(S * .1, -L, -S * .16, L, 17, see(Y, .5));
      const low = i ? 0 : h * .16;   // 左は、線路がロゴの字に重ならない高さまで下げる
      ln(-L, h * .42 + low, L, -h * .24 + low, 9, see(Y, .8)); c.lineCap = 'butt'; ln(-L, h * .42 + low, L, -h * .24 + low, 5, W, [16, 16]);
      return o;
    }
    const push = (o, dt, reach, f)=>{ const dx = o.x + o.ox - mouse.x, dy = o.y + o.oy - mouse.y, d = Math.hypot(dx, dy) || 1, p = d < reach ? (1 - d / reach) * f : 0, e = Math.min(1, dt * 5); o.ox += (dx / d * p - o.ox) * e; o.oy += (dy / d * p - o.oy) * e; };
    const blob = (c, l, y, t, amp, k2 = 1)=>{ t *= .5; amp *= .6; c.beginPath(); for(const [x, r, a, v] of l) dot(c, x + Math.sin(t * v * .5 + a) * 5, y + Math.sin(t * v + a) * amp, r * k2); c.fill(); };
    return (t, dt)=>{
      const pour = calm || /plain/.test(open0) ? 1 : clamp((t - .05) / (/again/.test(open0) ? .7 : 1.15)), rise = smooth(pour) , lv0 = mix(/again/.test(open0) ? h * .5 : h * 1.06, TOP, ease(rise));
      const lv = mix(lv0, h * 1.16, prog), foam = mix(16, LP ? 40 : TOP + 40, pop(clamp((pour - .25) / .75))) * mix(1, .45, prog);
      if(pour===1 && !ready) ready = calm ? -9 : t;
      for(const i of sides) for(const o of far[i]){ o.y -= o.v * dt; if(pour===1 && o.y < lv - 10){ o.y = h + 8 + rnd() * 30; o.x = (i ? RX : 0) + rnd() * S; } push(o, dt, 90, 16); }
      for(const i of sides) for(const o of near[i]){ o.y -= o.v * dt; if(pour===1 && o.y < lv - o.r){ o.y = h + o.r + rnd() * 60; o.x = (i ? RX : 0) + rnd() * S; } push(o, dt, 110, 26); }
      for(const o of bigs) push(o, dt, 180, 16);
      return (c, i)=>{
        const x0 = i ? RX : 0;
        if(LP && prog > .002) c.drawImage(ground[i], x0, 0, S, h); else veil(c, x0, 0, S, h, .86);
        for(const p of pins) if(p.i===i){
          const on = pour===1 && lv - foam > p.y - 6; p.t = clamp(p.t + (on ? dt : -dt * 3) * 1.6);
          const z = pop(p.t) * p.z; if(z < .02) continue;
          const hop = prog > .97 ? Math.max(0, Math.sin(t * 2.6 - p.n * .8 - i * 1.7)) ** 6 * 6 : 0;
          c.fillStyle = see(K, .07); c.beginPath(); c.ellipse(p.x, p.y, 13 * z * (1 - hop / 40), 4.5 * z, 0, 0, TAU); c.fill();
          c.save(); c.translate(p.x, p.y - hop); c.scale(z, z); c.translate(-25, -60); c.fillStyle = Y; c.fill(pinPath); c.lineWidth = 2; c.strokeStyle = W; c.stroke(pinPath); put(c, p.k[0], 25, 33, p.k[1]); c.restore();
        }
        if(lv > h + 90) return;
        veil(c, x0, lv, S, h - lv + 2, PALE);
        // ジョッキのガラスの、たての面
        c.fillStyle = see(W, .2); c.beginPath();
        for(const [x, ww] of bar) c.roundRect(x0 + S * (i ? 1 - x - ww : x) + (mouse.x > 0 ? (mouse.x / w - .5) * -10 : 0), lv + 86 * k, S * ww, h + 90 - lv, S * ww * .5);
        c.fill();
        c.save(); c.beginPath(); c.rect(x0, lv, S, h - lv + 2); c.clip();
        c.fillStyle = see(W, .42); c.beginPath(); for(const o of far[i]) dot(c, o.x + o.ox + Math.sin(t + o.a) * 3, o.y + o.oy, o.r); c.fill();
        c.fillStyle = see(W, .5); blob(c, back[i], lv + 18, t * .8, 7, clamp(pour * 1.2));
        for(const o of bigs) if(o.i===i){
          const born = calm ? 1 : pop(clamp((t - ready - .15 - o.n * .12) / .9)) * (ready ? 1 : 0), gone = LP ? 1 - smooth((lv - (o.y - o.r - 70)) / 60) : 1, z = born * gone; o.z1 = z; if(z < .01) continue;
          const x = o.x + o.ox + Math.sin(t * .25 + o.n * 2) * 4, y = o.y + o.oy + Math.sin(t * .35 + o.n * 1.7) * 6, r = o.r * z;
          c.fillStyle = W; c.beginPath(); dot(c, x, y, r); c.fill();
          put(c, o.s, x - (o.s===MUG_K ? 7 * o.z : 0), y + o.d * z, o.z * z, Math.sin(t * .4 + o.n) * .04);
        }
        const mine = bigs.filter(b=> b.i===i && b.z1 > .2), ok = o=>{ let q = 1; for(const b of mine) q = Math.min(q, clamp((Math.hypot(o.x + o.ox - b.x - b.ox, o.y + o.oy - b.y - b.oy) - b.r - o.r * .5) / 22)); if(i || !logo || !q) return q; const y = o.y + o.oy, d = Math.max(logo.y - y, y - logo.b, logo.x - o.x - o.ox, o.x + o.ox - logo.r); return Math.min(q, clamp((d - o.r * .6) / 26)); };
        c.fillStyle = see(W, .94); c.beginPath(); for(const o of near[i]) if(o.full){ const z = ok(o); if(z) dot(c, o.x + o.ox + Math.sin(t * .7 + o.a) * 4, o.y + o.oy, o.r * z); } c.fill();
        c.strokeStyle = W; c.lineWidth = 2; c.beginPath(); for(const o of near[i]) if(!o.full){ const z = ok(o); if(z) dot(c, o.x + o.ox + Math.sin(t * .7 + o.a) * 4, o.y + o.oy, o.r * z); } c.stroke();
        c.restore();
        // 泡
        c.fillStyle = W; blob(c, front[i], lv - 4, t, 5, mix(.4, 1, clamp(pour * 1.3)) * mix(1, .7, prog)); c.fillRect(x0, lv - foam, S, foam + 2);
        if(lv - foam > -40) blob(c, crown[i], lv - foam + 4, t * .9 + 2, 4, clamp(pour * 1.2));
        // 泡の中の、小さなつぶ
        c.strokeStyle = see(Y, .42); c.lineWidth = 1.6; c.beginPath(); for(const [x, r, a] of back[i]) dot(c, x + 14, lv - foam * .38 + Math.sin(a) * foam * .26 + Math.sin(t * .6 + a) * 3, r * .17 * clamp(pour * 1.5)); c.stroke();
      };
    };
  }

  /* ---------- 動かす ---------- */
  const open0 = LP ? 'first' : document.getElementById('splash')?.className || 'plain';
  let t = 0, last = 0, hold = 0, down = false, moved = false; const stat = window.sideScene = {n: 0, ms: 0};   // 描いた回数と、かかった時間（試験で見る）
  function paint(dt){
    const a = performance.now(), g = goal(); prog = Math.abs(g - prog) < .0005 ? g : prog + (g - prog) * Math.min(1, dt * 5);
    const f = scene(t, dt); cx.forEach((c, i)=>{ c.setTransform(dpr, 0, 0, dpr, i ? -RX * dpr : 0, 0); f(c, i); }); stat.n++; stat.ms += performance.now() - a;
  }
  let run = 0, late = 0;
  function frame(now){
    run = document.hidden ? 0 : requestAnimationFrame(frame);
    if(now - last < 31 || S < 1) return;
    const gap = now - last, dt = Math.min(.05, gap / 1000); last = now;
    // 1秒12コマも出ない状態が続いたら、その場の絵のまま止める（地図の操作のほうが大事）。間が長いほど、早く止める
    late = Math.max(0, late + (gap > 80 ? Math.min(gap, 240) / 80 : -1));
    if(late > 15){ calm = stat.slow = true; cancelAnimationFrame(run); t = Math.max(t, 9); paint(0); return; }
    if(!LP && (down || now < hold)) return;   // 地図を動かしているあいだは、手を止める
    t += dt; paint(dt);
  }
  size(); if(document.fonts) document.fonts.ready.then(()=>{ size(); if(calm) paint(0); });
  let rt; addEventListener('resize', ()=>{ clearTimeout(rt); rt = setTimeout(()=>{ size(); if(S) paint(0); }, 80); });
  if(calm){ t = 9; paint(.016); return; }
  addEventListener('pointermove', e=>{ if(e.pointerType==='touch') return; mouse.x = e.clientX; mouse.y = e.clientY; }, {passive: true});
  document.addEventListener('pointerleave', ()=>{ mouse.x = mouse.y = -999; });
  if(!LP){ const m = document.getElementById('map'); m.addEventListener('pointerdown', ()=>{ down = true; }, true); addEventListener('pointerup', ()=>{ if(down) hold = performance.now() + 500; down = false; }, true); addEventListener('pointercancel', ()=>{ down = false; }, true); m.addEventListener('wheel', ()=>{ hold = performance.now() + 350; }, {passive: true, capture: true}); }
  last = performance.now(); run = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden){ cancelAnimationFrame(run); run = 0; } else if(!run && !calm){ last = performance.now(); run = requestAnimationFrame(frame); } });
})();
