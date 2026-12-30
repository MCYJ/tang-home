import { mirrorPose } from "./fixtures.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { compartments } from "./storage.js";
import * as T from "three";
import { scene, group, box, tube, glow, batch } from "./art.js";
import { rooms, doors, walls } from "./layout.js";

// A separate interior pass keeps full-height walls and ceiling fixtures out of the map.
function shell() {
  const g = group(scene);
  const paint = 0xefece8;
  for (const [, a, b, c, d] of rooms)
    box(
      g,
      (a + c) / 2,
      2.57,
      (b + d) / 2,
      c - a + 0.015,
      0.14,
      d - b + 0.015,
      paint,
      0,
    );
  // Run the same profile across wall junctions and door lintels.
  const trim = (x, z, length, side, y) => {
    const strip = group(g, x, y, z);
    strip.rotation.y = side ? Math.PI / 2 : 0;
    for (const [drop, height, width] of [
      [0.014, 0.03, 0.209],
      [0.037, 0.021, 0.19],
      [0.054, 0.015, 0.17],
      [0.068, 0.016, 0.176],
    ]) {
      box(strip, 0, -drop, 0, length + 0.139, height, width, 0xfaf8f4, 0.003);
    }
  };
  for (const [a, b, c, d] of walls)
    trim((a + c) / 2, (b + d) / 2, c - a + d - b, a === c, 2.5);
  for (const d of doors) {
    trim(
      d.x + (d.side ? 0 : d.length / 2),
      d.z + (d.side ? d.length / 2 : 0),
      d.length,
      d.side,
      2.5,
    );

    const frame = group(g, d.x, 0, d.z);
    frame.rotation.y = d.side ? -Math.PI / 2 : 0;
    if (d.curtain) {
      box(
        frame,
        d.length / 2,
        2.422,
        0,
        d.length + 0.02,
        0.047,
        0.049,
        0x87868a,
      );
      box(frame, d.length / 2, 2.473, 0, d.length + 0.021, 0.058, 0.088, paint);
      continue;
    }
    box(frame, d.length / 2, 2.392, 0, d.length + 0.033, 0.29, 0.135, paint);
    box(
      frame,
      d.length / 2,
      2.249,
      0,
      d.length + 0.136,
      0.074,
      0.175,
      0xfaf8f3,
    );
    for (const x of [-0.023, d.length + 0.023])
      box(frame, x, 1.12, 0, 0.064, 2.244, 0.169, 0xfaf8f3, 0.007);
  }
  const led = glow(new T.Color(3.6, 3.65, 3.73));
  for (const [x, z, w, d] of [
    [1.98, 1.55, 0.77, 0.71],
    [2, 4.77, 0.635, 0.623],

    [7.62, 5.07, 0.47, 0.47],
    [5.18, 3.39, 0.235, 0.235],
    [8.17, 3.17, 0.197, 0.197],
    [-0.74, 3, 0.25, 0.25],
    [8.15, 1.61, 0.24, 0.24],
  ]) {
    box(g, x, 2.453, z, w + 0.055, 0.098, d + 0.055, 0xbfc0be);
    box(g, x, 2.396, z, w, 0.045, d, led);
  }
  for (let i = 0; i < 4; i++) {
    const x = 5.355 + i * 0.49;
    tube(g, x, 2.39, 1.145, 0.043, 0.207, 0xf5f3eb);
    tube(g, x, 2.262, 1.145, 0.071, 0.12, 0xfaf9f5);
    tube(g, x, 2.199, 1.145, 0.059, 0.012, led);
  }
  box(g, 6.09, 2.467, 1.145, 2.15, 0.062, 0.087, paint);
  for (const side of [-1, 1]) {
    box(g, 2, 2.439, 1.55 + side * 1.314, 4, 0.136, 0.41, paint);
    box(g, 2, 2.397, 1.55 + side * 1.098, 3.226, 0.067, 0.036, paint);
    box(g, 2 + side * 1.586, 2.397, 1.55, 0.036, 0.067, 2.213, paint);
    trim(2, 1.55 + side * 1.55, 4, false, 2.373);
    if (side < 0) trim(0, 1.55, 3.1, true, 2.373);

    box(g, 2 + side * 1.8, 2.439, 1.55, 0.41, 0.136, 2.223, paint);
  }
  box(g, 6.01, 2.392, 1.975, 2.78, 0.21, 0.242, paint);
  // Recessed downlights and extractor grille above the shower.
  for (const z of [4.826, 6.132]) {
    tube(g, 4.65, 2.48, z, 0.096, 0.029, 0xd1d1cf);
    tube(g, 4.65, 2.46, z, 0.078, 0.012, led);
  }
  box(g, 5.026, 2.481, 6.128, 0.291, 0.035, 0.278, 0xfafafa);
  for (let j = 0; j < 12; j++)
    box(g, 4.92 + j * 0.019, 2.462, 6.128, 0.009, 0.004, 0.214, 0x929394, 0);
  batch(g);
  return g;
}

