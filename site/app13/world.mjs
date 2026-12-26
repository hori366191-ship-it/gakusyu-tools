import * as THREE from 'three';
import { BODIES, RAD, TAU, SCENE_UNITS_PER_AU, orbitalPoint, positionAt, sceneRadii } from './bodies.mjs?v=20261206-interplanetary';
import { cloudsFragment, earthAirFragment, earthClouds, saturnRings } from './planet-effects.mjs?v=20261206-interplanetary';
import { createMoonModels } from './moon-models.mjs?v=20261206-interplanetary';
import { createCutawayCap } from './interiors.mjs?v=20261206-interplanetary';
import { interiorFor } from './interior-data.mjs?v=20261206-interplanetary';
import { createGuides } from './guides.mjs?v=20261206-interplanetary';
import { createOverviewEffects } from './overview-effects.mjs?v=20261206-interplanetary';
import { createSmallBodies } from './small-bodies.mjs?v=20261206-interplanetary';

const noiseSource = /* glsl */`
float hash(vec3 p) {
  p = fract(p * .3183099 + vec3(.11,.29,.47));
  p *= 17.;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 p) {
  vec3 g = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(g),hash(g+vec3(1,0,0)),f.x),mix(hash(g+vec3(0,1,0)),hash(g+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(g+vec3(0,0,1)),hash(g+vec3(1,0,1)),f.x),mix(hash(g+vec3(0,1,1)),hash(g+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p) {
  float n = .52 * noise(p);
  p = p*2.04 + vec3(4.5,2.6,7.9); n += .27 * noise(p);
  p = p*2.06 + vec3(8.3,5.5,1.6); n += .14 * noise(p);
  return n + .07 * noise(p * 2.03 + vec3(3.,7.,1.));
}`;

const surfaceVertex = /* glsl */`
varying vec3 worldPoint, nView, vView, terrain, localPoint, poleView;
varying vec2 mapUV;
void main() {
  mapUV = uv;
  terrain = position;
  localPoint = position;
  worldPoint = (modelMatrix * vec4(position,1.)).xyz;
  nView = normalize(normalMatrix * normal);
  poleView = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
  vec4 view = modelViewMatrix * vec4(position,1.);
  vView = -view.xyz;
  gl_Position = projectionMatrix * view;
}`;

