/**
 * GLSL Shaders for the Solar-Orange Interactive Starfield Particle System.
 * Tuned to match the Angularidades warm amber nebula and incandescent stars.
 */
export const starfieldVertexShader = `
  precision mediump float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uMouseVelocity;
  uniform float uMouseRadius;
  uniform float uCalmStrength;
  uniform vec2 uGravityPos;
  uniform float uGravityStrength;
  uniform float uGravityRadius;
  uniform float uGravityDuration;
  uniform float uAspect;
  uniform float uPixelRatio;

  attribute vec2 aBasePos;
  attribute float aDepth;
  attribute float aSeed;

  varying float vAlpha;
  varying float vDepth;
  varying float vCalm;
  varying float vAbsorption;
  varying float vCoreRadius;
  varying float vInvTotalSize;

  void main() {
    vec2 pos = vec2(aBasePos.x * uAspect, aBasePos.y);
    vec2 toMouse = pos - uMouse;
    float distToMouse = length(toMouse);

    float t = uTime * 0.36;
    float flowAngle = atan(toMouse.y, toMouse.x);
    float harmonicMod = sin(flowAngle * 2.0 + t * 0.5) * 0.12 + cos(flowAngle * 3.0 - t * 0.4) * 0.08;
    float normDist = distToMouse / max(0.001, uMouseRadius);
    float deformedR = normDist + harmonicMod * smoothstep(1.6, 0.1, normDist);

    float calm = exp(-deformedR * deformedR * 1.6) * uCalmStrength;
    vCalm = calm;

    float wave1 = sin(pos.y * 2.5 + t + aSeed * 6.28) * (0.013 + aDepth * 0.015);
    float wave2 = cos(pos.x * 2.1 - t * 0.65 + aSeed * 3.14) * (0.013 + aDepth * 0.015);
    float waveZ = sin(pos.x * 1.8 + pos.y * 1.8 + t * 0.85) * (0.02 + aDepth * 0.03);
    vec2 ambientMotion = vec2(wave1, wave2);

    vec2 laminarDrift = vec2(
      sin(t * 0.35 + aSeed * 6.28) * 0.0025,
      cos(t * 0.30 + aSeed * 3.14) * 0.0025
    );

    vec2 kinematicDisplacement = mix(ambientMotion, laminarDrift, calm);
    vec2 fluidWake = uMouseVelocity * calm * (0.065 * (1.0 - aDepth * 0.35));
    pos += kinematicDisplacement + fluidWake;

    vAbsorption = 0.0;
    if (uGravityStrength > 0.001) {
      vec2 toCenter = uGravityPos - pos;
      float dist = length(toCenter);
      float reach = max(0.01, uGravityRadius);
      float normD = clamp(dist / reach, 0.0, 1.0);
      float field = 1.0 - normD;
      float influence = field * field * (3.0 - 2.0 * field);
      float durationFactor = smoothstep(0.0, 3.2, uGravityDuration);
      float pullRatio = clamp(influence * uGravityStrength * (0.55 + 0.45 * durationFactor), 0.0, 1.0);
      float pullPower = pow(pullRatio, 0.82);

      float angularSpeed = (2.4 / (dist + 0.16)) * (0.6 + 0.4 * durationFactor);
      float swirlAngle = angularSpeed * pullRatio * (1.0 + 0.25 * sin(aSeed * 6.28 + uTime * 0.4));

      vec2 fromCenter = -toCenter;
      float cosA = cos(swirlAngle);
      float sinA = sin(swirlAngle);
      vec2 swirledDelta = vec2(
        fromCenter.x * cosA - fromCenter.y * sinA,
        fromCenter.x * sinA + fromCenter.y * cosA
      );

      vec2 displacedDelta = mix(fromCenter, swirledDelta * (1.0 - pullPower), pullPower);
      pos = uGravityPos + displacedDelta;
      vAbsorption = clamp(pullPower * (1.1 + durationFactor * 0.5), 0.0, 1.6);
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, waveZ * (1.0 - calm * 0.85), 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float effectiveDepth = aDepth;
    float coreDiameter = mix(1.3, 4.0, pow(effectiveDepth, 1.55));
    float isAccent = step(0.68, effectiveDepth);
    float totalPointSize = mix(coreDiameter + 2.4, coreDiameter * 3.0, isAccent);
    float sizeCompression = 1.0 - smoothstep(0.75, 1.25, vAbsorption) * 0.8;
    totalPointSize *= sizeCompression;
    gl_PointSize = max(1.0, totalPointSize * uPixelRatio);

    vCoreRadius = (coreDiameter * 0.5) / totalPointSize;
    vInvTotalSize = 1.0 / gl_PointSize;

    float baseAlpha = mix(0.24, 0.88, pow(effectiveDepth, 1.25));
    float twinkle = sin(uTime * 1.15 + aSeed * 50.0) * (0.04 + effectiveDepth * 0.07);
    float accretionGlow = smoothstep(0.15, 0.70, vAbsorption) * 0.35;
    float horizonSwallow = smoothstep(1.15, 0.75, vAbsorption);
    float finalAlpha = clamp(baseAlpha + twinkle + accretionGlow, 0.10, 0.98) * horizonSwallow;
    finalAlpha *= (1.0 + calm * 0.15);

    vAlpha = clamp(finalAlpha, 0.0, 0.96);
    vDepth = effectiveDepth;
  }
`;

