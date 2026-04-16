// Liquid gradient — Scheme 5 only
// Colors: #F15A22 (orange) · #004238 (dark teal) · #000000 (black)

class TouchTexture {
  constructor() {
    this.size = 64;
    this.width = this.height = this.size;
    this.maxAge = 64;
    this.radius = 0.25 * this.size;
    this.trail = [];
    this.last = null;
    this.initTexture();
  }

  initTexture() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.fillStyle = 'black';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.texture = new THREE.Texture(this.canvas);
  }

  update() {
    this.ctx.fillStyle = 'black';
    this.ctx.fillRect(0, 0, this.width, this.height);

    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i];
      const f = p.force * (1 / this.maxAge) * (1 - p.age / this.maxAge);
      p.x += p.vx * f;
      p.y += p.vy * f;
      p.age++;
      if (p.age > this.maxAge) { this.trail.splice(i, 1); continue; }

      const pos = { x: p.x * this.width, y: (1 - p.y) * this.height };
      let intensity = p.age < this.maxAge * 0.3
        ? Math.sin((p.age / (this.maxAge * 0.3)) * (Math.PI / 2))
        : -(1 - (p.age - this.maxAge * 0.3) / (this.maxAge * 0.7)) * ((1 - (p.age - this.maxAge * 0.3) / (this.maxAge * 0.7)) - 2);
      intensity *= p.force;

      const color = `${((p.vx + 1) / 2) * 255}, ${((p.vy + 1) / 2) * 255}, ${intensity * 255}`;
      const offset = this.size * 5;
      this.ctx.shadowOffsetX = offset;
      this.ctx.shadowOffsetY = offset;
      this.ctx.shadowBlur = this.radius;
      this.ctx.shadowColor = `rgba(${color}, ${0.2 * intensity})`;
      this.ctx.beginPath();
      this.ctx.fillStyle = 'rgba(255,0,0,1)';
      this.ctx.arc(pos.x - offset, pos.y - offset, this.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.texture.needsUpdate = true;
  }

  addTouch(point) {
    let force = 0, vx = 0, vy = 0;
    if (this.last) {
      const dx = point.x - this.last.x;
      const dy = point.y - this.last.y;
      if (dx === 0 && dy === 0) return;
      const d = Math.sqrt(dx * dx + dy * dy);
      vx = dx / d; vy = dy / d;
      force = Math.min((dx * dx + dy * dy) * 20000, 2.0);
    }
    this.last = { x: point.x, y: point.y };
    this.trail.push({ x: point.x, y: point.y, age: 0, force, vx, vy });
  }
}

