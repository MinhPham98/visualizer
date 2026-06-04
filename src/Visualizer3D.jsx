import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Sun, Moon, Eye, EyeOff, Cylinder } from 'lucide-react';
import { OrbitControls, Line, Html, Edges } from '@react-three/drei';
import * as THREE from 'three';
import {
  createPolarGeometry,
  createCylindricalGeometry,
  createSphericalGeometry,
  createTetrahedronGeometry,
  createCustomGeometry,
} from './geometryHelpers';
import { parse } from 'mathjs';

// Reacts to dynamic changes in zoom
const CameraController = ({ zoom }) => {
  const { camera } = useThree();
  useEffect(() => {
    camera.up.set(0, 0, 1);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }, [zoom, camera]);
  return null;
};

// Axis with label and arrowhead
const Axis = ({ dir, color, label, length = 6, showNegative = false }) => {
  const points = useMemo(() => {
    const end = dir.clone().multiplyScalar(length);
    return [new THREE.Vector3(0, 0, 0), end];
  }, [dir, length]);

  const negPoints = useMemo(() => {
    const start = dir.clone().multiplyScalar(-length);
    return [start, new THREE.Vector3(0, 0, 0)];
  }, [dir, length]);

  const arrowPos = useMemo(() => {
    return dir.clone().multiplyScalar(length);
  }, [dir, length]);

  const arrowRot = useMemo(() => {
    const quaternion = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    quaternion.setFromUnitVectors(up, dir.clone().normalize());
    return new THREE.Euler().setFromQuaternion(quaternion);
  }, [dir]);

  return (
    <group>
      {/* Positive Axis */}
      <Line points={points} color={color} lineWidth={2.5} />
      
      {/* Negative Axis (Dashed and dimmer) */}
      {showNegative && (
        <Line 
          points={negPoints} 
          color={color} 
          lineWidth={1.5} 
          dashed={true} 
          dashSize={0.2} 
          gapSize={0.1}
          opacity={0.4}
          transparent={true}
        />
      )}

      <mesh position={arrowPos} rotation={arrowRot}>
        <coneGeometry args={[0.1, 0.3, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Html position={dir.clone().multiplyScalar(length + 0.5)} zIndexRange={[10, 0]}>
        <span className="axis-label" style={{ color }}>{label}</span>
      </Html>
      
      {/* Negative Label */}
      {showNegative && (
        <Html position={dir.clone().multiplyScalar(-length - 0.5)} zIndexRange={[10, 0]}>
          <span className="axis-label" style={{ color, opacity: 0.5, fontSize: '11px', padding: '1px 4px' }}>-{label}</span>
        </Html>
      )}
    </group>
  );
};

// Arc with Arrow representing angle scanning
const AngleSweepArc = ({
  radius,
  startAngleDeg,
  endAngleDeg,
  color,
  plane = 'xy', // 'xy' for azimuth, 'vertical' for zenith
  phiDeg = 0,   // if vertical plane, at what azimuth angle
  label
}) => {
  const { points, arrowPos, arrowRot } = useMemo(() => {
    const startRad = (startAngleDeg * Math.PI) / 180;
    const endRad = (endAngleDeg * Math.PI) / 180;
    const pts = [];
    const steps = 30;

    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const angle = startRad + ratio * (endRad - startRad);

      if (plane === 'xy') {
        pts.push(new THREE.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 0));
      } else {
        // Vertical plane (Zenith)
        // Angle starts from positive Z axis (theta = 0)
        // phi is the azimuth angle in XY plane
        const phi = (phiDeg * Math.PI) / 180;
        const x = radius * Math.sin(angle) * Math.cos(phi);
        const y = radius * Math.sin(angle) * Math.sin(phi);
        const z = radius * Math.cos(angle);
        pts.push(new THREE.Vector3(x, y, z));
      }
    }

    // Compute arrowhead position and rotation
    const lastAngle = endRad;
    let headPos, tangent;

    if (plane === 'xy') {
      headPos = new THREE.Vector3(radius * Math.cos(lastAngle), radius * Math.sin(lastAngle), 0);
      tangent = new THREE.Vector3(-Math.sin(lastAngle), Math.cos(lastAngle), 0).normalize();
    } else {
      const phi = (phiDeg * Math.PI) / 180;
      headPos = new THREE.Vector3(
        radius * Math.sin(lastAngle) * Math.cos(phi),
        radius * Math.sin(lastAngle) * Math.sin(phi),
        radius * Math.cos(lastAngle)
      );
      tangent = new THREE.Vector3(
        radius * Math.cos(lastAngle) * Math.cos(phi),
        radius * Math.cos(lastAngle) * Math.sin(phi),
        -radius * Math.sin(lastAngle)
      ).normalize();
    }

    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, tangent);
    const rot = new THREE.Euler().setFromQuaternion(q);

    return { points: pts, arrowPos: headPos, arrowRot: rot };
  }, [radius, startAngleDeg, endAngleDeg, color, plane, phiDeg]);

  if (startAngleDeg >= endAngleDeg) return null;

  return (
    <group>
      <Line points={points} color={color} lineWidth={1.5} dashed={true} dashSize={0.2} gapSize={0.1} />
      <mesh position={arrowPos} rotation={arrowRot}>
        <coneGeometry args={[0.07, 0.2, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {points.length > 0 && (
        <Html position={points[points.length - 1]} zIndexRange={[10, 0]}>
          <span className="angle-badge" style={{ backgroundColor: color, marginLeft: '8px', marginTop: '-8px' }}>{label}</span>
        </Html>
      )}
    </group>
  );
};

// Helper to generate a soft round circular texture for particles
const createCircleTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

const SimplexDensityPoints = ({ params, particleCount = 3000 }) => {
  const { simplexA = 1, simplexB = 1, simplexC = 1, simplexD = 1, m = 0, n = 0, p = 0 } = params;

  const circleTexture = useMemo(() => createCircleTexture(), []);

  const { positions, colors } = useMemo(() => {
    const xCut = simplexA > 0 ? simplexD / simplexA : 0;
    const yCut = simplexB > 0 ? simplexD / simplexB : 0;
    const zCut = simplexC > 0 ? simplexD / simplexC : 0;

    const count = Math.max(300, Math.round(particleCount * 0.5));
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    // Sampling points using rejection sampling to represent density visually
    let maxVal = 1e-6;
    const pointsList = [];

    // Find approximate maximum value for normalization
    for (let i = 0; i < 500; i++) {
      const r1 = Math.random();
      const r2 = Math.random();
      const r3 = Math.random();
      const sorted = [r1, r2, r3].sort((x, y) => x - y);
      const w1 = sorted[0];
      const w2 = sorted[1] - sorted[0];
      const w3 = sorted[2] - sorted[1];
      const px = w1 * xCut;
      const py = w2 * yCut;
      const pz = w3 * zCut;

      const fVal = Math.pow(px, m) * Math.pow(py, n) * Math.pow(pz, p);
      if (fVal > maxVal) maxVal = fVal;
    }

    let attempts = 0;
    while (pointsList.length < count && attempts < count * 30) {
      attempts++;
      const r1 = Math.random();
      const r2 = Math.random();
      const r3 = Math.random();
      const sorted = [r1, r2, r3].sort((x, y) => x - y);
      const w1 = sorted[0];
      const w2 = sorted[1] - sorted[0];
      const w3 = sorted[2] - sorted[1];
      const px = w1 * xCut;
      const py = w2 * yCut;
      const pz = w3 * zCut;

      const fVal = Math.pow(px, m) * Math.pow(py, n) * Math.pow(pz, p);
      const normVal = maxVal > 0 ? fVal / maxVal : 1;

      // Higher density regions get more particles
      if (Math.random() < (0.15 + 0.85 * normVal)) {
        pointsList.push({ x: px, y: py, z: pz, norm: normVal });
      }
    }

    // Fill in if insufficient attempts
    while (pointsList.length < count) {
      const r1 = Math.random();
      const r2 = Math.random();
      const r3 = Math.random();
      const sorted = [r1, r2, r3].sort((x, y) => x - y);
      const w1 = sorted[0];
      const w2 = sorted[1] - sorted[0];
      const w3 = sorted[2] - sorted[1];
      pointsList.push({ x: w1 * xCut, y: w2 * yCut, z: w3 * zCut, norm: 0 });
    }

    for (let i = 0; i < count; i++) {
      const pt = pointsList[i];
      pos[i * 3] = pt.x;
      pos[i * 3 + 1] = pt.y;
      pos[i * 3 + 2] = pt.z;

      const color = new THREE.Color();
      // Low value: cyan/blue, High value: glowing gold/white
      if (pt.norm < 0.3) {
        color.lerpColors(new THREE.Color('#06b6d4'), new THREE.Color('#a855f7'), pt.norm / 0.3);
      } else if (pt.norm < 0.7) {
        color.lerpColors(new THREE.Color('#a855f7'), new THREE.Color('#fbbf24'), (pt.norm - 0.3) / 0.4);
      } else {
        color.lerpColors(new THREE.Color('#fbbf24'), new THREE.Color('#ffffff'), (pt.norm - 0.7) / 0.3);
      }

      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }

    return { positions: pos, colors: col };
  }, [simplexA, simplexB, simplexC, simplexD, m, n, p]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation={true}
        depthWrite={false}
        map={circleTexture}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const SweepParticles = ({ type, params, color, particleCount = 3000 }) => {
  const { a, b, c, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax } = params;

  const circleTexture = useMemo(() => {
    // Generate circular texture
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const positions = useMemo(() => {
    if (type === 'simplex') return new Float32Array(0);
    const count = particleCount;
    const pos = new Float32Array(count * 3);

    if (type === 'custom') {
      let fnY1, fnY2, fnZ1, fnZ2, fnIntegrand;
      const isDouble = params.integrationType === 'double';
      try {
        fnIntegrand = parse(params.integrand || '1').compile();
        fnY1 = parse(params.y1 || '0').compile();
        fnY2 = parse(params.y2 || '1').compile();
        fnZ1 = !isDouble ? parse(params.z1 || '0').compile() : null;
        fnZ2 = !isDouble ? parse(params.z2 || '1').compile() : null;
      } catch (e) {
        return new Float32Array(0);
      }

      let xMin = parseFloat(params.xMin !== undefined && params.xMin !== '' ? params.xMin : 0);
      let xMax = parseFloat(params.xMax !== undefined && params.xMax !== '' ? params.xMax : 1);
      if (isNaN(xMin)) xMin = 0;
      if (isNaN(xMax)) xMax = 1;
      if (xMin >= xMax) return new Float32Array(0);

      for (let i = 0; i < count; i++) {
        const x = xMin + Math.random() * (xMax - xMin);
        let yMinVal = 0, yMaxVal = 1;
        try {
          yMinVal = fnY1.evaluate({ x });
          yMaxVal = fnY2.evaluate({ x });
        } catch(e) {}
        if (isNaN(yMinVal)) yMinVal = 0;
        if (isNaN(yMaxVal)) yMaxVal = 1;
        if (yMinVal > yMaxVal) {
          const t = yMinVal; yMinVal = yMaxVal; yMaxVal = t;
        }

        const y = yMinVal + Math.random() * (yMaxVal - yMinVal);
        let zLow = 0, zHigh = 1;

        if (isDouble) {
          let fVal = 0;
          try {
            fVal = fnIntegrand.evaluate({ x, y });
          } catch(e) {}
          if (isNaN(fVal)) fVal = 0;
          zLow = 0;
          zHigh = fVal;
        } else {
          try {
            zLow = fnZ1.evaluate({ x, y });
            zHigh = fnZ2.evaluate({ x, y });
          } catch(e) {}
          if (isNaN(zLow)) zLow = 0;
          if (isNaN(zHigh)) zHigh = 1;
        }

        if (zLow > zHigh) {
          const t = zLow; zLow = zHigh; zHigh = t;
        }

        const z = zLow + Math.random() * (zHigh - zLow);

        pos[i * 3] = x;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = z;
      }
      return pos;
    }

    const phiMinRad = (phiMin * Math.PI) / 180;
    const phiMaxRad = (phiMax * Math.PI) / 180;
    const thetaMinRad = (thetaMin * Math.PI) / 180;
    const thetaMaxRad = (thetaMax * Math.PI) / 180;

    for (let i = 0; i < count; i++) {
      const r = rMin + Math.random() * (rMax - rMin);
      const phi = phiMinRad + Math.random() * (phiMaxRad - phiMinRad);

      let px = 0, py = 0, pz = 0;

      if (type === 'polar') {
        px = r * Math.cos(phi);
        py = r * Math.sin(phi);
        pz = 0;
      } else if (type === 'cylindrical') {
        px = r * Math.cos(phi);
        py = r * Math.sin(phi);
        pz = zMin + Math.random() * (zMax - zMin);
      } else if (type === 'spherical') {
        const theta = thetaMinRad + Math.random() * (thetaMaxRad - thetaMinRad);
        px = r * Math.sin(theta) * Math.cos(phi);
        py = r * Math.sin(theta) * Math.sin(phi);
        pz = r * Math.cos(theta);
      }

      pos[i * 3] = px;
      pos[i * 3 + 1] = py;
      pos[i * 3 + 2] = pz;
    }
    return pos;
  }, [type, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, params]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation={true}
        depthWrite={false}
        map={circleTexture}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const VolumeMesh = ({ type, params, colors, renderMode = 'solid', meshDivisions, particleCount, showCutEdges, showMeridianEdges }) => {
  const { a, b, c, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax } = params;

  const geometry = useMemo(() => {
    const divs = meshDivisions || 16;
    if (type === 'polar') {
      return createPolarGeometry(rMin, rMax, phiMin, phiMax, divs);
    } else if (type === 'cylindrical') {
      return createCylindricalGeometry(rMin, rMax, phiMin, phiMax, zMin, zMax, divs, 1);
    } else if (type === 'spherical') {
      return createSphericalGeometry(rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, divs, divs);
    } else if (type === 'custom') {
      return createCustomGeometry(params, divs);
    } else {
      // Simplex tetrahedron
      return createTetrahedronGeometry(
        params.simplexA || 1,
        params.simplexB || 1,
        params.simplexC || 1,
        params.simplexD || 1
      );
    }
  }, [type, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, params, meshDivisions]);

  const shellGeometry = useMemo(() => {
    const divs = meshDivisions || 16;
    if (type === 'cylindrical') {
      return createCylindricalGeometry(rMin, rMax, phiMin, phiMax, zMin, zMax, divs, 1, true);
    } else if (type === 'spherical') {
      return createSphericalGeometry(rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, divs, divs, true);
    }
    return geometry;
  }, [type, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, params, meshDivisions, geometry]);

  const cutGeometry = useMemo(() => {
    const divs = meshDivisions || 16;
    if (type === 'cylindrical') {
      return createCylindricalGeometry(rMin, rMax, phiMin, phiMax, zMin, zMax, divs, 1, false, true);
    } else if (type === 'spherical') {
      return createSphericalGeometry(rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, divs, divs, false, true);
    }
    return geometry;
  }, [type, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, params, meshDivisions, geometry]);

  // Excluded inner core region geometry (from r=0 to r=rMin)
  const innerGeometry = useMemo(() => {
    if (rMin <= 0 || type === 'simplex' || type === 'custom') return null;
    const divs = meshDivisions || 16;
    if (type === 'polar') {
      return createPolarGeometry(0, rMin, phiMin, phiMax, divs);
    } else if (type === 'cylindrical') {
      return createCylindricalGeometry(0, rMin, phiMin, phiMax, zMin, zMax, divs, 1);
    } else {
      return createSphericalGeometry(0, rMin, phiMin, phiMax, thetaMin, thetaMax, divs, divs);
    }
  }, [type, rMin, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, meshDivisions]);

  const customLinePaths = useMemo(() => {
    if (type !== 'polar' && type !== 'cylindrical' && type !== 'spherical') return [];

    const paths = [];
    const divs = meshDivisions || 16;

    const phiMinRad = (phiMin * Math.PI) / 180;
    const phiMaxRad = (phiMax * Math.PI) / 180;
    const deltaPhi = phiMaxRad - phiMinRad;

    if (type === 'spherical') {
      const thetaMinRad = (thetaMin * Math.PI) / 180;
      const thetaMaxRad = (thetaMax * Math.PI) / 180;
      const deltaTheta = thetaMaxRad - thetaMinRad;

      // Meridians (constant phi, thetaMin -> thetaMax)
      for (let p = 0; p <= divs; p++) {
        const phi = phiMinRad + (p / divs) * deltaPhi;
        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);

        const ptsOut = [];
        const ptsIn = [];
        const samples = 32;

        for (let t = 0; t <= samples; t++) {
          const theta = thetaMinRad + (t / samples) * deltaTheta;
          const sinTheta = Math.sin(theta);
          const cosTheta = Math.cos(theta);

          ptsOut.push(new THREE.Vector3(rMax * sinTheta * cosPhi, rMax * sinTheta * sinPhi, rMax * cosTheta));
          if (rMin > 0) {
            ptsIn.push(new THREE.Vector3(rMin * sinTheta * cosPhi, rMin * sinTheta * sinPhi, rMin * cosTheta));
          }
        }
        paths.push(ptsOut);
        if (rMin > 0) paths.push(ptsIn);
      }

      // Parallels (constant theta, phiMin -> phiMax)
      for (let t = 0; t <= divs; t++) {
        const theta = thetaMinRad + (t / divs) * deltaTheta;
        const sinTheta = Math.sin(theta);
        const cosTheta = Math.cos(theta);

        if (Math.abs(sinTheta) < 1e-4) continue; // Skip exact poles to avoid degenerate shapes

        const ptsOut = [];
        const ptsIn = [];
        const samples = 64;

        for (let p = 0; p <= samples; p++) {
          const phi = phiMinRad + (p / samples) * deltaPhi;
          const cosPhi = Math.cos(phi);
          const sinPhi = Math.sin(phi);

          ptsOut.push(new THREE.Vector3(rMax * sinTheta * cosPhi, rMax * sinTheta * sinPhi, rMax * cosTheta));
          if (rMin > 0) {
            ptsIn.push(new THREE.Vector3(rMin * sinTheta * cosPhi, rMin * sinTheta * sinPhi, rMin * cosTheta));
          }
        }
        paths.push(ptsOut);
        if (rMin > 0) paths.push(ptsIn);
      }
    } else if (type === 'cylindrical') {
      const zRange = zMax - zMin;

      // Verticals (constant phi)
      for (let p = 0; p <= divs; p++) {
        const phi = phiMinRad + (p / divs) * deltaPhi;
        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);

        paths.push([
          new THREE.Vector3(rMax * cosPhi, rMax * sinPhi, zMin),
          new THREE.Vector3(rMax * cosPhi, rMax * sinPhi, zMax)
        ]);

        if (rMin > 0) {
          paths.push([
            new THREE.Vector3(rMin * cosPhi, rMin * sinPhi, zMin),
            new THREE.Vector3(rMin * cosPhi, rMin * sinPhi, zMax)
          ]);
        }
      }

      // Horizontals (constant z)
      for (let zIdx = 0; zIdx <= divs; zIdx++) {
        const z = zMin + (zIdx / divs) * zRange;
        const ptsOut = [];
        const ptsIn = [];
        const samples = 64;

        for (let p = 0; p <= samples; p++) {
          const phi = phiMinRad + (p / samples) * deltaPhi;
          const cosPhi = Math.cos(phi);
          const sinPhi = Math.sin(phi);

          ptsOut.push(new THREE.Vector3(rMax * cosPhi, rMax * sinPhi, z));
          if (rMin > 0) {
            ptsIn.push(new THREE.Vector3(rMin * cosPhi, rMin * sinPhi, z));
          }
        }
        paths.push(ptsOut);
        if (rMin > 0) paths.push(ptsIn);
      }
    } else if (type === 'polar') {
      // Concentric circles
      for (let rIdx = 0; rIdx <= divs; rIdx++) {
        const r = rMin + (rIdx / divs) * (rMax - rMin);
        if (r < 1e-4) continue;

        const pts = [];
        const samples = 64;
        for (let p = 0; p <= samples; p++) {
          const phi = phiMinRad + (p / samples) * deltaPhi;
          pts.push(new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), 0));
        }
        paths.push(pts);
      }

      // Radial lines
      for (let p = 0; p <= divs; p++) {
        const phi = phiMinRad + (p / divs) * deltaPhi;
        paths.push([
          new THREE.Vector3(rMin * Math.cos(phi), rMin * Math.sin(phi), 0),
          new THREE.Vector3(rMax * Math.cos(phi), rMax * Math.sin(phi), 0)
        ]);
      }
    }

    return paths;
  }, [type, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, meshDivisions]);

  const customCutLinePaths = useMemo(() => {
    if (type !== 'polar' && type !== 'cylindrical' && type !== 'spherical') return [];

    const paths = [];
    const divs = meshDivisions || 16;
    const phiMinRad = (phiMin * Math.PI) / 180;
    const phiMaxRad = (phiMax * Math.PI) / 180;
    const deltaPhi = phiMaxRad - phiMinRad;
    const samples = 64;

    const phiBounds = [phiMinRad, phiMaxRad];

    if (type === 'spherical') {
      const thetaMinRad = (thetaMin * Math.PI) / 180;
      const thetaMaxRad = (thetaMax * Math.PI) / 180;
      const deltaTheta = thetaMaxRad - thetaMinRad;

      // 1. Grid on the flat side cut faces (at phiMin and phiMax)
      for (const phi of phiBounds) {
        // Concentric arcs inside the cut face (for each division of r from rMin to rMax)
        for (let rIdx = 0; rIdx <= divs; rIdx++) {
          const r = rMin + (rIdx / divs) * (rMax - rMin);
          const pts = [];
          for (let t = 0; t <= samples; t++) {
            const theta = thetaMinRad + (t / samples) * deltaTheta;
            pts.push(new THREE.Vector3(r * Math.sin(theta) * Math.cos(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta)));
          }
          paths.push(pts);
        }

        // Radial skeleton lines (for each division of theta from thetaMin to thetaMax)
        for (let tIdx = 0; tIdx <= divs; tIdx++) {
          const theta = thetaMinRad + (tIdx / divs) * deltaTheta;
          const sinT = Math.sin(theta);
          const cosT = Math.cos(theta);
          paths.push([
            new THREE.Vector3(rMin * sinT * Math.cos(phi), rMin * sinT * Math.sin(phi), rMin * cosT),
            new THREE.Vector3(rMax * sinT * Math.cos(phi), rMax * sinT * Math.sin(phi), rMax * cosT)
          ]);
        }
      }

      // 2. Grid on the theta caps (conical surfaces at thetaMin and thetaMax)
      const thetaBounds = [thetaMinRad, thetaMaxRad];
      for (const theta of thetaBounds) {
        if (Math.abs(Math.sin(theta)) < 1e-4) continue; // Skip exact poles

        // Concentric arcs on the cap (for each division of r)
        for (let rIdx = 0; rIdx <= divs; rIdx++) {
          const r = rMin + (rIdx / divs) * (rMax - rMin);
          const pts = [];
          for (let p = 0; p <= samples; p++) {
            const phi = phiMinRad + (p / samples) * deltaPhi;
            pts.push(new THREE.Vector3(r * Math.sin(theta) * Math.cos(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta)));
          }
          paths.push(pts);
        }

        // Radial lines on the cap (for each division of phi)
        for (let pIdx = 0; pIdx <= divs; pIdx++) {
          const phi = phiMinRad + (pIdx / divs) * deltaPhi;
          paths.push([
            new THREE.Vector3(rMin * Math.sin(theta) * Math.cos(phi), rMin * Math.sin(theta) * Math.sin(phi), rMin * Math.cos(theta)),
            new THREE.Vector3(rMax * Math.sin(theta) * Math.cos(phi), rMax * Math.sin(theta) * Math.sin(phi), rMax * Math.cos(theta))
          ]);
        }
      }
    } else if (type === 'cylindrical') {
      const zBounds = [zMin, zMax];

      // 1. Grid on the flat side cut faces (at phiMin and phiMax)
      for (const phi of phiBounds) {
        // Vertical grid lines (for each division of r)
        for (let rIdx = 0; rIdx <= divs; rIdx++) {
          const r = rMin + (rIdx / divs) * (rMax - rMin);
          paths.push([
            new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), zMin),
            new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), zMax)
          ]);
        }
        // Horizontal grid lines (for each division of z)
        for (let zIdx = 0; zIdx <= divs; zIdx++) {
          const z = zMin + (zIdx / divs) * (zMax - zMin);
          paths.push([
            new THREE.Vector3(rMin * Math.cos(phi), rMin * Math.sin(phi), z),
            new THREE.Vector3(rMax * Math.cos(phi), rMax * Math.sin(phi), z)
          ]);
        }
      }

      // 2. Grid on the top/bottom caps (at zMin and zMax)
      for (const z of zBounds) {
        // Concentric arcs on cap (for each division of r)
        for (let rIdx = 0; rIdx <= divs; rIdx++) {
          const r = rMin + (rIdx / divs) * (rMax - rMin);
          if (r < 1e-4) continue;
          const pts = [];
          for (let p = 0; p <= samples; p++) {
            const phi = phiMinRad + (p / samples) * deltaPhi;
            pts.push(new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), z));
          }
          paths.push(pts);
        }
        // Radial lines on cap (for each division of phi)
        for (let pIdx = 0; pIdx <= divs; pIdx++) {
          const phi = phiMinRad + (pIdx / divs) * deltaPhi;
          paths.push([
            new THREE.Vector3(rMin * Math.cos(phi), rMin * Math.sin(phi), z),
            new THREE.Vector3(rMax * Math.cos(phi), rMax * Math.sin(phi), z)
          ]);
        }
      }
    } else if (type === 'polar') {
      const rBounds = [rMin, rMax];

      for (const phi of phiBounds) {
        paths.push([
          new THREE.Vector3(rMin * Math.cos(phi), rMin * Math.sin(phi), 0),
          new THREE.Vector3(rMax * Math.cos(phi), rMax * Math.sin(phi), 0)
        ]);
      }

      for (const r of rBounds) {
        if (r < 1e-4) continue;
        const pts = [];
        for (let p = 0; p <= samples; p++) {
          const phi = phiMinRad + (p / samples) * deltaPhi;
          pts.push(new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), 0));
        }
        paths.push(pts);
      }
    }

    return paths;
  }, [type, rMin, rMax, phiMin, phiMax, thetaMin, thetaMax, zMin, zMax, meshDivisions]);

  const activeColor = colors 
    ? (type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : type === 'spherical' ? colors.spherical : type === 'custom' ? colors.custom : colors.simplex)
    : (type === 'polar' ? '#06b6d4' : type === 'cylindrical' ? '#a855f7' : type === 'spherical' ? '#f97316' : type === 'custom' ? '#a855f7' : '#eab308');

  const meridianColor = colors && colors.meridianGrid && colors.meridianGrid !== 'inherit' ? colors.meridianGrid : activeColor;
  const cutEdgesColor = colors && colors.cutEdges && colors.cutEdges !== 'inherit' ? colors.cutEdges : activeColor;

  const coreColor = colors ? colors.innerCore : '#22c55e';

  return (
    <group position={[a, b, c]}>
      {/* Excluded core (rendered in green/custom core color to show it is cut out) */}


      {/* Active swept volume: Conditional representation */}
      {renderMode === 'solid' && (
        <>
          <mesh geometry={geometry}>
            <meshPhongMaterial
              color={activeColor}
              transparent={true}
              opacity={type === 'simplex' ? 0.25 : 0.45}
              side={THREE.DoubleSide}
              shininess={60}
              depthWrite={false}
            />
            {showCutEdges && (type === 'simplex' || type === 'custom') && (
              <Edges
                threshold={55}
                color={cutEdgesColor}
                lineWidth={5.5}
              />
            )}
          </mesh>
          {showCutEdges && type !== 'simplex' && type !== 'custom' && customCutLinePaths.map((path, idx) => (
            <Line
              key={`custom-cut-line-${idx}`}
              points={path}
              color={cutEdgesColor}
              lineWidth={4.5}
            />
          ))}
          {showMeridianEdges && customLinePaths.map((path, idx) => (
            <Line
              key={`custom-grid-line-${idx}`}
              points={path}
              color={meridianColor}
              lineWidth={4.5}
            />
          ))}
        </>
      )}

      {renderMode === 'wireframe' && (
        <mesh geometry={geometry}>
          <meshBasicMaterial
            color={activeColor}
            wireframe={true}
            transparent={true}
            opacity={0.65}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {renderMode === 'particles' && type !== 'simplex' && (
        <SweepParticles type={type} params={params} color={activeColor} particleCount={particleCount} />
      )}

      {/* Show density cloud points for Dirichlet simplex */}
      {type === 'simplex' && renderMode === 'particles' && <SimplexDensityPoints params={params} particleCount={particleCount} />}

      {/* Center point marker */}
      {renderMode !== 'solid' && (
        <mesh>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
    </group>
  );
};

const CustomFieldVisuals = ({ params }) => {
  const iType = params.integrationType || 'double';
  const isVectorLine = iType === 'line' && params.lineType === 'vector';
  const isVectorSurf = iType === 'surface' && params.surfType === 'vector';
  const isScalarSurf = iType === 'surface' && params.surfType === 'scalar';

  const arrows = useMemo(() => {
    const list = [];
    if (isVectorLine) {
      let fnX, fnY, fnZ, fnP, fnQ, fnR;
      try {
        fnX = parse(params.lineX || 'cos(t)').compile();
        fnY = parse(params.lineY || 'sin(t)').compile();
        fnZ = parse(params.lineZ || '0').compile();
        fnP = parse(params.lineFieldP || '-y').compile();
        fnQ = parse(params.lineFieldQ || 'x').compile();
        fnR = parse(params.lineFieldR || '0').compile();

        const tMin = parseFloat(parse(params.tMin || '0').evaluate());
        const tMax = parseFloat(parse(params.tMax || '2*pi').evaluate());

        if (!isNaN(tMin) && !isNaN(tMax) && tMin < tMax) {
          const steps = 15;
          for (let i = 0; i < steps; i++) {
            const t = tMin + (i / (steps - 1)) * (tMax - tMin);
            const x = fnX.evaluate({ t });
            const y = fnY.evaluate({ t });
            const z = fnZ.evaluate({ t });

            const P = fnP.evaluate({ x, y, z });
            const Q = fnQ.evaluate({ x, y, z });
            const R = fnR.evaluate({ x, y, z });

            const origin = new THREE.Vector3(x, y, z);
            const dir = new THREE.Vector3(P, Q, R);
            const len = Math.min(1.0, dir.length() * 0.3 + 0.1);
            dir.normalize();

            list.push({ origin, dir, len, color: '#f43f5e' });
          }
        }
      } catch (e) {}
    } else if (isVectorSurf || isScalarSurf) {
      let fnX, fnY, fnZ, fnP, fnQ, fnR;
      try {
        fnX = parse(params.surfX || 'u*cos(v)').compile();
        fnY = parse(params.surfY || 'u*sin(v)').compile();
        fnZ = parse(params.surfZ || 'u^2').compile();
        if (isVectorSurf) {
          fnP = parse(params.surfFieldP || '0').compile();
          fnQ = parse(params.surfFieldQ || '0').compile();
          fnR = parse(params.surfFieldR || '1').compile();
        }

        const uMin = parseFloat(parse(params.uMin || '0').evaluate());
        const uMax = parseFloat(parse(params.uMax || '2').evaluate());
        const vMin = parseFloat(parse(params.vMin || '0').evaluate());
        const vMax = parseFloat(parse(params.vMax || '2*pi').evaluate());

        if (!isNaN(uMin) && !isNaN(uMax) && uMin < uMax && !isNaN(vMin) && !isNaN(vMax) && vMin < vMax) {
          const Nu = 6;
          const Nv = 6;
          const eps = 1e-4;

          for (let i = 0; i < Nu; i++) {
            const u = uMin + (i / (Nu - 1)) * (uMax - uMin);
            for (let j = 0; j < Nv; j++) {
              const v = vMin + (j / (Nv - 1)) * (vMax - vMin);

              const x = fnX.evaluate({ u, v });
              const y = fnY.evaluate({ u, v });
              const z = fnZ.evaluate({ u, v });

              const dx_du = (fnX.evaluate({ u: u + eps, v }) - fnX.evaluate({ u: u - eps, v })) / (2 * eps);
              const dy_du = (fnY.evaluate({ u: u + eps, v }) - fnY.evaluate({ u: u - eps, v })) / (2 * eps);
              const dz_du = (fnZ.evaluate({ u: u + eps, v }) - fnZ.evaluate({ u: u - eps, v })) / (2 * eps);

              const dx_dv = (fnX.evaluate({ u, v: v + eps }) - fnX.evaluate({ u, v: v - eps })) / (2 * eps);
              const dy_dv = (fnY.evaluate({ u, v: v + eps }) - fnY.evaluate({ u, v: v - eps })) / (2 * eps);
              const dz_dv = (fnZ.evaluate({ u, v: v + eps }) - fnZ.evaluate({ u, v: v - eps })) / (2 * eps);

              const nx = dy_du * dz_dv - dz_du * dy_dv;
              const ny = dz_du * dx_dv - dx_du * dz_dv;
              const nz = dx_du * dy_dv - dy_du * dx_dv;

              const origin = new THREE.Vector3(x, y, z);

              if (isVectorSurf) {
                const P = fnP.evaluate({ x, y, z });
                const Q = fnQ.evaluate({ x, y, z });
                const R = fnR.evaluate({ x, y, z });
                const dir = new THREE.Vector3(P, Q, R);
                const len = Math.min(1.0, dir.length() * 0.3 + 0.1);
                dir.normalize();
                list.push({ origin, dir, len, color: '#10b981' });
              } else {
                const dir = new THREE.Vector3(nx, ny, nz);
                const len = 0.5;
                dir.normalize();
                list.push({ origin, dir, len, color: '#3b82f6' });
              }
            }
          }
        }
      } catch (e) {}
    }
    return list;
  }, [params, isVectorLine, isVectorSurf, isScalarSurf]);

  return (
    <group>
      {arrows.map((arr, idx) => (
        <arrowHelper
          key={'arr-' + idx}
          args={[arr.dir, arr.origin, arr.len, arr.color, 0.15, 0.06]}
        />
      ))}
    </group>
  );
};

const Visualizer3D = ({ type, setType, params, zoom, setZoom, isLocked, setIsLocked, theme = 'dark', colors, toggleTheme, meshDivisions, unitSpacing = 0.5, setUnitSpacing, renderMode = 'solid', setRenderMode, particleCount = 3000, setParticleCount, shortcutMap = {} }) => {
  const [showXAxis, setShowXAxis] = useState(true);
  const [showYAxis, setShowYAxis] = useState(true);
  const [showZAxis, setShowZAxis] = useState(true);
  const [showCutEdges, setShowCutEdges] = useState(true);
  const [showMeridianEdges, setShowMeridianEdges] = useState(true);
  const [showNegativeAxes, setShowNegativeAxes] = useState(false);
  const [showGridXY, setShowGridXY] = useState(true);
  const [showGridXZ, setShowGridXZ] = useState(false);
  const [showGridYZ, setShowGridYZ] = useState(false);
  const [showGuidePhi, setShowGuidePhi] = useState(true);
  const [showGuideR, setShowGuideR] = useState(true);
  const [showGuideDelta, setShowGuideDelta] = useState(true);
  const [showProjection, setShowProjection] = useState(false);
  const [isCustomPoint, setIsCustomPoint] = useState(false);
  const [customX, setCustomX] = useState(() => {
    const theta = Math.random() * Math.PI;
    const phi = Math.random() * 2 * Math.PI;
    const r = (0.5 + 0.5 * Math.random()) * 4;
    return parseFloat((r * Math.sin(theta) * Math.cos(phi)).toFixed(1));
  });
  const [customY, setCustomY] = useState(() => {
    const theta = Math.random() * Math.PI;
    const phi = Math.random() * 2 * Math.PI;
    const r = (0.5 + 0.5 * Math.random()) * 4;
    return parseFloat((r * Math.sin(theta) * Math.sin(phi)).toFixed(1));
  });
  const [customZ, setCustomZ] = useState(() => {
    const theta = Math.random() * Math.PI;
    const r = (0.5 + 0.5 * Math.random()) * 4;
    return parseFloat((r * Math.cos(theta)).toFixed(1));
  });
  const [activePreset, setActivePreset] = useState('iso');
  const [isPresetsCollapsed, setIsPresetsCollapsed] = useState(true);
  const controlsRef = useRef();

  const pWorld = useMemo(() => {
    if (isCustomPoint) {
      return new THREE.Vector3(customX, customY, type === 'polar' ? 0 : customZ);
    }
    const { a = 0, b = 0, c = 0, rMax = 4, phiMax = 360, thetaMax = 180, zMax = 1.5 } = params;
    const phiRad = (phiMax * Math.PI) / 180;
    const thetaRad = (thetaMax * Math.PI) / 180;
    
    let x = 0, y = 0, z = 0;
    if (type === 'polar') {
      x = rMax * Math.cos(phiRad);
      y = rMax * Math.sin(phiRad);
      z = 0;
    } else if (type === 'cylindrical') {
      x = rMax * Math.cos(phiRad);
      y = rMax * Math.sin(phiRad);
      z = zMax;
    } else if (type === 'spherical') {
      x = rMax * Math.sin(thetaRad) * Math.cos(phiRad);
      y = rMax * Math.sin(thetaRad) * Math.sin(phiRad);
      z = rMax * Math.cos(thetaRad);
    } else { // simplex
      x = params.simplexA > 0 ? params.simplexD / params.simplexA : 0;
      y = 0;
      z = 0;
    }
    return new THREE.Vector3(a + x, b + y, c + z);
  }, [type, params, isCustomPoint, customX, customY, customZ]);

  const handlePresetView = (preset) => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const camera = controls.object;
    const { a, b, c } = params;

    // Reset controls target
    controls.target.set(a, b, c);
    camera.up.set(0, 0, 1);

    if (preset === 'iso') {
      camera.position.set(a + 12, b + 8, c + 8);
    } else if (preset === 'top') {
      camera.position.set(a, b, c + 15);
    } else if (preset === 'front') {
      camera.position.set(a + 15, b, c);
    } else if (preset === 'side') {
      camera.position.set(a, b + 15, c);
    }
    camera.lookAt(a, b, c);
    controls.update();
    setActivePreset(preset);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toUpperCase() : '';
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === (shortcutMap.toggleX || 'x').toLowerCase()) {
        setShowXAxis(prev => !prev);
      } else if (key === (shortcutMap.toggleY || 'y').toLowerCase()) {
        setShowYAxis(prev => !prev);
      } else if (key === (shortcutMap.toggleZ || 'z').toLowerCase()) {
        setShowZAxis(prev => !prev);
      } else if (key === (shortcutMap.toggleCut || 'c').toLowerCase()) {
        setShowCutEdges(prev => !prev);
      } else if (key === (shortcutMap.toggleMeridian || 'm').toLowerCase()) {
        setShowMeridianEdges(prev => !prev);
      } else if (key === (shortcutMap.toggleGridXY || 'g').toLowerCase()) {
        setShowGridXY(prev => !prev);
      } else if (key === (shortcutMap.toggleGridXZ || 'j').toLowerCase()) {
        setShowGridXZ(prev => !prev);
      } else if (key === (shortcutMap.toggleGridYZ || 'k').toLowerCase()) {
        setShowGridYZ(prev => !prev);
      } else if (key === (shortcutMap.toggleGuideR || 'u').toLowerCase()) {
        setShowGuideR(prev => !prev);
      } else if (key === (shortcutMap.toggleGuidePhi || 'i').toLowerCase()) {
        setShowGuidePhi(prev => !prev);
      } else if (key === (shortcutMap.toggleGuideDelta || 'o').toLowerCase()) {
        setShowGuideDelta(prev => !prev);
      } else if (key === (shortcutMap.modeSolid || 's').toLowerCase()) {
        setRenderMode('solid');
      } else if (key === (shortcutMap.modeWireframe || 'w').toLowerCase()) {
        setRenderMode('wireframe');
      } else if (key === (shortcutMap.modeParticles || 'p').toLowerCase()) {
        setRenderMode('particles');
      } else if (key === (shortcutMap.toggleLock || 'l').toLowerCase()) {
        setIsLocked(prev => !prev);
      } else if (key === (shortcutMap.viewIso || '1').toLowerCase()) {
        handlePresetView('iso');
      } else if (key === (shortcutMap.viewFront || '2').toLowerCase()) {
        handlePresetView('front');
      } else if (key === (shortcutMap.viewSide || '3').toLowerCase()) {
        handlePresetView('side');
      } else if (key === (shortcutMap.viewTop || '4').toLowerCase()) {
        handlePresetView('top');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setRenderMode, setIsLocked, handlePresetView, shortcutMap]);


  const axisLength = useMemo(() => {
    const { a = 0, b = 0, c = 0, rMax = 5, zMax = 1.5, zMin = -1.5, simplexA = 1, simplexB = 0.8, simplexC = 1, simplexD = 2.6 } = params;
    if (type === 'simplex') {
      const xCut = simplexA > 0 ? simplexD / simplexA : 5;
      const yCut = simplexB > 0 ? simplexD / simplexB : 5;
      const zCut = simplexC > 0 ? simplexD / simplexC : 5;
      return Math.max(8, xCut + 2, yCut + 2, zCut + 2);
    } else if (type === 'custom') {
      const xMaxVal = Math.abs(parseFloat(params.xMax) || 2);
      const xMinVal = Math.abs(parseFloat(params.xMin) || 0);
      return Math.max(8, xMaxVal + 3, xMinVal + 3);
    } else {
      const maxZ = type === 'cylindrical' ? Math.max(Math.abs(zMin), Math.abs(zMax)) : rMax;
      // Trục luôn tự động dài hơn rMax + 2 (đối với cầu/trụ/cực) để vật thể không bị chạm đầu trục
      return Math.max(8, Math.abs(a) + rMax + 2, Math.abs(b) + rMax + 2, Math.abs(c) + maxZ + 2);
    }
  }, [type, params]);

  const gridSize = Math.max(24, Math.ceil(axisLength * 2));

  // Determine active theme colors safely
  const customXColor = colors ? colors.xAxis : '#ef4444';
  const customYColor = colors ? colors.yAxis : '#22c55e';
  const customZColor = colors ? colors.zAxis : '#3b82f6';
  const activeSweepColor = colors 
    ? (type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : type === 'spherical' ? colors.spherical : colors.simplex)
    : (type === 'polar' ? '#06b6d4' : type === 'cylindrical' ? '#a855f7' : type === 'spherical' ? '#f97316' : '#eab308');

  return (
    <div className="canvas-container" style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Canvas
        camera={{ position: [12, 8, 8], fov: 50 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[colors ? (theme === 'dark' ? (colors.canvasBgDark || '#0e0f14') : (colors.canvasBgLight || '#f1f5f9')) : (theme === 'dark' ? '#0e0f14' : '#f1f5f9')]} />
        <CameraController zoom={zoom} />
        
        {/* Lights */}
        <ambientLight intensity={theme === 'dark' ? 0.7 : 0.85} />
        <directionalLight position={[10, 10, 5]} intensity={theme === 'dark' ? 1.0 : 1.2} />
        <directionalLight position={[-10, -10, -5]} intensity={0.3} />
        
        {/* Core Coordinate Axes */}
        {showXAxis && <Axis dir={new THREE.Vector3(1, 0, 0)} color={customXColor} label="X" length={axisLength} showNegative={showNegativeAxes} />}
        {showYAxis && <Axis dir={new THREE.Vector3(0, 1, 0)} color={customYColor} label="Y" length={axisLength} showNegative={showNegativeAxes} />}
        {showZAxis && <Axis dir={new THREE.Vector3(0, 0, 1)} color={customZColor} label="Z" length={axisLength} showNegative={showNegativeAxes} />}

        <VolumeMesh type={type} params={params} colors={colors} renderMode={renderMode} meshDivisions={meshDivisions} particleCount={particleCount} showCutEdges={showCutEdges} showMeridianEdges={showMeridianEdges} />
        {type === 'custom' && <CustomFieldVisuals params={params} />}

        {/* Guidelines / Angle sweeps centered around the shape offset */}
        <group position={[params.a, params.b, params.c]}>
          {/* Grid helpers for coordinate planes - colored differently */}
          {showGridXY && (
            <gridHelper 
              args={[
                gridSize, 
                gridSize, 
                '#06b6d4', // Cyan center line for XY
                theme === 'dark' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(2, 132, 199, 0.12)' // Light cyan grid
              ]} 
              rotation={[Math.PI / 2, 0, 0]} 
              position={[0, 0, -0.005]} 
            />
          )}
          {showGridXZ && (
            <gridHelper 
              args={[
                gridSize, 
                gridSize, 
                '#22c55e', // Green center line for XZ
                theme === 'dark' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(22, 163, 74, 0.12)' // Light green grid
              ]} 
              rotation={[0, 0, 0]} 
              position={[0, -0.005, 0]} 
            />
          )}
          {showGridYZ && (
            <gridHelper 
              args={[
                gridSize, 
                gridSize, 
                '#a855f7', // Purple center line for YZ
                theme === 'dark' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(124, 88, 237, 0.12)' // Light purple grid
              ]} 
              rotation={[0, 0, Math.PI / 2]} 
              position={[-0.005, 0, 0]} 
            />
          )}

          {/* Azimuth Angle Sweep indicator (phi) on XY plane */}
          {type !== 'simplex' && type !== 'custom' && (
            <>
              {showGuidePhi && (
                <AngleSweepArc
                  radius={params.rMax + 0.4}
                  startAngleDeg={params.phiMin}
                  endAngleDeg={params.phiMax}
                  color={colors ? colors.phiMaxColor : activeSweepColor}
                  plane="xy"
                  label="φ"
                />
              )}

              {/* Zenith Angle Sweep indicator (theta) on vertical slice plane - spherical only */}
              {showGuideDelta && type === 'spherical' && (
                <AngleSweepArc
                  radius={params.rMax + 0.3}
                  startAngleDeg={params.thetaMin}
                  endAngleDeg={params.thetaMax}
                  color={colors ? colors.thetaMinColor : "#f472b6"}
                  plane="vertical"
                  phiDeg={params.phiMax} // draw it at the ending azimuth line
                  label="θ"
                />
              )}

              {/* Spherical Projection Guides to ground plane to show Azimuth Angle connection */}
              {showGuideDelta && type === 'spherical' && (() => {
                const phiMaxRad = (params.phiMax * Math.PI) / 180;
                const phiMinRad = (params.phiMin * Math.PI) / 180;
                const thetaMaxRad = (params.thetaMax * Math.PI) / 180;

                const xMax = params.rMax * Math.sin(thetaMaxRad) * Math.cos(phiMaxRad);
                const yMax = params.rMax * Math.sin(thetaMaxRad) * Math.sin(phiMaxRad);
                const zMaxVal = params.rMax * Math.cos(thetaMaxRad);

                const xMin = params.rMax * Math.sin(thetaMaxRad) * Math.cos(phiMinRad);
                const yMin = params.rMax * Math.sin(thetaMaxRad) * Math.sin(phiMinRad);
                const zMinVal = params.rMax * Math.cos(thetaMaxRad);

                return (
                  <group>
                    {/* Max angle guide: Surface point to Ground projection */}
                    <Line
                      points={[new THREE.Vector3(xMax, yMax, zMaxVal), new THREE.Vector3(xMax, yMax, 0)]}
                      color="#22d3ee"
                      lineWidth={1}
                      dashed={true}
                      dashSize={0.1}
                      gapSize={0.06}
                    />
                    {/* Max angle guide: Origin to Ground projection */}
                    <Line
                      points={[new THREE.Vector3(0, 0, 0), new THREE.Vector3(xMax, yMax, 0)]}
                      color="#22d3ee"
                      lineWidth={1}
                      dashed={true}
                      dashSize={0.1}
                      gapSize={0.06}
                    />

                    {/* Min angle guide */}
                    {params.phiMax !== params.phiMin && (
                      <>
                        <Line
                          points={[new THREE.Vector3(xMin, yMin, zMinVal), new THREE.Vector3(xMin, yMin, 0)]}
                          color="#22d3ee"
                          lineWidth={1}
                          dashed={true}
                          dashSize={0.1}
                          gapSize={0.06}
                        />
                        <Line
                          points={[new THREE.Vector3(0, 0, 0), new THREE.Vector3(xMin, yMin, 0)]}
                          color="#22d3ee"
                          lineWidth={1}
                          dashed={true}
                          dashSize={0.1}
                          gapSize={0.06}
                        />
                      </>
                    )}
                  </group>
                );
              })()}

              {/* Radius guidance line at ending angles */}
              {showGuideR && (() => {
                const phiRad = (params.phiMax * Math.PI) / 180;
                const thetaRad = type === 'spherical' ? (params.thetaMax * Math.PI) / 180 : Math.PI / 2;
                
                const startPt = new THREE.Vector3(
                  params.rMin * Math.sin(thetaRad) * Math.cos(phiRad),
                  params.rMin * Math.sin(thetaRad) * Math.sin(phiRad),
                  type === 'spherical' ? params.rMin * Math.cos(thetaRad) : 0
                );

                const endPt = new THREE.Vector3(
                  params.rMax * Math.sin(thetaRad) * Math.cos(phiRad),
                  params.rMax * Math.sin(thetaRad) * Math.sin(phiRad),
                  type === 'spherical' ? params.rMax * Math.cos(thetaRad) : 0
                );

                return (
                  <group>
                    <Line
                      points={[startPt, endPt]}
                      color="#fbbf24"
                      lineWidth={1.5}
                      dashed={true}
                      dashSize={0.15}
                      gapSize={0.08}
                    />
                    <Html position={endPt.clone().add(new THREE.Vector3(0.1, 0.1, 0.1))} zIndexRange={[10, 0]}>
                      <span className="radius-badge">r</span>
                    </Html>
                  </group>
                );
              })()}

              {/* Height indicators for Cylindrical */}
              {showGuideDelta && type === 'cylindrical' && (
                <group>
                  {/* Dotted lines for height bounds */}
                  <Line
                    points={[new THREE.Vector3(0, 0, params.zMin), new THREE.Vector3(0, 0, params.zMax)]}
                    color={colors ? (colors.zMaxColor || "#fbbf24") : "#fbbf24"}
                    lineWidth={1}
                    dashed={true}
                  />
                  <Html position={[0, 0, params.zMax]} zIndexRange={[10, 0]}>
                    <span className="z-badge" style={{ backgroundColor: colors ? colors.zMaxColor : undefined }}>zMax</span>
                  </Html>
                  <Html position={[0, 0, params.zMin]} zIndexRange={[10, 0]}>
                    <span className="z-badge" style={{ backgroundColor: colors ? colors.zMinColor : undefined }}>zMin</span>
                  </Html>
                </group>
              )}
            </>
          )}
        </group>

        {showProjection && (
          <group>
            {/* Projection from P(X_w,Y_w,Z_w) to Ground (X_w,Y_w,0) */}
            <Line
              points={[pWorld, new THREE.Vector3(pWorld.x, pWorld.y, 0)]}
              color="#ffffff"
              lineWidth={1}
              dashed={true}
              dashSize={0.15}
              gapSize={0.08}
            />
            {/* Projection from Ground (X_w,Y_w,0) to X-axis (X_w,0,0) */}
            <Line
              points={[new THREE.Vector3(pWorld.x, pWorld.y, 0), new THREE.Vector3(pWorld.x, 0, 0)]}
              color={customXColor}
              lineWidth={1}
              dashed={true}
              dashSize={0.15}
              gapSize={0.08}
            />
            {/* Projection from Ground (X_w,Y_w,0) to Y-axis (0,Y_w,0) */}
            <Line
              points={[new THREE.Vector3(pWorld.x, pWorld.y, 0), new THREE.Vector3(0, pWorld.y, 0)]}
              color={customYColor}
              lineWidth={1}
              dashed={true}
              dashSize={0.15}
              gapSize={0.08}
            />
            {/* Projection from P(X_w,Y_w,Z_w) to Z-axis (0,0,Z_w) */}
            {type !== 'polar' && (
              <Line
                points={[pWorld, new THREE.Vector3(0, 0, pWorld.z)]}
                color={customZColor}
                lineWidth={1}
                dashed={true}
                dashSize={0.15}
                gapSize={0.08}
              />
            )}
            
            {/* Point marker at P */}
            <mesh position={pWorld}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            
            {/* Coordinate Label */}
            <Html position={pWorld.clone().add(new THREE.Vector3(0.2, 0.2, 0.2))} zIndexRange={[10, 0]}>
              <div style={{
                background: 'rgba(10, 11, 16, 0.9)',
                color: '#fff',
                padding: '3px 8px',
                borderRadius: '6px',
                fontSize: '10px',
                fontFamily: 'monospace',
                border: '1px solid rgba(255,255,255,0.25)',
                boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                whiteSpace: 'nowrap'
              }}>
                P({pWorld.x.toFixed(1)}, {pWorld.y.toFixed(1)}, {type !== 'polar' ? pWorld.z.toFixed(1) : '0'})
              </div>
            </Html>
          </group>
        )}

        {/* Orbit Control interface */}
        <OrbitControls 
          ref={controlsRef} 
          enableZoom={true} 
          enableRotate={!isLocked} 
          enablePan={!isLocked} 
          maxPolarAngle={Math.PI} 
          onStart={() => setActivePreset(null)}
        />
      </Canvas>

      <div className="view-presets-overlay" style={{ width: isPresetsCollapsed ? '180px' : '250px', maxHeight: isPresetsCollapsed ? '38px' : '90vh', overflow: 'hidden', transition: 'all 0.3s ease-in-out', zIndex: 110 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isPresetsCollapsed ? '0' : '8px' }}>
          <div className="legend-title" style={{ margin: 0 }}>Cấu hình hiển thị</div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {!isPresetsCollapsed && toggleTheme && (
              <button 
                className="btn-icon" 
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
                style={{ padding: '3px 6px', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px' }}
              >
                {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
                <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
              </button>
            )}
            <button 
              className="btn-icon" 
              onClick={() => setIsPresetsCollapsed(!isPresetsCollapsed)}
              title={isPresetsCollapsed ? "Mở rộng bảng điều khiển" : "Thu gọn bảng điều khiển"}
              style={{ padding: '2px 4px', display: 'flex', alignItems: 'center', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              {isPresetsCollapsed ? <Eye size={13} /> : <EyeOff size={13} />}
            </button>
          </div>
        </div>

        {!isPresetsCollapsed && (
          <>
            <div className="preset-buttons">
              <button 
                className={`btn-preset ${activePreset === 'iso' ? 'active' : ''}`} 
                onClick={() => handlePresetView('iso')}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: activePreset === 'iso' ? 'bold' : 'normal', borderColor: activePreset === 'iso' ? 'var(--accent-cyan)' : '' }}
              >
                3D Iso
              </button>
              <button 
                className={`btn-preset ${activePreset === 'top' ? 'active' : ''}`} 
                onClick={() => handlePresetView('top')}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: activePreset === 'top' ? 'bold' : 'normal', borderColor: activePreset === 'top' ? 'var(--accent-cyan)' : '' }}
              >
                Trực diện Z
              </button>
              <button 
                className={`btn-preset ${activePreset === 'front' ? 'active' : ''}`} 
                onClick={() => handlePresetView('front')}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: activePreset === 'front' ? 'bold' : 'normal', borderColor: activePreset === 'front' ? 'var(--accent-cyan)' : '' }}
              >
                Trực diện X
              </button>
              <button 
                className={`btn-preset ${activePreset === 'side' ? 'active' : ''}`} 
                onClick={() => handlePresetView('side')}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: activePreset === 'side' ? 'bold' : 'normal', borderColor: activePreset === 'side' ? 'var(--accent-cyan)' : '' }}
              >
                Trực diện Y
              </button>
            </div>


              <>
                <hr className="divider" style={{ margin: '8px 0 6px 0' }} />
                <div className="legend-title" style={{ marginBottom: '4px' }}>Chế độ hiển thị vật</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  <button 
                    className={`btn-preset ${renderMode === 'solid' ? 'active' : ''}`} 
                    onClick={() => setRenderMode('solid')}
                    style={{ fontSize: '11px', padding: '4px 6px', fontWeight: renderMode === 'solid' ? 'bold' : 'normal', borderColor: renderMode === 'solid' ? 'var(--accent-cyan)' : '' }}
                  >
                    Khối đặc
                  </button>
                  <button 
                    className={`btn-preset ${renderMode === 'wireframe' ? 'active' : ''}`} 
                    onClick={() => setRenderMode('wireframe')}
                    style={{ fontSize: '11px', padding: '4px 6px', fontWeight: renderMode === 'wireframe' ? 'bold' : 'normal', borderColor: renderMode === 'wireframe' ? 'var(--accent-cyan)' : '' }}
                  >
                    Khung dây
                  </button>
                  <button 
                    className={`btn-preset ${renderMode === 'particles' ? 'active' : ''}`} 
                    onClick={() => setRenderMode('particles')}
                    style={{ fontSize: '11px', padding: '4px 6px', fontWeight: renderMode === 'particles' ? 'bold' : 'normal', borderColor: renderMode === 'particles' ? 'var(--accent-cyan)' : '' }}
                  >
                    Dạng hạt
                  </button>
                </div>

                {/* Grid unitSpacing (Bước chia lưới) configuration directly under Solid/Wireframe style choice */}
                {(renderMode === 'solid' || renderMode === 'wireframe') && setUnitSpacing && (
                  <div style={{ marginTop: '8px', padding: '6px 8px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      <span>Bước chia lưới: {unitSpacing.toFixed(1)}</span>
                      <input 
                        type="number" 
                        min="0.1" 
                        max="2.0" 
                        step="0.1" 
                        value={unitSpacing} 
                        onChange={(e) => setUnitSpacing(Math.max(0.1, Math.min(2.0, parseFloat(e.target.value) || 0.5)))} 
                        style={{ width: '40px', fontSize: '9px', padding: '1px 2px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', color: '#fff', borderRadius: '3px', textAlign: 'center' }}
                      />
                    </div>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="2.0" 
                      step="0.1" 
                      value={unitSpacing} 
                      onChange={(e) => setUnitSpacing(parseFloat(e.target.value))} 
                      style={{ width: '100%', height: '4px', cursor: 'pointer', margin: '4px 0 0 0', display: 'block', accentColor: 'var(--accent-cyan)' }}
                    />
                    <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '6px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: 'var(--text-secondary)' }}>
                        <span>Viền mặt cắt:</span>
                        <button
                          onClick={() => setShowCutEdges(!showCutEdges)}
                          style={{
                            background: showCutEdges ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.05)',
                            color: showCutEdges ? '#000' : 'var(--text-secondary)',
                            border: '1px solid ' + (showCutEdges ? 'var(--accent-cyan)' : 'var(--glass-border)'),
                            borderRadius: '4px',
                            padding: '2px 8px',
                            fontSize: '9px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          {showCutEdges ? 'HIỂN THỊ' : 'ẨN'}
                        </button>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: 'var(--text-secondary)' }}>
                        <span>Viền kinh tuyến:</span>
                        <button
                          onClick={() => setShowMeridianEdges(!showMeridianEdges)}
                          style={{
                            background: showMeridianEdges ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.05)',
                            color: showMeridianEdges ? '#000' : 'var(--text-secondary)',
                            border: '1px solid ' + (showMeridianEdges ? 'var(--accent-cyan)' : 'var(--glass-border)'),
                            borderRadius: '4px',
                            padding: '2px 8px',
                            fontSize: '9px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          {showMeridianEdges ? 'HIỂN THỊ' : 'ẨN'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Particle Count slider directly under Particles style choice */}
                {(renderMode === 'particles' || type === 'simplex') && setParticleCount && (
                  <div style={{ marginTop: '8px', padding: '6px 8px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      <span>Số lượng hạt: {particleCount}</span>
                      <input 
                        type="number" 
                        min="500" 
                        max="8000" 
                        step="500" 
                        value={particleCount} 
                        onChange={(e) => setParticleCount(Math.max(500, Math.min(8000, parseInt(e.target.value) || 3000)))} 
                        style={{ width: '45px', fontSize: '9px', padding: '1px 2px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', color: '#fff', borderRadius: '3px', textAlign: 'center' }}
                      />
                    </div>
                    <input 
                      type="range" 
                      min="500" 
                      max="8000" 
                      step="500" 
                      value={particleCount} 
                      onChange={(e) => setParticleCount(parseInt(e.target.value))} 
                      style={{ width: '100%', height: '4px', cursor: 'pointer', margin: '4px 0 0 0', display: 'block', accentColor: 'var(--accent-cyan)' }}
                    />
                  </div>
                )}
              </>


            <hr className="divider" style={{ margin: '8px 0 6px 0' }} />
            <div className="legend-title" style={{ marginBottom: '4px' }}>Bật/Tắt Trục & Mặt phẳng</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '6px' }}>
              <button 
                className={`btn-preset ${showXAxis ? 'active' : ''}`} 
                onClick={() => setShowXAxis(!showXAxis)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showXAxis ? 'bold' : 'normal', borderColor: showXAxis ? 'var(--accent-red)' : '' }}
              >
                Trục X
              </button>
              <button 
                className={`btn-preset ${showYAxis ? 'active' : ''}`} 
                onClick={() => setShowYAxis(!showYAxis)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showYAxis ? 'bold' : 'normal', borderColor: showYAxis ? 'var(--accent-green)' : '' }}
              >
                Trục Y
              </button>
              <button 
                className={`btn-preset ${showZAxis ? 'active' : ''}`} 
                onClick={() => setShowZAxis(!showZAxis)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showZAxis ? 'bold' : 'normal', borderColor: showZAxis ? 'var(--accent-blue)' : '' }}
              >
                Trục Z
              </button>
            </div>
            <div style={{ marginBottom: '6px' }}>
              <button 
                className={`btn-preset ${showNegativeAxes ? 'active' : ''}`} 
                onClick={() => setShowNegativeAxes(!showNegativeAxes)}
                style={{ width: '100%', fontSize: '11px', padding: '4px 6px', fontWeight: showNegativeAxes ? 'bold' : 'normal', borderColor: showNegativeAxes ? 'var(--accent-cyan)' : '' }}
              >
                {showNegativeAxes ? 'Hiển thị: Trục âm & dương' : 'Hiển thị: Chỉ trục dương'}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
              <button 
                className={`btn-preset ${showGridXY ? 'active' : ''}`} 
                onClick={() => setShowGridXY(!showGridXY)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showGridXY ? 'bold' : 'normal', borderColor: showGridXY ? 'var(--accent-cyan)' : '' }}
              >
                Mặt XY
              </button>
              <button 
                className={`btn-preset ${showGridXZ ? 'active' : ''}`} 
                onClick={() => setShowGridXZ(!showGridXZ)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showGridXZ ? 'bold' : 'normal', borderColor: showGridXZ ? 'var(--accent-cyan)' : '' }}
              >
                Mặt XZ
              </button>
              <button 
                className={`btn-preset ${showGridYZ ? 'active' : ''}`} 
                onClick={() => setShowGridYZ(!showGridYZ)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showGridYZ ? 'bold' : 'normal', borderColor: showGridYZ ? 'var(--accent-cyan)' : '' }}
              >
                Mặt YZ
              </button>
            </div>

            <hr className="divider" style={{ margin: '8px 0 6px 0' }} />
            <div className="legend-title" style={{ marginBottom: '4px' }}>Bật/Tắt Chỉ số quét & Gióng trục</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '6px' }}>
              <button 
                className={`btn-preset ${showGuideR ? 'active' : ''}`} 
                onClick={() => setShowGuideR(!showGuideR)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showGuideR ? 'bold' : 'normal', borderColor: showGuideR ? 'var(--accent-yellow)' : '' }}
              >
                Đường r
              </button>
              <button 
                className={`btn-preset ${showGuidePhi ? 'active' : ''}`} 
                onClick={() => setShowGuidePhi(!showGuidePhi)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showGuidePhi ? 'bold' : 'normal', borderColor: showGuidePhi ? 'var(--accent-purple)' : '' }}
              >
                Góc φ
              </button>
              <button 
                className={`btn-preset ${showGuideDelta ? 'active' : ''}`} 
                onClick={() => setShowGuideDelta(!showGuideDelta)}
                style={{ fontSize: '11px', padding: '4px 6px', fontWeight: showGuideDelta ? 'bold' : 'normal', borderColor: showGuideDelta ? 'var(--accent-pink)' : '' }}
              >
                Góc θ/z
              </button>
            </div>
            <div style={{ marginBottom: '6px' }}>
              <button 
                className={`btn-preset ${showProjection ? 'active' : ''}`} 
                onClick={() => setShowProjection(!showProjection)}
                style={{ width: '100%', fontSize: '11px', padding: '4px 6px', fontWeight: showProjection ? 'bold' : 'normal', borderColor: showProjection ? 'var(--accent-cyan)' : '' }}
              >
                {showProjection ? 'Đường gióng P(x,y,z): Đang bật' : 'Đường gióng P(x,y,z): Đang tắt'}
              </button>
            </div>
            {showProjection && (
              <div style={{ marginBottom: '8px', padding: '6px 8px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Tọa độ điểm P:</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', cursor: 'pointer', color: 'var(--accent-cyan)', fontWeight: 'bold' }}>
                    <input 
                      type="checkbox" 
                      checked={isCustomPoint} 
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setIsCustomPoint(checked);
                        if (checked) {
                          const rMax = params.rMax || 4;
                          const theta = Math.random() * Math.PI;
                          const phi = Math.random() * 2 * Math.PI;
                          const r = (0.5 + 0.5 * Math.random()) * rMax;
                          const rx = r * Math.sin(theta) * Math.cos(phi);
                          const ry = r * Math.sin(theta) * Math.sin(phi);
                          const rz = type === 'polar' ? 0 : r * Math.cos(theta);
                          setCustomX(parseFloat(rx.toFixed(1)));
                          setCustomY(parseFloat(ry.toFixed(1)));
                          setCustomZ(parseFloat(rz.toFixed(1)));
                        }
                      }}
                      style={{ cursor: 'pointer', margin: 0 }}
                    />
                    Tự do
                  </label>
                </div>
                {isCustomPoint ? (
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
                      <span style={{ fontSize: '9px', color: 'var(--accent-red)', fontWeight: 'bold' }}>X:</span>
                      <input 
                        type="number" 
                        step="0.1" 
                        value={customX} 
                        onChange={(e) => setCustomX(parseFloat(e.target.value) || 0)} 
                        style={{ width: '100%', fontSize: '9px', padding: '2px 4px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', color: '#fff', borderRadius: '4px', textAlign: 'center' }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
                      <span style={{ fontSize: '9px', color: 'var(--accent-green)', fontWeight: 'bold' }}>Y:</span>
                      <input 
                        type="number" 
                        step="0.1" 
                        value={customY} 
                        onChange={(e) => setCustomY(parseFloat(e.target.value) || 0)} 
                        style={{ width: '100%', fontSize: '9px', padding: '2px 4px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', color: '#fff', borderRadius: '4px', textAlign: 'center' }}
                      />
                    </div>
                    {type !== 'polar' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
                        <span style={{ fontSize: '9px', color: 'var(--accent-blue)', fontWeight: 'bold' }}>Z:</span>
                        <input 
                          type="number" 
                          step="0.1" 
                          value={customZ} 
                          onChange={(e) => setCustomZ(parseFloat(e.target.value) || 0)} 
                          style={{ width: '100%', fontSize: '9px', padding: '2px 4px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', color: '#fff', borderRadius: '4px', textAlign: 'center' }}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ fontSize: '9px', color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center' }}>
                    Tự động gióng theo biên quét miền tích phân
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Visualizer3D;
