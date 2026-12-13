import * as THREE from 'three';
import { decodeStarCatalog } from './stars-data.mjs?v=20261206-interplanetary';

export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// J2000 赤道座標 (raDeg, decDeg) を Three.js 黄道空間（XZ=黄道面, Y=黄道北極）の単位ベクトルへ変換する。
function eqToEclipticThree(raDeg, decDeg) {
  const ra = raDeg * Math.PI / 180;
  const dec = decDeg * Math.PI / 180;
  const eps = 23.4392911 * Math.PI / 180;
  const xEq = Math.cos(dec) * Math.cos(ra);
  const yEq = Math.cos(dec) * Math.sin(ra);
  const zEq = Math.sin(dec);
  const xEcl = xEq;
  const yEcl = yEq * Math.cos(eps) + zEq * Math.sin(eps);
  const zEcl = -yEq * Math.sin(eps) + zEq * Math.cos(eps);
  return new THREE.Vector3(xEcl, zEcl, -yEcl).normalize();
}

// 黄道空間 → 銀河座標 (x=銀河中心, y=銀経90度, z=銀河北極) の 3x3 変換行列。
function makeEclipticToGalacticMatrix() {
  const gc = eqToEclipticThree(266.40500, -28.93617);
  const ngp = eqToEclipticThree(192.85948, 27.12825);
  const l90 = new THREE.Vector3().crossVectors(ngp, gc).normalize();
  const gcOrtho = new THREE.Vector3().crossVectors(l90, ngp).normalize();
  // 行ベクトルが gcOrtho, l90, ngp になるように並べる（set は行優先）。
  return new THREE.Matrix3().set(
    gcOrtho.x, gcOrtho.y, gcOrtho.z,
    l90.x, l90.y, l90.z,
    ngp.x, ngp.y, ngp.z,
  );
}

