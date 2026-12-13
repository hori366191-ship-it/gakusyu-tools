// 惑星リング・地球の雲・大気散乱用の共有 GLSL。

export const saturnRings = /* glsl */`
const float saturnInner = 1.235;
const float saturnOuter = 2.31;
float annulus(float r, float a, float b, float edge) {
  return smoothstep(a-edge,a+edge,r) * (1.-smoothstep(b-edge,b+edge,r));
}
float ringDepth(float r, float edge) {
  float c = annulus(r, saturnInner,1.525,edge);
  float b = annulus(r,1.525,1.949,edge);
  float a = annulus(r,2.025,saturnOuter,edge);
  float cassini = annulus(r,1.949,2.025,edge);
  float encke = annulus(r,2.210,2.219,edge);
  float broad = .5+.5*sin(r*58.+sin(r*17.)*.9);
  float narrow = sin(r*214.+sin(r*61.)*1.4) * (1.-smoothstep(.004,.027,edge));
  float fine = sin(r*568.+sin(r*83.)) * (1.-smoothstep(.0015,.010,edge));
  return max(0.,c*(.17+.10*broad+.031*narrow) + b*(.85+.27*broad+.088*narrow+.044*fine)
    + a*(.43+.19*broad+.07*narrow+.032*fine)*(1.-.92*encke) + cassini*.026);
}`;

export const earthClouds = /* glsl */`
const float cloudRadius = 1.012;
vec3 spinY(vec3 p, float angle) {
  float c = cos(angle), s = sin(angle);
  return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z);
}
float cloudsAt(vec3 p, bool detailed) {
  float belt = fbm(p*3.6 + vec3(11.,7.,2.));
  vec3 wind = vec3(noise(p*4.1+8.), noise(p*4.6+19.), noise(p*4.3+3.));
  vec3 q = spinY(p + (wind-.5)*.17, p.y*p.y*1.6);
  float body = fbm(q*vec3(8.,15.,8.)+7.5);
  float sheets = .52*body + .36*belt + .12*noise(q*vec3(4.,24.,4.)+4.7);
  if (detailed) {
    sheets += .09*(noise(q*44.)-.5) + .034*(noise(q*97.)-.5)*(1.-smoothstep(.10,.31,length(fwidth(q))*20.));
  }
  return smoothstep(.456,.653,sheets);
}`;

export const cloudsFragment = noise => /* glsl */`
varying vec3 worldPoint, nView, vView, terrain, localPoint;
varying vec2 mapUV;
uniform int detailLevel;
uniform vec3 sunPosition;
uniform sampler2D cloudMap;
uniform float hasCloudMap;
uniform float cutHalfAngle, cutYaw, cutSpin;
${noise}
${earthClouds}
void main() {
  vec3 p = normalize(terrain);
  // 切り取りくさび内の雲は描かない（球殻と同じ角度定義）。
  if (cutHalfAngle > .0005) {
    float ca = cos(cutSpin), sa = sin(cutSpin);
    vec3 axialPoint = vec3(ca*p.x + sa*p.z, p.y, -sa*p.x + ca*p.z);
    float delta = atan(axialPoint.z, axialPoint.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  float density = hasCloudMap > .5
    ? smoothstep(.07, .86, texture2D(cloudMap, mapUV).r)
    : cloudsAt(p, detailLevel > 0);
  if (density < .01) discard;
  vec3 light = normalize(mat3(viewMatrix) * (sunPosition - worldPoint));
  vec3 n = normalize(nView);
  float day = dot(n, light);
  float mu = max(dot(n, normalize(vView)), 0.);
  float rim = smoothstep(0., .20, mu);
  // 昼は純白の強い太陽光で立体的に輝き、昼夜境界だけ自然にゴールデンアワーへ染まる。
  float dayMask = smoothstep(-.08, .18, day);
  vec3 sunshine = mix(vec3(1.65, .58, .17), vec3(1.30, 1.29, 1.26), smoothstep(.0, .42, day));
  vec3 cloudLight = sunshine * (.14 + .88 * max(day, 0.)) * dayMask + vec3(.004, .008, .016);
  // 薄い青い大気のリム照り返し
  vec3 rimTint = vec3(.08, .32, .85) * pow(1. - mu, 3.2) * dayMask * .24;
  vec3 color = cloudLight + rimTint;
  float alpha = clamp(density * 1.08, 0., .96) * rim * mix(.28, 1.0, smoothstep(-.22, .12, day));
  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const earthAirFragment = /* glsl */`
