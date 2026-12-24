/* The wallpaper: sheets of folded light, drawn on the graphics card. Original to this site.
   It rests as a still picture (assets/wall/<time>.webp, painted from this same code), wakes up when a step changes, flows for
   a second or two and settles, so it costs nothing while someone is reading. Colours follow the visitor's own clock:
   dawn, day, dusk or night, set on <html data-day> by the small script in the head.
   Wall(canvas).flow(seconds) moves it. No WebGL, reduced motion or a weak phone: the still picture stays. */
(function(){
  var FRAG = 'precision highp float;uniform vec2 r;uniform float t;uniform vec3 c[7];uniform vec3 d;' +
    'float f(float x,float i){return sin(x*1.15+i*1.7+t*.21)*.20+sin(x*2.3-i*2.1+t*.13)*.085+sin(x*.55+i*.9-t*.17)*.24;}' +
    'void main(){vec2 p=(gl_FragCoord.xy-.5*r)/max(r.y,r.x*.62);float a=-.46+.05*sin(t*.1);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p.x*=.92;' +
    'vec3 o=mix(c[0],c[1],smoothstep(-.1,.75,p.y+.18*sin(p.x*1.6+t*.15)));' +
    'for(int k=0;k<6;k++){float i=float(k);float e=.50-i*.205+f(p.x*(1.+i*.07),i)*(.62+i*.05);float w=e-p.y;' +
    'float thin=.5+.5*sin(p.x*1.4+i*2.4+t*.19);' +
    'float sh=exp(-max(-w,0.)*(9.+7.*thin));o*=mix(vec3(1.),d,.62*sh*step(w,0.));' +
    'vec3 b=k==0?c[1]:k==1?c[2]:k==2?c[3]:k==3?c[4]:k==4?c[5]:c[6];vec3 n=k==0?c[2]:k==1?c[3]:k==2?c[4]:k==3?c[5]:k==4?c[6]:c[0];' +
    'float g=clamp(w*(1.5+.9*thin),0.,1.);vec3 s=mix(b,n,smoothstep(0.,1.,g));' +
    's+=.30*exp(-w*(16.+22.*thin))*mix(vec3(1.),b,.35);' +
    's*=mix(vec3(1.),d,.30*smoothstep(.02,.32,w)*(1.-smoothstep(.32,.75,w))*(1.-thin*.6));' +
    's+=.10*pow(max(0.,sin((w*5.5+p.x*.8+i*1.3+t*.12))),6.)*(1.-g);' +
    'float m=smoothstep(-.0012,.0018,w);o=mix(o,s,m*(.94-.10*thin));}' +
    'o+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.;gl_FragColor=vec4(clamp(o,0.,1.),1.);}';
  var PAL = {
    dawn:  ['FFE3D2', 'FFB9C4', 'F58FC0', 'B98CF5', '7D9BFF', '4A7BFF', 'BFE0FF'],
    day:   ['CDEBFF', '8CCBFF', '4BA3FF', '2F7BFF', '6E7BFF', 'B79BFF', 'FFC9E2'],
    dusk:  ['3A2BB0', '6A38E0', 'A843E8', 'F0529F', 'FF7F86', 'FFB08A', '7A4BF0'],
    night: ['0E1450', '1F2FA8', '3B45EA', '7A4DF5', 'C24FE0', '4F7DFF', '1A2388']
  };
  /* what a fold's shadow does to the colour under it: deeper, never greyer */
  var SHADE = { dawn: [.80, .52, .88], day: [.42, .60, .96], dusk: [.52, .20, .66], night: [.30, .26, .72] };
  var START = { dawn: 11.2, day: 41.5, dusk: 23.6, night: 67.3 };
  var rgb = function(h){ return [0, 2, 4].map(function(i){ return Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 1); }); };

  window.Wall = function(cv, day, opt){
    opt = opt || {}; day = PAL[day] ? day : 'day';
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!opt.keep, powerPreference: 'low-power' }); if (!gl) return null;
    var sh = function(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = { r: gl.getUniformLocation(p, 'r'), t: gl.getUniformLocation(p, 't'), c: gl.getUniformLocation(p, 'c'), d: gl.getUniformLocation(p, 'd') };
    gl.uniform3fv(U.c, new Float32Array([].concat.apply([], PAL[day].map(rgb))));
    gl.uniform3fv(U.d, new Float32Array(SHADE[day]));
    var t = START[day], v = 0, until = 0, last = 0, raf = 0, slow = 0, dead = false;
    var size = function(){ var k = Math.min(opt.dpr || 1, window.devicePixelRatio || 1) * (opt.scale || 1), w = Math.max(2, Math.round(cv.clientWidth * k)), h = Math.max(2, Math.round(cv.clientHeight * k)); if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } gl.uniform2f(U.r, w, h); };
    var draw = function(){ gl.uniform1f(U.t, t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    /* speeds up quickly, then glides to a stop */
    var tick = function(now){
      raf = 0; if (dead) return; var dt = Math.min(.05, (now - last) / 1000); slow = now - last > 42 ? slow + 1 : Math.max(0, slow - 1); last = now;
      if (slow > 14){ dead = true; cv.classList.add('is-weak'); return; }
      var want = now < until ? 5.2 : 0; v += (want - v) * Math.min(1, dt * (want ? 3.4 : 1.7)); t += v * dt; draw();
      if (v > .012 || want) raf = requestAnimationFrame(tick); else v = 0;
    };
    size(); draw();
    addEventListener('resize', function(){ if (!dead){ size(); draw(); } });
    cv.addEventListener('webglcontextlost', function(){ dead = true; cv.classList.add('is-weak'); });
    return { flow: function(s){ if (dead) return; until = performance.now() + (s || .7) * 1000; if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); } }, at: function(x){ t = x; size(); draw(); }, start: START };
  };
})();