const surfaceFragment = /* glsl */`
varying vec3 worldPoint, nView, vView, terrain, localPoint, poleView;
varying vec2 mapUV;
uniform int body;
uniform int detailLevel;
uniform vec3 tint, air;
uniform vec3 planetCenter, axis, sunLocal, sunPosition;
uniform float planetRadius, clock, cloudShift, observationMix;
uniform float cutHalfAngle, cutYaw, cutSpin;
uniform sampler2D observationMap;
uniform sampler2D nightMap, specularMap, normalMap, cloudMap;
uniform float hasNightMap, hasSpecularMap, hasNormalMap, hasCloudMap, normalStrength;
${noiseSource}
${saturnRings}
${earthClouds}

// 球面法線とビュー空間の自転極方向から解析的タンジェント基底を構成し、法線を摂動する。
vec3 perturbSphericalNormal(vec3 localP, vec3 viewN, vec2 uv, float strength) {
  vec3 mapN = texture2D(normalMap, uv).xyz * 2.0 - 1.0;
  mapN.xy *= strength;
  // 経度方向接線 T（東向き）と緯度方向従接線 B（北向き）
  vec3 viewT = cross(viewN, normalize(poleView));
  float tLen = length(viewT);
  if (tLen < 0.002) return viewN;
  viewT /= tLen;
  vec3 viewB = normalize(cross(viewN, viewT));
  // 極域でのアーティファクトを避けるため高緯度で控えめにフェード
  float polarFade = smoothstep(0.995, 0.92, abs(localP.y));
  return normalize(viewN + (viewT * mapN.x + viewB * mapN.y) * polarFade);
}

vec3 giantClouds(vec3 p, int id, bool detailed) {
  // The brightest belts and pale zones differ in width and latitude. Wisp
  // distortion is stretched east-west rather than stamped onto equal stripes.
  float lat = asin(clamp(p.y,-1.,1.));
  vec3 q = spinY(p, (.9 + .2 * float(id)) * sin(lat * 10.));
  float broad = fbm(q*vec3(3.,8.,3.)+float(id)*9.3);
  float thread = fbm(q*vec3(5.,32.,5.)+vec3(7.,2.,9.));
  float y = lat + (thread-.5) * .077;
  float bands = .48 + .19*sin(y*22.8 + 1.2*sin(y*6.)) + .105*sin(y*43. + broad*3.6)
    + .06*sin(y*88.) + .26*(broad-.5) + .13*(thread-.5);
  if (detailed) {
    float filaments = noise(q*vec3(12.,91.,12.) + broad*3.);
    bands += (filaments-.5)*.13*(1.-smoothstep(.12,.37,length(fwidth(q))*22.));
  }
  if (id == 6) {
    float hex = cos(atan(p.z,p.x)*6.)*.025;
    float gap = (lat-1.34-hex)/.029;
    float polarJet = exp(-gap*gap);
    vec3 shade = mix(vec3(.46,.32,.187),vec3(.92,.80,.55),clamp(.27+bands*.64,0.,1.));
    shade = mix(shade,vec3(.52,.55,.47),smoothstep(.95,1.45,abs(lat))*.54);
    return shade * (1.-.22*polarJet);
  }
  if (id >= 7) {
    // Keep unmeasured regions close to the measured palette without painting
    // extra storms or a color boundary onto the data.
    vec3 neutral = id == 7 ? vec3(.40,.61,.57) : vec3(.30,.46,.61);
    float contrast = id == 7 ? .055 : .12;
    return neutral * (1. + (bands-.5)*contrast);
  }
  vec3 shade = mix(vec3(.42,.26,.17),vec3(.93,.83,.72),bands);
  float lon = atan(p.z,p.x);
  vec2 spot = vec2(5.*atan(sin(lon-.74),cos(lon-.74)), (p.y+.34)*10.);
  float d = length(spot) + (thread-.5)*.47;
  float vortex = 1. - smoothstep(.39,1.23,d);
  vec3 rust = mix(vec3(.57,.126,.043),vec3(.86,.36,.19), .5+.5*sin(d*24.+atan(spot.y,spot.x)*2.));
  return mix(shade,rust,vortex*.85);
}

float spotDarkening(vec3 p, vec3 center, float size) {
  float d = length(p-normalize(center)) + .011*(noise(p*186.)-.5);
  return .60*(1.-smoothstep(size*.34,size*.80,d)) + .20*(1.-smoothstep(size*.80,size*1.40,d));
}

float ringTransmission(vec3 point) {
  vec3 ray = normalize(sunPosition-point);
  float slope = dot(axis,ray);
  if (abs(slope) < .00001) return 1.;
  float t = -dot(axis,point-planetCenter) / slope;
  vec3 hit = point-planetCenter + t*ray;
  float r = length(hit) / planetRadius;
  float penumbra = clamp(.009 + .014 * t/planetRadius,.009,.08);
  return t > 0. ? exp(-ringDepth(r,penumbra) * (.87 + .30/(abs(slope)+.12))) : 1.;
}

void main() {
  vec3 p = normalize(terrain);
  // 切り取りくさび: ローカル座標を cutSpin で axial 空間へ回し、水平方位角で判定する。
  if (cutHalfAngle > .0005) {
    float ca = cos(cutSpin), sa = sin(cutSpin);
    vec3 axialPoint = vec3(ca*p.x + sa*p.z, p.y, -sa*p.x + ca*p.z);
    float delta = atan(axialPoint.z, axialPoint.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  vec3 nGeo = normalize(nView);
  vec3 n = (hasNormalMap > .5 && detailLevel > 0)
    ? perturbSphericalNormal(p, nGeo, mapUV, normalStrength)
    : nGeo;
  vec3 view = normalize(vView);
  vec3 light = normalize(mat3(viewMatrix) * (sunPosition-worldPoint));
  float daylight = dot(n,light);
  float daylightGeo = dot(nGeo,light);
  float facing = clamp(dot(view,nGeo),0.,1.);
  vec3 base;
  float cloudShade = 1.;
  if (body == 0) {
    vec3 flow = p + vec3(0., clock * .009, 0.);
    float cell = fbm(flow*15. + 1.5*vec3(fbm(flow*5.),fbm(flow*6.+7.),fbm(flow*7.+3.)));
    float procGran = noise(flow*98.)*.59 + noise(flow*181.)*.41;
    float detail = 1.-smoothstep(.16,.50,length(fwidth(p))*45.);
    float plasma = smoothstep(.16,.82,cell + .20*mix(.5,procGran,detail));
    vec3 procSun = mix(vec3(.88,.17,.025),vec3(1.55,1.12,.52),plasma);
    if (observationMix > 0.) {
      // 2方向逆ドリフトで太陽表面の対流ゆらぎを表現し、5倍・19倍の粒状斑を重ねる
      vec2 uvA = vec2(fract(mapUV.x + clock * .0014), mapUV.y);
      vec2 uvB = vec2(
        fract(mapUV.x - clock * .0010),
        clamp(mapUV.y + .0035 * sin(clock * .22 + mapUV.x * 38.0), .002, .998)
      );
      vec3 tex = mix(texture2D(observationMap, uvA).rgb, texture2D(observationMap, uvB).rgb, .5);
      vec2 granUv = fract(mapUV * 5.0 + vec2(sin(mapUV.y * 68.0 + clock * .16) * .01, -clock * .0009));
      float granules = texture2D(observationMap, granUv).r;
      vec2 cellUv = fract(mapUV * 19.0 + .016 * granules - vec2(clock * .0013, clock * .0007));
      float microCells = texture2D(observationMap, cellUv).g;
      float poleCalm = smoothstep(.985, .86, abs(p.y));
      float granFactor = mix(1.0, (.58 + .78 * granules) * (.82 + .52 * smoothstep(.05, .92, microCells)), poleCalm * detail);
      vec3 tempTint = mix(vec3(1.08, .74, .66), vec3(1.02, 1.0, .84), smoothstep(.18, .76, granules));
      vec3 photoHdr = tex * granFactor * tempTint * vec3(2.35, 1.52, .80) + vec3(1.0, .32, .05) * .24;
      base = mix(procSun, photoHdr, observationMix * .92);
    } else {
      base = procSun;
    }
    float spots = max(spotDarkening(p,vec3(-.68,.29,.67),.068),spotDarkening(p,vec3(-.73,.31,.61),.038));
    spots = max(spots,spotDarkening(p,vec3(.33,-.36,-.87),.056));
    // 物理的な周辺減光（中心は白熱、縁は深橙へ）＋彩層リムグロー
    float limb = .42 + .58 * pow(facing, .54);
    base *= (1. - spots * .86) * limb;
    base.g *= .72 + .28 * pow(facing, .46);
    base.b *= .54 + .46 * pow(facing, .68);
    base += vec3(1.0, .54, .18) * pow(1. - facing, 2.5) * .56;
    gl_FragColor = vec4(base, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  // Three uploads sRGB textures into an sRGB GPU format; samples are linear.
  // Alpha marks coverage, not holes in the planet (e.g. unobserved cloud tops).
  vec4 texel = observationMix > 0. ? texture2D(observationMap,mapUV) : vec4(0.);
  vec3 recorded = texel.rgb;
  float mapMix = observationMix * texel.a;
  bool observed = mapMix > .998;
  float earthWater = 0.;
  float earthCloudOver = 0.;
  if (body == 3) {
    float water = 0.;
    if (!observed) {
      float warp = fbm(p*3.7 + 5.);
      float coast = fbm(p * 2.55 + vec3(11.,15.,2.) + (warp-.5)*.7);
      float land = smoothstep(.49,.513,coast);
      float climate = fbm(p*6.1 + 8.);
      vec3 ocean = mix(vec3(.007,.023,.128),vec3(.022,.127,.315),climate);
      ocean = mix(ocean,vec3(.017,.237,.31), smoothstep(.462,.498,coast) * .67);
      vec3 ground = mix(vec3(.048,.137,.039),vec3(.31,.224,.081),smoothstep(.30,.65,climate + (1.-abs(p.y))*.13));
      base = mix(ocean, ground, land);
      float ice = smoothstep(.866,.977,abs(p.y) + .11 * (climate-.35));
      base = mix(base,vec3(.71,.84,.89),ice);
      water = (1.-land)*(1.-ice);
    } else base = vec3(0.);
    if (observationMix > 0.) {
      float blue = smoothstep(.003,.038,recorded.b - recorded.r * 1.12);
      float sea = hasSpecularMap > .5 ? smoothstep(.22, .62, texture2D(specularMap, mapUV).r) : blue;
      // 新 8K 由来昼マップの豊かな大陸色と浅瀬ターコイズ〜深海紺碧の濃淡を活かす
      vec3 landColor = recorded * vec3(1.12, 1.09, 1.04);
      vec3 oceanColor = recorded * vec3(.48, .76, 1.12) + vec3(.002, .014, .046);
      base = mix(base, mix(landColor, oceanColor, sea), mapMix);
      water = mix(water, sea, mapMix);
    }
    earthWater = water;
    // 地球の法線陰影は陸地の山脈だけに効かせ、海面は滑らかな鏡面に保つ
    n = normalize(mix(n, nGeo, earthWater * .92));
    daylight = dot(n, light);
    if (hasCloudMap > .5) {
      vec2 cloudUv = vec2(fract(mapUV.x - cloudShift / 6.2831853), mapUV.y);
      earthCloudOver = smoothstep(.08, .86, texture2D(cloudMap, cloudUv).r);
    }
    if (detailLevel > 0 && daylightGeo > 0.) {
      if (hasCloudMap > .5) {
        // 太陽高度が低いほど雲の落とし影を長く伸ばし、くっきり立体感を出す
        float sunLow = 1. - max(0., daylightGeo);
        vec2 shadowUv = vec2(
          fract(mapUV.x - cloudShift / 6.2831853 + sunLocal.x * (.0028 + .0048 * sunLow)),
          clamp(mapUV.y - sunLocal.y * (.0022 + .0036 * sunLow), .002, .998)
        );
        float shadowCloud = smoothstep(.10, .82, texture2D(cloudMap, shadowUv).r);
        cloudShade -= .54 * shadowCloud;
      } else {
        float incidence = dot(p,sunLocal);
        float t = sqrt(max(0.,incidence*incidence + cloudRadius*cloudRadius - 1.)) - incidence;
        vec3 over = normalize(p+t*sunLocal);
        cloudShade -= .29*cloudsAt(spinY(over,-cloudShift), false);
      }
    }
  } else if (body == 2) {
    // 金星：高精細雲頂マップに、ゆっくり流れるスーパーローテーションの上層雲を重ねる
    vec3 venusDeck = recorded;
    if (observationMix > 0. && detailLevel > 0) {
      vec2 upperUv = vec2(fract(mapUV.x - clock * .0018), clamp(mapUV.y + .004 * sin(mapUV.x * 12.566 + clock * .12), .002, .998));
      vec3 upper = texture2D(observationMap, upperUv).rgb;
      venusDeck = mix(recorded, upper * vec3(1.06, 1.03, .97), .26);
    }
    base = mix(vec3(.78, .66, .46), venusDeck * vec3(1.08, 1.04, .96), mapMix);
  } else if (body >= 5) {
    base = observed ? vec3(0.) : giantClouds(p,body,detailLevel > 0);
    vec3 mapColor = body == 5 ? recorded*vec3(1.18,1.13,1.08) : recorded;
    base = mix(base,mapColor,mapMix);
  } else {
    base = tint;
    if (!observed) {
      float coarse = fbm(p*4.4 + float(body)*9.);
      float fine = fbm(p*21. + coarse*3.);
      base *= .48 + .73 * coarse + .62 * fine;
      if (body == 4) {
        float darkRegion = smoothstep(.45,.66,coarse*.92);
        base = mix(base,vec3(.18,.066,.04),darkRegion*.68);
        base = mix(base,vec3(.83,.82,.73),smoothstep(.91,.982,abs(p.y)+.11*(coarse-.4)));
      } else {
        // Cellular depressions and bright rims, generated from neighboring feature points.
        vec3 q = p*13., cell = floor(q), f = fract(q);
        float d = 8.;
        for (int z=-1;z<=1;z++) for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) {
          vec3 t = vec3(float(x),float(y),float(z));
          vec3 seed = cell+t;
          vec3 point = vec3(hash(seed+13.),hash(seed+9.),hash(seed+5.));
          vec3 diff = t + .15 + .7*point - f;
          d = min(d,dot(diff,diff));
        }
        base *= .72+.32*smoothstep(.04,.16,d)+.15*exp(-100.*abs(d-.18));
      }
    }
    if (observationMix > 0.) {
      vec3 terrainColor = body == 1 ? recorded*vec3(1.06,1.03,.99) : recorded*vec3(1.22,1.18,1.12);
      base = mix(base, terrainColor, mapMix);
    }
  }
  bool rocky = body == 1 || body == 4;
  // 法線マップによる陰影と幾何学的な昼夜境界を自然につなぐ
  float shadeDot = mix(daylightGeo, daylight, smoothstep(-.08, .18, daylightGeo));
  float lambert = pow(max(shadeDot, 0.), rocky ? .92 : (body == 2 ? .66 : .76));
  float softness = body == 2 ? smoothstep(-.26, .28, daylightGeo) : smoothstep(-.14, .22, daylightGeo);
  if (body == 6 && daylightGeo > 0.) cloudShade *= ringTransmission(worldPoint);
  float ambientLevel = body == 3 ? .009 : (rocky ? .007 : (body == 2 ? .024 : .016));
  vec3 radiance = base * (ambientLevel + (1.02 * lambert + (body == 2 ? .18 : .085) * softness) * cloudShade);
  if (body == 3) {
    // 物理ベースの太陽光スペクトル：昼は澄んだ明るい白光、昼夜境界だけ自然にゴールデンアワーへ
    vec3 sunshine = mix(vec3(1.65, .58, .17), vec3(1.32, 1.30, 1.26), smoothstep(.0, .42, daylightGeo));
    float dayMask = smoothstep(-.075, .19, daylightGeo);
    vec3 ambient = vec3(.0016, .0032, .0076) * (.75 + .35 * earthCloudOver);
    radiance = base * max(shadeDot, 0.) * sunshine * cloudShade + ambient;
    // 海面の2層鏡面反射（雲の下は遮蔽し、澄んだ海に太陽がキラリと光る）
    float refl = clamp(dot(reflect(-light, n), view), 0., 1.);
    float spec = .54 * pow(refl, 84.) + .09 * pow(refl, 14.);
    radiance += sunshine * earthWater * spec * dayMask * (1. - .82 * earthCloudOver);
    // 昼側全体にかかる透明な青いレイリー散乱ベール＋視線縁の青いリム
    float fresnel = pow(1. - facing, 3.6);
    radiance += vec3(.014, .045, .13) * (dayMask + .08) * (.32 + fresnel);
    // 夜側の都市の明かり（雲の切れ間から黄金色に煌めく）
    float nightMask = 1.0 - smoothstep(-.20, .04, daylightGeo);
    if (hasNightMap > .5 && nightMask > .005) {
      vec3 city = texture2D(nightMap, mapUV).rgb;
      float lum = max(city.r, city.g);
      float lights = max(0., lum - .005) * smoothstep(.008, .042, lum);
      vec3 cityLight = vec3(2.45, 1.22, .44) * pow(lights, .82) * (.96 - .74 * earthCloudOver);
      radiance += cityLight * nightMask;
    }
    // 極夜圏の淡いオーロラ（北極・南極の磁気緯度帯で時間とともに揺らめく）
    float lat = abs(mapUV.y - .5);
    float oval = lat - .372 - .016 * sin(mapUV.x * 25.133 + .18 * clock) - .008 * sin(mapUV.x * 50.265 - .11 * clock);
    float band = exp(-oval * oval * 1900.0);
    float curtain = .52 + .28 * sin(mapUV.x * 320.0 + clock * .75 + lat * 28.0)
      + .20 * sin(mapUV.x * 168.0 - clock * .48);
    float auroraFade = nightMask * smoothstep(.18, .92, band) * curtain * (.35 + .65 * pow(1. - facing, .6));
    vec3 auroraColor = mix(vec3(.04, .78, .46), vec3(.22, .38, .92), smoothstep(.0, .022, oval));
    radiance += auroraColor * auroraFade * .54;
  } else {
    float rimPow = body == 2 ? 2.4 : 3.0;
    float rimGain = body == 2 ? (.10 + .52 * softness) : (.06 + .28 * softness);
    radiance += air * pow(1. - facing, rimPow) * rimGain;
  }
  gl_FragColor = vec4(radiance, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const airFragment = /* glsl */`