function makeRealStars() {
  const { count, dirs, mags, colors } = decodeStarCatalog();
  const radius = 4400;
  const positions = new Float32Array(count * 3);
  const pigments = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const brights = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = dirs[i * 3] * radius;
    positions[i * 3 + 1] = dirs[i * 3 + 1] * radius;
    positions[i * 3 + 2] = dirs[i * 3 + 2] * radius;

    const mag = mags[i];
    // 視等級に応じた自然な光度と点サイズ（1等星は鮮やかに、5〜6等星は繊細な微光に）。
    const flux = Math.pow(10, -0.34 * (mag - 1.2));
    const gain = Math.min(2.6, 0.14 + 0.92 * Math.pow(flux, 0.62));
    pigments[i * 3] = colors[i * 3] * gain;
    pigments[i * 3 + 1] = colors[i * 3 + 1] * gain;
    pigments[i * 3 + 2] = colors[i * 3 + 2] * gain;

    // 明るい星だけサイズを大きくし、さらに 1.4 等より明るい星に繊細な光条フラグを立てる。
    const size = Math.max(1.05, Math.min(6.4, 3.4 - mag * 0.42 + (mag < 0.8 ? (0.8 - mag) * 1.4 : 0)));
    sizes[i] = size;
    brights[i] = mag < 1.4 ? Math.min(1, (1.4 - mag) / 2.0) : 0;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('pigment', new THREE.Float32BufferAttribute(pigments, 3));
  geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('bright', new THREE.Float32BufferAttribute(brights, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: { ratio: { value: 1 }, twinkle: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec3 pigment;
      attribute float size;
      attribute float bright;
      uniform float ratio;
      varying vec3 vColor;
      varying float vBright;
      void main() {
        vColor = pigment;
        vBright = bright;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max(1.35, size * ratio);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor;
      varying float vBright;
      void main() {
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(uv, uv);
        if (r2 > 1.0) discard;
        // 針先のように鋭い星核＋柔らかな大気外ハロー＋1等星の繊細な十字回折スパイク。
        float core = 0.85 * exp(-36.0 * r2);
        float halo = 0.72 * exp(-4.8 * r2) * (1.0 - r2);
        vec2 ap = abs(uv);
        float spike = vBright * 0.48 * exp(-28.0 * min(ap.x, ap.y) - 3.6 * max(ap.x, ap.y));
        float intensity = (core + halo + spike) * smoothstep(1.0, 0.74, r2);
        gl_FragColor = vec4(vColor * intensity, clamp(intensity, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });

  const stars = new THREE.Points(geometry, material);
  stars.frustumCulled = false;
  stars.renderOrder = -15;
  return { stars, count };
}

export function makeSky() {
  const group = new THREE.Group();
  const eclToGal = makeEclipticToGalacticMatrix();
  const loader = new THREE.TextureLoader();

  const uniforms = {
    uMilkyWay: { value: null },
    uHasMap: { value: 0 },
    uIntensity: { value: 1.08 },
    uEclToGal: { value: eclToGal },
  };

  // 漆黒宇宙＋NASA/ESO系実測天の川パノラマ（銀河座標から黄道空間へ厳密配置）。
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4950, 48, 28),
    new THREE.ShaderMaterial({
      depthWrite: false,
      side: THREE.BackSide,
      uniforms,
      vertexShader: /* glsl */`
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vDir;
        uniform sampler2D uMilkyWay;
        uniform float uHasMap;
        uniform float uIntensity;
        uniform mat3 uEclToGal;
        const float PI = 3.14159265359;
        void main() {
          vec3 n = normalize(vDir);
          vec3 g = normalize(uEclToGal * n);
          // 漆黒の深い宇宙ベース
          vec3 base = vec3(0.0008, 0.0014, 0.0036);
          if (uHasMap > 0.5) {
            float lon = atan(g.y, g.x);
            float lat = asin(clamp(g.z, -1.0, 1.0));
            vec2 uv = vec2(fract(0.5 - lon / (2.0 * PI)), clamp(0.5 + lat / PI, 0.001, 0.999));
            vec3 mw = texture2D(uMilkyWay, uv).rgb;
            // 非線形トーンで宇宙の闇を漆黒へ引き締めつつ、銀河中心の黄金・暗黒帯・青白い星雲・マゼラン雲を鮮やかに浮かべる
            vec3 dust = pow(max(mw, vec3(0.0)), vec3(1.34, 1.30, 1.22)) * vec3(1.12, 1.18, 1.42);
            base += dust * uIntensity;
          } else {
            // 読み込み完了前の控えめな天の川ガイド帯
            float band = exp(-pow(abs(g.z) * 4.8, 1.6));
            base += vec3(0.012, 0.018, 0.032) * band;
          }
          gl_FragColor = vec4(base, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -30;
  group.add(dome);

  const { stars, count } = makeRealStars();
  group.add(stars);

  let previewTex = null;
  let hiResTex = null;
  let hiResRequested = false;
  let stopped = false;

  const configureMap = tex => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  // 軽量な 2K 天の川を即座に読み込み、高精細環境では 4K へ自動昇格する。
  loader.load(new URL('./textures/milky-way-2048.webp', import.meta.url).href, tex => {
    if (stopped) { tex.dispose(); return; }
    previewTex = configureMap(tex);
    if (!hiResTex) {
      uniforms.uMilkyWay.value = previewTex;
      uniforms.uHasMap.value = 1;
    }
  });

  function requestHiRes() {
    if (hiResRequested || stopped) return;
    hiResRequested = true;
    loader.load(new URL('./textures/milky-way-4096.webp', import.meta.url).href, tex => {
      if (stopped) { tex.dispose(); return; }
      hiResTex = configureMap(tex);
      uniforms.uMilkyWay.value = hiResTex;
      uniforms.uHasMap.value = 1;
      previewTex?.dispose();
      previewTex = null;
    });
  }

  const starCounts = [Math.min(2600, count), Math.min(4400, count), Math.min(5800, count), count];

  return {
    group,
    setQuality(level, pixelRatio) {
      const clamped = Math.max(0, Math.min(3, level));
      stars.material.uniforms.ratio.value = Math.min(1.8, pixelRatio);
      stars.geometry.setDrawRange(0, starCounts[clamped]);
      if (clamped >= 2) requestHiRes();
    },
    update(camera) {
      group.position.copy(camera.position);
    },
    dispose() {
      stopped = true;
      previewTex?.dispose();
      hiResTex?.dispose();
      dome.geometry.dispose();
      dome.material.dispose();
      stars.geometry.dispose();
      stars.material.dispose();
    },
  };
}
