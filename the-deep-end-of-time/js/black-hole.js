/* black-hole.js — Easy3DMaker2000 black hole (three.js r128, no build step)
   A physically based Schwarzschild (non-spinning) black hole drawn as an impostor sphere.
   Every pixel inside the sphere traces a light ray backwards through curved spacetime:
     d²x/dλ² = −(3/2)·h²·x / r⁵      (units: Schwarzschild radius Rs = 2GM/c² = 1, h = |x × v| conserved)
   which reproduces the exact null geodesics of the Schwarzschild metric in Cartesian form.
   The thin accretion disk lies in the hole's local XZ plane from the ISCO (3 Rs) outward and uses
     temperature  T(r) ∝ r^(-3/4) · (1 − √(r_in/r))^(1/4)     (Shakura–Sunyaev / Novikov–Thorne form)
     Keplerian rotation  Ω = √(GM/r³), local orbital speed β = √(Rs / (2(r − Rs)))
     observed shift  g = D · √(1 − Rs/r),  D = 1 / (γ(1 − β cosθ))   (Doppler × gravitational)
     observed intensity ∝ g⁴ · T⁴, colour = black body at g·T
   Rays that cross the disk plane more than once give the lensed images above and below the hole
   and the thin photon ring; rays with impact parameter below 3√3/2 Rs ≈ 2.598 Rs fall in (the shadow).

   const bh = Easy3DBlackHole.create(THREE, {rs: 150});
   scene.add(bh.object);        // a THREE.Group; place and rotate it (disk plane = its local XZ)
   bh.setTime(seconds);         // drives disk rotation (deterministic: same t, same picture)
   bh.setBackground(texture);   // optional equirectangular sky (e.g. the app's nebula) to lens
   bh.set({diskTemp: 9000, doppler: 1, redshift: 1, exposure: 1, speed: 1, diskIn: 3, diskOut: 14});
*/
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Easy3DBlackHole = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var IMPOSTOR = 40; // impostor radius in Rs; lensing fades to zero at its edge so it blends into the sky

  var VERT = [
    'varying vec3 vLocal;',
    'void main(){ vLocal = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'
  ].join('\n');

  var COMMON = [
    'const float PI = 3.14159265359;',
    (typeof VOID_GLSL === 'string' ? VOID_GLSL : ''),
    'uniform mat3 uRot; uniform float uHasBg, uStars;',
    'uniform sampler2D uBg;',
    'float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
    'float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),',
    '             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }',
    'float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }',
    // black-body colour (Tanner Helland fit), returned in linear light, max channel ~1
    'vec3 blackbody(float T){ T = clamp(T, 1000.0, 40000.0) / 100.0; float r, g, b;',
    '  if (T <= 66.0){ r = 1.0; g = clamp(0.3900816 * log(T) - 0.6318414, 0.0, 1.0); b = T <= 19.0 ? 0.0 : clamp(0.5432068 * log(T - 10.0) - 1.1962541, 0.0, 1.0); }',
    '  else { r = clamp(1.292936 * pow(T - 60.0, -0.1332047), 0.0, 1.0); g = clamp(1.129891 * pow(T - 60.0, -0.0755148), 0.0, 1.0); b = 1.0; }',
    '  return pow(vec3(r, g, b), vec3(2.2)); }',
    'vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }',
    // procedural stars + faint galaxy band, in display (sRGB) space
    'vec3 starfield(vec3 d){ vec3 c = vec3(0.0);',
    '  for (int l = 0; l < 2; l++){ float sc = l == 0 ? 90.0 : 220.0; vec3 p = d * sc, cell = floor(p); float h = hash(cell);',
    '    if (h > 0.93){ vec3 sp = cell + vec3(hash(cell + 1.3), hash(cell + 2.7), hash(cell + 4.1)); float dd = length(p - sp);',
    '      float b = (h - 0.93) / 0.07; vec3 tint = mix(vec3(1.0, 0.82, 0.7), vec3(0.75, 0.85, 1.0), hash(cell + 9.0)); c += tint * b * exp(-dd * dd * (l == 0 ? 18.0 : 40.0)) * (l == 0 ? 1.3 : 0.8); } }',
    '  float band = exp(-pow(dot(d, normalize(vec3(0.25, 0.9, 0.35))) / 0.18, 2.0)); c += vec3(0.16, 0.13, 0.2) * band * (0.4 + 0.6 * fbm(d * 6.0));',
    '  return c * uStars; }',
    '/*VOID*/ vec3 background(vec3 dl){ vec3 d = normalize(uRot * dl); vec3 c = pow(clamp(voidSky(d), 0.0, 1.0), vec3(1.0 / 2.2));',
    '  if (uHasBg > 0.5){ float u = atan(d.z, -d.x) / (2.0 * PI); u = fract(u); float v = 0.5 + asin(clamp(d.y, -1.0, 1.0)) / PI; c += texture2D(uBg, vec2(u, v)).rgb; }',
    '  return c; }',
  ].join('\n');

  var FRAG = ['precision highp float;', COMMON,
    'uniform vec3 uCam; uniform float uTime, uSpeed, uIn, uOut, uTemp, uDoppler, uRedshift, uExposure, uGain, uR, uFade, uDiskOpacity;',
    'varying vec3 vLocal;',
    // accretion disk emission at a plane crossing
    'vec4 disk(vec3 p, vec3 rayDir){',
    '  float r = length(p.xz); if (r < uIn || r > uOut) return vec4(0.0);',
    '  float phi = atan(p.z, p.x), om = sqrt(0.5 / (r * r * r)), ang = phi - om * uTime * uSpeed;',
    '  float lr = log(r); vec3 q = vec3(cos(ang) * r, sin(ang) * r, lr * 4.0);',
    '  float n = fbm(q * 0.55 + vec3(0.0, 0.0, uTime * 0.01)), fine = fbm(q * 2.2 - 3.0);',
    '  float rings = 0.55 + 0.45 * sin(lr * 34.0 + n * 7.0 + fine * 2.0);',
    '  float edge = smoothstep(uIn, uIn * 1.08, r) * (1.0 - smoothstep(uOut * 0.62, uOut, r));',
    '  float dens = edge * clamp(0.25 + 0.95 * n * rings + 0.25 * fine, 0.0, 1.4);',
    '  float x = uIn / r, T = uTemp * pow(x, 0.75) * pow(max(1.0 - sqrt(x), 0.0), 0.25) / 0.4878;',
    '  vec3 vdir = vec3(-sin(phi), 0.0, cos(phi)); float beta = min(sqrt(0.5 / max(r - 1.0, 0.01)), 0.999), gam = 1.0 / sqrt(1.0 - beta * beta);',
    '  float D = 1.0 / (gam * (1.0 - beta * dot(vdir, -rayDir))), gg = sqrt(max(1.0 - 1.0 / r, 0.0));',
    '  float g = mix(1.0, D, uDoppler) * mix(1.0, gg, uRedshift);',
    '  float I = pow(g, 4.0) * pow(T / uTemp, 4.0);',
    '  vec3 col = blackbody(T * g) * I * dens * uGain;',
    '  return vec4(col, clamp(dens * uDiskOpacity, 0.0, 1.0)); }',
    'void main(){',
    '  vec3 ro = uCam, rd = normalize(vLocal - uCam);',
    '  float rc = length(ro);',
    '  if (rc > uR){ float b = dot(ro, rd), c = dot(ro, ro) - uR * uR, disc = b * b - c; if (disc < 0.0 || b > 0.0) discard; ro += rd * (-b - sqrt(disc)); }',
    '  vec3 pos = ro, vel = rd; float h2 = dot(cross(pos, vel), cross(pos, vel)), bimp = sqrt(h2);',
    '  vec3 emit = vec3(0.0); float alpha = 0.0; bool captured = false;',
    '  for (int i = 0; i < 230; i++){',
    '    float r = length(pos), dt = clamp(0.045 * r * r / (r + 1.5), 0.012, 1.4);',
    '    vec3 prev = pos;',
    '    vel += (-1.5 * h2 * pos / pow(r, 5.0)) * dt * 0.5; pos += vel * dt; float r2 = length(pos); vel += (-1.5 * h2 * pos / pow(r2, 5.0)) * dt * 0.5;',
    '    if (prev.y * pos.y < 0.0){ float t = prev.y / (prev.y - pos.y); vec4 d = disk(mix(prev, pos, t), normalize(vel)); emit += (1.0 - alpha) * d.rgb * d.a; alpha += (1.0 - alpha) * d.a; if (alpha > 0.995) break; }',
    '    if (r2 < 1.0){ captured = true; break; }',
    '    if (r2 > uR && dot(pos, vel) > 0.0) break;',
    '  }',
    '  vec3 disp = pow(aces(emit * uExposure), vec3(1.0 / 2.2));',
    '  float lens = 1.0 - smoothstep(uFade * uR, 0.97 * uR, bimp);',
    '  vec3 outc = disp; float outa = alpha;',
    '  if (captured){ outa = 1.0; }',
    '  else { float w = (1.0 - alpha) * lens; outc += background(normalize(vel)) * w; outa = alpha + w; }',
    '  gl_FragColor = vec4(outc, outa);',
    '}'
  ].join('\n');

  function create(THREE, opts) {
    opts = opts || {};
    var rs = opts.rs || 1;
    var empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    var U = {
      uCam: { value: new THREE.Vector3() }, uRot: { value: new THREE.Matrix3() }, uTime: { value: 0 }, uSpeed: { value: 1 },
      uIn: { value: 3 }, uOut: { value: 14 }, uTemp: { value: 6500 }, uDoppler: { value: 1 }, uRedshift: { value: 1 },
      uExposure: { value: 1 }, uGain: { value: .75 }, uR: { value: IMPOSTOR }, uHasBg: { value: 0 }, uBg: { value: empty },
      uStars: { value: 1 }, uFade: { value: 0.6 }, uDiskOpacity: { value: 1.4 }
    };
    var mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, uniforms: U, side: THREE.BackSide, transparent: true, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false, fog: false
    });
    var mesh = new THREE.Mesh(new THREE.SphereGeometry(IMPOSTOR, 64, 32), mat);
    mesh.renderOrder = 10; mesh.frustumCulled = false;
    var group = new THREE.Group(); group.add(mesh); group.scale.setScalar(rs);
    var m3 = new THREE.Matrix3(), sc = new THREE.Vector3();
    mesh.onBeforeRender = function (renderer, scene, camera) {
      U.uCam.value.copy(camera.position); mesh.worldToLocal(U.uCam.value);
      mesh.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), sc);
      m3.setFromMatrix4(mesh.matrixWorld).multiplyScalar(1 / sc.x); U.uRot.value.copy(m3);
    };
    var map = { diskTemp: 'uTemp', doppler: 'uDoppler', redshift: 'uRedshift', exposure: 'uExposure', speed: 'uSpeed', diskIn: 'uIn', diskOut: 'uOut', gain: 'uGain', stars: 'uStars', fade: 'uFade', diskOpacity: 'uDiskOpacity' };
    function set(p) { Object.keys(p || {}).forEach(function (k) { if (map[k] && Number.isFinite(+p[k])) U[map[k]].value = +p[k]; }); }
    set(opts);
    return {
      object: group, mesh: mesh, uniforms: U, set: set,
      setTime: function (t) { U.uTime.value = +t || 0; },
      setBackground: function (tex) { U.uBg.value = tex || empty; U.uHasBg.value = tex ? 1 : 0; },
      // approximate colour of the disk's light, for tinting a scene light that comes from the hole
      lightColor: function (THREE_) { var T = U.uTemp.value / 100, c = new (THREE_ || THREE).Color(); var r = T <= 66 ? 1 : Math.min(1, 1.292936 * Math.pow(T - 60, -0.1332047)), g = T <= 66 ? Math.min(1, Math.max(0, 0.3900816 * Math.log(T) - 0.6318414)) : Math.min(1, 1.129891 * Math.pow(T - 60, -0.0755148)), b = T >= 66 ? 1 : T <= 19 ? 0 : Math.min(1, Math.max(0, 0.5432068 * Math.log(T - 10) - 1.1962541)); return c.setRGB(r, g, b); },
      dispose: function () { mesh.geometry.dispose(); mat.dispose(); empty.dispose(); }
    };
  }

  // matching unlensed sky (same stars and background) for scenes that have no sky of their own
  function createSky(THREE, bh, radius) {
    var U = { uRot: { value: new THREE.Matrix3() }, uHasBg: bh.uniforms.uHasBg, uStars: bh.uniforms.uStars, uBg: bh.uniforms.uBg };
    var mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: ['precision highp float;', COMMON, 'varying vec3 vW; void main(){ gl_FragColor = vec4(background(normalize(vW - cameraPosition)), 1.0); }'].join('\n') });
    var m = new THREE.Mesh(new THREE.SphereGeometry(radius || 5000, 48, 24), mat); m.frustumCulled = false; m.renderOrder = -1;
    m.onBeforeRender = function (r, s, cam) { m.position.copy(cam.position); m.updateMatrixWorld(); };
    return m;
  }

  return {
    version: '1.0.0', create: create, createSky: createSky, IMPOSTOR_RS: IMPOSTOR,
    // characteristic radii in units of the Schwarzschild radius Rs
    physics: { horizon: 1, photonSphere: 1.5, shadowRadius: 1.5 * Math.sqrt(3), isco: 3 }
  };
}));
