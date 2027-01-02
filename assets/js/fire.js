// AL MANKAL: the fire under the end of every page. The mankal there is a model of our own, built and lit in 3D for this site and kept as three pictures (assets/img/coal/): how it looks
// by day, the light its fire throws on it, and how hot each point of it is. This script puts the three together on the graphics chip, so that the coals breathe: the heat rises and falls
// in slow patches, creeps through grain and ash, glows brighter where the mouse passes over, and one breath of air runs through when the page's end is reached. The small flames come
// from assets/video/coal-fire, a computed fire of our own that says only how bright each point is; its colour is given here. The page shows a still picture of the same mankal first and
// keeps it without fast graphics, when a picture does not arrive, and with less movement asked for. Nothing runs while the mankal is off the screen.
(function () {
  'use strict';
  var M = window.MK, box = document.getElementById('mankal'), cv = box && box.querySelector('canvas'); if (!M || M.still || !cv || !window.IntersectionObserver) return;
  var root = document.body.dataset.root + 'assets/', sign = document.querySelector('.b-fire'), small = matchMedia('(max-width: 699px) and (max-aspect-ratio: 11/10)');
  var VS = 'attribute vec2 a;varying vec2 b;void main(){b=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 b;',
    'uniform sampler2D day,light,heat,film;uniform float t,asp,sweep;uniform vec3 hand;',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}',
    'float w(vec2 p,float s){float i=floor(s),f=s-i;f=f*f*(3.-2.*f);vec2 o=vec2(17.3,9.1);return mix(n(p+i*o),n(p+(i+1.)*o),f);}',     // the same cloud, changing where it stands
    'vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}',
    // how hot a coal is, as a colour: black, deep red, Al Mankal's red, orange, Al Mankal's yellow, pale yellow
    'vec3 ramp(float h){vec3 c=mix(vec3(0.),vec3(.0385,.0002,.0005),clamp(h/.16,0.,1.));c=mix(c,vec3(.3587,.0012,.0037),clamp((h-.16)/.18,0.,1.));c=mix(c,vec3(.8122,.0329,.0012),clamp((h-.34)/.18,0.,1.));',
    'c=mix(c,vec3(1.,.2349,.0029),clamp((h-.52)/.20,0.,1.));c=mix(c,vec3(1.,.5480,.0078),clamp((h-.72)/.16,0.,1.));return mix(c,vec3(1.,.8046,.3112),clamp((h-.88)/.12,0.,1.));}',
    'void main(){vec2 u=b,p=vec2(u.x*asp,u.y);vec4 d=texture2D(day,u,-.5);float al=d.a;vec3 dl=lin(d.rgb/max(al,.001));',
    // the breathing: wide slow patches, small quick ones inside them, the breath of air, the hand
    'float slow=n(vec2(p.x*1.7+t*.10,p.y*1.3-t*.23)),quick=n(vec2(p.x*6.+4.,p.y*5.-t*.62)),k=.77+.46*slow+.14*(quick-.5);k+=.42*exp(-pow((u.x-sweep)*3.6,2.));vec2 q=(u-hand.xy)*vec2(asp,1.);k+=.42*hand.z*exp(-dot(q,q)*7.);',
    // the creeping: inside a glowing coal the heat wanders through the grain, and its edge eats into the ash and lets go again
    'float ho=texture2D(heat,u,-.5).r,creep=w(vec2(p.x*24.,p.y*24.-t*.5),t*.9)*.6+w(vec2(p.x*58.,p.y*58.-t*1.1),t*1.7)*.4-.5,ht=clamp(ho*k+creep*.34*smoothstep(.05,.42,ho),0.,1.);',
    'vec3 c=dl*(1.-.55*ht)+lin(texture2D(light,u,-.5).rgb)*2.*k+ramp(ht);c/=max(1.,max(c.r,max(c.g,c.b)));vec3 o=c*al;float A=al;',
    // a flame is light: the coals behind it stay visible; above the far edge of the grill it covers more
    'float f=texture2D(film,u).r,up=1.-smoothstep(.1827,.2827,u.y),fa=smoothstep(.05,.62,f);o=o*(1.-mix(.5,.88,up)*fa)+ramp(mix(.36+.6*f,max(f,.62),up))*mix(.95,1.1,up)*fa;A=1.-(1.-al)*(1.-fa);',
    'gl_FragColor=vec4(pow(clamp(o/max(A,.001),0.,1.),vec3(1./2.2))*A,A);}'
  ].join('\n');

  function light() {
    var opt = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !window.MANKAL_ANY }, gl = null, two = true;
    try { gl = cv.getContext('webgl2', opt); if (!gl) { two = false; gl = cv.getContext('webgl', opt); } } catch (x) { gl = null; } if (!gl) return;
    // a computer without a graphics chip would draw the fire with the very processor that the page needs: it keeps the still picture (Firefox names the chip itself, the others when asked)
    var chip = String(gl.getParameter(gl.RENDERER)), tell = /^WebKit/.test(chip) && gl.getExtension('WEBGL_debug_renderer_info'); if (tell) chip = String(gl.getParameter(tell.UNMASKED_RENDERER_WEBGL)); if (!window.MANKAL_ANY && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip)) return;
    var sh = function (type, text) { var x = gl.createShader(type); gl.shaderSource(x, text); gl.compileShader(x); return gl.getShaderParameter(x, gl.COMPILE_STATUS) ? x : null; }, vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS), pr = gl.createProgram(); if (!vs || !fs) return;
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
    var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var U = {}, names = ['day', 'light', 'heat', 'film'], tex = names.map(function () { return gl.createTexture(); }); names.concat('t', 'asp', 'sweep', 'hand').forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); names.forEach(function (k, i) { gl.uniform1i(U[k], i); });
    var put = function (i, src) {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !i); var f = i ? gl.RGB : gl.RGBA, less = two && i < 3; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, src); if (less) gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, less ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    };
    var ready = false, seen = false, on = false, lost = false, last = 0, clock = 11, load = 0, flame = null, shown = -1, hx = .5, hy = .5, hz = 0, want = 0, air = 9, fine = 2, late = 0;
    function size() { var r = Math.min(fine, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } }
    function draw() {
      if (flame && flame.readyState >= 2 && flame.videoWidth && flame.currentTime !== shown) { shown = flame.currentTime; put(3, flame); }
      gl.uniform1f(U.t, clock); gl.uniform1f(U.sweep, -.4 + air * 1.1); gl.uniform3f(U.hand, hx, hy, hz); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function frame(now) {
      if (!on) return; if (!seen || document.hidden || lost || !ready || M.rest()) { on = false; if (flame) flame.pause(); return; } requestAnimationFrame(frame);
      if (now - last < 31 || M.busy()) return;      // about thirty pictures a second is all a calm fire needs; it holds still while one part of the site slides over another
      var gap = now - last, dt = Math.min(.06, gap / 1000); last = now; clock += dt; air += dt * .72; hz += (want - hz) * Math.min(1, dt * (want > hz ? 7 : 1.6)); want *= Math.pow(.2, dt);
      late = gap > 52 && gap < 400 ? late + Math.min(3, gap / 52) : Math.max(0, late - 1);      // a chip that cannot keep up draws fewer points; one that is too slow for that as well goes back to the still picture
      if (late > 24) { late = 0; if (fine > 1) { fine = gap > 90 ? 1 : fine - .5; size(); } else if (window.MANKAL_ANY !== true) { out(); return; } }
      draw();
    }
    function out() { lost = true; on = false; flame.pause(); M.loops.splice(M.loops.indexOf(flame), 1); box.classList.remove('live'); if (sign) sign.hidden = true; }
    function go() { if (on || !seen || document.hidden || lost || !ready || M.rest()) return; if (flame && flame.paused) { var p = flame.play(); if (p && p.catch) p.catch(function () {}); } on = true; last = performance.now(); requestAnimationFrame(frame); }
    function burning(name) {
      return new Promise(function (yes, no) {
        var v = document.createElement('video'); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.dataset.of = name;
        fetch(root + 'video/' + name + '.mp4').then(function (r) { if (!r.ok) throw r.status; return r.blob(); }).then(function (x) { v.src = URL.createObjectURL(x); v.addEventListener('playing', function () { yes(v); }, { once: true }); v.addEventListener('error', no, { once: true }); var p = v.play(); if (p && p.catch) p.catch(no); }).catch(no);
      });
    }
    function fetchAll() {
      var id = ++load, film = 'coal-fire' + (small.matches ? '-sm' : ''), dir = root + 'img/coal/' + (small.matches ? 'sm-' : '') + 'mankal-';
      Promise.all([Promise.all(names.slice(0, 3).map(function (f) { return M.bitmap(dir + f + '.webp'); })), flame && flame.dataset.of === film ? flame : burning(film)]).then(function (r) {
        var p = r[0], old = function () { if (id === load && !lost) return false; if (r[1] !== flame) r[1].pause(); return true; };
        (function next(k) {            // one picture at a time goes to the chip, so that the page never stands still for it
          if (old()) return; if (k < 3) { ready = false; put(k, p[k]); setTimeout(next, 24, k + 1); return; }
          if (r[1] !== flame) { if (flame) { flame.pause(); M.loops.splice(M.loops.indexOf(flame), 1); } M.loops.push(flame = r[1]); shown = -1; } gl.uniform1f(U.asp, p[0].width / p[0].height); ready = true; size(); draw(); box.classList.add('live'); if (sign) sign.hidden = false; air = 0; go();
        })(0);
      }).catch(function () {});      // a phone that saves power refuses to play films: the still picture, with its own flames, stays
    }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; box.classList.remove('live'); });
    M.asks.push(function () { if (on && flame && flame.paused) { var p = flame.play(); if (p && p.catch) p.catch(function () {}); } });
    document.addEventListener('visibilitychange', go); M.calm.push(function (off) { if (!off) go(); }); M.sized.push(function () { if (ready && !lost) { size(); draw(); } }); if (small.addEventListener) small.addEventListener('change', fetchAll);
    new IntersectionObserver(function (e) { var s = e[e.length - 1].isIntersecting; if (s && !seen) air = 0; seen = s; go(); }, { rootMargin: '-12px 0px' }).observe(box);
    if (M.fine) addEventListener('pointermove', function (e) {
      if (!ready || !seen) return; var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (x < -.15 || x > 1.15 || y < -.25 || y > 1.25) return; hx += (x - hx) * .5; hy += (y - hy) * .5; want = 1;
    }, { passive: true });
    fetchAll();
  }
  // the pictures are fetched when the end of the page comes near, and never before the page itself has arrived
  function near() { var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); light(); } }, { rootMargin: '1100px 0px' }); io.observe(box); }
  if (document.readyState === 'complete') near(); else addEventListener('load', near, { once: true });
})();