varying vec3 worldPoint, localPoint;
uniform vec3 planetCenter, sunPosition;
uniform float planetRadius;
uniform int detailLevel;
uniform float cutHalfAngle, cutYaw, cutSpin;
const float shell = 1.054;
void main() {
  // 切り口の手前で大気が白くもやらないよう、くさび内のグロウは描かない。
  if (cutHalfAngle > .0005) {
    float ca = cos(cutSpin), sa = sin(cutSpin);
    vec3 axialPoint = vec3(ca*localPoint.x + sa*localPoint.z, localPoint.y, -sa*localPoint.x + ca*localPoint.z);
    float delta = atan(axialPoint.z, axialPoint.x) - cutYaw;
    delta = atan(sin(delta), cos(delta));
    if (abs(delta) < cutHalfAngle) discard;
  }
  vec3 ro = (cameraPosition - planetCenter) / planetRadius;
  vec3 d = normalize(worldPoint - cameraPosition);
  vec3 sun = normalize(sunPosition - planetCenter);
  float b = dot(ro, d);
  vec3 tangent = ro - b * d;
  float impact2 = dot(tangent, tangent);
  float outer = sqrt(max(0., shell * shell - impact2));
  float end = outer;
  if (impact2 < 1.) end = -sqrt(1. - impact2);
  float begin = max(-outer, b);
  float extent = max(0., end - begin);
  float count = detailLevel > 0 ? 8. : 4.;
  float stepSize = extent / count;
  float phaseMu = dot(d, sun);
  float rayleigh = .76 + .62 * phaseMu * phaseMu;
  float mie = .20 / pow(max(.12, 1.24 - .97 * phaseMu), 1.45);
  vec3 glow = vec3(0.);
  for (int i = 0; i < 8; i++) {
    if (float(i) >= count) break;
    vec3 p = tangent + (begin + (float(i) + .5) * stepSize) * d;
    float h = length(p);
    float mu = dot(p, sun) / h;
    float horizon = sqrt(max(0., 1. - 1. / (h * h)));
    float lit = smoothstep(-.035, .028, mu + horizon);
    float height = max(0., h - 1.);
    float columns = exp(-height / .012) / (max(0., mu + horizon) + .062);
    vec3 direct = exp(-vec3(.058, .165, .365) * columns);
    float density = exp(-height / .0092);
    // 昼夜境界の繊細な夕焼け散乱と、鮮やかな2層シアンブルーのレイリー大気・太陽グレア
    float sunsetBand = exp(-abs(mu) * 15.0) * exp(-height / .011);
    vec3 sunsetColor = vec3(1.10, .30, .06) * sunsetBand * .14;
    vec3 rayleighCol = vec3(.066, .38, 1.08) * rayleigh * (exp(-height / .0065) * 1.45 + .22 * exp(-height / .018));
    vec3 glintCol = vec3(.38, .62, 1.0) * pow(max(phaseMu, 0.), 6.) * exp(-height / .016) * .24;
    glow += ((rayleighCol + vec3(.85, .82, .72) * mie * exp(-height / .005) * .42) * direct + sunsetColor + glintCol) * lit * stepSize;
  }
  glow *= smoothstep(0., .008, extent);
  // 外縁で美しい光のベールを形成し、ACES Filmic で自然にロールオフさせる
  vec3 radiance = glow * 9.2;
  float weight = clamp(max(radiance.r, max(radiance.g, radiance.b)), 0., .92);
  gl_FragColor = vec4(radiance, weight);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
