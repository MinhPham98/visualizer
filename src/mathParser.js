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

  // Pattern 2b: Ellipse centered at origin -> x^2/a + y^2/b <= 1 or x^2/a^2 + y^2/b^2 <= 1
  const ellipsePattern = /^x\^2\/(\d+\.?\d*)(\^2)?\+y\^2\/(\d+\.?\d*)(\^2)?(<=|<|=)1$/;
  const matchEllipse = clean.match(ellipsePattern);
  if (matchEllipse) {
    const xVal = parseFloat(matchEllipse[1]);
    const xIsSquared = !!matchEllipse[2];
    const yVal = parseFloat(matchEllipse[3]);
    const yIsSquared = !!matchEllipse[4];

    const a = xIsSquared ? xVal : Math.sqrt(xVal);
    const a2 = xIsSquared ? xVal * xVal : xVal;
    const b = yIsSquared ? yVal : Math.sqrt(yVal);
    const b2 = yIsSquared ? yVal * yVal : yVal;

    return {
      type: 'custom',
      name: 'Miền Elip',
      params: {
        integrationType: 'double',
        integrand: '1',
        xMin: -a,
        xMax: a,
        y1: `-${b}*sqrt(1-x^2/${a2})`,
        y2: `${b}*sqrt(1-x^2/${a2})`
      },
      latex: `\\frac{x^2}{${a2}} + \\frac{y^2}{${b2}} \\le 1`
    };
  }

  // Pattern 2bb: Ellipsoid centered at origin -> x^2/a^2 + y^2/b^2 + z^2/c^2 <= 1
  const ellipsoidPattern = /^x\^2\/(\d+\.?\d*)(\^2)?\+y\^2\/(\d+\.?\d*)(\^2)?\+z\^2\/(\d+\.?\d*)(\^2)?(<=|<|=)1$/;
  const matchEllipsoid = clean.match(ellipsoidPattern);
  if (matchEllipsoid) {
    const xVal = parseFloat(matchEllipsoid[1]);
    const xIsSquared = !!matchEllipsoid[2];
    const yVal = parseFloat(matchEllipsoid[3]);
    const yIsSquared = !!matchEllipsoid[4];
    const zVal = parseFloat(matchEllipsoid[5]);
    const zIsSquared = !!matchEllipsoid[6];

    const a = xIsSquared ? xVal : Math.sqrt(xVal);
    const a2 = xIsSquared ? xVal * xVal : xVal;
    const b = yIsSquared ? yVal : Math.sqrt(yVal);
    const b2 = yIsSquared ? yVal * yVal : yVal;
    const c = zIsSquared ? zVal : Math.sqrt(zVal);
    const c2 = zIsSquared ? zVal * zVal : zVal;

    return {
      type: 'custom',
      name: 'Miền Elipsoit (3D)',
      params: {
        integrationType: 'triple',
        integrand: '1',
        xMin: -a,
        xMax: a,
        y1: `-${b}*sqrt(1-x^2/${a2})`,
        y2: `${b}*sqrt(1-x^2/${a2})`,
        z1: `-${c}*sqrt(1-x^2/${a2}-y^2/${b2})`,
        z2: `${c}*sqrt(1-x^2/${a2}-y^2/${b2})`
      },
      latex: `\\frac{x^2}{${a2}} + \\frac{y^2}{${b2}} + \\frac{z^2}{${c2}} \\le 1`
    };
  }

  // Pattern 2c: Annulus (Vành khăn) -> R1^2 <= x^2 + y^2 <= R2^2
  const annulusPattern = /^(\d+\.?\d*)(\^2)?(<=|<)(?:x\^2\+y\^2|x2\+y2)(<=|<)(\d+\.?\d*)(\^2)?$/;
  const matchAnnulus = clean.match(annulusPattern);
  if (matchAnnulus) {
    const rMinVal = parseFloat(matchAnnulus[1]);
    const rMinIsSquared = !!matchAnnulus[2];
    const rMaxVal = parseFloat(matchAnnulus[5]);
    const rMaxIsSquared = !!matchAnnulus[6];

    const rMin = rMinIsSquared ? rMinVal : Math.sqrt(rMinVal);
    const rMax = rMaxIsSquared ? rMaxVal : Math.sqrt(rMaxVal);
    const rMin2 = rMinIsSquared ? rMinVal * rMinVal : rMinVal;
    const rMax2 = rMaxIsSquared ? rMaxVal * rMaxVal : rMaxVal;

    return {
      type: 'polar',
      name: 'Hình Vành Khăn',
      params: {
        a: 0,
        b: 0,
        rMin: rMin,
        rMax: rMax,
        phiMin: 0,
        phiMax: 360
      },
      latex: `${rMin2} \\le x^2 + y^2 \\le ${rMax2}`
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

/**
 * Traverses expression syntax tree to find domain constraints.
 */
export function analyzeDomain(exprString) {
  if (!exprString || typeof exprString !== 'string') return [];
  const conditions = [];
  try {
    const node = parse(exprString);
    node.traverse((n) => {
      if (n.isFunctionNode) {
        if (n.name === 'sqrt') {
          conditions.push(`${n.args[0].toString()} \\ge 0`);
        } else if (n.name === 'log' || n.name === 'ln' || n.name === 'log10') {
          conditions.push(`${n.args[0].toString()} > 0`);
        } else if (n.name === 'asin' || n.name === 'acos') {
          conditions.push(`-1 \\le ${n.args[0].toString()} \\le 1`);
        }
      } else if (n.isOperatorNode && n.op === '/') {
        conditions.push(`${n.args[1].toString()} \\ne 0`);
      }
    });
  } catch (err) {}
  return [...new Set(conditions)];
}
