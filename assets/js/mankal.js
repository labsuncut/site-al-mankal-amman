// AL MANKAL: the fires of the site: the mankal along the foot of the first page and again along the foot of the last chapter, the word ORIGINAL of the title, the heap over the dark
// scene, the slim mankal beside its three names, and the long one with a coal for every year.
// They are models of our own, built and lit in 3D for this page, and saved as three pictures each (assets/img/coal/): how the thing looks in daylight, the light its fire
// throws on it, and how hot each point of it is. This script puts the three together on the graphics chip, so the coals can breathe: the heat rises and falls in slow
// patches, it creeps through the grain and the ash as the air reaches them, a hand passing over them (the pointer) fans them, and when the page opens one breath of air runs
// through them. Out of the hottest coals of the mankal come small flames (assets/video/coal-fire: a computed fire of our own; the film says only how bright each point is, its
// colour is given here, like the heat of the coals). In the two long mankals the fire travels: coal after coal catches, as far as main.js says (M.reach), and those it has not
// reached lie there fresh and black (a fourth picture, the unlit one). The match that lights the years, and the flames that go through them, stand on a canvas of their own over the
// row (M.flames, below).
// The page shows a still picture of the same thing first, and keeps it when the browser has no fast graphics, when a picture or the flames do not arrive, and with
// Reduce Motion on. Nothing runs while a fire is off the screen or the tab is behind another. No frameworks.
(function () {
  'use strict';
  const M = window.MK; if (!M || M.reduce) return;
  const DIR = M.ROOT + 'assets/img/coal/', small = matchMedia('(max-width: 699px)');
  const VS = 'attribute vec2 a;varying vec2 b;void main(){b=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const RAMP = `
// How hot a coal is, as a colour: black, deep red, Al Mankal's red, orange, Al Mankal's yellow, pale yellow.
vec3 ramp(float h){
  vec3 c=mix(vec3(0.),vec3(.0385,.0002,.0005),clamp(h/.16,0.,1.));
  c=mix(c,vec3(.3587,.0012,.0037),clamp((h-.16)/.18,0.,1.));
  c=mix(c,vec3(.8122,.0329,.0012),clamp((h-.34)/.18,0.,1.));
  c=mix(c,vec3(1.,.2349,.0029),clamp((h-.52)/.20,0.,1.));
  c=mix(c,vec3(1.,.5480,.0078),clamp((h-.72)/.16,0.,1.));
  return mix(c,vec3(1.,.8046,.3112),clamp((h-.88)/.12,0.,1.));
}
`;
  // The sums are the ones the still pictures were made with, so nothing jumps when the living picture takes over from the still one.
  const FS = `
precision highp float;
varying vec2 b;                      // a place in the box, counted from its upper left corner
uniform sampler2D day, light, heat, film, cold;   // (the -.5 below: of the smaller copies of a picture, take the one half a step sharper)
uniform vec4 fit;                    // the part of the picture the box shows
uniform float t, asp, burn, sweep;   // burn: how strong the fire is as a whole; sweep: where the breath of air is, from one side (0) to the other (1)
uniform vec3 hand;                   // the pointer over the picture, and how much of it is left
uniform vec3 head;                   // how far the fire has come along a long mankal, how much it flares there, and how long its ragged edge is
uniform vec2 lamp;                   // a flame standing on a long mankal: where along it, and how strongly it lights what lies around it
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float w(vec2 p,float s){float i=floor(s),f=s-i;f=f*f*(3.-2.*f);vec2 o=vec2(17.3,9.1);return mix(n(p+i*o),n(p+(i+1.)*o),f);}   // the same cloud, changing where it stands
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
${RAMP}void main(){
  vec2 u=b*fit.xy+fit.zw, p=vec2(u.x*asp,u.y);
  vec4 d=texture2D(day,u,-.5); float al=d.a, on=1.; vec3 dl=lin(d.rgb/max(al,.001));
  // the breathing: wide slow patches, and small quick ones inside them
  float slow=n(vec2(p.x*1.7+t*.10,p.y*1.3-t*.23)), quick=n(vec2(p.x*6.+4.,p.y*5.-t*.62));
  float k=burn*(.77+.46*slow+.14*(quick-.5));
  k+=burn*.42*exp(-pow((u.x-sweep)*3.6,2.));
  vec2 q=(u-hand.xy)*vec2(asp,1.); k+=.42*hand.z*exp(-dot(q,q)*7.);
#ifdef ROW
  // every coal catches at a place of its own and burns brighter while the fire goes through it
  float g=(head.x-u.x)/head.z+(n(p*4.6+3.)-.5)*1.5+(n(p*13.)-.5)*.6; on=smoothstep(0.,1.,g);
  k=k*on+burn*head.y*.6*exp(-(g-.6)*(g-.6)*2.4);
  vec4 e=texture2D(cold,u,-.5); dl=mix(lin(e.rgb/max(e.a,.001)),dl,on);
  float ld=(u.x-lamp.x)*asp; dl*=1.+lamp.y*mix(1.,.34,on)*vec3(3.4,1.25,.22)*exp(-ld*ld*1.1);
#endif
  // the creeping: inside a glowing coal the heat wanders through the grain, and its edge eats into the ash and lets go again
  float ho=texture2D(heat,u,-.5).r, creep=w(vec2(p.x*24.,p.y*24.-t*.5),t*.9)*.6+w(vec2(p.x*58.,p.y*58.-t*1.1),t*1.7)*.4-.5;
  float ht=clamp(ho*k+creep*.34*smoothstep(.05,.42,ho)*on,0.,1.);
  vec3 c=dl*(1.-.55*ht)+lin(texture2D(light,u,-.5).rgb)*2.*k+ramp(ht);
  c/=max(1.,max(c.r,max(c.g,c.b)));
  vec3 o=c*al; float A=al;
#ifdef FLAME
  // A flame is light: the coals behind it stay visible. Above the grill's far edge it stands before the bright page itself, and there it covers more.
  float f=texture2D(film,u).r, up=1.-smoothstep(.1827,.2827,u.y), fa=smoothstep(.05,.62,f);
  o=o*(1.-mix(.5,.88,up)*fa)+ramp(mix(.36+.6*f,max(f,.62),up))*mix(.95,1.1,up)*fa; A=1.-(1.-al)*(1.-fa);
#endif
  gl_FragColor=vec4(pow(clamp(o/max(A,.001),0.,1.),vec3(1./2.2))*A,A);
}`;

  // The graphics chip of a canvas, and a program on it. With WebGL 2 the chip also keeps smaller copies of each picture, so the edges stay smooth where the screen has fewer points
  // than the picture; without it the fire burns the same.
  function chip(cv) {
    const opt = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !window.MANKAL_ANY };
    let gl = null, two = true; try { gl = cv.getContext('webgl2', opt); if (!gl) { two = false; gl = cv.getContext('webgl', opt); } } catch (e) { gl = null; }
    return gl && { gl, two };
  }
  function build(gl, src) {
    const sh = (type, text) => { const x = gl.createShader(type); gl.shaderSource(x, text); gl.compileShader(x); return gl.getShaderParameter(x, gl.COMPILE_STATUS) ? x : (window.MANKAL_ANY && console.error(gl.getShaderInfoLog(x)), null); };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, src); if (!vs || !fs) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); return pr;
  }

  function Fire(cv, set) {
    const c = chip(cv); if (!c) return null; const gl = c.gl, two = c.two;
    const pr = build(gl, (set.film ? '#define FLAME\n' : set.row ? '#define ROW\n' : '') + FS); if (!pr) return null;
    const U = {}; ['t', 'asp', 'burn', 'sweep', 'hand', 'head', 'lamp', 'fit', 'day', 'light', 'heat', 'film', 'cold'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
    const tex = [0, 1, 2, 3].map(() => gl.createTexture());
    const put = (k, src, rgba) => {
      gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!rgba);
      const f = rgba ? gl.RGBA : gl.RGB, less = two && src !== flame; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, src); if (less) gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, less ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]));
    };
    ['day', 'light', 'heat', set.row ? 'cold' : 'film'].forEach((s, k) => gl.uniform1i(U[s], k));

    const me = { cv, box: null };
    let ready = false, seen = false, on = false, lost = false, last = 0, clock = 11, load = 0, flame = null, shown = -1, hx = .5, hy = .5, hz = 0, want = 0, air = 9;
    let place = 0, from = 0, goal = null, since = 0, flare = 0;  // the head of a travelling fire: where it is, where it set out, where it is going (M.reach), since when, how much it flares
    let shape = 1, part = [1, 1, 0, 0], fine = 2, late = 0;     // shape: the picture's width by its height; part: what the box shows of it; fine: picture points for a point of the page
    function size() {
      const r = Math.min(fine, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r);
      if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      // The picture fills the box and is cut evenly at both sides, as the still one is by the style sheet (object-fit: cover).
      const a = set.row ? shape : w / h, sx = Math.min(1, a / shape), sy = Math.min(1, shape / a); part = [sx, sy, (1 - sx) / 2, (1 - sy) / 2];   // a long mankal is always shown whole
      gl.uniform4f(U.fit, part[0], part[1], part[2], part[3]); gl.uniform1f(U.asp, shape);
    }
    function travel(now) {
      const g = me.box && me.box.reach; if (!g) return;
      if (g !== goal) { goal = g; from = place; since = now; }
      const z = goal.ms ? Math.min(1, (now - since) / goal.ms) : 1; place = from + (goal.to - from) * (goal.even ? z : z * (2 - z)); flare += ((goal.hot !== undefined ? goal.hot : z < 1 && goal.to > from ? 1 : 0) - flare) * .14;
    }
    function draw(now) {
      if (set.row) { travel(now); const l = me.box.lamp || [0, 0]; gl.uniform3f(U.head, place, flare, set.row); gl.uniform2f(U.lamp, l[0], l[1]); }
      if (flame && flame.readyState >= 2 && flame.videoWidth && flame.currentTime !== shown) { shown = flame.currentTime; put(3, flame); }   // the film's next picture
      gl.uniform1f(U.t, clock); gl.uniform1f(U.burn, set.burn); gl.uniform1f(U.sweep, -.4 + air * 1.1); gl.uniform3f(U.hand, hx, hy, hz);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function frame(now) {
      if (!on) return;
      if (!seen || document.hidden || lost || !ready) { on = false; if (flame) flame.pause(); return; }
      requestAnimationFrame(frame);
      if (now - last < 31 || now < (M.busy || 0)) return;   // about thirty pictures a second is all a calm fire needs; it holds still while a page or a photo is being turned
      const gap = now - last, dt = Math.min(.06, gap / 1000); last = now; clock += dt; air += dt * .72; hz += (want - hz) * Math.min(1, dt * (want > hz ? 7 : 1.6)); want *= Math.pow(.2, dt);
      // A graphics chip that cannot keep up draws fewer points.
      late = gap > 52 && gap < 400 ? late + 1 : Math.max(0, late - 1); if (late > 24 && fine > 1) { fine -= .5; late = 0; size(); }
      draw(now);
    }
    function go() {
      if (on || !seen || document.hidden || lost || !ready) return;
      if (flame && flame.paused) { const p = flame.play(); if (p && p.catch) p.catch(() => {}); }
      on = true; last = performance.now(); requestAnimationFrame(frame);
    }
    const alive = (same) => { if (!ready || lost) return; size(); draw(performance.now()); me.box.classList.add('live'); if (!same) air = 0; go(); };
    const burning = (name) => new Promise((yes, no) => {
      const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.src = M.film(name); v.dataset.of = name; v.addEventListener('error', no, { once: true }); v.addEventListener('playing', () => { v.addEventListener('error', () => M.keep(v)); yes(v); }, { once: true });
      const p = v.play(); if (p && p.catch) p.catch(no);   // a phone that saves power refuses to play films: the still picture, with its own flames, stays
    });
    // Fetch the three pictures (and the flames), and take over from the still picture when all of them are here.
    me.light = (box, name) => {
      // The same picture in its other size (a phone turned on its side): the fire burns on until the new one is here, so nothing goes out in between.
      const id = ++load, dir = DIR + (small.matches && !set.one ? 'sm-' : '') + name + '-', film = set.film && set.film + (small.matches ? '-sm' : ''), same = me.box === box && ready; me.box = box;
      if (!same) { ready = false; box.classList.remove('live'); }
      const pics = Promise.all(['day', 'light', 'heat'].concat(set.row ? 'cold' : []).map((f) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.decoding = 'async'; i.src = dir + f + '.webp'; })));
      Promise.all([pics, !film ? null : flame && flame.dataset.of === film ? flame : burning(film)]).then((r) => {
        if (id !== load || lost) { if (r[1] && r[1] !== flame) r[1].pause(); return; }
        if (r[1] && r[1] !== flame) { if (flame) flame.pause(); flame = r[1]; shown = -1; }
        r[0].forEach((i, k) => put(k, i, k % 3 === 0)); shape = r[0][0].naturalWidth / r[0][0].naturalHeight; ready = true; alive(same);
      }).catch(() => { if (id === load && !ready) box.classList.add('plain'); });
    };
    me.fan = (x, y) => {                            // the pointer passes over the coals: they glow where it goes
      if (!ready || !seen) return; const r = cv.getBoundingClientRect(); if (!r.width) return;
      const px = (x - r.left) / r.width, py = (y - r.top) / r.height; if (px < -.15 || px > 1.15 || py < -.25 || py > 1.25) return;
      hx += (px * part[0] + part[2] - hx) * .5; hy += (py * part[1] + part[3] - hy) * .5; want = 1;
    };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; if (me.box) { me.box.classList.remove('live'); if (set.row) me.box.classList.add('plain'); } });
    document.addEventListener('visibilitychange', go);
    let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (ready && !lost) { size(); draw(performance.now()); } }, 160); });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '60px 0px' }).observe(cv); else seen = true;
    return me;
  }

  // Flames that stand where they are told to: the story's row of years, which main.js lights with a match (storyUp). One flame of our own, computed in 3D, is kept as 48 pictures on
  // one sheet (assets/img/coal/flame.webp: two seconds, without a seam, only how bright each point is); each flame shows them from another moment on, turned one way or the other.
  // Over the coals a flame is light, so they stay visible behind it; over the white paper it covers.
  const N = 14, FF = `
precision highp float;
varying vec2 b;
uniform sampler2D sheet;
uniform vec2 size;                   // the canvas, in points of the page
uniform vec4 bed;                    // where the coals lie on it: left, top, right, bottom
uniform vec4 f[${N}], g[${N}];               // each flame: its foot (across, down), its height, how far its tip leans; its picture, its strength, its width, the way it is turned
${RAMP}
void main(){
  vec2 p=b*size; float s=0.;
  for(int i=0;i<${N};i++){
    float v=(f[i].y-p.y)/f[i].z, foot=.74+.26*smoothstep(0.,.24,v), x=(p.x-f[i].x-f[i].w*v*v)/(f[i].z*.6557*g[i].z*foot)*g[i].w+.5;
    if(g[i].y>.004&&v>0.&&v<1.&&x>0.&&x<1.){
      float k=floor(g[i].x), r=floor(k/8.), q=texture2D(sheet,vec2((k-r*8.+x)/8.,(r+1.-v)/6.)).r;
      s=1.-(1.-s)*(1.-q*g[i].y*smoothstep(0.,.13,v));
    }
  }
  vec2 e=vec2(5.,5.), i2=smoothstep(bed.xy-1.,bed.xy+e*2.,p)*(1.-smoothstep(bed.zw-e*2.,bed.zw+1.,p)); float up=1.-i2.x*i2.y;
  float fa=mix(smoothstep(.05,.62,s),smoothstep(.10,.46,s),up);
  vec3 c=pow(ramp(mix(.36+.6*s,.62+.36*s,up)),vec3(1./2.2));
  gl_FragColor=vec4(c*fa*mix(.96,1.,up),fa*mix(.5,1.,up));
}`;
  M.flames = (cv) => {
    const c = chip(cv); if (!c) return null; const gl = c.gl, pr = build(gl, FF); if (!pr) return null;
    const U = {}; ['sheet', 'size', 'bed', 'f', 'g'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
    const F = new Float32Array(N * 4), G = new Float32Array(N * 4), me = { ready: false, room: N, fine: 2 }; let ox = 0, oy = 0, sx = 0, sy = 0, w = 0, h = 0, r = 1, lost = false;
    // The canvas is no larger than the part of the air (its box) that flames can stand in: across, down, how wide, how high. It is put there by a transform: moved by left and top, the
    // browser would count it as a part of the page that jumps (its "layout shift"), though nothing that can be seen moves.
    const stand = () => { cv.style.transform = `translate(${(ox + sx).toFixed(1)}px, ${(oy + sy).toFixed(1)}px)`; };
    me.place = (x, y, wide, high) => {
      [ox, oy, w, h] = [x, y, wide, high].map(Math.round); r = Math.min(me.fine, window.devicePixelRatio || 1); if (w < 1 || h < 1) { w = 0; return; }
      sx = sy = 0; cv.style.cssText = `width:${w}px;height:${h}px`; stand(); cv.width = Math.round(w * r); cv.height = Math.round(h * r); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.size, w, h);
    };
    // Whoever carries a flame (the match) carries the whole canvas along, so many points across and down. A canvas may be shown one picture later than the rest of the page (seen in
    // Safari's engine): drawn to its new place each time, the flame trailed behind the match; moved the way the match is moved, it cannot.
    me.carry = (x, y) => { if (x !== sx || y !== sy) { sx = x; sy = y; stand(); } };
    // list: { x, y, h, lean, pic, s, w, turn } for each flame, in points of the page from the upper left corner of the air; bed: where the coals lie, the same way
    me.draw = (list, bed) => {
      if (!me.ready || lost || !w) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; G.fill(0);
      list.slice(0, N).forEach((q, i) => {
        q.x -= ox + sx; q.y -= oy + sy; F.set([q.x, q.y, Math.max(1, q.h), q.lean || 0], i * 4); G.set([Math.floor(q.pic) % 48, q.s, q.w || 1, q.turn || 1], i * 4); if (q.s <= .004) return;
        const half = q.h * .33 * (q.w || 1) + 2; x0 = Math.min(x0, q.x - half + Math.min(0, q.lean || 0)); x1 = Math.max(x1, q.x + half + Math.max(0, q.lean || 0)); y0 = Math.min(y0, q.y - q.h); y1 = Math.max(y1, q.y);
      });
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (x1 < x0) return;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(x0 * r), Math.floor((h - y1) * r), Math.ceil((x1 - x0) * r) + 1, Math.ceil((y1 - y0) * r) + 1);   // only where a flame stands is anything reckoned
      gl.uniform4fv(U.f, F); gl.uniform4fv(U.g, G); gl.uniform4f(U.bed, bed[0] - ox - sx, bed[1] - oy - sy, bed[2] - ox - sx, bed[3] - oy - sy); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const pic = new Image(); pic.decoding = 'async';
    pic.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach((q) => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]));
      gl.uniform1i(U.sheet, 0); me.ready = true;
    };
    pic.src = DIR + 'flame.webp';
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; me.ready = false; });
    return me;
  };

  const fires = [], lie = [];   // lie: the fires that lie in the page for good, each with its box and its pictures
  const lay = (id, name, set) => {
    const box = document.getElementById(id), cv = box && box.querySelector('canvas'); if (!cv) return;
    const f = Fire(cv, set); if (!f) { box.classList.add('plain'); return; }
    fires.push(f); lie.push(() => f.light(box, name)); f.light(box, name);
  };
  // What lies further down the page is fetched when the reader comes near it.
  const near = (id, fn) => {
    const box = document.getElementById(id); if (!box) return; if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '1100px 0px' }); io.observe(box);
  };
  const up = () => {
    // The pictures wait until the page itself has loaded, so the opening film and the words never wait for the fire.
    lay('mankal', 'mankal', { film: 'coal-fire', burn: 1 });
    near('bank', () => lay('bank', 'heap', { burn: 1 }));
    near('bed', () => lay('bed', 'slim', { row: .06, burn: 1.05, one: true }));
    near('coals', () => lay('coals', 'row', { row: .026, burn: 1 }));
    near('embers', () => lay('embers', 'mankal', { film: 'coal-fire', burn: 1 }));
    // The title's word is written again when the language changes (main.js); the same canvas moves into it.
    const wc = document.createElement('canvas'), word = Fire(wc, { burn: 1 });
    if (word) {
      fires.push(word);
      M.charWord = () => { const w = document.querySelector('.char'), ov = w && w.querySelector('.ov'); if (!ov) return; if (wc.parentNode !== ov) ov.appendChild(wc); word.light(w, 'original-' + M.lang); };
      M.charWord();
    }
    const again = () => { lie.forEach((f) => f()); if (M.charWord) M.charWord(); };
    if (small.addEventListener) small.addEventListener('change', again);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') fires.forEach((f) => f.fan(e.clientX, e.clientY)); }, { passive: true });
  };
  if (document.readyState === 'complete') up(); else addEventListener('load', up, { once: true });
})();
