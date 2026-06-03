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
export function createCylindricalGeometry(rMin, rMax, phiMinDeg, phiMaxDeg, zMin, zMax, radialSegments = 32, heightSegments = 1) {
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

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Generates custom geometry for Spherical 3D sector.
 */
export function createSphericalGeometry(rMin, rMax, phiMinDeg, phiMaxDeg, thetaMinDeg, thetaMaxDeg, segmentsPhi = 32, segmentsTheta = 32) {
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