export const starfieldFragmentShader = `
  precision mediump float;

  varying float vAlpha;
  varying float vDepth;
  varying float vCalm;
  varying float vAbsorption;
  varying float vCoreRadius;
  varying float vInvTotalSize;

  void main() {
    if (vAlpha <= 0.01) discard;

    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;

    float aaEdge = vInvTotalSize * 1.1;
    float coreAlpha = 1.0 - smoothstep(vCoreRadius - aaEdge, vCoreRadius + aaEdge, dist);

    float haloAlpha = 0.0;
    if (vDepth > 0.65) {
      float haloFalloff = smoothstep(0.49, vCoreRadius, dist);
      haloAlpha = haloFalloff * haloFalloff * (0.48 * smoothstep(0.65, 0.90, vDepth));
    }

    float shape = clamp(coreAlpha + haloAlpha * (1.0 - coreAlpha * 0.75), 0.0, 1.0);
    if (shape <= 0.005) discard;

    /* Solar-orange & incandescent gold palette matching reference nebula */
    vec3 deepEmber = vec3(0.92, 0.34, 0.03);
    vec3 midGold = vec3(1.0, 0.72, 0.14);
    vec3 accentFlare = vec3(1.0, 0.96, 0.78);

    vec3 starColor = mix(deepEmber, midGold, smoothstep(0.0, 0.68, vDepth));
    starColor = mix(starColor, accentFlare, smoothstep(0.68, 1.0, vDepth));

    starColor = mix(starColor, vec3(1.0, 0.95, 0.80), vCalm * 0.18);
    vec3 accretionColor = vec3(1.0, 0.98, 0.88);
    starColor = mix(starColor, accretionColor, clamp(vAbsorption * 0.6, 0.0, 0.85));

    gl_FragColor = vec4(starColor, vAlpha * shape);
  }
`;

export const meteorVertexShader = `
  precision mediump float;
  attribute float aProgress;
  attribute float aSide;
  varying float vProgress;
  varying float vSide;
  void main() {
    vProgress = aProgress;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const meteorFragmentShader = `
  precision mediump float;
  uniform float uLife;
  uniform float uDepth;
  varying float vProgress;
  varying float vSide;

  void main() {
    float life = clamp(uLife, 0.0, 1.0);
    float fadeIn = smoothstep(0.0, 0.24, life);
    float fadeOut = smoothstep(1.0, 0.58, life);
    float flare = fadeIn * fadeOut;

    float flicker = 0.94 + 0.06 * sin(life * 24.0 + vProgress * 12.0);
    float totalBrilliance = flare * flicker;
    if (totalBrilliance < 0.003) discard;

    float trailAlpha = pow(vProgress, 2.0);
    float lateral = clamp(1.0 - abs(vSide), 0.0, 1.0);
    float coreIntensity = pow(lateral, 2.2);
    float haloIntensity = pow(lateral, 0.7);
    float shape = coreIntensity * 0.75 + haloIntensity * 0.25;

    vec3 deepEmber = vec3(0.92, 0.36, 0.04);
    vec3 solarGold = vec3(1.0, 0.76, 0.22);
    vec3 stellarWhite = vec3(1.0, 0.98, 0.90);

    vec3 tailColor = mix(deepEmber, vec3(0.96, 0.52, 0.08), smoothstep(0.2, 0.8, uDepth));
    vec3 ionColor = mix(deepEmber * 1.15, solarGold, smoothstep(0.2, 0.8, uDepth));
    vec3 coreColor = mix(solarGold, stellarWhite, smoothstep(0.35, 0.85, uDepth));

    vec3 meteorColor = mix(tailColor, ionColor, smoothstep(0.1, 0.65, vProgress));
    meteorColor = mix(meteorColor, coreColor, smoothstep(0.65, 1.0, vProgress) * coreIntensity);

    float maxAlpha = mix(0.42, 0.95, pow(clamp(uDepth, 0.0, 1.0), 0.75));
    float finalAlpha = shape * trailAlpha * totalBrilliance * maxAlpha;
    if (finalAlpha <= 0.003) discard;

    gl_FragColor = vec4(meteorColor, finalAlpha);
  }
`;

export const meteorHeadVertexShader = `
  precision mediump float;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const meteorHeadFragmentShader = `
  precision mediump float;
  uniform float uLife;
  uniform float uDepth;
  varying vec2 vUv;
  void main() {
    vec2 coord = vUv - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;

    float life = clamp(uLife, 0.0, 1.0);
    float fadeIn = smoothstep(0.0, 0.20, life);
    float fadeOut = smoothstep(1.0, 0.60, life);
    float flare = fadeIn * fadeOut;

    float spark = 1.0 - smoothstep(0.0, 0.14, dist);
    float corona = pow(clamp(1.0 - dist * 2.0, 0.0, 1.0), 2.2);

    float maxAlpha = mix(0.40, 0.96, pow(clamp(uDepth, 0.0, 1.0), 0.75));
    float alpha = (spark * 0.90 + corona * 0.45) * flare * maxAlpha;
    if (alpha <= 0.003) discard;

    vec3 headColor = mix(vec3(1.0, 0.78, 0.26), vec3(1.0, 0.99, 0.92), spark * smoothstep(0.3, 0.8, uDepth));
    gl_FragColor = vec4(headColor, alpha);
  }
`;
