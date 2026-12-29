// Living photographs: a WebGL canvas that draws a photo with its depth map. No dependencies. Loaded only when motion is allowed.
// Living photos: a photo plus its depth map, drawn so the view can shift, mist can drift between
// the hills, and one place can open out of the distance of another.
  const VS = "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;varying vec2 u;uniform sampler2D A,B,a,b;uniform vec2 R,Sa,Sb,m;uniform float t,p,z,fogA,fogB,w;
  float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fbm(vec2 q){return n(q)*.5+n(q*2.1+3.)*.28+n(q*4.3)*.14+n(q*8.7)*.08;}
  vec2 cover(vec2 q,vec2 s){float r=R.x/R.y,i=s.x/s.y;vec2 k=r>i?vec2(1.,i/r):vec2(r/i,1.);return (q-.5)*k+.5;}
  vec4 view(sampler2D T,sampler2D D,vec2 s,float push,float fog,float base){
    vec2 c=vec2(.5,.54),w=(u-c)/base,q=c+w;float d=0.;
    for(int i=0;i<14;i++){d=texture2D(D,cover(q,s)).r;vec2 g=c+w/(1.+push*d*d)-m*(d-.32);q=mix(q,g,.55);}
    vec2 k=cover(clamp(q,.002,.998),s);vec3 col=texture2D(T,k).rgb;
    float band=smoothstep(.03,.2,d)*(1.-smoothstep(.3,.8,d));
    float mist=smoothstep(.34,.78,fbm(vec2(q.x*2.6-t*.028,q.y*6.+t*.006)))*band*fog;
    vec3 air=mix(texture2D(T,cover(vec2(q.x,.8),s)).rgb,vec3(.9,.92,.94),.35);
    return vec4(mix(col,air,mist*.8),d);}
  void main(){float e=p*p*(3.-2.*p);vec4 x=view(A,a,Sa,z+e*mix(2.6,.55,w),fogA,1.07);vec3 c=x.rgb;
    if(p>.001){vec4 y=view(B,b,Sb,z+(1.-e)*.5,fogB,1.07+(1.-e)*.22);float edge=x.a*.72*(1.-w)+fbm(u*vec2(5.,4.)+t*.05)*mix(.2,.75,w);
      float k=smoothstep(edge-.02-w*.16,edge+.16+w*.1,p*1.2-.08);c=mix(x.rgb,y.rgb,k);c+=y.rgb*k*(1.-k)*.5;}
    gl_FragColor=vec4(c,1.);}`;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  export class Living {
    constructor(canvas, { max = 1.75 } = {}) {
      const g = (this.g = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }));
      if (!g) throw new Error("no webgl");
      this.c = canvas; this.max = max; this.cache = new Map(); this.from = this.to = null; this.p = 0; this.z = 0; this.mx = this.my = this.tx = this.ty = 0;
      const pr = (this.pr = g.createProgram());
      for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(pr, o); }
      g.linkProgram(pr); g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, "p"); g.vertexAttribPointer(g.getAttribLocation(pr, "p"), 2, g.FLOAT, false, 0, 0); g.enableVertexAttribArray(g.getAttribLocation(pr, "p"));
      this.u = {}; for (const k of ["A", "B", "a", "b", "R", "Sa", "Sb", "m", "t", "p", "z", "fogA", "fogB", "w"]) this.u[k] = g.getUniformLocation(pr, k);
      [["A", 0], ["a", 1], ["B", 2], ["b", 3]].forEach(([k, i]) => g.uniform1i(this.u[k], i));
    }
    tex(src) {
      return new Promise((ok, no) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); ok({ t, w: im.naturalWidth, h: im.naturalHeight }); }; im.onerror = no; im.src = src; });
    }
    /** A photo without a depth map gets a flat one: it still drifts and dissolves, it just has no parallax. */
    flatOr(src) { return (src ? this.tex(src) : Promise.reject()).catch(() => { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, 1, 1, 0, g.RGB, g.UNSIGNED_BYTE, new Uint8Array([82, 82, 82])); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return { t, w: 1, h: 1, flat: true }; }); }
    load(img) { const k = img.currentSrc || img.src; if (!this.cache.has(k)) this.cache.set(k, Promise.all([this.tex(img.src), this.flatOr(img.dataset.depth || (img.closest("[data-depth]") || { dataset: {} }).dataset.depth)]).then(([c, d]) => ({ c, d, fog: d.flat ? 0 : /night|milky|temple|char-minar/.test(k) ? 0.12 : 0.85, cloud: /diveagar|ellora/.test(k) ? 0.85 : 0 }))); return this.cache.get(k); }
    size() { const r = Math.min(devicePixelRatio || 1, this.max), w = Math.round(this.c.clientWidth * r), h = Math.round(this.c.clientHeight * r); if (w && (this.c.width !== w || this.c.height !== h)) { this.c.width = w; this.c.height = h; } }
    draw(now) {
      if (!this.from) return; const g = this.g, u = this.u, A = this.from, B = this.to || A; this.size();
      if (this.anim) { const k = Math.min(1, (now - this.anim.t) / this.anim.d); this.p = k; if (k >= 1) { this.from = this.to; this.to = null; this.p = 0; const f = this.anim.ok; this.anim = null; f(); return this.draw(now); } }
      this.mx += (this.tx - this.mx) * 0.06; this.my += (this.ty - this.my) * 0.06;
      g.viewport(0, 0, this.c.width, this.c.height); [A.c.t, A.d.t, B.c.t, B.d.t].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); });
      const s = still.matches ? 0 : now / 1000; g.uniform2f(u.R, this.c.width, this.c.height); g.uniform2f(u.Sa, A.c.w, A.c.h); g.uniform2f(u.Sb, B.c.w, B.c.h);
      g.uniform2f(u.m, this.mx * 0.05 + Math.sin(s * 0.23) * 0.011, -this.my * 0.03 + Math.cos(s * 0.19) * 0.006); g.uniform1f(u.t, s); g.uniform1f(u.p, this.p); g.uniform1f(u.z, this.z + 0.06 + Math.sin(s * 0.13) * 0.05); g.uniform1f(u.fogA, A.fog); g.uniform1f(u.fogB, B.fog); g.uniform1f(u.w, A.cloud);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
    async show(img) { this.from = await this.load(img); this.to = null; this.p = 0; }
    async go(img, d = 1900) { const n = await this.load(img); if (this.anim) { this.from = this.to; this.anim.ok(); this.anim = null; } this.to = n; return new Promise((ok) => (this.anim = { t: performance.now(), d, ok })); }
    seek(list, f) { const i = Math.min(list.length - 1, Math.floor(f)), n = list[Math.min(list.length - 1, i + 1)]; if (!list[i]) return; this.from = list[i]; this.to = n || list[i]; this.p = n && n !== list[i] ? f - i : 0; }
    end() { const x = this.g.getExtension("WEBGL_lose_context"); x && x.loseContext(); }
  }
