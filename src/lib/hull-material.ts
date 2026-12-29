import type { ShaderMaterial, Texture } from 'three';

// The game's hull shader (TarsusIsometricRig3D.make_hull_material) with its cockpit, for three.js: keep the two alike.
const vertex = /* glsl */ `
attribute vec4 color;
varying vec2 vUv;
varying vec3 vNormalWorld;
varying vec3 vSpot;
varying vec4 vSeat;
varying float vWall;
varying mat3 vTurn;

void main() {
  vUv = uv;
  vSeat = color;
  vWall = 1.0 - abs(normal.y);
  vTurn = mat3(modelMatrix);
  vNormalWorld = vTurn * normal;
  vec4 spot = modelMatrix * vec4(position, 1.0);
  vSpot = spot.xyz;
  gl_Position = projectionMatrix * viewMatrix * spot;
}
`;

const fragment = /* glsl */ `
uniform sampler2D albedo;
uniform vec3 toLight;
varying vec2 vUv;
varying vec3 vNormalWorld;
varying vec3 vSpot;
varying vec4 vSeat;
varying float vWall;
varying mat3 vTurn;

float ball(vec3 o, vec3 d, vec3 at, float r) {
  vec3 q = o - at;
  float b = dot(q, d);
  float h = b * b - dot(q, q) + r * r;
  return h < 0.0 || -b < sqrt(h) ? 99.0 : -b - sqrt(h);
}

float block(vec3 o, vec3 d, vec3 at, vec3 halfSize) {
  vec3 near = (at - o - halfSize * sign(d)) / d;
  vec3 far = (at - o + halfSize * sign(d)) / d;
  float t = max(max(near.x, near.y), near.z);
  return t < 0.0 || t > min(min(far.x, far.y), far.z) ? 99.0 : t;
}

// What shows through the glass: a pilot in their seat, a lit dash ahead, consoles either side.
vec3 cockpit(vec3 o, vec3 d, vec3 tint) {
  d += vec3(1e-4);
  float down = d.z < 0.0 ? (-0.5 - o.z) / d.z : 99.0;
  float wall = (sign(d.y) * 0.95 - o.y) / d.y;
  float t = max(min(down, wall), 0.0);
  vec3 p = o + d * t;
  vec3 seen = vec3(0.012, 0.016, 0.022);
  float lamp = step(0.62, fract(p.x * 4.0)) * step(0.55, fract(p.z * 5.0 + p.y * 5.0)) * step(0.6, abs(p.y)) * step(abs(p.x - 0.2), 0.9) * step(p.z, 0.0);
  seen += lamp * mix(vec3(0.9, 0.45, 0.12), tint * 2.0, step(0.5, fract(p.x * 1.3))) * 0.55;
  float hit = block(o, d, vec3(1.25, 0.0, -0.15), vec3(0.22, 0.8, 0.36));
  if (hit < t) {
    t = hit;
    p = o + d * t;
    vec2 cell = vec2(p.y * 3.2, (p.z + p.x) * 4.0);
    float lit = step(0.15, fract(cell.x)) * step(0.25, fract(cell.y)) * step(p.x, 1.4);
    seen = vec3(0.02, 0.026, 0.034) + lit * tint * mix(0.5, 1.5, fract(floor(cell.x) * 0.37 + floor(cell.y) * 0.61));
  }
  hit = block(o, d, vec3(-0.5, 0.0, 0.0), vec3(0.12, 0.36, 0.55));
  if (hit < t) {
    t = hit;
    seen = vec3(0.045, 0.036, 0.032);
  }
  hit = ball(o, d, vec3(-0.16, 0.0, -0.08), 0.36);
  if (hit < t) {
    t = hit;
    vec3 n = (o + d * t - vec3(-0.16, 0.0, -0.08)) / 0.36;
    seen = vec3(0.06, 0.05, 0.04) * (0.6 + 0.6 * n.z) + tint * 0.07 * max(n.x, 0.0);
  }
  hit = ball(o, d, vec3(-0.12, 0.0, 0.42), 0.23);
  if (hit < t) {
    vec3 n = (o + d * hit - vec3(-0.12, 0.0, 0.42)) / 0.23;
    bool visor = n.x > 0.3 && abs(n.z - 0.05) < 0.45;
    seen = visor ? vec3(0.02) + tint * (0.25 + 0.9 * step(0.75, n.x + n.z * 0.4)) : vec3(0.26, 0.27, 0.29) * (0.4 + 0.65 * n.z);
  }
  return seen;
}

void main() {
  vec3 paint = texture2D(albedo, vUv).rgb;
  vec3 g = pow(paint, vec3(1.0 / 2.2));
  bool cyan = g.b > 0.55 && g.g > 0.5 && g.r < g.b - 0.2;
  bool amber = g.r > 0.93 && g.g > 0.56 && g.g < 0.82 && g.b < 0.42;
  bool pane = cyan || amber;
  bool canopy = vSeat.a < 0.5;

  vec3 view = normalize(cameraPosition - vSpot);
  vec3 normal = normalize(vNormalWorld) * (gl_FrontFacing ? 1.0 : -1.0);
  float bright = dot(paint, vec3(0.3, 0.59, 0.11));
  vec3 metal = mix(vec3(bright), paint, 0.6) * mix(0.42, 0.75, smoothstep(0.25, 0.6, bright)) * mix(1.0, 0.76, clamp(vWall * 0.85, 0.0, 1.0));
  vec3 mirrored = reflect(-view, normal);
  vec3 sky = mix(vec3(0.22, 0.12, 0.06), vec3(0.2, 0.32, 0.5), smoothstep(-0.25, 0.15, mirrored.y));
  sky += vec3(1.25, 1.35, 1.5) * smoothstep(0.12, 0.2, mirrored.y) * smoothstep(0.5, 0.38, mirrored.y);
  float edgeOn = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);

  vec3 body = metal;
  vec3 glow = sky * (metal * 0.7 + 0.06 * edgeOn);
  if (pane && canopy) {
    vec3 inward = transpose(vTurn) * -view;
    vec3 inside = cockpit((vSeat.rgb - 0.5) * 10.0, normalize(vec3(inward.x, -inward.z, inward.y)), paint);
    body = paint * 0.02;
    glow = inside * 1.3 + paint * 0.03 + sky * (0.03 + 0.35 * edgeOn);
  } else if (pane) {
    body = paint;
    glow += paint * 1.65;
  } else if (canopy) {
    body *= 0.4;
    glow *= 0.4;
  }
  float shade = mix(0.48, 1.18, floor((dot(normal, toLight) * 0.5 + 0.5) * 4.0) / 3.0);
  float gloss = pow(max(dot(normal, normalize(toLight + view)), 0.0), 28.0);
  vec3 colour = body * (shade * 0.85 + 0.35) + glow + (body * 1.6 + 0.06) * smoothstep(0.25, 0.6, gloss);
  gl_FragColor = vec4(colour, 1.0);
  #include <colorspace_fragment>
}
`;

export function makeHullMaterial(THREE: typeof import('three'), albedo: Texture): ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { albedo: { value: albedo }, toLight: { value: new THREE.Vector3(4, 6, 3).normalize() } },
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
  });
}
