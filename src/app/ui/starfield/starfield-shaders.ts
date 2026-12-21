/**
 * GLSL Shaders for the Solar-Orange Interactive Starfield Particle System.
 * Tuned to match the Angularidades warm amber nebula and incandescent stars.
 */
export const starfieldVertexShader = `
  precision mediump float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uMouseVelocity;
  uniform vec2 uParallax;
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
    float driftAngle = aSeed * 6.2831853;
    float driftSpeed = 0.024 * (0.35 + aDepth * 0.65);
    vec2 driftOffset = vec2(cos(driftAngle), sin(driftAngle)) * (uTime * driftSpeed);
    vec2 wrappedBase = mod(aBasePos + driftOffset + 1.14, 2.28) - 1.14;

    vec2 pos = vec2(wrappedBase.x * uAspect, wrappedBase.y);
    vec2 parallaxShift = vec2(
      -uParallax.x * uAspect * (0.016 + aDepth * 0.095),
      -uParallax.y * (0.016 + aDepth * 0.095)
    );
    pos += parallaxShift;
    vec2 toMouse = pos - uMouse;
    float distToMouse = length(toMouse);

    float t = uTime * 0.45;
    float flowAngle = atan(toMouse.y, toMouse.x);
    float harmonicMod = sin(flowAngle * 2.0 + t * 0.5) * 0.12 + cos(flowAngle * 3.0 - t * 0.4) * 0.08;
    float normDist = distToMouse / max(0.001, uMouseRadius);
    float deformedR = normDist + harmonicMod * smoothstep(1.6, 0.1, normDist);

    float calm = exp(-deformedR * deformedR * 1.6) * uCalmStrength;
    vCalm = calm;

    float wave1 = sin(pos.y * 2.5 + t + aSeed * 6.28) * (0.016 + aDepth * 0.019);
    float wave2 = cos(pos.x * 2.1 - t * 0.65 + aSeed * 3.14) * (0.016 + aDepth * 0.019);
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