(function () {
  if (typeof THREE === 'undefined') {
    console.error('gradient.js: THREE not loaded');
    return;
  }

  // --- Renderer ---
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
    stencil: false,
    depth: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.domElement.id = 'gradientCanvas';
  document.body.insertBefore(renderer.domElement, document.body.firstChild);

  // --- Scene / Camera ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0e27);
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 10000);
  camera.position.z = 50;

  function getViewSize() {
    const h = Math.abs(camera.position.z * Math.tan((camera.fov * Math.PI / 180) / 2) * 2);
    return { width: h * camera.aspect, height: h };
  }

  // --- Touch texture ---
  const touch = new TouchTexture();

  // --- Uniforms (Scheme 5: orange + dark teal + black) ---
  const uniforms = {
    uTime:          { value: 0 },
    uResolution:    { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uColor1:        { value: new THREE.Vector3(0.945, 0.353, 0.133) }, // #F15A22
    uColor2:        { value: new THREE.Vector3(0.0,   0.259, 0.22)  }, // #004238
    uColor3:        { value: new THREE.Vector3(0.945, 0.353, 0.133) }, // #F15A22
    uColor4:        { value: new THREE.Vector3(0.0,   0.0,   0.0)   }, // #000000
    uColor5:        { value: new THREE.Vector3(0.945, 0.353, 0.133) }, // #F15A22
    uColor6:        { value: new THREE.Vector3(0.0,   0.0,   0.0)   }, // #000000
    uSpeed:         { value: 1.5 },
    uIntensity:     { value: 1.8 },
    uTouchTexture:  { value: touch.texture },
    uGrainIntensity:{ value: 0.08 },
    uDarkNavy:      { value: new THREE.Vector3(0.039, 0.055, 0.153) },
    uGradientSize:  { value: 0.45 },
    uGradientCount: { value: 12.0 },
    uColor1Weight:  { value: 0.5 },
    uColor2Weight:  { value: 1.8 }
  };

  // --- Geometry / Material ---
  const vs = `
    varying vec2 vUv;
    void main() {
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      vUv = uv;
    }
  `;

  const fs = `
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec3 uColor1, uColor2, uColor3, uColor4, uColor5, uColor6;
    uniform float uSpeed, uIntensity;
    uniform sampler2D uTouchTexture;
    uniform float uGrainIntensity;
    uniform vec3 uDarkNavy;
    uniform float uGradientSize, uGradientCount, uColor1Weight, uColor2Weight;
    varying vec2 vUv;
    #define PI 3.14159265359

    float grain(vec2 uv, float t) {
      vec2 g = uv * uResolution * 0.5;
      return fract(sin(dot(g + t, vec2(12.9898, 78.233))) * 43758.5453) * 2.0 - 1.0;
    }

    vec3 getGradient(vec2 uv, float t) {
      float r = uGradientSize;
      vec2 c1  = vec2(0.5 + sin(t*uSpeed*0.40)*0.40, 0.5 + cos(t*uSpeed*0.50)*0.40);
      vec2 c2  = vec2(0.5 + cos(t*uSpeed*0.60)*0.50, 0.5 + sin(t*uSpeed*0.45)*0.50);
      vec2 c3  = vec2(0.5 + sin(t*uSpeed*0.35)*0.45, 0.5 + cos(t*uSpeed*0.55)*0.45);
      vec2 c4  = vec2(0.5 + cos(t*uSpeed*0.50)*0.40, 0.5 + sin(t*uSpeed*0.40)*0.40);
      vec2 c5  = vec2(0.5 + sin(t*uSpeed*0.70)*0.35, 0.5 + cos(t*uSpeed*0.60)*0.35);
      vec2 c6  = vec2(0.5 + cos(t*uSpeed*0.45)*0.50, 0.5 + sin(t*uSpeed*0.65)*0.50);
      vec2 c7  = vec2(0.5 + sin(t*uSpeed*0.55)*0.38, 0.5 + cos(t*uSpeed*0.48)*0.42);
      vec2 c8  = vec2(0.5 + cos(t*uSpeed*0.65)*0.36, 0.5 + sin(t*uSpeed*0.52)*0.44);
      vec2 c9  = vec2(0.5 + sin(t*uSpeed*0.42)*0.41, 0.5 + cos(t*uSpeed*0.58)*0.39);
      vec2 c10 = vec2(0.5 + cos(t*uSpeed*0.48)*0.37, 0.5 + sin(t*uSpeed*0.62)*0.43);
      vec2 c11 = vec2(0.5 + sin(t*uSpeed*0.68)*0.33, 0.5 + cos(t*uSpeed*0.44)*0.46);
      vec2 c12 = vec2(0.5 + cos(t*uSpeed*0.38)*0.39, 0.5 + sin(t*uSpeed*0.56)*0.41);

      float i1  = 1.0 - smoothstep(0.0, r, length(uv-c1));
      float i2  = 1.0 - smoothstep(0.0, r, length(uv-c2));
      float i3  = 1.0 - smoothstep(0.0, r, length(uv-c3));
      float i4  = 1.0 - smoothstep(0.0, r, length(uv-c4));
      float i5  = 1.0 - smoothstep(0.0, r, length(uv-c5));
      float i6  = 1.0 - smoothstep(0.0, r, length(uv-c6));
      float i7  = 1.0 - smoothstep(0.0, r, length(uv-c7));
      float i8  = 1.0 - smoothstep(0.0, r, length(uv-c8));
      float i9  = 1.0 - smoothstep(0.0, r, length(uv-c9));
      float i10 = 1.0 - smoothstep(0.0, r, length(uv-c10));
      float i11 = 1.0 - smoothstep(0.0, r, length(uv-c11));
      float i12 = 1.0 - smoothstep(0.0, r, length(uv-c12));

      vec2 rv1 = uv - 0.5;
      float a1 = t * uSpeed * 0.15;
      rv1 = vec2(rv1.x*cos(a1)-rv1.y*sin(a1), rv1.x*sin(a1)+rv1.y*cos(a1)) + 0.5;
      vec2 rv2 = uv - 0.5;
      float a2 = -t * uSpeed * 0.12;
      rv2 = vec2(rv2.x*cos(a2)-rv2.y*sin(a2), rv2.x*sin(a2)+rv2.y*cos(a2)) + 0.5;
      float ri1 = 1.0 - smoothstep(0.0, 0.8, length(rv1-0.5));
      float ri2 = 1.0 - smoothstep(0.0, 0.8, length(rv2-0.5));

      vec3 col = vec3(0.0);
      col += uColor1 * i1  * (0.55 + 0.45*sin(t*uSpeed))       * uColor1Weight;
      col += uColor2 * i2  * (0.55 + 0.45*cos(t*uSpeed*1.2))   * uColor2Weight;
      col += uColor3 * i3  * (0.55 + 0.45*sin(t*uSpeed*0.8))   * uColor1Weight;
      col += uColor4 * i4  * (0.55 + 0.45*cos(t*uSpeed*1.3))   * uColor2Weight;
      col += uColor5 * i5  * (0.55 + 0.45*sin(t*uSpeed*1.1))   * uColor1Weight;
      col += uColor6 * i6  * (0.55 + 0.45*cos(t*uSpeed*0.9))   * uColor2Weight;
      col += uColor1 * i7  * (0.55 + 0.45*sin(t*uSpeed*1.4))   * uColor1Weight;
      col += uColor2 * i8  * (0.55 + 0.45*cos(t*uSpeed*1.5))   * uColor2Weight;
      col += uColor3 * i9  * (0.55 + 0.45*sin(t*uSpeed*1.6))   * uColor1Weight;
      col += uColor4 * i10 * (0.55 + 0.45*cos(t*uSpeed*1.7))   * uColor2Weight;
      col += uColor5 * i11 * (0.55 + 0.45*sin(t*uSpeed*1.8))   * uColor1Weight;
      col += uColor6 * i12 * (0.55 + 0.45*cos(t*uSpeed*1.9))   * uColor2Weight;

      col += mix(uColor1, uColor3, ri1) * 0.45 * uColor1Weight;
      col += mix(uColor2, uColor4, ri2) * 0.40 * uColor2Weight;

      col = clamp(col, 0.0, 1.0) * uIntensity;
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum), col, 1.35);
      col = pow(col, vec3(0.92));

      float b1 = length(col);
      col = mix(uDarkNavy, col, max(b1*1.2, 0.15));
      float mb = length(col);
      if (mb > 1.0) col *= 1.0/mb;
      return col;
    }

    void main() {
      vec2 uv = vUv;
      vec4 tex = texture2D(uTouchTexture, uv);
      float vx = -(tex.r*2.0-1.0);
      float vy = -(tex.g*2.0-1.0);
      float intensity = tex.b;
      uv.x += vx * 0.8 * intensity;
      uv.y += vy * 0.8 * intensity;
      float dist = length(uv - 0.5);
      uv += vec2(sin(dist*20.0 - uTime*3.0)*0.04 + sin(dist*15.0 - uTime*2.0)*0.03) * intensity;

      vec3 col = getGradient(uv, uTime);
      col += grain(uv, uTime) * uGrainIntensity;

      float ts = uTime * 0.5;
      col.r += sin(ts)       * 0.02;
      col.g += cos(ts*1.4)   * 0.02;
      col.b += sin(ts*1.2)   * 0.02;

      float b2 = length(col);
      col = mix(uDarkNavy, col, max(b2*1.2, 0.15));
      col = clamp(col, 0.0, 1.0);
      float mb = length(col);
      if (mb > 1.0) col *= 1.0/mb;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const vs_ = vs, fs_ = fs;
  const viewSize = getViewSize();
  const geo = new THREE.PlaneGeometry(viewSize.width, viewSize.height, 1, 1);
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vs_, fragmentShader: fs_ });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  // --- Input ---
  function onMove(x, y) {
    touch.addTouch({ x: x / window.innerWidth, y: 1 - y / window.innerHeight });
  }
  window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  window.addEventListener('touchmove', e => { e.preventDefault(); onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });

  // --- Resize ---
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    const vs = getViewSize();
    mesh.geometry.dispose();
    mesh.geometry = new THREE.PlaneGeometry(vs.width, vs.height, 1, 1);
  });

  // --- Loop ---
  const clock = new THREE.Clock();
  (function tick() {
    requestAnimationFrame(tick);
    const delta = Math.min(clock.getDelta(), 0.1);
    uniforms.uTime.value += delta;
    touch.update();
    renderer.render(scene, camera);
  })();
})();
