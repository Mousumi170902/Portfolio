// A cloud of points that takes a new shape for each section of the page:
// connected systems, database, DocTypes, pipeline, reports, message.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, LineBasicMaterial, LineSegments, PerspectiveCamera,
  Points, PointsMaterial, Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from "three";

const COLORS = ["#3ee6c4", "#ffb454", "#8aa2ff", "#3ee6c4", "#ffb454", "#8aa2ff"].map((c) => new Color(c));
const R = Math.random;
const jitter = (n = 0.02) => (R() - 0.5) * n;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const onSphere = (radius) => {
  const y = R() * 2 - 1, a = R() * Math.PI * 2, r = Math.sqrt(1 - y * y);
  return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(radius);
};

// hubs on a globe, joined by arcs: systems talking to each other
const hubs = Array.from({ length: 34 }, () => onSphere(2));
const arcs = hubs.flatMap((hub, i) => [[hub, hubs[(i + 1) % hubs.length]], [hub, hubs[(i + 7) % hubs.length]]]);
const onArc = ([a, b], t) => a.clone().lerp(b, t).normalize().multiplyScalar(2 + Math.sin(t * Math.PI) * 0.55);

const shapes = [
  () => { // network globe
    const kind = R();
    if (kind < 0.45) return onArc(arcs[(R() * arcs.length) | 0], R());
    if (kind < 0.75) return hubs[(R() * hubs.length) | 0].clone().add(onSphere(0.02 + R() * 0.11));
    return onSphere(2);
  },
  () => { // three database discs
    const level = ((R() * 3) | 0) - 1, a = R() * Math.PI * 2, side = R() < 0.55;
    const radius = side ? 1.6 : 1.6 * Math.sqrt(R());
    const y = side ? (R() < 0.45 ? (R() < 0.5 ? -0.36 : 0.36) : jitter(0.72)) : 0.36;
    return new Vector3(Math.cos(a) * radius, level * 1.15 + y, Math.sin(a) * radius);
  },
  () => { // a grid of small boxes: DocTypes
    const cell = () => ((R() * 3) | 0) - 1;
    const p = [R() < 0.5 ? -1 : 1, R() < 0.5 ? -1 : 1, R() < 0.5 ? -1 : 1];
    p[(R() * 3) | 0] = R() * 2 - 1; // slide along one edge
    return new Vector3(cell() * 1.35 + p[0] * 0.42, cell() * 1.35 + p[1] * 0.42, cell() * 1.35 + p[2] * 0.42);
  },
  () => { // two strands with links: a data pipeline
    const t = R() * 2 - 1, strand = R() < 0.5 ? 0 : Math.PI, a = t * Math.PI * 2.4 + strand;
    if (R() < 0.18) {
      const step = Math.round(t * 14) / 14, b = step * Math.PI * 2.4, s = R() * 2 - 1;
      return new Vector3(step * 2.6, Math.cos(b) * s, Math.sin(b) * s);
    }
    return new Vector3(t * 2.6 + jitter(0.05), Math.cos(a) + jitter(0.09), Math.sin(a) + jitter(0.09));
  },
  () => { // bar chart: reports and dashboards
    const heights = [1.1, 1.9, 1.4, 2.7, 3.4];
    if (R() < 0.12) return new Vector3(jitter(5), -1.7, jitter(1.4));
    const i = (R() * heights.length) | 0, x = (i - 2) * 0.95, h = heights[i];
    const p = [R() < 0.5 ? -0.3 : 0.3, R() * h, R() < 0.5 ? -0.3 : 0.3];
    if (R() < 0.3) { p[1] = h; p[(R() < 0.5 ? 0 : 2)] = jitter(0.6); }
    return new Vector3(x + p[0], p[1] - 1.7, p[2]);
  },
  () => { // envelope: send a request
    const w = 2.3, h = 1.45, t = R() * 2 - 1, kind = R();
    let x, y;
    if (kind < 0.55) {
      const edge = (R() * 4) | 0;
      [x, y] = edge === 0 ? [t * w, h] : edge === 1 ? [t * w, -h] : edge === 2 ? [-w, t * h] : [w, t * h];
    } else if (kind < 0.8) { x = t * w; y = lerp(-0.15, h, Math.abs(t)); }
    else if (kind < 0.92) { const u = 0.42 + R() * 0.58, s = R() < 0.5 ? -1 : 1; x = s * w * u; y = -h * u; }
    else { x = t * w; y = jitter(2 * h); }
    return new Vector3(x + jitter(), y + jitter(), jitter(0.12));
  },
];