// Screen-space contact shadows. Reconstruct view positions from the perspective depth
// buffer so their radius stays in metres as the player walks toward a surface.
const frag = `
uniform sampler2D photo;
uniform sampler2D depthMap;
uniform mat4 inverseProjection;
uniform vec2 pixel;
varying vec2 uv0;
vec3 pointAt(vec2 st){
 vec4 q=inverseProjection*vec4(st*2.-1.,texture2D(depthMap,st).x*2.-1.,1.);
 return q.xyz/q.w;
}

void main(){
 // Match depth texel centers even when the color buffer is upscaled.
 vec2 st=(floor(uv0/pixel)+.5)*pixel;
 vec3 p=pointAt(st);
 vec3 dx=pointAt(st+vec2(pixel.x,0.))-p, lx=p-pointAt(st-vec2(pixel.x,0.));
 vec3 dy=pointAt(st+vec2(0.,pixel.y))-p, ly=p-pointAt(st-vec2(0.,pixel.y));
 vec3 n=normalize(cross(abs(dx.z)<abs(lx.z)?dx:lx,abs(dy.z)<abs(ly.z)?dy:ly));
 float ao=0.;
 vec2 dir=vec2(1.,0.);
 vec2 radius=vec2(inverseProjection[1][1]/inverseProjection[0][0],1.)*min(.25,.148/(-p.z*inverseProjection[1][1]));
 for(int i=0;i<20;i++){
  float t=(float(i)+.6)/20.;
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  vec3 v=pointAt(clamp(st+dir*radius*(t*t+.025),pixel,1.-pixel))-p;
  float l=length(v);
  ao+=max(0.,dot(n,v)/max(.001,l)-.066)*max(0.,1.-l*2.1);
 }
 vec3 col=texture2D(photo,uv0).rgb;
 col*=exp(-ao*.108);
 vec3 glare=vec3(0.);
 for(int i=0;i<9;i++){
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  glare+=max(texture2D(photo,uv0+dir*pixel*(1.+float(i)*2.3)).rgb-1.15,0.);
 }
 col+=glare*.009;
 float v=length(uv0-.5);
 col*=1.1-.49*v*v;
 col=mix(vec3(dot(col,vec3(.213,.715,.072))),col,.84);
 col=col*(1.+col*.205)/(1.+col*.82);
 col=pow(max(col,vec3(0.)),vec3(.528));
 gl_FragColor=vec4(col,1.);
}`;
// Share one reflection buffer. The pane in the current room receives a perspective-correct reflection.
function mirrors(renderer) {
  if (!renderer.extensions.has("EXT_color_buffer_float")) return () => {};
  const pane = new Reflector(new T.PlaneGeometry(1, 1), {
    textureWidth: 480,
    textureHeight: 392,
    multisample: 0,
    clipBias: 0.001,
  });
  pane.material.fragmentShader = pane.material.fragmentShader.replace(
    "blendOverlay( base.rgb, color )",
    "base.rgb * color + vec3(.009,.012,.018)",
  );
  scene.add(pane);
  return (x, z) => {
    const bath = compartments.find((d) => d.name === "거울 수납장");
    const located = x < (z < 3.1 ? 4.1 : 3.85) && x > 0;
    let glass = located;
    pane.visible = true;
    pane.rotation.set(0, 0, 0);
    if (located) {
      const bedroom = z > 3.1,
        door = doors.find((d) => d.name === "거실 베란다");
      if (bedroom) {
        pane.position.set(0.033, 1.646, 4.8);
        pane.scale.set(2.235, 1.198, 1);
      } else if (door.progress > 0) {
        pane.position.set(0.034, 1.326, 0.88);
        pane.scale.set(1.7, 2.171, 1);
      } else {
        pane.position.set(0.033, 1.25, 1.55);
        pane.scale.set(2.965, 2.15, 1);
      }
      pane.rotation.y = Math.PI / 2;
    } else if (x > 3.85 && x < 5.65 && z > 4.45 && !bath.progress) {
      pane.position.set(5.39, 1.755, 5.478);
      pane.scale.set(0.9, 0.816, 1);
      pane.rotation.y = -Math.PI / 2;
    } else if (x >= 3.85 && x < 7.4 && z < 4.4) {
      const m = mirrorPose;
      pane.position.set(
        m.x,
        m.y + 0.026 * Math.sin(m.tilt),
        m.z - 0.026 * Math.cos(m.tilt),
      );
      pane.rotation.x = m.tilt;
      pane.rotation.y = Math.PI;
      pane.scale.set(0.366, 1.714, 1);
    } else pane.visible = false;
    pane.material.uniforms.color.value.setRGB(
      ...(glass ? [0.125, 0.151, 0.2] : [0.84, 0.86, 0.88]),
    );
    return pane;
  };
}
export function interiorRenderer(renderer, eye) {
  const ceiling = shell(),
    fixtures = group(scene),
    reflect = mirrors(renderer);
  const lights = [];
  const spot = new T.SpotLight(0xfff9f5, 3.6, 4.65, 1.193, 0.38, 1.86);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.camera.near = 0.15;
  spot.shadow.bias = -0.00045;
  spot.shadow.normalBias = 0.013;
  spot.shadow.radius = 0.8;
  fixtures.add(spot, spot.target);
  const fill = new T.PointLight(0xffebcb, 0.365, 1.98, 1.68);
  fill.position.set(6.09, 1.567, 0.535);
  fixtures.add(fill);
  const bounce = new T.PointLight(0x82b4f4, 0.22, 1.37, 2);
  bounce.position.set(1.75, 1.32, 0.622);
  fixtures.add(bounce);
  let previous = "";
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  const ambient = new T.HemisphereLight(0xfffbf4, 0xe8d8cb, 1.24);
  fixtures.add(ambient);
  for (const [x, z, power, range, color] of [
    [2, 1.55, 5.2, 4.55, 0xf3f6ff],
    [5.99, 1.41, 4.23, 4.2, 0xfff3e0],
    [1.98, 4.79, 5.12, 3.8, 0xfff7f1],
    [4.68, 5.49, 2.18, 2.34, 0xfff7ee],
    [7.61, 5.07, 3.33, 3.35, 0xfcfaff],
    [5.34, 3.34, 1.58, 2.7, 0xffedd5],
    [8.25, 2.28, 1.98, 2.72, 0xfcfdff],
  ]) {
    const l = new T.PointLight(color, power, range, 1.84);
    l.position.set(x, 2.21, z);
    fixtures.add(l);
    lights.push({ x, z, power, l });
  }
  const target = new T.WebGLRenderTarget(1, 1, {
    type: renderer.extensions.has("EXT_color_buffer_float")
      ? T.HalfFloatType
      : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1),
    samples: renderer.capabilities.maxSamples >= 4 ? 4 : 0,
  });
  const image = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    photo: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    inverseProjection: { value: eye.projectionMatrixInverse },
  };
  const plane = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader:
        "varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: frag,
    }),
  );
  plane.frustumCulled = false;
  image.add(plane);
  const size = new T.Vector2();
  return {
    draw() {
      const { x, z } = eye.position;
      const idx =
        x < 0
          ? -1
          : x > 7.4 && z < 3.7
            ? 6
            : z > 3.7 && x >= 6
              ? 4
              : z > 4.45 && x >= 3.85
                ? 3
                : z > 3.1 && x < 3.85
                  ? 2
                  : z > 2.86 && x > 3.85
                    ? 5
                    : x > 4.03
                      ? 1
                      : 0;
      for (const [i, l] of lights.entries())
        l.l.intensity =
          l.power *
          (i === idx
            ? 0.27
            : (i === 1 && idx === 0) || (i === 0 && idx === 1)
              ? 0.85
              : 0.39);
      spot.intensity = idx < 0 ? 0 : lights[idx].power * 1.32;
      if (idx >= 0) {
        const l = lights[idx];
        spot.position.set(l.x, 2.303, l.z);
        spot.target.position.set(l.x, 0, l.z);
      }
      const key = [
        idx,
        ...doors.map((d) => Math.round(d.progress * 5)),
        ...compartments.map((d) => Math.round(d.progress * 5)),
      ].join("/");
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = key !== previous;
      previous = key;
      reflect(x, z);
      hemi.visible = false;
      ceiling.visible = fixtures.visible = true;
      scene.background.set(0x151724);
      renderer.getDrawingBufferSize(size);
      const scale = Math.min(
        1,
        (matchMedia("(pointer:coarse)").matches ? 1280 : 2048) /
          Math.max(size.x, size.y),
      );
      const w = Math.floor(size.x * scale),
        h = Math.floor(size.y * scale);
      target.setSize(w, h);
      uniforms.pixel.value.set(1 / w, 1 / h);
      renderer.setRenderTarget(target);
      renderer.render(scene, eye);
      renderer.setRenderTarget(null);
      renderer.render(image, lens);
    },
    hide() {
      reflect(-1, 0);
      previous = "";
      renderer.shadowMap.autoUpdate = true;
      hemi.visible = true;
      ceiling.visible = fixtures.visible = false;
      scene.background.set(0xe9c4a6);
    },
  };
}
