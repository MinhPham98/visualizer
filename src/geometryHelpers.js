import * as THREE from 'three';

/**
 * Generates custom geometry for Polar 2D sector.
 */
export function createPolarGeometry(rMin, rMax, phiMinDeg, phiMaxDeg, segments = 32) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];
  const uvs = [];

  const phiMin = (phiMinDeg * Math.PI) / 180;
  const phiMax = (phiMaxDeg * Math.PI) / 180;
  const deltaPhi = phiMax - phiMin;

  // We will build a ring sector on the XY plane (z = 0)
  for (let i = 0; i <= segments; i++) {
    const ratio = i / segments;
    const angle = phiMin + ratio * deltaPhi;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Inner vertex
    vertices.push(rMin * cos, rMin * sin, 0);
    uvs.push(0, ratio);

    // Outer vertex
    vertices.push(rMax * cos, rMax * sin, 0);
    uvs.push(1, ratio);
  }

  // Indices
  for (let i = 0; i < segments; i++) {
    const v0 = i * 2;
    const v1 = i * 2 + 1;
    const v2 = (i + 1) * 2;
    const v3 = (i + 1) * 2 + 1;

    // Triangle 1: v0 -> v1 -> v2
    indices.push(v0, v1, v2);
    // Triangle 2: v1 -> v3 -> v2
    indices.push(v1, v3, v2);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Generates custom geometry for Cylindrical 3D sector.
 */
export function createCylindricalGeometry(rMin, rMax, phiMinDeg, phiMaxDeg, zMin, zMax, radialSegments = 32, heightSegments = 1, onlyShell = false, onlyCutFaces = false) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];
  const phiMin = (phiMinDeg * Math.PI) / 180;
  const phiMax = (phiMaxDeg * Math.PI) / 180;
  const deltaPhi = phiMax - phiMin;

  // Helper to add quadrilaterals
  const addQuad = (v00, v10, v11, v01) => {
    indices.push(v00, v10, v11);
    indices.push(v00, v11, v01);
  };

  // Generate grid of vertices
  // We have circles at different heights
  const indexGrid = []; // [zIdx][phiIdx][rIdx] => vertex index

  let vIdx = 0;
  for (let zIdx = 0; zIdx <= heightSegments; zIdx++) {
    const zRatio = zIdx / heightSegments;
    const z = zMin + zRatio * (zMax - zMin);
    indexGrid[zIdx] = [];

    for (let pIdx = 0; pIdx <= radialSegments; pIdx++) {
      const pRatio = pIdx / radialSegments;
      const angle = phiMin + pRatio * deltaPhi;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      indexGrid[zIdx][pIdx] = [];

      // Inner cylinder point
      vertices.push(rMin * cos, rMin * sin, z);
      indexGrid[zIdx][pIdx][0] = vIdx++;

      // Outer cylinder point
      vertices.push(rMax * cos, rMax * sin, z);
      indexGrid[zIdx][pIdx][1] = vIdx++;
    }
  }

  // 1. Inner and outer walls
  if (!onlyCutFaces) {
    for (let z = 0; z < heightSegments; z++) {
      for (let p = 0; p < radialSegments; p++) {
        // Outer wall
        addQuad(
          indexGrid[z][p][1],
          indexGrid[z][p + 1][1],
          indexGrid[z + 1][p + 1][1],
          indexGrid[z + 1][p][1]
        );
        // Inner wall (if rMin > 0, reverse winding to face outwards/inwards correctly)
        if (rMin > 0) {
          addQuad(
            indexGrid[z][p + 1][0],
            indexGrid[z][p][0],
            indexGrid[z + 1][p][0],
            indexGrid[z + 1][p + 1][0]
          );
        }
      }
    }
  }

  if (!onlyShell) {
    // 2. Top and Bottom caps
    for (let p = 0; p < radialSegments; p++) {
      // Bottom cap (zMin)
      addQuad(
        indexGrid[0][p + 1][0],
        indexGrid[0][p][0],
        indexGrid[0][p][1],
        indexGrid[0][p + 1][1]
      );
      // Top cap (zMax)
      addQuad(
        indexGrid[heightSegments][p][0],
        indexGrid[heightSegments][p + 1][0],
        indexGrid[heightSegments][p + 1][1],
        indexGrid[heightSegments][p][1]
      );
    }

    // 3. Side cut faces (at phiMin and phiMax)
    // phiMin face (p = 0)
    for (let z = 0; z < heightSegments; z++) {
      addQuad(
        indexGrid[z][0][0],
        indexGrid[z][0][1],
        indexGrid[z + 1][0][1],
        indexGrid[z + 1][0][0]
      );
    }
    // phiMax face (p = radialSegments)
    for (let z = 0; z < heightSegments; z++) {
      addQuad(
        indexGrid[z][radialSegments][1],
        indexGrid[z][radialSegments][0],
        indexGrid[z + 1][radialSegments][0],
        indexGrid[z + 1][radialSegments][1]
      );
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Generates custom geometry for Spherical 3D sector.
 */
export function createSphericalGeometry(rMin, rMax, phiMinDeg, phiMaxDeg, thetaMinDeg, thetaMaxDeg, segmentsPhi = 32, segmentsTheta = 32, onlyShell = false, onlyCutFaces = false) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  const phiMin = (phiMinDeg * Math.PI) / 180;
  const phiMax = (phiMaxDeg * Math.PI) / 180;
  const deltaPhi = phiMax - phiMin;

  const thetaMin = (thetaMinDeg * Math.PI) / 180;
  const thetaMax = (thetaMaxDeg * Math.PI) / 180;
  const deltaTheta = thetaMax - thetaMin;

  const addQuad = (v00, v10, v11, v01) => {
    indices.push(v00, v10, v11);
    indices.push(v00, v11, v01);
  };

  // Vertex grid: [thetaIdx][phiIdx][rIdx (0=inner, 1=outer)]
  const indexGrid = [];
  let vIdx = 0;

  for (let t = 0; t <= segmentsTheta; t++) {
    const tRatio = t / segmentsTheta;
    const theta = thetaMin + tRatio * deltaTheta;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    indexGrid[t] = [];

    for (let p = 0; p <= segmentsPhi; p++) {
      const pRatio = p / segmentsPhi;
      const phi = phiMin + pRatio * deltaPhi;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      indexGrid[t][p] = [];

      // Inner shell vertex
      const xIn = rMin * sinTheta * cosPhi;
      const yIn = rMin * sinTheta * sinPhi;
      const zIn = rMin * cosTheta;
      vertices.push(xIn, yIn, zIn);
      indexGrid[t][p][0] = vIdx++;

      // Outer shell vertex
      const xOut = rMax * sinTheta * cosPhi;
      const yOut = rMax * sinTheta * sinPhi;
      const zOut = rMax * cosTheta;
      vertices.push(xOut, yOut, zOut);
      indexGrid[t][p][1] = vIdx++;
    }
  }

  // 1. Outer & Inner Shells
  if (!onlyCutFaces) {
    for (let t = 0; t < segmentsTheta; t++) {
      for (let p = 0; p < segmentsPhi; p++) {
        // Outer shell
        addQuad(
          indexGrid[t][p][1],
          indexGrid[t][p + 1][1],
          indexGrid[t + 1][p + 1][1],
          indexGrid[t + 1][p][1]
        );
        // Inner shell
        if (rMin > 0) {
          addQuad(
            indexGrid[t][p + 1][0],
            indexGrid[t][p][0],
            indexGrid[t + 1][p][0],
            indexGrid[t + 1][p + 1][0]
          );
        }
      }
    }
  }

  if (!onlyShell) {
    // 2. Theta Caps (conical surfaces at thetaMin & thetaMax)
    for (let p = 0; p < segmentsPhi; p++) {
      // ThetaMin cap
      addQuad(
        indexGrid[0][p][0],
        indexGrid[0][p][1],
        indexGrid[0][p + 1][1],
        indexGrid[0][p + 1][0]
      );
      // ThetaMax cap
      addQuad(
        indexGrid[segmentsTheta][p][1],
        indexGrid[segmentsTheta][p][0],
        indexGrid[segmentsTheta][p + 1][0],
        indexGrid[segmentsTheta][p + 1][1]
      );
    }

    // 3. Phi Cut Faces (at phiMin & phiMax)
    for (let t = 0; t < segmentsTheta; t++) {
      // phiMin face (p = 0)
      addQuad(
        indexGrid[t][0][0],
        indexGrid[t][0][1],
        indexGrid[t + 1][0][1],
        indexGrid[t + 1][0][0]
      );
      // phiMax face (p = segmentsPhi)
      addQuad(
        indexGrid[t][segmentsPhi][1],
        indexGrid[t][segmentsPhi][0],
        indexGrid[t + 1][segmentsPhi][0],
        indexGrid[t + 1][segmentsPhi][1]
      );
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Generates custom geometry for a Simplex Tetrahedron:
 * x >= 0, y >= 0, z >= 0, ax + by + cz <= d
 */
export function createTetrahedronGeometry(a, b, c, d) {
  const geometry = new THREE.BufferGeometry();

  // Handle zero/negative bounds safely to prevent Infinity positions
  const xCut = a > 0 ? d / a : 0;
  const yCut = b > 0 ? d / b : 0;
  const zCut = c > 0 ? d / c : 0;

  // Vertices of the tetrahedron
  const v0 = [0, 0, 0];
  const v1 = [xCut, 0, 0];
  const v2 = [0, yCut, 0];
  const v3 = [0, 0, zCut];

  // 4 faces, 3 vertices each, 3 coordinates per vertex
  const vertices = new Float32Array([
    // Face 1 (bottom XY plane): v0 -> v2 -> v1
    ...v0, ...v2, ...v1,
    // Face 2 (back XZ plane): v0 -> v1 -> v3
    ...v0, ...v1, ...v3,
    // Face 3 (left YZ plane): v0 -> v3 -> v2
    ...v0, ...v3, ...v2,
    // Face 4 (slanted plane ax+by+cz=d): v1 -> v2 -> v3
    ...v1, ...v2, ...v3,
  ]);

  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Generates custom geometry for custom boundary formulas (Double or Triple Integral).
 */
import { parse as mathjsParse } from 'mathjs';

const parse = (expr) => {
  if (typeof expr !== 'string') return mathjsParse(expr);
  let cleaned = expr
    .replace(/iiint/g, '')
    .replace(/iint/g, '')
    .replace(/int/g, '')
    .replace(/∭/g, '')
    .replace(/∬/g, '')
    .replace(/∫/g, '')
    .replace(/\b(dx|dy|dz|dt|du|dv)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return mathjsParse(cleaned || '0');
};

export function createCustomGeometry(params, segments = 24) {
  const iType = params.integrationType || 'double';

  if (iType === 'single') {
    return createSingleIntegralGeometry(params, segments);
  } else if (iType === 'line') {
    return createLineIntegralGeometry(params, segments);
  } else if (iType === 'surface') {
    return createSurfaceIntegralGeometry(params, segments);
  }

  // Otherwise, default to Double/Triple custom boundary sweep geometry
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];
  const isDouble = iType === 'double';
  
  let fnIntegrand, fnY1, fnY2, fnZ1, fnZ2;
  try {
    fnIntegrand = parse(params.integrand || '1').compile();
    fnY1 = parse(params.y1 || '0').compile();
    fnY2 = parse(params.y2 || '1').compile();
    fnZ1 = !isDouble ? parse(params.z1 || '0').compile() : null;
    fnZ2 = !isDouble ? parse(params.z2 || '1').compile() : null;
  } catch (e) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  const xMin = parseFloat(params.xMin !== undefined ? params.xMin : 0);
  const xMax = parseFloat(params.xMax !== undefined ? params.xMax : 1);

  if (isNaN(xMin) || isNaN(xMax) || xMin >= xMax) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  const addQuad = (v00, v10, v11, v01) => {
    indices.push(v00, v10, v11);
    indices.push(v00, v11, v01);
  };

  const indexGrid = [];
  let vIdx = 0;

  for (let i = 0; i <= segments; i++) {
    const xRatio = i / segments;
    const x = xMin + xRatio * (xMax - xMin);
    indexGrid[i] = [];

    let yMinVal = 0;
    let yMaxVal = 0;
    try {
      yMinVal = fnY1.evaluate({ x });
      yMaxVal = fnY2.evaluate({ x });
    } catch(e) {
      yMinVal = 0;
      yMaxVal = 1;
    }

    if (isNaN(yMinVal)) yMinVal = 0;
    if (isNaN(yMaxVal)) yMaxVal = 1;
    if (yMinVal > yMaxVal) {
      const tmp = yMinVal;
      yMinVal = yMaxVal;
      yMaxVal = tmp;
    }

    for (let j = 0; j <= segments; j++) {
      const yRatio = j / segments;
      const y = yMinVal + yRatio * (yMaxVal - yMinVal);
      indexGrid[i][j] = [];

      let zLow = 0;
      let zHigh = 0;

      if (isDouble) {
        let fVal = 0;
        try {
          fVal = fnIntegrand.evaluate({ x, y });
        } catch(e) {
          fVal = 0;
        }
        if (isNaN(fVal)) fVal = 0;
        zLow = 0;
        zHigh = fVal;
      } else {
        try {
          zLow = fnZ1.evaluate({ x, y });
          zHigh = fnZ2.evaluate({ x, y });
        } catch(e) {
          zLow = 0;
          zHigh = 1;
        }
        if (isNaN(zLow)) zLow = 0;
        if (isNaN(zHigh)) zHigh = 1;
      }

      if (zLow > zHigh) {
        const tmp = zLow;
        zLow = zHigh;
        zHigh = tmp;
      }

      vertices.push(x, y, zLow);
      indexGrid[i][j][0] = vIdx++;

      vertices.push(x, y, zHigh);
      indexGrid[i][j][1] = vIdx++;
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < segments; j++) {
      addQuad(
        indexGrid[i][j + 1][0],
        indexGrid[i][j][0],
        indexGrid[i + 1][j][0],
        indexGrid[i + 1][j + 1][0]
      );
      addQuad(
        indexGrid[i][j][1],
        indexGrid[i][j + 1][1],
        indexGrid[i + 1][j + 1][1],
        indexGrid[i + 1][j][1]
      );
    }
  }

  for (let i = 0; i < segments; i++) {
    addQuad(
      indexGrid[i][0][0],
      indexGrid[i + 1][0][0],
      indexGrid[i + 1][0][1],
      indexGrid[i][0][1]
    );
    addQuad(
      indexGrid[i + 1][segments][0],
      indexGrid[i][segments][0],
      indexGrid[i][segments][1],
      indexGrid[i + 1][segments][1]
    );
  }

  for (let j = 0; j < segments; j++) {
    addQuad(
      indexGrid[0][j + 1][0],
      indexGrid[0][j][0],
      indexGrid[0][j][1],
      indexGrid[0][j + 1][1]
    );
    addQuad(
      indexGrid[segments][j][0],
      indexGrid[segments][j + 1][0],
      indexGrid[segments][j + 1][1],
      indexGrid[segments][j][1]
    );
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * 3D sheet geometry for Single Integral (rendered in XZ plane).
 */
export function createSingleIntegralGeometry(params, segments = 32) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  let fn, fnXMin, fnXMax;
  try {
    fn = parse(params.singleIntegrand || 'sin(x)').compile();
    fnXMin = parse(params.singleXMin || '0').compile();
    fnXMax = parse(params.singleXMax || 'pi').compile();
  } catch (e) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  const a = parseFloat(fnXMin.evaluate());
  const b = parseFloat(fnXMax.evaluate());

  if (isNaN(a) || isNaN(b) || a >= b) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  let vIdx = 0;
  for (let i = 0; i <= segments; i++) {
    const xRatio = i / segments;
    const x = a + xRatio * (b - a);
    let z = 0;
    try {
      z = fn.evaluate({ x });
    } catch(e) {}
    if (isNaN(z)) z = 0;

    // Bottom vertex (x, 0, 0)
    vertices.push(x, 0, 0);
    // Top vertex (x, 0, z)
    vertices.push(x, 0, z);

    if (i < segments) {
      const v0 = vIdx;
      const v1 = vIdx + 1;
      const v2 = vIdx + 2;
      const v3 = vIdx + 3;

      // Triangle 1: bottom left -> bottom right -> top right
      indices.push(v0, v2, v3);
      // Triangle 2: bottom left -> top right -> top left
      indices.push(v0, v3, v1);
    }
    vIdx += 2;
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Ribbon geometry for Line Integral path C(t) = (x(t), y(t), z(t))
 */
export function createLineIntegralGeometry(params, segments = 60) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  let fnX, fnY, fnZ;
  try {
    fnX = parse(params.lineX || 'cos(t)').compile();
    fnY = parse(params.lineY || 'sin(t)').compile();
    fnZ = parse(params.lineZ || '0').compile();
  } catch (e) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  const tMin = parseFloat(parse(params.tMin || '0').evaluate());
  const tMax = parseFloat(parse(params.tMax || '2*pi').evaluate());

  if (isNaN(tMin) || isNaN(tMax) || tMin >= tMax) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  let vIdx = 0;
  for (let i = 0; i <= segments; i++) {
    const t = tMin + (i / segments) * (tMax - tMin);
    let x = 0, y = 0, z = 0;
    try {
      x = fnX.evaluate({ t });
      y = fnY.evaluate({ t });
      z = fnZ.evaluate({ t });
    } catch(e) {}

    // Add ribbon width by offsetting slightly along Z axis
    vertices.push(x, y, z - 0.04);
    vertices.push(x, y, z + 0.04);

    if (i < segments) {
      indices.push(vIdx, vIdx + 2, vIdx + 3);
      indices.push(vIdx, vIdx + 3, vIdx + 1);
    }
    vIdx += 2;
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Parameterized grid geometry for Surface Integral S(u,v)
 */
export function createSurfaceIntegralGeometry(params, segments = 24) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  let fnX, fnY, fnZ;
  try {
    fnX = parse(params.surfX || 'u * cos(v)').compile();
    fnY = parse(params.surfY || 'u * sin(v)').compile();
    fnZ = parse(params.surfZ || 'u^2').compile();
  } catch (e) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  const uMin = parseFloat(parse(params.uMin || '0').evaluate());
  const uMax = parseFloat(parse(params.uMax || '2').evaluate());
  const vMin = parseFloat(parse(params.vMin || '0').evaluate());
  const vMax = parseFloat(parse(params.vMax || '2*pi').evaluate());

  if (isNaN(uMin) || isNaN(uMax) || uMin >= uMax || isNaN(vMin) || isNaN(vMax) || vMin >= vMax) {
    return new THREE.BoxGeometry(0.1, 0.1, 0.1);
  }

  const grid = [];
  let vIdx = 0;

  for (let i = 0; i <= segments; i++) {
    const u = uMin + (i / segments) * (uMax - uMin);
    grid[i] = [];
    for (let j = 0; j <= segments; j++) {
      const v = vMin + (j / segments) * (vMax - vMin);
      let x = 0, y = 0, z = 0;
      try {
        x = fnX.evaluate({ u, v });
        y = fnY.evaluate({ u, v });
        z = fnZ.evaluate({ u, v });
      } catch(e) {}

      vertices.push(x, y, z);
      grid[i][j] = vIdx++;
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < segments; j++) {
      const v00 = grid[i][j];
      const v10 = grid[i + 1][j];
      const v11 = grid[i + 1][j + 1];
      const v01 = grid[i][j + 1];

      indices.push(v00, v10, v11);
      indices.push(v00, v11, v01);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