const vertex = `
  attribute vec3 s1; attribute vec3 s2; attribute vec3 s3; attribute vec3 s4; attribute vec3 s5;
  attribute float rnd;
  uniform float uStage, uTime, uSize;
  varying float vRnd;
  float k(float i) { return smoothstep(0.0, 1.0, clamp((uStage - i) * 1.5 - rnd * 0.5, 0.0, 1.0)); }
  void main() {
    vRnd = rnd;
    vec3 p = mix(position, s1, k(0.0));
    p = mix(p, s2, k(1.0));
    p = mix(p, s3, k(2.0));
    p = mix(p, s4, k(3.0));
    p = mix(p, s5, k(4.0));
    float burst = sin(fract(uStage) * 3.14159);
    p += vec3(sin(rnd * 40.0 + uTime), cos(rnd * 57.0 + uTime * 0.8), sin(rnd * 23.0 + uTime * 0.6))
         * (0.018 + burst * 0.45 * rnd);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (0.5 + rnd) * (10.0 / -view.z);
  }`;

const fragment = `
  uniform vec3 uColor; uniform float uAlpha;
  varying float vRnd;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 color = mix(uColor, vec3(1.0), step(0.93, vRnd) * 0.8);
    gl_FragColor = vec4(color, smoothstep(0.5, 0.1, d) * uAlpha);
  }`;

function cloud(count, fill, uniforms) {
  const geometry = new BufferGeometry();
  fill(geometry, count);
  const points = new Points(geometry, new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  }));
  points.frustumCulled = false;
  return points;
}

function lines(pairs, opacity) {
  const geometry = new BufferGeometry().setFromPoints(pairs);
  return new LineSegments(geometry, new LineBasicMaterial({
    transparent: true, opacity, depthWrite: false, blending: AdditiveBlending,
  }));
}

const ring = (radius, parts = 160) => Array.from({ length: parts }, (_, i) => {
  const at = (j) => new Vector3(Math.cos((j / parts) * Math.PI * 2) * radius, 0, Math.sin((j / parts) * Math.PI * 2) * radius);
  return [at(i), at(i + 1)];
}).filter((_, i) => i % 3 !== 2).flat(); // dashed

