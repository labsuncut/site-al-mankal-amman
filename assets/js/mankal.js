// AL MANKAL: the mankal under the opening of the chosen site (t3/, 23 December 2026: "make the mankal more realistic, suitable with the brand kit, make the fire
// realistic, change the coals"). The grill is a model of our own, built and lit in 3D for this page: a long trough of the brand's red enamel with a yellow line,
// straight steel rods, and lump charcoal. It is saved as a few pictures (assets/img/mankal/): the grill in daylight, the light of its fire in two states, and a map of
// what stands in front of the flames. This script puts them together on the graphics chip: the coals breathe (the two lights rise and fall in slow patches), a low, calm
// flame moves between the coals and the rods, and now and then a spark lifts off.
// The page shows a still picture of the same grill first, and keeps it when the browser has no fast graphics, when a picture does not arrive, or with Reduce Motion on.
// Nothing runs while the grill is off the screen or the tab is behind another. No frameworks.
(function () {
  'use strict';
  const box = document.getElementById('mankal'); if (!box) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = box.querySelector('canvas'); if (!cv) return;
  const BASE = ((document.currentScript && document.currentScript.src) || '').replace(/js\/mankal\.js.*$/, '') || '../assets/';
  const small = matchMedia('(max-width: 699px)');
  const UP = .42;                      // how much air the canvas has above the picture, as a share of the picture's height (t3.css: .mankal canvas)
  const opt = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !window.MANKAL_ANY };
  let gl = null; try { gl = cv.getContext('webgl', opt); } catch (e) { gl = null; }
  if (!gl) return;

  const VS = 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
varying vec2 u;
uniform sampler2D base, ga, gb, mk;
uniform float t, up, asp, k;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 q=vec2(u.x,u.y*(1.+up)-up);            // q.y: 0 at the picture's top edge, 1 at its foot, below 0 in the air above it
  float X=u.x*asp, inp=step(0.,q.y);
  vec4 b=texture2D(base,q)*inp; vec3 m=texture2D(mk,q).rgb*inp;
  vec3 bl=lin(b.rgb/max(b.a,.001));
  // the coals breathe: two states of the same fire, each stronger here and weaker there, in slow patches that drift
  float p1=n(vec2(X*1.7,t*.16)), p2=n(vec2(X*2.3+9.,t*.21+4.)), p3=n(vec2(X*7.+3.,q.y*9.-t*.5));
  float wa=.35+1.25*p1+.35*(p3-.5), wb=.3+1.2*p2-.35*(p3-.5);
  vec3 g=lin(texture2D(ga,q).rgb)*wa+lin(texture2D(gb,q).rgb)*wb;
  g*=inp; g=g/(1.+g*.34);                       // a soft shoulder on the fire's light, so the hottest gaps stay orange and never burn out to white
  vec3 c=bl*1.16+g;                             // the enamel a little brighter, to the brand's own red
  // the flame: one sheet of moving noise that leans, tears and thins as it climbs; it stands between the back wall and the rods
  float y=.40-q.y, hi=y/.42;
  float lean=(fb(vec2(X*1.3,t*.22))-.47)*.55*max(y,0.);
  vec2 f=vec2((X+lean)*5.2,y*4.1-t*.95);
  float w=fb(f+vec2(fb(f*.7+t*.12)*1.5,0.));
  float patch=smoothstep(.22,.78,n(vec2(X*1.15+t*.05,t*.11)));
  float e=w*1.55-.32-hi*(1.5-.64*patch)+.18*patch;
  float fl=smoothstep(.0,.42,e)*smoothstep(-.03,.10,y)*(.62+.38*patch);
  float core=smoothstep(.22,.72,e);
  vec3 fc=mix(vec3(.62,.045,.004),vec3(1.,.21,.012),smoothstep(.05,.5,e)); fc=mix(fc,vec3(1.,.55,.09),core*.8);
  float behind=1.-m.g;
  float fa=fl*behind*mix(.92,.58,smoothstep(.16,.0,q.y));   // above the rim the flame is thinner, so what stands behind the grill shows through it
  // the light the flame throws on the bed under it
  c+=vec3(.9,.2,.02)*.10*m.b*patch;
  vec3 col=c*b.a; float a=b.a;
  col=mix(col,fc*1.15,fa*.86); a=a+(1.-a)*fa*.86;
  // sparks: a few cells of the air, each with one point that climbs, sways and goes out
  float sp=0.;
  for(int i=0;i<3;i++){float fi=float(i);float sc=2.6+fi*1.1;vec2 s=vec2(X*sc+fi*3.7,(q.y+up)*sc);float ct=t*(.20+.05*fi);vec2 id=vec2(floor(s.x),floor(ct+h(vec2(floor(s.x),fi+2.))));
    float r=h(id+fi*17.);if(r>.62){float life=fract(ct+h(vec2(floor(s.x),fi+2.)));float yy=mix(.36,-up*.92,life);float xx=(floor(s.x)+.5+.28*sin(life*7.+r*20.)-fi*3.7)/sc;
    float d=length(vec2(X-xx,(q.y-yy)*.8));sp+=exp(-d*d*42000.)*sin(min(life*3.4,1.)*1.57)*(1.-life);}}
  sp=min(sp,1.)*behind; col=mix(col,vec3(1.,.42,.06),sp); a=max(a,sp);
  vec3 o=pow(max(col/max(a,.001),0.),vec3(1./2.2));
  gl_FragColor=vec4(o*a,a)*k;
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (window.MANKAL_ANY && console.error(gl.getShaderInfoLog(s)), null); };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = (name) => gl.getUniformLocation(pr, name), uT = U('t'), uAsp = U('asp'), uK = U('k');
  gl.uniform1f(U('up'), UP);
  gl.disable(gl.BLEND);

  let ready = false, seen = false, on = false, last = 0, clock = 11, lost = false, asp = 4.41, load = 0;
  function pictures() {
    const id = ++load, dir = BASE + 'img/mankal/' + (small.matches ? 'sm-' : '');
    const names = ['base', 'glow-a', 'glow-b', 'map'], samp = ['base', 'ga', 'gb', 'mk'];
    Promise.all(names.map((f) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.decoding = 'async'; i.src = dir + f + '.webp'; }))).then((im) => {
      if (id !== load || lost) return;
      im.forEach((i, k) => {
        gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, k === 0 ? gl.RGBA : gl.RGB, k === 0 ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, i);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]));
        gl.uniform1i(U(samp[k]), k);
      });
      asp = im[0].naturalWidth / im[0].naturalHeight; gl.uniform1f(uAsp, asp); gl.uniform1f(uK, 1);
      ready = true; size(); draw(); box.classList.add('live'); go();
    }).catch(() => {});
  }
  function size() {
    const r = Math.min(1.5, window.devicePixelRatio || 1), w = Math.min(2048, Math.round(cv.clientWidth * r)), hh = Math.round(w * (1 + UP) / asp);
    if (!w || (cv.width === w && cv.height === hh)) return;
    cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh);
  }
  function draw() { gl.uniform1f(uT, clock); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame(now) {
    if (!on) return;
    if (!seen || document.hidden || lost || !ready) { on = false; return; }
    requestAnimationFrame(frame);
    if (now - last < 31) return;                       // about thirty pictures a second is all a calm fire needs
    clock += Math.min(.06, (now - last) / 1000); last = now; draw();
  }
  function go() { if (on || !seen || document.hidden || lost || !ready) return; on = true; last = performance.now(); requestAnimationFrame(frame); }
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; box.classList.remove('live'); });
  document.addEventListener('visibilitychange', go);
  let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (ready && !lost) { size(); draw(); } }, 160); });
  if (small.addEventListener) small.addEventListener('change', pictures);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '60px 0px' }).observe(box); else seen = true;
  // The pictures wait until the page itself has loaded, so the opening film and the words never wait for the fire.
  if (document.readyState === 'complete') pictures(); else addEventListener('load', pictures, { once: true });
})();