varying vec3 worldPoint, localPoint, nView, vView;
uniform vec3 tint, planetCenter, sunPosition;
uniform float power, planetRadius, shellScale;
uniform float cutHalfAngle, cutYaw, cutSpin;
void main() {
  // 切り口の手前で大気が白くもやらないよう、くさび内のグロウは描かない。
  if (cutHalfAngle > .0005) {
    float ca = cos(cutSpin), sa = sin(cutSpin);
    vec3 axialPoint = vec3(ca*localPoint.x + sa*localPoint.z, localPoint.y, -sa*localPoint.x + ca*localPoint.z);
    float delta = atan(axialPoint.z, axialPoint.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  // 視線レイと天体中心の最近接距離から、本体表面直上で最大・外端で 0 へ溶ける大気ハローを計算
  vec3 D = normalize(worldPoint - cameraPosition);
  vec3 oc = planetCenter - cameraPosition;
  float tca = dot(oc, D);
  vec3 Q = cameraPosition + D * tca - planetCenter;
  float b = length(Q) / max(planetRadius, 1e-5);
  float h = clamp((b - 1.0) / max(shellScale - 1.0, 0.005), 0.0, 1.0);
  float glow = exp(-h * 4.4) * (1.0 - smoothstep(0.68, 1.0, h));
  vec3 sunDir = normalize(sunPosition - planetCenter);
  float lit = 0.10 + 0.90 * smoothstep(-0.32, 0.48, dot(normalize(Q), sunDir));
  gl_FragColor = vec4(tint, glow * lit * power);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function rings(body, radius, sunPosition) {
  const saturn = body.id === 'saturn';
  const ring = new THREE.Mesh(new THREE.RingGeometry(saturn ? 1.21 : 1.53, saturn ? 2.34 : 2.03, 192, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    uniforms: { saturn: { value: Number(saturn) }, sunPosition: { value: sunPosition } },
    vertexShader: /* glsl */`
      varying vec3 localPoint, toSun;
      varying float opening;
      uniform vec3 sunPosition;
      void main() {
        localPoint = position;
        vec3 origin = modelMatrix[3].xyz;
        vec3 light = sunPosition-origin;
        toSun = normalize(vec3(dot(light,modelMatrix[0].xyz),dot(light,modelMatrix[1].xyz),dot(light,modelMatrix[2].xyz)));
        opening = abs(dot(normalize(cameraPosition-origin),normalize(modelMatrix[2].xyz)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 localPoint, toSun;
      varying float opening;
      uniform int saturn;
      ${saturnRings}
      void main() {
        float r = length(localPoint.xy);
        vec3 light = normalize(toSun);
        float polarScale = saturn == 1 ? .902 : .977;
        vec3 shape = vec3(1.,1.,1./polarScale);
        vec3 towardSun = normalize(light*shape);
        float ray = dot(localPoint,-towardSun);
        float shadow = mix(1.,smoothstep(.97,1.04,length(localPoint+ray*towardSun)),step(0.,ray));
        float grit = .5+.5*sin(r*178.+2.1*sin(r*37.));
        vec3 color;
        float alpha;
        if (saturn == 1) {
          float width = clamp(fwidth(r)*.70,.001,.022);
          float tau = ringDepth(r,width);
          alpha = 1. - exp(-tau / max(.35,opening));
          float innerWarm = annulus(r,1.49,1.90,.043);
          float bands = .32+.21*sin(r*36.5)+.09*grit+.28*innerWarm;
          color = mix(vec3(.36,.25,.148),vec3(.89,.79,.62),bands);
          // The unlit side transmits light through thinner parts of the ring.
          float sunFacing = step(0.,light.z*(gl_FrontFacing ? 1. : -1.));
          color *= mix(.69+.10*exp(-tau),.98,sunFacing);
        } else {
          alpha = .17*smoothstep(.70,.97,grit) + .26*(1.-smoothstep(.013,.05,abs(r-1.91)));
          color = vec3(.25,.36,.42);
        }
        gl_FragColor = vec4(color*(.12+.96*shadow),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  ring.rotation.x = -Math.PI / 2;
  ring.scale.setScalar(radius);
  ring.renderOrder = 2;
  return ring;
}

function corona() {
  return new THREE.Mesh(new THREE.PlaneGeometry(165, 165), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { clock: { value: 0 }, close: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 v; void main() { v = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      varying vec2 v;
      uniform float clock, close;
      void main() {
        float r = length(v);
        float a = atan(v.y,v.x);
        float rays = .58 + .22*sin(a*6. + .18*sin(clock*.25)) + .14*sin(a*15. + 1.2 - clock*.06) + .08*sin(a*27. - r*12.);
        float innerHalo = .85 * exp(-15. * max(r - .165, 0.));
        float streamer = .38 * exp(-6.0 * max(r - .16, 0.)) * rays;
        float outerVeil = .14 * exp(-2.8 * max(r - .15, 0.));
        float glow = (innerHalo + streamer + outerVeil) * (1. - close * .22);
        vec3 col = mix(vec3(1.15, .36, .08), vec3(1.45, .92, .45), exp(-8.5 * max(r - .16, 0.)));
        gl_FragColor = vec4(col * glow, clamp(glow, 0., 1.) * smoothstep(0., .16, r) * (1. - smoothstep(.82, 1., r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}

const atmosphere = {
  venus: ['#ffd48a', .84, 1.074], earth: ['#428dff', .78, 1.054],
  mars: ['#e28563', .38, 1.032], jupiter: ['#f5c2a1', .32, 1.019],
  saturn: ['#f9d995', .36, 1.022], uranus: ['#6ee5ed', .48, 1.034], neptune: ['#568dff', .48, 1.034],
};

export function createWorld(scene) {
  const sphere = new THREE.SphereGeometry(1, 56, 38);
  const lowSphere = new THREE.SphereGeometry(1, 30, 20);
  const sunPosition = new THREE.Vector3();
  const tracks = new THREE.Group();
  scene.add(tracks);
  const halo = corona();
  halo.renderOrder = -5;
  scene.add(halo);
  const models = BODIES.map((body, index) => {
    const [radius, polarRadius] = sceneRadii(body);
    const root = new THREE.Group();
    const axial = new THREE.Group();
    const orbitalNormal = new THREE.Vector3(0, 1, 0);
    if (body.a) {
      const peri = new THREE.Vector3().fromArray(orbitalPoint(body, 0));
      const next = new THREE.Vector3().fromArray(orbitalPoint(body, Math.PI / 2));
      orbitalNormal.crossVectors(peri, next).normalize();
      const points = Array.from({ length: 512 }, (_, i) => new THREE.Vector3()
        .fromArray(orbitalPoint(body, i * TAU / 512)).multiplyScalar(SCENE_UNITS_PER_AU));
      tracks.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({
        color: body.color, transparent: true, opacity: .63, depthWrite: false,
      })));
    }
    axial.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), orbitalNormal);
    axial.rotateY(index * .53 + .4);
    axial.rotateZ(Math.min(body.tilt, 180 - body.tilt) * RAD);
    const axis = new THREE.Vector3(0, 1, 0).applyQuaternion(axial.quaternion);
    const params = atmosphere[body.id];
    const earth = body.id === 'earth';
    const surface = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
      uniforms: {
        body: { value: index }, clock: { value: 0 }, detailLevel: { value: 2 },
        tint: { value: new THREE.Color(body.color) },
        air: { value: new THREE.Color(params?.[0] || '#000000') },
        planetCenter: { value: root.position }, planetRadius: { value: radius }, axis: { value: axis },
        sunPosition: { value: sunPosition },
        observationMap: { value: null }, observationMix: { value: 0 },
        nightMap: { value: null }, hasNightMap: { value: 0 },
        specularMap: { value: null }, hasSpecularMap: { value: 0 },
        normalMap: { value: null }, hasNormalMap: { value: 0 },
        normalStrength: { value: body.id === 'earth' ? 1.15 : body.id === 'mercury' ? 1.08 : body.id === 'mars' ? 0.85 : 0.95 },
        cloudMap: { value: null }, hasCloudMap: { value: 0 },
        sunLocal: { value: new THREE.Vector3(1, 0, 0) }, cloudShift: { value: 0 },
        cutHalfAngle: { value: 0 }, cutYaw: { value: 0 }, cutSpin: { value: 0 },
      },
      vertexShader: surfaceVertex, fragmentShader: surfaceFragment,
    }));
    surface.scale.set(radius, polarRadius, radius);
    axial.add(surface);
    let haze;
    if (params) {
      haze = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
        depthWrite: false, transparent: true, side: earth ? THREE.FrontSide : THREE.BackSide, blending: THREE.AdditiveBlending,
        uniforms: {
          tint: { value: new THREE.Color(params[0]) }, power: { value: params[1] },
          planetCenter: { value: root.position }, planetRadius: { value: radius }, shellScale: { value: params[2] }, detailLevel: { value: 2 },
          sunPosition: { value: sunPosition },
          cutHalfAngle: { value: 0 }, cutYaw: { value: 0 }, cutSpin: { value: 0 },
        },
        vertexShader: surfaceVertex, fragmentShader: earth ? earthAirFragment : airFragment,
      }));
      haze.scale.copy(surface.scale).multiplyScalar(params[2]);
      haze.renderOrder = 3;
      axial.add(haze);
    }
    let clouds;
    if (earth) {
      clouds = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { detailLevel: { value: 2 }, sunPosition: { value: sunPosition },
          cloudMap: { value: null }, hasCloudMap: { value: 0 },
          cutHalfAngle: { value: 0 }, cutYaw: { value: 0 }, cutSpin: { value: 0 } },
        vertexShader: surfaceVertex, fragmentShader: cloudsFragment(noiseSource),
      }));
      clouds.scale.copy(surface.scale).multiplyScalar(1.012);
      clouds.renderOrder = 1;
      axial.add(clouds);
    }
    if (body.id === 'saturn' || body.id === 'uranus') axial.add(rings(body, radius, sunPosition));
    root.add(axial);
    scene.add(root);
    return { body, root, axial, surface, haze, clouds, axis, orbitalNormal, radius, position: root.position, au: new THREE.Vector3() };
  });
  const haloOffset = new THREE.Vector3();
  // 内部観察用の断面キャップは1つを共用し、対象モデルの axial へ付け替える。
  const cap = createCutawayCap();
  let interiorState = null;
  let interiorClock = 0;
  const moons = createMoonModels(scene, models, sunPosition);
  const guides = createGuides(scene, models, moons);
  // 準惑星・小惑星帯・ハレー彗星の描画。targets には models と別枠で登録する。
  const smallBodies = createSmallBodies(scene, tracks, sunPosition);
  // 真上ビューの演出（光速パルス・ケプラー扇形）は太陽中心の tracks に置く。
  const overviewEffects = createOverviewEffects();
  tracks.add(overviewEffects.group);
  // 地球中心の軌跡グループは地球の現在位置へ毎フレーム配置する。
  scene.add(overviewEffects.geocentricGroup);
  const earthModel = models.find(model => model.body.id === 'earth');
  let geocentricOn = false;
  let lastEphemerisOn = false;
  const targets = new Map(
    [...models, ...moons.models, ...smallBodies.models].map(model => [model.body.id, model]),
  );
  const localAxis = new THREE.Vector3(0, 1, 0), inverseTilt = new THREE.Quaternion();
  const sunRadius = models[0].radius;
  halo.scale.setScalar(sunRadius / 15);
  return {
    models,
    moonModels: moons.models,
    sunPosition,
    target: id => targets.get(id),
    positionAt(model, days, out) {
      if (model.isSmallBody) return smallBodies.positionAt(model, days, lastEphemerisOn, out);
      return model.parent ? moons.positionAt(model, days, out) : out.fromArray(positionAt(model.body, days));
    },
    place(days, spinDays, cameraAU, orbitOpacity, focus, ephemerisOn = false, geocentricOn = false) {
      lastEphemerisOn = ephemerisOn;
      sunPosition.copy(cameraAU).multiplyScalar(-SCENE_UNITS_PER_AU);
      tracks.position.copy(sunPosition);
      tracks.visible = orbitOpacity > .007;
      for (const track of tracks.children) {
        // ケプラー扇形など、自前で不透明度を管理する演出は上書きしない。
        if (!track.material || track.userData?.fixedOpacity) continue;
        track.material.opacity = .63 * orbitOpacity;
        // 地球中心モード中は太陽中心の惑星軌道リングを隠し、地球中心の軌跡だけを見せる。
        if (track.isLineLoop) track.visible = !geocentricOn;
      }
      for (const model of models) {
        // The physical camera moves in heliocentric AU. Use its position as
        // the rendering origin so a near-surface view doesn't lose precision.
        model.au.fromArray(positionAt(model.body, days));
        model.position.copy(model.au).sub(cameraAU).multiplyScalar(SCENE_UNITS_PER_AU);
        const largeEnough = model.radius * 155 > model.position.length();
        if (model.haze) model.haze.visible = largeEnough;
        if (model.clouds) model.clouds.visible = largeEnough;
        const spin = .6 + (spinDays % Math.abs(model.body.spin)) / model.body.spin * TAU;
        const exhibitionOffset = model.body.id === 'jupiter' ? -.65 : model.body.id === 'neptune' ? .60 : 0;
        model.surface.rotation.y = spin + exhibitionOffset;
        if (model.clouds) {
          const drift = (spinDays * .058 + .21) % TAU;
          model.clouds.rotation.y = spin + drift;
          const { cloudShift, sunLocal } = model.surface.material.uniforms;
          cloudShift.value = drift;
          sunLocal.value.subVectors(sunPosition, model.position).normalize()
            .applyQuaternion(inverseTilt.copy(model.axial.quaternion).invert())
            .applyAxisAngle(localAxis, -spin);
        }
        // 断面カット: 対象モデルだけに角度を渡し、他は 0 に戻して閉じる。
        const cut = interiorState && interiorState.model === model ? interiorState : null;
        const half = cut ? cut.halfAngle : 0;
        const yaw = cut ? cut.yaw : 0;
        for (const layer of [model.surface, model.clouds]) {
          if (!layer) continue;
          const u = layer.material.uniforms;
          if (!u.cutHalfAngle) continue;
          u.cutHalfAngle.value = half;
          u.cutYaw.value = yaw;
          u.cutSpin.value = layer.rotation.y;
        }
        if (model.haze) {
          const u = model.haze.material.uniforms;
          u.cutHalfAngle.value = half;
          u.cutYaw.value = yaw;
          u.cutSpin.value = 0;
        }
      }
      overviewEffects.geocentricGroup.position.copy(earthModel.position);
      moons.place(days, cameraAU, focus);
      guides.place(days, cameraAU, focus);
      smallBodies.place(days, spinDays, cameraAU, orbitOpacity, ephemerisOn, geocentricOn);
      if (interiorState?.model && !interiorState.model.parent) {
        const target = interiorState.model;
        if (cap.group.parent !== target.axial) target.axial.add(cap.group);
        // 扁平率も含めて球殻と完全に同じスケールにする。
        cap.group.scale.copy(target.surface.scale);
        cap?.apply?.({
          yaw: interiorState.yaw, halfAngle: interiorState.halfAngle,
          layers: interiorState.layers,
          highlightLayer: interiorState.highlightLayer ?? -1,
          detailLevel: interiorState.detailLevel ?? 2,
          opacity: 1, clock: interiorClock,
        });
      } else if (cap.group.parent) {
        cap.group.removeFromParent();
        cap?.hide?.();
      }
    },
    // 望遠鏡ビューなどで特定の惑星モデルを隠す。null で全復帰。
    setHiddenBody(id) {
      const hide = id ? String(id) : null;
      for (const model of models) model.root.visible = !hide || model.body.id !== hide;
    },
    setInterior(model, state) {
      if (!model || !state || state.halfAngle <= .0005) {
        interiorState = null;
        cap?.hide?.();
        if (cap.group.parent) cap.group.removeFromParent();
        moons?.setInterior?.(null);
        return;
      }
      const next = {
        model, yaw: state.yaw ?? 0, halfAngle: state.halfAngle,
        highlightLayer: state.highlightLayer ?? -1, detailLevel: state.detailLevel ?? 2,
        layers: interiorFor(model.body.id)?.layers, clock: state.clock ?? 0,
      };
      interiorState = next;
      if (model.parent) {
        // 衛星は moon-models 側の共用キャップへ任せる。
        cap?.hide?.();
        if (cap.group.parent) cap.group.removeFromParent();
        moons?.setInterior?.(model, next);
      } else {
        moons?.setInterior?.(null);
        if (cap.group.parent !== model.axial) model.axial.add(cap.group);
        cap.group.scale.copy(model.surface.scale);
        cap?.apply?.({
          yaw: next.yaw, halfAngle: next.halfAngle, layers: next.layers,
          highlightLayer: next.highlightLayer, detailLevel: next.detailLevel,
          opacity: 1, clock: interiorClock,
        });
      }
    },
    updateEffects(time, camera) {
      interiorClock = time;
      models[0].surface.material.uniforms.clock.value = time;
      earthModel.surface.material.uniforms.clock.value = time;
      camera.getWorldDirection(haloOffset);
      halo.position.copy(sunPosition).addScaledVector(haloOffset, sunRadius / 15);
      halo.quaternion.copy(camera.quaternion);
      halo.material.uniforms.clock.value = time;
      const sunDistance = camera.position.distanceTo(sunPosition) / sunRadius;
      halo.material.uniforms.close.value = 1 - THREE.MathUtils.smoothstep(sunDistance, 1.7, 7.7);
      halo.visible = sunDistance < 24.0;
      smallBodies.updateEffects(time, camera);
    },
    setQuality(level) {
      moons.setQuality(level);
      smallBodies.setQuality(level);
      models.forEach(model => {
        model.surface.geometry = level >= 2 ? sphere : lowSphere;
        for (const layer of [model.surface, model.haze, model.clouds]) {
          if (!layer) continue;
          layer.geometry = model.surface.geometry;
          layer.material.uniforms.detailLevel.value = level;
        }
      });
    },
    setGuides(config) { guides.setEnabled(Boolean(config?.on ?? config)); },
    setOverviewEffects(state) {
      overviewEffects.setPulse(state?.pulse);
      overviewEffects.setKepler(state?.kepler);
      geocentricOn = Boolean(state?.geocentric?.enabled);
      overviewEffects.setGeocentric(state?.geocentric ?? { enabled: false });
    },
    updateGuides(dt, paused, reducedMotion, camera, width, height) {
      guides.update(dt, paused, reducedMotion);
      return guides.projectLabels(camera, width, height);
    },
    disposeMoons() { moons.dispose(); },
    // 小天体レイヤーの表示切替。belt / orbits は個別に制御できる。
    setSmallBodies(on, opts = {}) {
      return smallBodies.setVisible(on, opts);
    },
    getSmallBodyPositions() {
      return smallBodies.models.map(model => ({
        id: model.body.id,
        name: model.body.name,
        au: [model.au.x, model.au.y, model.au.z],
        // 画面側で惑星と同じ 3D カメラ投影に通せるよう、シーン座標も渡す。
        position: model.position,
        accent: model.body.accent || model.body.color,
      }));
    },
    getSmallBodiesState() {
      return smallBodies.getState();
    },
    dispose() {
      cap?.dispose?.();
      guides.dispose();
      moons.dispose();
      overviewEffects.dispose();
      smallBodies.dispose();
    },
  };
}