export function createScene(canvas, sections, onShape) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 10;
  const group = new Group();
  scene.add(group);

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const count = small ? 5000 : 12000;
  const uniforms = {
    uStage: { value: 0 }, uTime: { value: 0 }, uSize: { value: 3 },
    uColor: { value: COLORS[0].clone() }, uAlpha: { value: 0 },
  };
  const packetUniforms = { ...uniforms, uStage: { value: 0 }, uSize: { value: 8 }, uColor: { value: new Color("#ffffff") }, uAlpha: { value: 0 } };

  group.add(cloud(count, (geometry) => {
    shapes.forEach((shape, s) => {
      const data = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) shape().toArray(data, i * 3);
      geometry.setAttribute(s ? `s${s}` : "position", new BufferAttribute(data, 3));
    });
    geometry.setAttribute("rnd", new BufferAttribute(Float32Array.from({ length: count }, R), 1));
  }, uniforms));

  // soft glow: the same points again, larger and faint
  const glowUniforms = { ...uniforms, uSize: { value: 14 }, uAlpha: { value: 0 } };
  const main = group.children[0];
  const glow = new Points(main.geometry, new ShaderMaterial({
    uniforms: glowUniforms, vertexShader: vertex, fragmentShader: fragment,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  }));
  glow.frustumCulled = false;
  if (!small) group.add(glow);

  // lines between the systems on the globe
  const links = lines(arcs.flatMap((arc) => Array.from({ length: 16 }, (_, i) => [onArc(arc, i / 16), onArc(arc, (i + 1) / 16)]).flat()), 0);
  group.add(links);

  // two tilted rings that stay around every shape
  const rings = [lines(ring(3), 0), lines(ring(3.35), 0)];
  rings[0].rotation.set(1.25, 0, 0.35);
  rings[1].rotation.set(1.85, 0, -0.5);
  rings.forEach((r) => group.add(r));

  // faint dust far behind, drifting with the scroll for depth
  const dustData = Float32Array.from({ length: (small ? 500 : 1400) * 3 }, (_, i) => (R() - 0.5) * [44, 34, 14][i % 3] - (i % 3 === 2 ? 9 : 0));
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute("position", new BufferAttribute(dustData, 3));
  const dust = new Points(dustGeometry, new PointsMaterial({ size: 0.05, color: "#8aa2ff", transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  // bright dots travelling along the arcs of the globe
  const travel = Array.from({ length: 40 }, () => ({ arc: arcs[(R() * arcs.length) | 0], t: R(), speed: 0.12 + R() * 0.25 }));
  const packets = cloud(travel.length, (geometry, n) => {
    for (const name of ["position", "s1", "s2", "s3", "s4", "s5"]) geometry.setAttribute(name, new BufferAttribute(new Float32Array(n * 3), 3));
    geometry.setAttribute("rnd", new BufferAttribute(new Float32Array(n).fill(0.4), 1));
  }, packetUniforms);
  group.add(packets);

  let width = 0, height = 0, stage = 0, time = 0, last = performance.now(), paused = false;
  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const px = ratio * clamp(height / 850, 0.75, 1.5);
    uniforms.uSize.value = 2.6 * px;
    glowUniforms.uSize.value = 11 * px;
    packetUniforms.uSize.value = 7 * px;
  }

  /** Which shape the scroll position asks for, and how deep we are into that section. */
  function read() {
    let target = 0, current = 0;
    sections.forEach((section, i) => {
      const top = section.getBoundingClientRect().top;
      if (i) target += clamp((height * 0.85 - top) / (height * 0.7));
      if (top < height * 0.5) current = i;
    });
    const depth = clamp(-sections[current].getBoundingClientRect().top / (height * 0.55));
    return { target, current, depth };
  }

  let shown = -1;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!paused) time += dt;
    const { target, current, depth } = read();
    stage = paused ? target : lerp(stage, target, 1 - Math.exp(-dt * 6));
    if (Math.abs(stage - target) < 0.001) stage = target;
    if (current !== shown) onShape((shown = current));
    document.body.classList.toggle("reading", depth > 0.4); // hides the caption over text

    const narrow = width < 900 && height > 520; // phones held sideways use the side layout
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const halfW = halfH * camera.aspect;
    // wide screens: shape sits beside the heading; narrow screens: above it
    const scale = narrow ? Math.min(halfW / 3.4, (halfH * 0.32) / 2.2) : Math.min((halfW * 0.4) / 2.6, (halfH * 0.62) / 2.2);
    group.scale.setScalar(scale);
    group.position.set(narrow ? 0 : halfW * 0.47, narrow ? halfH * 0.46 : 0, 0);
    const swing = lerp(0.55, 0.25, clamp(stage - 4)); // the envelope reads best facing front
    group.rotation.y = Math.sin(time * 0.25) * swing + (paused ? 0 : pointer.x * 0.4);
    group.rotation.x = 0.22 + (paused ? 0 : pointer.y * 0.3);

    // fade while reading a section, so the text on top stays clear
    const alpha = lerp(0.9, narrow ? 0.12 : 0.2, depth);
    uniforms.uAlpha.value = lerp(uniforms.uAlpha.value, alpha, 1 - Math.exp(-dt * 5));
    uniforms.uStage.value = stage;
    uniforms.uTime.value = packetUniforms.uTime.value = time;
    const a = Math.min(Math.floor(stage), 4);
    uniforms.uColor.value.copy(COLORS[a]).lerp(COLORS[a + 1], stage - a);

    packetUniforms.uAlpha.value = uniforms.uAlpha.value * clamp(1 - stage * 2.5);
    const positions = packets.geometry.attributes.position;
    travel.forEach((p, i) => {
      if (!paused) p.t = (p.t + dt * p.speed) % 1;
      const at = onArc(p.arc, p.t);
      positions.setXYZ(i, at.x, at.y, at.z);
    });
    positions.needsUpdate = true;

    const strength = uniforms.uAlpha.value;
    glowUniforms.uAlpha.value = strength * 0.07;
    links.material.opacity = strength * 0.22 * clamp(1 - stage * 2);
    links.material.color.copy(uniforms.uColor.value);
    rings.forEach((r, i) => {
      r.material.opacity = strength * (i ? 0.18 : 0.34);
      r.material.color.copy(COLORS[(Math.floor(stage) + i + 1) % COLORS.length]);
      r.rotation.y = time * (i ? -0.12 : 0.18);
    });
    dust.position.y = (window.scrollY / height) * 0.9 % 6;
    dust.rotation.y = Math.sin(time * 0.05) * 0.12 + (paused ? 0 : pointer.x * 0.08);
    // the shape swells toward the reader while it changes
    camera.position.z = 10 - Math.sin((stage % 1) * Math.PI) * 1.4;

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener("resize", resize);
  renderer.setAnimationLoop(frame);
  return { setPaused: (value) => (paused = value) };
}
