/**
 * Math parser to analyze inequalities and match them to standard integration domains.
 */
import { parse } from 'mathjs';

export function parseInequality(input) {
  if (!input || typeof input !== 'string') return null;

  // Clean input and auto-correct shorthand exponents (e.g. x2 -> x^2, y2 -> y^2, z2 -> z^2)
  let clean = input.replace(/\s+/g, '').toLowerCase();
  clean = clean.replace(/x2/g, 'x^2').replace(/y2/g, 'y^2').replace(/z2/g, 'z^2');

  // Try parsing templates
  // 1. Sphere: (x - a)^2 + (y - b)^2 + (z - c)^2 <= R^2
  // Or simple: x^2 + y^2 + z^2 <= R^2 (where R^2 is a number)
  // Let's create regex patterns for these shapes

  // Pattern 1: Sphere centered at (a, b, c) -> (x-a)^2 + (y-b)^2 + (z-c)^2 <= R^2
  // matches: (x-1)^2+(y+2)^2+(z-3.5)^2 <= 16
  const spherePattern = /^(?:\((?:x([-+]\d+\.?\d*))\)|x)\^2\+(?:\((?:y([-+]\d+\.?\d*))\)|y)\^2\+(?:\((?:z([-+]\d+\.?\d*))\)|z)\^2(<=|<|=)(\d+\.?\d*)$/;
  const matchSphere = clean.match(spherePattern);

  if (matchSphere) {
    const a = matchSphere[1] ? -parseFloat(matchSphere[1]) : 0;
    const b = matchSphere[2] ? -parseFloat(matchSphere[2]) : 0;
    const c = matchSphere[3] ? -parseFloat(matchSphere[3]) : 0;
    const r2 = parseFloat(matchSphere[5]);
    const r = Math.sqrt(r2);
    return {
      type: 'spherical',
      name: 'Khối Cầu',
      params: { a, b, c, rMax: r, rMin: 0, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 180 },
      latex: `(x - ${a})^2 + (y - ${b})^2 + (z - ${c})^2 \\le ${r2}`
    };
  }

  // Pattern 2: Cylinder centered at (a, b) -> (x-a)^2 + (y-b)^2 <= R^2
  const cylinderPattern = /^(?:\((?:x([-+]\d+\.?\d*))\)|x)\^2\+(?:\((?:y([-+]\d+\.?\d*))\)|y)\^2(<=|<|=)(\d+\.?\d*)$/;
  const matchCylinder = clean.match(cylinderPattern);

  if (matchCylinder) {
    const a = matchCylinder[1] ? -parseFloat(matchCylinder[1]) : 0;
    const b = matchCylinder[2] ? -parseFloat(matchCylinder[2]) : 0;
    const r2 = parseFloat(matchCylinder[4]);
    const r = Math.sqrt(r2);
    return {
      type: 'cylindrical', // Can also be polar 2D, let user toggle, but default cylindrical with z in [-3, 3]
      name: 'Khối Trụ',
      params: { a, b, c: 0, rMax: r, rMin: 0, phiMin: 0, phiMax: 360, zMin: -2, zMax: 2 },
      latex: `(x - ${a})^2 + (y - ${b})^2 \\le ${r2}`
    };
  }

  // Pattern 3: Cone z^2 >= x^2 + y^2 or x^2 + y^2 <= z^2
  if (clean.includes('x^2+y^2<=z^2') || clean.includes('z^2>=x^2+y^2') || clean.includes('x^2+y^2<=z2') || clean.includes('z2>=x^2+y^2')) {
    return {
      type: 'spherical',
      name: 'Hình Nón (Cone)',
      params: { a: 0, b: 0, c: 0, rMax: 3, rMin: 0, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 45 },
      latex: `x^2 + y^2 \\le z^2`
    };
  }

  // Pattern 4: Paraboloid z >= x^2 + y^2 or x^2 + y^2 <= z
  if (clean.includes('x^2+y^2<=z') || clean.includes('z>=x^2+y^2')) {
    return {
      type: 'cylindrical',
      name: 'Parabôlôit (Paraboloid)',
      params: { a: 0, b: 0, c: 0, rMax: 2, rMin: 0, phiMin: 0, phiMax: 360, zMin: 0, zMax: 4 }, // z should depend on r^2
      latex: `z \\ge x^2 + y^2`
    };
  }

  // General fallback parsing using math.js to detect variables present
  try {
    const node = parse(input);
    const variables = new Set();
    node.traverse((n) => {
      if (n.isSymbolNode && ['x', 'y', 'z'].includes(n.name)) {
        variables.add(n.name);
      }
    });

    // Check if input indicates a cone or paraboloid inside fallback parser
    const isCone = clean.includes('x^2+y^2<=z^2') || clean.includes('z^2>=x^2+y^2') || clean.includes('x^2+y^2<=z2') || clean.includes('z2>=x^2+y^2');
    const isParaboloid = clean.includes('x^2+y^2<=z') || clean.includes('z>=x^2+y^2');

    if (isCone) {
      return {
        type: 'spherical',
        name: 'Hình Nón (Cone)',
        params: { a: 0, b: 0, c: 0, rMax: 3, rMin: 0, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 45 },
        latex: `x^2 + y^2 \\le z^2`
      };
    }

    if (isParaboloid) {
      return {
        type: 'cylindrical',
        name: 'Parabôlôit (Paraboloid)',
        params: { a: 0, b: 0, c: 0, rMax: 2, rMin: 0, phiMin: 0, phiMax: 360, zMin: 0, zMax: 4 },
        latex: `z \\ge x^2 + y^2`
      };
    }

    if (variables.has('x') && variables.has('y') && variables.has('z')) {
      return {
        type: 'spherical',
        name: 'Vùng 3D tự định nghĩa',
        params: { a: 0, b: 0, c: 0, rMax: 3, rMin: 0, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 180 },
        latex: node.toTex({ parenthesis: 'keep' })
      };
    } else if (variables.has('x') && variables.has('y')) {
      return {
        type: 'polar',
        name: 'Vùng 2D tự định nghĩa',
        params: { a: 0, b: 0, rMax: 2, rMin: 0, phiMin: 0, phiMax: 360 },
        latex: node.toTex({ parenthesis: 'keep' })
      };
    }
  } catch (err) {
    console.error("Error parsing math:", err);
  }

  return null;
}
