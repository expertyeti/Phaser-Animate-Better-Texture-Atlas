function P(e) {
  return e.charCodeAt(0) === 65279 ? e.slice(1) : e;
}
function T(e) {
  if (e.MX) return e.MX;
  if (e.M3D) {
    const r = e.M3D;
    return [r[0], r[1], r[4], r[5], r[12], r[13]];
  }
  return [1, 0, 0, 1, 0, 0];
}
function D(e) {
  if (e == null) return null;
  if (typeof e == "string") return e.toLowerCase();
  switch (e) {
    case 0:
      return "lighter";
    case 1:
      return null;
    case 2:
      return "darken";
    case 3:
      return "difference";
    case 4:
      return "destination-out";
    case 5:
      return "hard-light";
    case 6:
      return "exclusion";
    case 7:
      return "source-over";
    case 8:
      return "lighten";
    case 9:
      return "multiply";
    case 10:
      return "source-over";
    case 11:
      return "overlay";
    case 12:
      return "screen";
    case 13:
      return "source-over";
    case 14:
      return "difference";
    default:
      return "source-over";
  }
}
function N(e, r) {
  const o = e.FR;
  for (let s = 0; s < o.length; s++) {
    const t = o[s], n = t.I || 0, a = t.DU || 1;
    if (r >= n && r < n + a) return t;
  }
  return null;
}
function O(e) {
  let r = 0;
  for (const o of e.TL.L)
    for (const s of o.FR)
      r = Math.max(r, (s.I || 0) + (s.DU || 1));
  return r || 1;
}
function K(e) {
  let r = 0;
  for (const o of e.AN.TL.L)
    for (const s of o.FR)
      r = Math.max(r, (s.I || 0) + (s.DU || 1));
  return r || 1;
}
function E(e, r, o) {
  if (typeof r == "string")
    try {
      r = JSON.parse(P(r));
    } catch {
      throw new Error("Spritemap JSON parse failed");
    }
  if (typeof o == "string")
    try {
      o = JSON.parse(P(o));
    } catch {
      throw new Error("Animation JSON parse failed");
    }
  if (!r || !r.ATLAS || !r.ATLAS.SPRITES) throw new Error("Invalid spritemap JSON");
  if (!o || !o.AN || !o.SD) throw new Error("Invalid Animation JSON");
  const s = /* @__PURE__ */ new Map();
  for (const n of r.ATLAS.SPRITES) s.set(n.SPRITE.name, n.SPRITE);
  const t = /* @__PURE__ */ new Map();
  for (const n of o.SD.S || []) t.set(n.SN, n);
  return {
    image: e,
    spriteMap: s,
    symbolMap: t,
    animation: o,
    fps: o.MD && o.MD.FRT || 24,
    width: o.MD && o.MD.W || 0,
    height: o.MD && o.MD.H || 0,
    totalFrames: K(o)
  };
}
function B(e) {
  const r = e.animation, o = [], s = /* @__PURE__ */ new Set();
  for (const i of r.AN.TL.L)
    for (const l of i.FR)
      l.N && l.N !== "None" && !s.has(l.N) && (s.add(l.N), o.push({ name: l.N, type: "label", start: l.I || 0, duration: l.DU || 1 }));
  if (o.length > 0)
    return o.sort((i, l) => i.start - l.start), o;
  const t = r.AN.TL.L, n = t.filter((i) => i.FR && i.FR.some((l) => (l.E || []).some((f) => f.SI || f.ASI))), a = t.map((i) => {
    if (!i.FR || !i.FR.length) return [];
    const l = [...i.FR].sort((p, _) => (p.I || 0) - (_.I || 0));
    let f = null, h = 0, m = 0;
    const g = [];
    for (const p of l) {
      const _ = p.I || 0, v = p.DU || 1, b = p.E && p.E[0], u = b && b.SI && b.SI.SN || null;
      u !== f && (f != null && g.push({ name: f, start: h, duration: _ - h }), f = u, h = _), m = _ + v;
    }
    return f != null && g.push({ name: f, start: h, duration: m - h }), g.filter((p) => p.name && p.duration > 0);
  });
  let c = [];
  for (const i of a) i.length > c.length && (c = i);
  if (n.length === 1 && c.length >= 2) {
    for (const i of c)
      o.push({ name: i.name, type: "label", start: i.start, duration: i.duration });
    return o;
  }
  if (n.length >= 2) {
    const i = /* @__PURE__ */ new Set();
    for (const l of t)
      for (const f of l.FR)
        for (const h of f.E || [])
          h.SI && h.SI.SN && i.add(h.SI.SN);
    for (const l of i) {
      const f = e.symbolMap.get(l);
      if (!f || s.has(l)) continue;
      s.add(l);
      const h = O(f);
      h < 2 || o.push({ name: l, type: "symbol", symbol: f, start: 0, duration: h });
    }
    return o.sort((l, f) => l.name.localeCompare(f.name)), o;
  }
  return o;
}
function Y(e, r) {
  return r ? r.duration | 0 : e.totalFrames;
}
function $(e) {
  return e.fps;
}
function k(e, r) {
  let o = 1 / 0, s = 1 / 0, t = -1 / 0, n = -1 / 0;
  const a = r && r.type === "symbol", c = a ? r.symbol.TL : e.animation.AN.TL, i = r ? r.start : 0, l = r ? r.start + r.duration : e.totalFrames, h = !a && e.animation.AN.STI && e.animation.AN.STI.SI, m = h ? T(h) : [1, 0, 0, 1, 0, 0];
  function g(u, d) {
    return [
      u[0] * d[0] + u[2] * d[1],
      u[1] * d[0] + u[3] * d[1],
      u[0] * d[2] + u[2] * d[3],
      u[1] * d[2] + u[3] * d[3],
      u[0] * d[4] + u[2] * d[5] + u[4],
      u[1] * d[4] + u[3] * d[5] + u[5]
    ];
  }
  function p(u, d, y) {
    return [u[0] * d + u[2] * y + u[4], u[1] * d + u[3] * y + u[5]];
  }
  function _(u, d) {
    const y = e.spriteMap.get(u.N);
    if (!y) return;
    const A = g(d, T(u)), w = y.rotated ? y.h : y.w, S = y.rotated ? y.w : y.h;
    for (const [M, I] of [[0, 0], [w, 0], [0, S], [w, S]]) {
      const [F, L] = p(A, M, I);
      F < o && (o = F), F > t && (t = F), L < s && (s = L), L > n && (n = L);
    }
  }
  function v(u, d, y) {
    const A = e.symbolMap.get(u.SN);
    if (!A) return;
    const w = O(A), S = u.FF || 0;
    let M;
    switch (u.LP || "LP") {
      case "SF":
      case "singleframe":
        M = S;
        break;
      case "PO":
      case "playonce":
        M = Math.min(S + d, w - 1);
        break;
      default:
        M = ((S + d) % w + w) % w;
    }
    b(A.TL, M, g(y, T(u)));
  }
  function b(u, d, y) {
    for (let A = u.L.length - 1; A >= 0; A--) {
      const w = u.L[A];
      if (w.LT === "Clp") continue;
      const S = N(w, d);
      if (!S) continue;
      const M = d - (S.I || 0);
      for (const I of S.E || [])
        I.ASI ? _(I.ASI, y) : I.SI && v(I.SI, M, y);
    }
  }
  for (let u = i; u < l; u++) b(c, u, m);
  return o === 1 / 0 ? null : {
    minX: o,
    minY: s,
    maxX: t,
    maxY: n,
    width: Math.ceil(t - o),
    height: Math.ceil(n - s)
  };
}
function G(e, r, o) {
  let s = 0;
  if (r.F && r.F.length > 0)
    for (const c of r.F)
      c.N === "BLF" && (s = Math.max(c.BLX || 0, c.BLY || 0));
  if (s === 0) {
    o(e);
    return;
  }
  const t = document.createElement("canvas");
  t.width = e.canvas.width, t.height = e.canvas.height;
  const n = t.getContext("2d"), a = e.getTransform();
  n.setTransform(a), o(n), e.save(), e.setTransform(1, 0, 0, 1, 0, 0), e.filter = `blur(${s / 2}px)`, e.drawImage(t, 0, 0), e.restore();
}
function C(e, r, o) {
  G(e, o, (s) => {
    const t = r.spriteMap.get(o.N);
    if (!t) return;
    const n = T(o);
    s.save(), s.transform(n[0], n[1], n[2], n[3], n[4], n[5]);
    const a = D(o.B);
    if (a && (s.globalCompositeOperation = a), o.C) {
      const c = o.C;
      let i = 1;
      (c.M === "CA" || c.M === "Alpha" || c.M === "AD" || c.M === "Advanced") && (i = c.AM != null ? c.AM : 1), i !== 1 && (s.globalAlpha *= Math.max(0, Math.min(1, i)));
    }
    t.rotated && (s.translate(0, t.w), s.rotate(-Math.PI / 2)), s.drawImage(r.image, t.x, t.y, t.w, t.h, 0, 0, t.w, t.h), s.restore();
  });
}
function R(e, r, o, s) {
  G(e, o, (t) => {
    const n = r.symbolMap.get(o.SN);
    if (!n) return;
    const a = O(n), c = o.FF || 0;
    let i;
    switch (o.LP || "LP") {
      case "SF":
      case "singleframe":
        i = c;
        break;
      case "PO":
      case "playonce":
        i = Math.min(c + s, a - 1);
        break;
      default:
        i = ((c + s) % a + a) % a;
    }
    const l = T(o);
    if (t.save(), t.transform(l[0], l[1], l[2], l[3], l[4], l[5]), o.C) {
      const h = o.C;
      let m = 1;
      (h.M === "CA" || h.M === "Alpha" || h.M === "AD" || h.M === "Advanced") && (m = h.AM != null ? h.AM : 1), m !== 1 && (t.globalAlpha *= Math.max(0, Math.min(1, m)));
    }
    const f = D(o.B);
    f && (t.globalCompositeOperation = f), X(t, r, n.TL, i), t.restore();
  });
}
function W(e, r, o, s, t) {
  t = t || {};
  const n = s.getContext("2d");
  n.setTransform(1, 0, 0, 1, 0, 0), t.backgroundColor ? (n.fillStyle = t.backgroundColor, n.fillRect(0, 0, s.width, s.height)) : t.clear !== !1 && n.clearRect(0, 0, s.width, s.height), (t.tx || t.ty) && n.translate(t.tx || 0, t.ty || 0);
  const a = r && r.type === "symbol", c = a ? r.symbol.TL : e.animation.AN.TL, i = r ? r.start : 0, l = !a, f = i + (o | 0);
  if (n.save(), l) {
    const h = e.animation.AN.STI && e.animation.AN.STI.SI;
    if (h) {
      const m = T(h);
      n.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    }
  }
  X(n, e, c, f), n.restore();
}
function X(e, r, o, s) {
  const t = o.L, n = {}, a = {};
  for (let c = 0; c < t.length; c++) {
    const i = t[c];
    i.LT === "Clp" && (n[i.LN] = i), i.Clpb && (a[i.LN] = i.Clpb);
  }
  for (let c = t.length - 1; c >= 0; c--) {
    const i = t[c];
    if (i.LT === "Clp") continue;
    const l = N(i, s);
    if (!l) continue;
    const f = s - (l.I || 0), h = D(l.B);
    if (e.save(), h && (e.globalCompositeOperation = h), i.Clpb && n[i.Clpb])
      H(e, r, i, n[i.Clpb], s);
    else
      for (const m of l.E || [])
        m.ASI ? C(e, r, m.ASI) : m.SI && R(e, r, m.SI, f);
    e.restore();
  }
}
function H(e, r, o, s, t) {
  const n = N(o, t), a = N(s, t);
  if (!n || !a) return;
  const c = document.createElement("canvas");
  c.width = e.canvas.width, c.height = e.canvas.height;
  const i = c.getContext("2d"), l = e.getTransform();
  i.setTransform(l);
  const f = t - (n.I || 0);
  for (const m of n.E || [])
    m.ASI ? C(i, r, m.ASI) : m.SI && R(i, r, m.SI, f);
  i.globalCompositeOperation = "destination-in";
  const h = t - (a.I || 0);
  for (const m of a.E || [])
    m.ASI ? C(i, r, m.ASI) : m.SI && R(i, r, m.SI, h);
  e.save(), e.setTransform(1, 0, 0, 1, 0, 0), e.drawImage(c, 0, 0), e.restore();
}
const j = /* @__PURE__ */ new Map();
function J(e) {
  class r extends e.Loader.MultiFile {
    constructor(s, t, n, a, c) {
      const i = new e.Loader.FileTypes.ImageFile(s, t + "__bta_png", n), l = new e.Loader.FileTypes.JSONFile(s, t + "__bta_sm", a), f = new e.Loader.FileTypes.JSONFile(s, t + "__bta_anim", c);
      super(s, "btaAtlas", t, [i, l, f]), this._userKey = t;
    }
    addToCache() {
      if (this.isReadyToProcess()) {
        const s = this.files[0], t = this.files[1], n = this.files[2];
        s.addToCache(), t.addToCache(), n.addToCache();
        const a = s.data, c = this.loader.cacheManager.json.get(t.key), i = this.loader.cacheManager.json.get(n.key);
        try {
          const l = E(a, c, i);
          j.set(this._userKey, l), this.complete = !0;
        } catch (l) {
          console.error('WebMaps: failed to build atlas "' + this._userKey + '":', l), this.complete = !0;
        }
      }
    }
  }
  return r;
}
function q(e) {
  class r extends e.GameObjects.Image {
    constructor(s, t, n, a) {
      const c = j.get(a);
      if (!c) throw new Error('WebMaps: BTA atlas not loaded: "' + a + '"');
      const i = Math.max(2, c.width || 256), l = Math.max(2, c.height || 256), f = "__bta__" + a + "_" + Math.random().toString(36).slice(2), h = s.textures.createCanvas(f, i, l);
      super(s, t, n, f), this.atlas = c, this.atlasKey = a, this._tex = h, this._canvas = h.getSourceImage(), this.fps = c.fps, this.loop = !0, this.onComplete = null, this.animations = B(c), this.labelNames = this.animations.map((m) => m.name), this._currentAnim = null, this._frame = 0, this._acc = 0, this._tx = 0, this._ty = 0, this._playing = !1;
    }
    // Integración nativa para que la escena haga el "tick"
    preUpdate(s, t) {
      if (!this._currentAnim || !this._playing) return;
      t == null && (t = 1e3 / 60), this._acc += t;
      const n = 1e3 / Math.max(1, this.fps);
      let a = !1;
      for (; this._acc >= n; ) {
        if (this._acc -= n, this._frame++, this._frame >= this._currentAnim.duration)
          if (this.loop)
            this._frame = 0;
          else {
            this._frame = this._currentAnim.duration - 1, this._playing = !1, this.onComplete && this.onComplete(this._currentAnim.name);
            break;
          }
        a = !0;
      }
      a && this._renderCurrent();
    }
    playAnim(s, t = !1) {
      const n = this.animations.find((a) => a.name === s);
      return n ? !t && this._currentAnim === n ? this : (this._currentAnim = n, this._frame = 0, this._acc = 0, this._playing = !0, this._fitCanvas(), this._renderCurrent(), this) : (console.warn('WebMaps: animation not found: "' + s + '"'), this);
    }
    stopAnim() {
      return this._playing = !1, this;
    }
    pauseAnim() {
      return this._playing = !1, this;
    }
    resumeAnim() {
      return this._currentAnim && (this._playing = !0), this;
    }
    gotoFrame(s) {
      if (!this._currentAnim) return this;
      const t = this._currentAnim.duration;
      return this._frame = Math.max(0, Math.min(t - 1, s | 0)), this._renderCurrent(), this;
    }
    get currentAnimation() {
      return this._currentAnim ? this._currentAnim.name : null;
    }
    _fitCanvas() {
      const t = k(this.atlas, this._currentAnim);
      let n, a;
      t ? (n = Math.max(2, t.width + 8 * 2), a = Math.max(2, t.height + 8 * 2), this._tx = -Math.floor(t.minX) + 8, this._ty = -Math.floor(t.minY) + 8) : (n = Math.max(2, this.atlas.width || 256), a = Math.max(2, this.atlas.height || 256), this._tx = 0, this._ty = 0), (this._canvas.width !== n || this._canvas.height !== a) && this._tex.setSize(n, a), this.setDisplayOrigin(this._tx, this._ty);
    }
    _renderCurrent() {
      W(this.atlas, this._currentAnim, this._frame, this._canvas, {
        tx: this._tx,
        ty: this._ty
      }), this._tex.refresh();
    }
    destroy(s) {
      try {
        this._tex && this.scene && this.scene.textures && this.scene.textures.remove(this._tex.key);
      } catch {
      }
      super.destroy(s);
    }
  }
  return r;
}
let U = !1;
function z(e, r) {
  if (U) return;
  if (!e || !e.GameObjects || !e.Loader)
    throw new Error("WebMaps.registerPhaser: a Phaser 3 instance is required");
  const o = J(e), s = q(e);
  e.Loader.FileTypesManager.register("BTA", function(t, n, a, c) {
    let i, l, f;
    typeof t == "object" ? (i = t.png, l = t.spritemap, f = t.animation, t = t.key) : a && c ? (i = n, l = a, f = c) : (i = `${n}/spritemap1.png`, l = `${n}/spritemap1.json`, f = `${n}/Animation.json`);
    const h = new o(this, t, i, l, f);
    return this.addFile(h.files), this;
  }), e.GameObjects.GameObjectFactory.register("BTA", function(t, n, a) {
    const c = new s(this.scene, t, n, a);
    return this.displayList.add(c), this.updateList.add(c), c;
  }), e.GameObjects.GameObjectCreator.register("BTA", function(t, n) {
    const a = new s(this.scene, t.x || 0, t.y || 0, t.key);
    return n !== !1 && (this.displayList.add(a), this.updateList.add(a)), a;
  }), r.BTA = s, e.WebMaps = r, U = !0;
}
async function V(e, r, o) {
  function s(f) {
    return typeof f == "string" ? fetch(f).then((h) => h.text()) : f && typeof f.text == "function" ? f.text() : Promise.reject(new Error("Expected URL/File/Blob"));
  }
  function t(f) {
    return new Promise((h, m) => {
      const g = new Image();
      let p, _ = !1;
      typeof f == "string" ? (g.crossOrigin = "anonymous", p = f) : (p = URL.createObjectURL(f), _ = !0), g.onload = () => {
        _ && URL.revokeObjectURL(p), h(g);
      }, g.onerror = () => {
        _ && URL.revokeObjectURL(p), m(new Error("PNG load failed"));
      }, g.src = p;
    });
  }
  const [n, a, c] = await Promise.all([
    typeof r == "object" && !r.text ? null : s(r),
    typeof o == "object" && !o.text ? null : s(o),
    t(e)
  ]);
  return E(c, n || r, a || o);
}
const x = {
  load: V,
  buildAtlas: E,
  getAnimations: B,
  getFrameCount: Y,
  getFps: $,
  computeBounds: k,
  renderFrame: W,
  _atlasCache: j,
  registerPhaser: function(e) {
    z(e, x);
  }
};
if (typeof window < "u" && (window.WebMaps = x, window.Phaser && window.Phaser.GameObjects))
  try {
    x.registerPhaser(window.Phaser);
  } catch (e) {
    console.error(e);
  }
export {
  x as default
};
