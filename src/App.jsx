import React, { useState, useEffect, useMemo } from 'react';
import { 
  Compass, 
  RotateCw, 
  Layers, 
  Cylinder,
  Globe,
  Sliders, 
  Info, 
  Calculator, 
  History, 
  Trash2, 
  Save, 
  Play,
  HelpCircle,
  Keyboard,
  Lock,
  Unlock,
  Sun,
  Moon,
  X,
  Eye,
  EyeOff,
  Copy,
  Menu,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  ArrowLeft,
  GripVertical,
  BookOpen
} from 'lucide-react';
import Visualizer3D from './Visualizer3D';
import { parseInequality, analyzeDomain } from './mathParser';
import { parse as mathjsParse } from 'mathjs';
import 'katex/dist/katex.min.css';
import katex from 'katex';
import HomePage from './HomePage';
import PendulumVisualizer from './PendulumVisualizer';
import './App.css';

// Helper component to render KaTeX math
const Latex = ({ math, block = false }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      });
    } catch (e) {
      return math;
    }
  }, [math, block]);

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

// Default parameters for different coordinate systems
const defaultParams = {
  polar: { a: 0, b: 0, c: 0, rMin: 0, rMax: 5, phiMin: 0, phiMax: 270, thetaMin: 0, thetaMax: 180, zMin: -1, zMax: 1 },
  cylindrical: { a: 0, b: 0, c: 0, rMin: 0, rMax: 5, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 180, zMin: -1.5, zMax: 1.5 },
  spherical: { a: 0, b: 0, c: 0, rMin: 0, rMax: 4, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 180, zMin: -1, zMax: 1 },
  simplex: { a: 0, b: 0, c: 0, rMin: 0, rMax: 5, phiMin: 0, phiMax: 360, thetaMin: 0, thetaMax: 180, simplexA: 1, simplexB: 0.8, simplexC: 1, simplexD: 2.6, m: 1, n: 1, p: 1 },
  custom: {
    integrationType: 'double',
    integrand: 'x^2 + y^2',
    xMin: -2,
    xMax: 2,
    y1: '-sqrt(4-x^2)',
    y2: 'sqrt(4-x^2)',
    z1: '-sqrt(4-x^2-y^2)',
    z2: 'sqrt(4-x^2-y^2)',
    singleIntegrand: 'sin(x)',
    singleXMin: '0',
    singleXMax: 'pi',
    lineX: 'cos(t)',
    lineY: 'sin(t)',
    lineZ: '0',
    lineFieldP: '-y',
    lineFieldQ: 'x',
    lineFieldR: '0',
    tMin: '0',
    tMax: '2*pi',
    lineType: 'scalar',
    surfX: 'u*cos(v)',
    surfY: 'u*sin(v)',
    surfZ: 'u^2',
    surfFieldP: '0',
    surfFieldQ: '0',
    surfFieldR: '1',
    uMin: '0',
    uMax: '2',
    vMin: '0',
    vMax: '2*pi',
    surfType: 'scalar',
    a: 0, b: 0, c: 0
  }
};

const defaultColors = {
  xAxis: '#ef4444',
  yAxis: '#22c55e',
  zAxis: '#3b82f6',
  polar: '#06b6d4',
  cylindrical: '#a855f7',
  spherical: '#f97316',
  simplex: '#eab308',
  custom: '#10b981',
  innerCore: '#22c55e',
  meridianGrid: 'inherit',
  cutEdges: 'inherit',
  rMinColor: '#22c55e',
  rMaxColor: '#3b82f6',
  phiMinColor: '#fbbf24',
  phiMaxColor: '#a855f7',
  thetaMinColor: '#ec4899',
  thetaMaxColor: '#f97316',
  zMinColor: '#22c55e',
  zMaxColor: '#3b82f6',
  canvasBgDark: '#0e0f14',
  canvasBgLight: '#f1f5f9'
};

const hexToRgbString = (hex) => {
  if (!hex || !hex.startsWith('#')) return 'rgb(0, 0, 0)';
  let h = hex.slice(1);
  if (h.length === 3) {
    h = h[0]+h[0] + h[1]+h[1] + h[2]+h[2];
  }
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  return `rgb(${r}, ${g}, ${b})`;
};

const rgbStringToHex = (rgbStr) => {
  if (!rgbStr) return null;
  const match = rgbStr.match(/\d+/g);
  if (!match || match.length < 3) return null;
  const r = Math.min(255, Math.max(0, parseInt(match[0])));
  const g = Math.min(255, Math.max(0, parseInt(match[1])));
  const b = Math.min(255, Math.max(0, parseInt(match[2])));
  const toHex = (c) => {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const setCookie = (name, value, days = 365) => {
  const date = new Date();
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
  const expires = "; expires=" + date.toUTCString();
  document.cookie = name + "=" + encodeURIComponent(value || "") + expires + "; path=/; SameSite=Lax";
};

const getCookie = (name) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
  }
  return null;
};

const ColorPickerItem = ({ label, colorKey, colors, handleColorChange, isActive, onToggle, fallbackColor }) => {
  const hexValue = colors[colorKey] && colors[colorKey] !== 'inherit' ? colors[colorKey] : (fallbackColor || '#ffffff');
  return (
    <div 
      className="input-field-group" 
      onClick={onToggle}
      style={{ 
        display: 'flex', 
        flexDirection: isActive ? 'column' : 'row', 
        alignItems: isActive ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: '6px', 
        background: isActive ? 'var(--color-picker-bg-active)' : 'var(--color-picker-bg)', 
        padding: '8px 12px', 
        borderRadius: '8px', 
        border: isActive ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: isActive ? '0 0 10px rgba(6, 182, 212, 0.2)' : 'none',
        minHeight: '40px'
      }}
    >
      <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.3px', cursor: 'pointer', margin: 0 }}>{label}</label>
      
      {!isActive ? (
        // Outside / Collapsed: Only show a small color swatch (width = 2 * height)
        <div 
          style={{ 
            height: '18px', 
            width: '36px', 
            borderRadius: '4px', 
            backgroundColor: hexValue, 
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: 'inset 0 0 3px rgba(0,0,0,0.2)',
            transition: 'all 0.2s',
            flexShrink: 0
          }} 
        />
      ) : (
        // Inside / Expanded: Show color picker and input fields in a compact row with Copy buttons
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px' }} onClick={(e) => e.stopPropagation()}>
          <input 
            type="color" 
            value={hexValue} 
            onChange={(e) => handleColorChange(colorKey, e.target.value)} 
            style={{ width: '22px', height: '22px', padding: 0, border: 'none', borderRadius: '5px', cursor: 'pointer', background: 'none', flexShrink: 0 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', background: 'var(--input-bg)', border: '1px solid var(--glass-border)', borderRadius: '6px', paddingRight: '4px' }}>
            <input 
              type="text" 
              value={hexValue} 
              onChange={(e) => {
                const val = e.target.value.trim();
                if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                  handleColorChange(colorKey, val);
                } else if (/^[0-9A-Fa-f]{6}$/.test(val)) {
                  handleColorChange(colorKey, '#' + val);
                }
              }}
              placeholder="#Hex"
              style={{ width: '56px', fontSize: '10px', padding: '4px 2px 4px 6px', background: 'none', border: 'none', color: 'var(--text-primary)', fontFamily: 'monospace', outline: 'none' }}
            />
            <button 
              onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(hexValue); }}
              title="Sao chép mã màu Hex"
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-cyan)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
            >
              <Copy size={11} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', background: 'var(--input-bg)', border: '1px solid var(--glass-border)', borderRadius: '6px', paddingRight: '4px' }}>
            <input 
              type="text" 
              value={hexToRgbString(hexValue)} 
              onChange={(e) => {
                const val = e.target.value.trim();
                const parsedHex = rgbStringToHex(val);
                if (parsedHex) {
                  handleColorChange(colorKey, parsedHex);
                }
              }} 
              placeholder="rgb(r,g,b)"
              style={{ width: '84px', fontSize: '9px', padding: '4px 2px 4px 6px', background: 'none', border: 'none', color: 'var(--text-secondary)', fontFamily: 'monospace', outline: 'none' }}
            />
            <button 
              onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(hexToRgbString(hexValue)); }}
              title="Sao chép mã màu RGB"
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-cyan)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
            >
              <Copy size={11} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


const fact = (n) => {
  if (n <= 1) return 1;
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
};

const formatFractionAndDecimal = (val, isPi = false) => {
  if (val === 0) return "0";
  if (isNaN(val)) return "?";
  
  const originalVal = val;
  // Divide by pi if necessary
  let testVal = val;
  let hasPi = false;
  if (isPi) {
    testVal = val / Math.PI;
    hasPi = true;
  }
  
  // Find fraction approximation for testVal
  const tolerance = 1.0e-5;
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = testVal;
  do {
    const a = Math.floor(b);
    let aux = h1; h1 = a * h1 + h2; h2 = aux;
    aux = k1; k1 = a * k1 + k2; k2 = aux;
    b = 1 / (b - a);
  } while (Math.abs(testVal - h1 / k1) > testVal * tolerance);

  // If fraction denominator is extremely large, revert to raw decimal representation
  if (k1 > 36 || k1 === 0 || Math.abs(originalVal - (hasPi ? (h1 / k1) * Math.PI : h1 / k1)) > 0.05) {
    return originalVal.toFixed(3);
  }

  // Build clean LaTeX fraction representation
  let fracStr = "";
  if (k1 === 1) {
    fracStr = `${h1}`;
  } else {
    fracStr = `\\frac{${h1}}{${k1}}`;
  }

  if (hasPi) {
    if (fracStr === "1") return "\\pi";
    if (fracStr === "-1") return "-\\pi";
    if (k1 === 1) return `${fracStr}\\pi`;
    return `\\frac{${h1 === 1 ? '' : h1}\\pi}{${k1}}`;
  }
  
  return fracStr;
};

function TichPhanDaBien({ navigate, theme, toggleTheme }) {
  const [type, setType] = useState('spherical'); // 'polar' | 'cylindrical' | 'spherical' | 'simplex'
  const [params, setParams] = useState(defaultParams.spherical);
  const [inequality, setInequality] = useState('');
  const [parseStatus, setParseStatus] = useState({ success: null, message: '' });
  const [history, setHistory] = useState([]);
  const [zoom, setZoom] = useState(1);
  const [isLocked, setIsLocked] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [configName, setConfigName] = useState('');
  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const [unitSpacing, setUnitSpacing] = useState(0.5);
  const meshDivisions = useMemo(() => {
    return Math.max(4, Math.min(64, Math.round(8 / unitSpacing)));
  }, [unitSpacing]);
  const [activeColorKey, setActiveColorKey] = useState(null);
  const [renderMode, setRenderMode] = useState('solid');
  const [particleCount, setParticleCount] = useState(3000);
  const [isComparisonCollapsed, setIsComparisonCollapsed] = useState(false);
  const [isBottomLeftCollapsed, setIsBottomLeftCollapsed] = useState(false);
  const [isLegendCollapsed, setIsLegendCollapsed] = useState(true);
  const [isInstructionCollapsed, setIsInstructionCollapsed] = useState(true);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false);
  const [activeListeningAction, setActiveListeningAction] = useState(null);
  
  const defaultShortcuts = useMemo(() => ({
    toggleX: 'x',
    toggleY: 'y',
    toggleZ: 'z',
    toggleCut: 'c',
    toggleMeridian: 'm',
    toggleGridXY: 'g',
    toggleGridXZ: 'j',
    toggleGridYZ: 'k',
    modeSolid: 's',
    modeWireframe: 'w',
    modeParticles: 'p',
    toggleLock: 'l',
    viewIso: '1',
    viewFront: '2',
    viewSide: '3',
    viewTop: '4',
    zoomIn: '=',
    zoomOut: '-',
    toggleFormulaCard: 'f',
    toggleSlidersCard: 't',
    toggleCalculationsCard: 'r',
    toggleDirichletCard: 'd',
    toggleHistoryCard: 'h',
    toggleGuideR: 'u',
    toggleGuidePhi: 'i',
    toggleGuideDelta: 'o',
    toggleComparison: 'v',
    toggleLegend: 'n',
    toggleBottomLeft: 'e',
    toggleSidebar: 'b',
  }), []);

  const [shortcutMap, setShortcutMap] = useState(() => {
    const cached = localStorage.getItem('custom_shortcut_map');
    if (cached) {
      try {
        return { ...defaultShortcuts, ...JSON.parse(cached) };
      } catch (e) {
        console.error(e);
      }
    }
    return defaultShortcuts;
  });
  
  // Custom Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null
  });

  // Sidebar collapse state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Click-based Sidebar Cards Order
  const [sidebarOrder, setSidebarOrder] = useState(['formula', 'sliders', 'calculations', 'dirichlet', 'history']);

  const [formulaTab, setFormulaTab] = useState('parser'); // 'parser' | 'integral'
  const [lastStandardType, setLastStandardType] = useState('spherical');
  const [keyboardTab, setKeyboardTab] = useState('basic'); // 'basic' | 'fx' | 'exponents'
  const [lastFocusedInput, setLastFocusedInput] = useState(null);
  const [activeTheorem, setActiveTheorem] = useState(null);
  
  // Mathematical handbook overlays
  const [isHandbookOpen, setIsHandbookOpen] = useState(false);
  const [handbookTab, setHandbookTab] = useState('dimension'); // 'dimension' | 'curves' | 'formulas'
  const [showQuickKeys, setShowQuickKeys] = useState(() => {
    const cached = localStorage.getItem('show_quick_keys');
    return cached !== null ? JSON.parse(cached) : true;
  });
  const [quickKeysList, setQuickKeysList] = useState(() => {
    const cached = localStorage.getItem('quick_keys_list');
    return cached ? JSON.parse(cached) : ['.', 'x', 'y', 'z', '(', ')', '∫', '∬', '∭', 'dx', 'dy', 'dz', 'dt', 'du', 'dv'];
  });
  const [isCustomizingKeys, setIsCustomizingKeys] = useState(false);
  const [custTab, setCustTab] = useState('basic');

  const cleanIntegrandString = (str) => {
    if (!str) return '';
    let res = String(str).trim();
    const diffRegex = /(?<=^|[^a-zA-Z]|[xyzuvtsS])\s*\*?\s*d[xyzuvtsS]\b/gi;
    res = res.replace(diffRegex, '').trim();
    res = res.replace(/[\+\-\*\/]\s*$/g, '').trim();
    return res;
  };

  const toLatexFormula = (expr) => {
    if (!expr) return '';
    let res = cleanIntegrandString(expr);
    res = res.replace(/\*/g, ' \\cdot ');
    res = res.replace(/pi/g, '\\pi');
    res = res.replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}');
    res = res.replace(/integrate\(([^)]+)\)/g, '\\int $1');
    return res;
  };
  const getInsertValue = (label) => {
    const map = {
      '∫': 'integrate(',
      '∬': 'integrate(integrate(',
      '∭': 'integrate(integrate(integrate(',
      'x²': 'x^2',
      'y²': 'y^2',
      'z²': 'z^2',
      'pi': 'pi',
      'π': 'pi',
      'sin': 'sin(',
      'cos': 'cos(',
      'tan': 'tan(',
      'sqrt': 'sqrt(',
      '√': 'sqrt('
    };
    return map[label] !== undefined ? map[label] : label;
  };

  const getThemeInputStyle = () => ({
    width: '100%',
    boxSizing: 'border-box',
    textAlign: 'left',
    padding: '8px 12px',
    fontSize: '15px',
    height: '42px',
    borderRadius: '6px',
    marginTop: '6px',
    background: theme === 'dark' ? 'rgba(0, 0, 0, 0.45)' : '#ffffff',
    border: theme === 'dark' ? '1px solid var(--glass-border)' : '1px solid rgba(15, 23, 42, 0.25)',
    color: theme === 'dark' ? 'var(--text-primary)' : '#0f172a',
    fontFamily: 'var(--font-mono)',
    boxShadow: theme === 'dark' ? 'none' : 'inset 0 1px 2px rgba(15, 23, 42, 0.05)',
    transition: 'all 0.2s'
  });

  const loadTheoremTemplate = (name) => {
    setActiveTheorem(name);
    setFormulaTab('integral');
    if (name === 'green') {
      setParams(prev => ({
        ...prev,
        integrationType: 'double',
        xMin: '-2',
        xMax: '2',
        y1: '-sqrt(4-x^2)',
        y2: 'sqrt(4-x^2)',
        integrand: '2'
      }));
      setType('custom');
    } else if (name === 'gauss') {
      setParams(prev => ({
        ...prev,
        integrationType: 'triple',
        xMin: '-2',
        xMax: '2',
        y1: '-sqrt(4-x^2)',
        y2: 'sqrt(4-x^2)',
        z1: '-sqrt(4-x^2-y^2)',
        z2: 'sqrt(4-x^2-y^2)',
        integrand: '3'
      }));
      setType('custom');
    } else if (name === 'polar') {
      setParams(prev => ({
        ...prev,
        integrationType: 'double',
        xMin: '-2',
        xMax: '2',
        y1: '-sqrt(4-x^2)',
        y2: 'sqrt(4-x^2)',
        integrand: 'x^2 + y^2'
      }));
      setType('custom');
    } else if (name === 'spherical') {
      setParams(prev => ({
        ...prev,
        integrationType: 'triple',
        xMin: '-2',
        xMax: '2',
        y1: '-sqrt(4-x^2)',
        y2: 'sqrt(4-x^2)',
        z1: '-sqrt(4-x^2-y^2)',
        z2: 'sqrt(4-x^2-y^2)',
        integrand: 'x^2 + y^2 + z^2'
      }));
      setType('custom');
    } else if (name === 'ellipse2d') {
      setParams(prev => ({
        ...prev,
        integrationType: 'double',
        xMin: '-2',
        xMax: '2',
        y1: '-3*sqrt(1-x^2/4)',
        y2: '3*sqrt(1-x^2/4)',
        integrand: '1'
      }));
      setType('custom');
    } else if (name === 'ellipsoid3d') {
      setParams(prev => ({
        ...prev,
        integrationType: 'triple',
        xMin: '-2',
        xMax: '2',
        y1: '-3*sqrt(1-x^2/4)',
        y2: '3*sqrt(1-x^2/4)',
        z1: '-4*sqrt(1-x^2/4-y^2/9)',
        z2: '4*sqrt(1-x^2/4-y^2/9)',
        integrand: '1'
      }));
      setType('custom');
    }
  };

  // Sync formulaTab and type changes
  useEffect(() => {
    if (type === 'custom') {
      setFormulaTab('integral');
    } else {
      if (formulaTab !== 'integral') {
        setFormulaTab('parser');
      }
      setLastStandardType(type);
    }
  }, [type]);

  const handleFormulaTabChange = (tab) => {
    setFormulaTab(tab);
    if (tab === 'integral') {
      handleTypeChange('custom');
    } else {
      if (type === 'custom') {
        handleTypeChange(lastStandardType);
      }
    }
  };

  const moveCard = (cardName, direction) => {
    const index = sidebarOrder.indexOf(cardName);
    if (index === -1) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= sidebarOrder.length) return;
    const newOrder = [...sidebarOrder];
    const temp = newOrder[index];
    newOrder[index] = newOrder[newIndex];
    newOrder[newIndex] = temp;
    setSidebarOrder(newOrder);
  };

  // Toggles for sidebar cards visibility
  const [isParserCardVisible, setIsParserCardVisible] = useState(false);
  const [isSlidersCardVisible, setIsSlidersCardVisible] = useState(true);
  const [isCalcsCardVisible, setIsCalcsCardVisible] = useState(false);
  const [isDirichletCardVisible, setIsDirichletCardVisible] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isCenterVisible, setIsCenterVisible] = useState(true);
  const [isRadiusVisible, setIsRadiusVisible] = useState(true);
  const [isPhiVisible, setIsPhiVisible] = useState(true);
  const [isThetaVisible, setIsThetaVisible] = useState(true);
  const [isZVisible, setIsZVisible] = useState(true);
  const [isDirichletParamsVisible, setIsDirichletParamsVisible] = useState(true);
  
  // Custom colors for axes, parameters, and swept volumes
  const [colors, setColors] = useState(defaultColors);

  // Load configuration from local storage on mount
  useEffect(() => {
    const cachedHistory = localStorage.getItem('integration_history');
    if (cachedHistory) {
      setHistory(JSON.parse(cachedHistory));
    }

    const cachedCurrent = localStorage.getItem('integration_current_state');
    if (cachedCurrent) {
      const { savedType, savedParams, savedInequality } = JSON.parse(cachedCurrent);
      if (savedType) setType(savedType);
      if (savedParams) setParams(savedParams);
      if (savedInequality) setInequality(savedInequality);
    }

    let cachedColors = localStorage.getItem('integration_colors');
    if (!cachedColors) {
      cachedColors = getCookie('integration_colors');
    }
    if (cachedColors) {
      try {
        const parsed = JSON.parse(cachedColors);
        setColors(prev => ({
          ...prev,
          ...parsed
        }));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Save current state to local storage when state changes
  useEffect(() => {
    const stateToSave = {
      savedType: type,
      savedParams: params,
      savedInequality: inequality
    };
    localStorage.setItem('integration_current_state', JSON.stringify(stateToSave));
  }, [type, params, inequality]);

  // Cache customized colors
  useEffect(() => {
    const colorsStr = JSON.stringify(colors);
    localStorage.setItem('integration_colors', colorsStr);
    setCookie('integration_colors', colorsStr, 365);
  }, [colors]);

  // Cache customized quick keys list and visibility state
  useEffect(() => {
    localStorage.setItem('show_quick_keys', JSON.stringify(showQuickKeys));
  }, [showQuickKeys]);

  useEffect(() => {
    localStorage.setItem('quick_keys_list', JSON.stringify(quickKeysList));
  }, [quickKeysList]);

  // Hook to record key assignments during settings/configuration listening
  useEffect(() => {
    if (!activeListeningAction) return;

    const handleKeyRecord = (e) => {
      e.preventDefault();
      e.stopPropagation();
      let key = e.key;
      if (key === ' ') key = 'Space';
      
      const newMap = { ...shortcutMap, [activeListeningAction]: key.toLowerCase() };
      setShortcutMap(newMap);
      localStorage.setItem('custom_shortcut_map', JSON.stringify(newMap));
      setActiveListeningAction(null);
    };

    window.addEventListener('keydown', handleKeyRecord, true);
    return () => {
      window.removeEventListener('keydown', handleKeyRecord, true);
    };
  }, [activeListeningAction, shortcutMap]);

  // Global listener for shortcut actions on the app side (Zoom, Lock, sidebar boxes)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toUpperCase() : '';
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || (document.activeElement && document.activeElement.isContentEditable)) {
        return;
      }

      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // Handle Zoom In
      if (
        (key === (shortcutMap.zoomIn || '=').toLowerCase()) ||
        (ctrlOrMeta && (key === '=' || key === '+'))
      ) {
        e.preventDefault();
        setZoom(prev => Math.min(2.5, parseFloat((prev + 0.1).toFixed(1))));
      }
      // Handle Zoom Out
      else if (
        (key === (shortcutMap.zoomOut || '-').toLowerCase()) ||
        (ctrlOrMeta && key === '-')
      ) {
        e.preventDefault();
        setZoom(prev => Math.max(0.5, parseFloat((prev - 0.1).toFixed(1))));
      }
      // Handle Lock Angle
      else if (key === (shortcutMap.toggleLock || 'l').toLowerCase()) {
        setIsLocked(prev => !prev);
      }
      // Toggle sidebar cards
      else if (key === (shortcutMap.toggleFormulaCard || 'f').toLowerCase()) {
        setIsParserCardVisible(prev => !prev);
      } else if (key === (shortcutMap.toggleSlidersCard || 't').toLowerCase()) {
        setIsSlidersCardVisible(prev => !prev);
      } else if (key === (shortcutMap.toggleCalculationsCard || 'r').toLowerCase()) {
        setIsCalcsCardVisible(prev => !prev);
      } else if (key === (shortcutMap.toggleDirichletCard || 'd').toLowerCase()) {
        setIsDirichletCardVisible(prev => !prev);
      } else if (key === (shortcutMap.toggleHistoryCard || 'h').toLowerCase()) {
        setIsHistoryVisible(prev => !prev);
      } else if (key === (shortcutMap.toggleComparison || 'v').toLowerCase()) {
        setIsComparisonCollapsed(prev => !prev);
      } else if (key === (shortcutMap.toggleLegend || 'n').toLowerCase()) {
        setIsLegendCollapsed(prev => !prev);
      } else if (key === (shortcutMap.toggleBottomLeft || 'e').toLowerCase()) {
        setIsBottomLeftCollapsed(prev => !prev);
      } else if (key === (shortcutMap.toggleSidebar || 'b').toLowerCase()) {
        setIsSidebarCollapsed(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcutMap, setZoom, setIsLocked, setIsComparisonCollapsed, setIsLegendCollapsed, setIsBottomLeftCollapsed, setIsSidebarCollapsed]);

  const handleParamChange = (key, val) => {
    const stringKeys = [
      'integrand', 'singleIntegrand', 'singleXMin', 'singleXMax', 'xMin', 'xMax', 'y1', 'y2', 'z1', 'z2',
      'lineX', 'lineY', 'lineZ', 'lineFieldP', 'lineFieldQ', 'lineFieldR', 'tMin', 'tMax', 'lineType', 'integrationType',
      'surfX', 'surfY', 'surfZ', 'surfFieldP', 'surfFieldQ', 'surfFieldR', 'uMin', 'uMax', 'vMin', 'vMax', 'surfType'
    ];
    if (stringKeys.includes(key)) {
      setActiveTheorem(null);
    }
    setParams(prev => {
      const parsedVal = stringKeys.includes(key) ? val : (isNaN(parseFloat(val)) ? val : parseFloat(val));
      return {
        ...prev,
        [key]: parsedVal
      };
    });
  };

  const handleColorChange = (key, val) => {
    setColors(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const inputRef = React.useRef(null);

  const handleInsertMathSymbol = (symbol) => {
    const input = lastFocusedInput || inputRef.current;
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    const newValue = before + symbol + after;
    
    if (input.id === 'input-inequality') {
      setInequality(newValue);
    } else if (input.dataset.paramKey) {
      const key = input.dataset.paramKey;
      handleParamChange(key, newValue);
    }
    
    // Put cursor after the inserted symbol
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(start + symbol.length, start + symbol.length);
    }, 10);
  };

  // Switch systems and load corresponding default values
  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType !== 'custom') {
      setLastStandardType(newType);
    }
    setParams(defaultParams[newType]);
    setParseStatus({ success: null, message: '' });
  };

  // Run parsed equation detector
  const handleParse = () => {
    if (!inequality.trim()) {
      setParseStatus({ success: false, message: 'Vui lòng nhập bất phương trình!' });
      return;
    }

    const result = parseInequality(inequality);
    if (result) {
      setType(result.type);
      setParams({
        ...defaultParams[result.type],
        ...result.params
      });
      setParseStatus({
        success: true,
        message: `Nhận dạng thành công: ${result.name} tâm (${result.params.a}, ${result.params.b}, ${result.params.c || 0})`
      });
    } else {
      setParseStatus({
        success: false,
        message: 'Không nhận dạng được mẫu chuẩn. Đang chuyển sang điều chỉnh thủ công.'
      });
    }
  };

  const [isHistoryVisible, setIsHistoryVisible] = useState(false);

  // History Management via Custom Modal
  const openSaveModal = () => {
    let defaultLabel = '';
    // Detect special shapes from inequality input to generate better default names
    const cleanIn = inequality.toLowerCase().replace(/\s+/g, '');
    let shapeName = '';
    if (cleanIn.includes('x^2+y^2<=z^2') || cleanIn.includes('z^2>=x^2+y^2') || cleanIn.includes('x^2+y^2<=z2') || cleanIn.includes('z2>=x^2+y^2')) {
      shapeName = 'Hình Nón';
    } else if (cleanIn.includes('x^2+y^2<=z') || cleanIn.includes('z>=x^2+y^2')) {
      shapeName = 'Paraboloid';
    } else if (cleanIn.includes('x^2+y^2+z^2') || cleanIn.includes('x2+y2+z2')) {
      shapeName = 'Hình Cầu';
    } else if (cleanIn.includes('x^2+y^2') || cleanIn.includes('x2+y2')) {
      shapeName = 'Hình Trụ';
    }

    if (type === 'polar') {
      defaultLabel = `${shapeName || 'Cực'} [R: ${params.rMin}-${params.rMax}, φ: ${params.phiMin}-${params.phiMax}°]`;
    } else if (type === 'cylindrical') {
      defaultLabel = `${shapeName || 'Trụ'} [R: ${params.rMin}-${params.rMax}, z: ${params.zMin}-${params.zMax}]`;
    } else if (type === 'spherical') {
      defaultLabel = `${shapeName || 'Cầu'} [R: ${params.rMin}-${params.rMax}, φ: ${params.phiMin}-${params.phiMax}°]`;
    } else {
      defaultLabel = `Dirichlet [a,b,c: ${params.simplexA},${params.simplexB},${params.simplexC}]`;
    }
    setConfigName(defaultLabel);
    setIsSaveModalOpen(true);
  };

  const handleSaveToHistory = () => {
    if (!configName.trim()) return;

    const newItem = {
      id: Date.now(),
      name: configName,
      type,
      params,
      inequality
    };

    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('integration_history', JSON.stringify(updatedHistory));
    setIsSaveModalOpen(false);
  };

  const handleLoadHistory = (item) => {
    setType(item.type);
    setParams(item.params);
    setInequality(item.inequality || '');
    setParseStatus({ success: true, message: `Đã tải lịch sử: ${item.name}` });
  };

  const handleDeleteHistoryItem = (id, e) => {
    e.stopPropagation(); // prevent loading item on click
    setConfirmModal({
      isOpen: true,
      title: 'Xóa cấu hình lịch sử',
      message: 'Bạn có chắc chắn muốn xóa cấu hình này ra khỏi lịch sử lưu trữ?',
      onConfirm: () => {
        const updatedHistory = history.filter(item => item.id !== id);
        setHistory(updatedHistory);
        localStorage.setItem('integration_history', JSON.stringify(updatedHistory));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleClearHistory = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Xóa toàn bộ lịch sử',
      message: 'Hành động này sẽ dọn sạch hoàn toàn các cấu hình bạn đã lưu. Bạn có chắc chắn muốn tiếp tục?',
      onConfirm: () => {
        setHistory([]);
        localStorage.removeItem('integration_history');
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };
  const calculateResult = () => {
    try {
      if (formulaTab === 'integral') {
        const iType = params.integrationType || 'double';
        let value = 0;
        let metric = 'Giá trị tích phân';

        if (iType === 'single') {
          metric = 'Tích phân Đơn (I)';
          const f = mathjsParse(cleanIntegrandString(params.singleIntegrand || 'sin(x)')).compile();
          const xMin = parseFloat(mathjsParse(params.singleXMin || '0').evaluate());
          const xMax = parseFloat(mathjsParse(params.singleXMax || 'pi').evaluate());
          if (!isNaN(xMin) && !isNaN(xMax) && xMin < xMax) {
            const N = 200;
            const dx = (xMax - xMin) / N;
            let sum = 0;
            for (let i = 0; i < N; i++) {
              const x = xMin + (i + 0.5) * dx;
              sum += f.evaluate({ x });
            }
            value = sum * dx;
          }
        } else if (iType === 'double') {
          metric = 'Tích phân Kép (I)';
          const f = mathjsParse(cleanIntegrandString(params.integrand || '1')).compile();
          const y1 = mathjsParse(params.y1 || '0').compile();
          const y2 = mathjsParse(params.y2 || '1').compile();
          const xMin = parseFloat(mathjsParse(String(params.xMin !== undefined && params.xMin !== '' ? params.xMin : -2)).evaluate());
          const xMax = parseFloat(mathjsParse(String(params.xMax !== undefined && params.xMax !== '' ? params.xMax : 2)).evaluate());
          if (!isNaN(xMin) && !isNaN(xMax) && xMin < xMax) {
            const Nx = 50;
            const Ny = 50;
            const dx = (xMax - xMin) / Nx;
            let sum = 0;
            for (let i = 0; i < Nx; i++) {
              const x = xMin + (i + 0.5) * dx;
              let yMin = y1.evaluate({ x });
              let yMax = y2.evaluate({ x });
              if (yMin > yMax) { const temp = yMin; yMin = yMax; yMax = temp; }
              const dy = (yMax - yMin) / Ny;
              for (let j = 0; j < Ny; j++) {
                const y = yMin + (j + 0.5) * dy;
                sum += f.evaluate({ x, y }) * dy;
              }
            }
            value = sum * dx;
          }
        } else if (iType === 'triple') {
          metric = 'Tích phân Bội 3 (I)';
          const f = mathjsParse(cleanIntegrandString(params.integrand || '1')).compile();
          const y1 = mathjsParse(params.y1 || '0').compile();
          const y2 = mathjsParse(params.y2 || '1').compile();
          const z1 = mathjsParse(params.z1 || '0').compile();
          const z2 = mathjsParse(params.z2 || '1').compile();
          const xMin = parseFloat(mathjsParse(String(params.xMin !== undefined && params.xMin !== '' ? params.xMin : -2)).evaluate());
          const xMax = parseFloat(mathjsParse(String(params.xMax !== undefined && params.xMax !== '' ? params.xMax : 2)).evaluate());
          if (!isNaN(xMin) && !isNaN(xMax) && xMin < xMax) {
            const Nx = 20;
            const Ny = 20;
            const Nz = 20;
            const dx = (xMax - xMin) / Nx;
            let sum = 0;
            for (let i = 0; i < Nx; i++) {
              const x = xMin + (i + 0.5) * dx;
              let yMin = y1.evaluate({ x });
              let yMax = y2.evaluate({ x });
              if (yMin > yMax) { const temp = yMin; yMin = yMax; yMax = temp; }
              const dy = (yMax - yMin) / Ny;
              for (let j = 0; j < Ny; j++) {
                const y = yMin + (j + 0.5) * dy;
                let zMin = z1.evaluate({ x, y });
                let zMax = z2.evaluate({ x, y });
                if (zMin > zMax) { const temp = zMin; zMin = zMax; zMax = temp; }
                const dz = (zMax - zMin) / Nz;
                for (let k = 0; k < Nz; k++) {
                  const z = zMin + (k + 0.5) * dz;
                  sum += f.evaluate({ x, y, z }) * dz * dy;
                }
              }
            }
            value = sum * dx;
          }
        } else if (iType === 'line') {
          metric = 'Tích phân Đường (I)';
          const fx = mathjsParse(params.lineX || 'cos(t)').compile();
          const fy = mathjsParse(params.lineY || 'sin(t)').compile();
          const fz = mathjsParse(params.lineZ || '0').compile();
          const tMin = parseFloat(mathjsParse(params.tMin || '0').evaluate());
          const tMax = parseFloat(mathjsParse(params.tMax || '2*pi').evaluate());

          if (!isNaN(tMin) && !isNaN(tMax) && tMin < tMax) {
            const N = 200;
            const dt = (tMax - tMin) / N;
            let sum = 0;
            const eps = 1e-4;

            const isVector = params.lineType === 'vector';
            let fp, fq, fr;
            if (isVector) {
              fp = mathjsParse(params.lineFieldP || '-y').compile();
              fq = mathjsParse(params.lineFieldQ || 'x').compile();
              fr = mathjsParse(params.lineFieldR || '0').compile();
            }

            for (let i = 0; i < N; i++) {
              const t = tMin + (i + 0.5) * dt;
              const x = fx.evaluate({ t });
              const y = fy.evaluate({ t });
              const z = fz.evaluate({ t });

              // Derivs
              const dx = (fx.evaluate({ t: t + eps }) - fx.evaluate({ t: t - eps })) / (2 * eps);
              const dy = (fy.evaluate({ t: t + eps }) - fy.evaluate({ t: t - eps })) / (2 * eps);
              const dz = (fz.evaluate({ t: t + eps }) - fz.evaluate({ t: t - eps })) / (2 * eps);

              if (isVector) {
                const P = fp.evaluate({ x, y, z });
                const Q = fq.evaluate({ x, y, z });
                const R = fr.evaluate({ x, y, z });
                sum += (P * dx + Q * dy + R * dz);
              } else {
                const ds = Math.sqrt(dx*dx + dy*dy + dz*dz);
                sum += ds; // length of path
              }
            }
            value = sum * dt;
          }
        } else if (iType === 'surface') {
          metric = 'Tích phân Mặt (I)';
          const fx = mathjsParse(params.surfX || 'u*cos(v)').compile();
          const fy = mathjsParse(params.surfY || 'u*sin(v)').compile();
          const fz = mathjsParse(params.surfZ || 'u^2').compile();
          
          const uMin = parseFloat(mathjsParse(params.uMin || '0').evaluate());
          const uMax = parseFloat(mathjsParse(params.uMax || '2').evaluate());
          const vMin = parseFloat(mathjsParse(params.vMin || '0').evaluate());
          const vMax = parseFloat(mathjsParse(params.vMax || '2*pi').evaluate());

          if (!isNaN(uMin) && !isNaN(uMax) && uMin < uMax && !isNaN(vMin) && !isNaN(vMax) && vMin < vMax) {
            const Nu = 40;
            const Nv = 40;
            const du = (uMax - uMin) / Nu;
            const dv = (vMax - vMin) / Nv;
            let sum = 0;
            const eps = 1e-4;

            const isVector = params.surfType === 'vector';
            let fp, fq, fr;
            if (isVector) {
              fp = mathjsParse(params.surfFieldP || '0').compile();
              fq = mathjsParse(params.surfFieldQ || '0').compile();
              fr = mathjsParse(params.surfFieldR || '1').compile();
            }

            for (let i = 0; i < Nu; i++) {
              const u = uMin + (i + 0.5) * du;
              for (let j = 0; j < Nv; j++) {
                const v = vMin + (j + 0.5) * dv;
                const x = fx.evaluate({ u, v });
                const y = fy.evaluate({ u, v });
                const z = fz.evaluate({ u, v });

                const dx_du = (fx.evaluate({ u: u + eps, v }) - fx.evaluate({ u: u - eps, v })) / (2 * eps);
                const dy_du = (fy.evaluate({ u: u + eps, v }) - fy.evaluate({ u: u - eps, v })) / (2 * eps);
                const dz_du = (fz.evaluate({ u: u + eps, v }) - fz.evaluate({ u: u - eps, v })) / (2 * eps);

                const dx_dv = (fx.evaluate({ u, v: v + eps }) - fx.evaluate({ u, v: v - eps })) / (2 * eps);
                const dy_dv = (fy.evaluate({ u, v: v + eps }) - fy.evaluate({ u, v: v - eps })) / (2 * eps);
                const dz_dv = (fz.evaluate({ u, v: v + eps }) - fz.evaluate({ u, v: v - eps })) / (2 * eps);

                const nx = dy_du * dz_dv - dz_du * dy_dv;
                const ny = dz_du * dx_dv - dx_du * dz_dv;
                const nz = dx_du * dy_dv - dy_du * dx_dv;

                if (isVector) {
                  const P = fp.evaluate({ x, y, z });
                  const Q = fq.evaluate({ x, y, z });
                  const R = fr.evaluate({ x, y, z });
                  sum += (P * nx + Q * ny + R * nz);
                } else {
                  const dS = Math.sqrt(nx*nx + ny*ny + nz*nz);
                  sum += dS; // Area of surface
                }
              }
            }
            value = sum * du * dv;
          }
        }
        return {
          metric,
          value: value.toFixed(4)
        };
      } else {
        const dPhi = ((params.phiMax - params.phiMin) * Math.PI) / 180;
        const rDiff2 = (params.rMax ** 2 - params.rMin ** 2) / 2;

        if (type === 'polar') {
          const area = dPhi * rDiff2;
          return {
            metric: 'Diện tích (S)',
            value: area.toFixed(4),
          };
        } else if (type === 'cylindrical') {
          const hDiff = params.zMax - params.zMin;
          const volume = dPhi * rDiff2 * hDiff;
          return {
            metric: 'Thể tích (V)',
            value: Math.abs(volume).toFixed(4),
          };
        } else if (type === 'spherical') {
          const dCosTheta = Math.cos((params.thetaMin * Math.PI) / 180) - Math.cos((params.thetaMax * Math.PI) / 180);
          const rDiff3 = (params.rMax ** 3 - params.rMin ** 3) / 3;
          const volume = dPhi * dCosTheta * rDiff3;
          return {
            metric: 'Thể tích (V)',
            value: Math.abs(volume).toFixed(4),
          };
        } else if (type === 'simplex') {
          const m = Math.max(0, Math.floor(params.m || 0));
          const n = Math.max(0, Math.floor(params.n || 0));
          const p = Math.max(0, Math.floor(params.p || 0));
          const sa = params.simplexA || 1;
          const sb = params.simplexB || 1;
          const sc = params.simplexC || 1;
          const sd = params.simplexD || 1;

          const num = fact(m) * fact(n) * fact(p) * Math.pow(sd, m + n + p + 3);
          const den = Math.pow(sa, m + 1) * Math.pow(sb, n + 1) * Math.pow(sc, p + 1) * fact(m + n + p + 3);
          const result = num / den;

          return {
            metric: 'Trị số Dirichlet (I)',
            value: result.toFixed(6),
          };
        } else {
          return {
            metric: 'Đang nhập...',
            value: '---'
          };
        }
      }
    } catch (e) {
      console.error(e);
      return {
        metric: 'Đang nhập...',
        value: '---'
      };
    }
  };

  const liveParams = useMemo(() => {
    return parseInequality(inequality);
  }, [inequality]);

  const calcInfo = calculateResult();

  const activeSweepColor = colors 
    ? (type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : type === 'spherical' ? colors.spherical : type === 'custom' ? colors.custom : colors.simplex)
    : (type === 'polar' ? '#06b6d4' : type === 'cylindrical' ? '#a855f7' : type === 'spherical' ? '#f97316' : type === 'custom' ? '#10b981' : '#eab308');

  return (
    <div className="app-layout">
      {/* Sidebar Controls */}
      <aside className="sidebar" style={{ width: isSidebarCollapsed ? '0px' : '460px', overflowY: isSidebarCollapsed ? 'hidden' : 'auto', overflowX: 'hidden', transition: 'width 0.3s ease-in-out, visibility 0.3s', visibility: isSidebarCollapsed ? 'hidden' : 'visible' }}>
        <header className="sidebar-header">
          <button 
            className="theme-toggle-btn"
            onClick={() => navigate('/')}
            title="Quay lại trang chủ"
            style={{ marginRight: '6px' }}
          >
            <ArrowLeft size={18} />
          </button>
          <Layers className="logo-icon" />
          <div style={{ flex: 1 }}>
            <h1>Vi phân & Tích phân</h1>
            <p className="subtitle">Trực quan hóa Miền Tích phân Đa biến</p>
          </div>
          <button 
            className="theme-toggle-btn"
            onClick={() => setIsSidebarCollapsed(true)}
            title="Ẩn bảng điều khiển bên trái"
            style={{ marginRight: '6px' }}
          >
            <ChevronLeft size={18} />
          </button>
          <button 
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button 
            className="theme-toggle-btn"
            onClick={() => setIsHandbookOpen(true)}
            title="Sổ tay lý thuyết & Công thức giải tích"
            style={{ marginLeft: '6px' }}
          >
            <BookOpen size={18} />
          </button>
        </header>

        {sidebarOrder.map((cardName) => {
          if (cardName === 'formula') {
            return (
              <section 
                key="formula" 
                className="card glass-card"
                style={{ cursor: 'default' }}
              >
                <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', gap: '3px', marginRight: '4px' }}>
                      <button
                        type="button"
                        title="Di chuyển lên"
                        onClick={(e) => { e.stopPropagation(); moveCard('formula', 'up'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        type="button"
                        title="Di chuyển xuống"
                        onClick={(e) => { e.stopPropagation(); moveCard('formula', 'down'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <Info size={18} /> Công thức & Tích phân
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8, cursor: 'pointer' }} onClick={() => setIsParserCardVisible(!isParserCardVisible)}>
                    {isParserCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </span>
                </h2>
                {isParserCardVisible && (
                  <div style={{ marginTop: '10px' }}>
                    {/* Two-Tab Navigation for Card 1 */}
                    <div className="tab-navigation" style={{ margin: '0 0 14px 0', background: 'var(--subtle-bg)', padding: '3px', borderRadius: '8px' }}>
                      <button 
                        type="button"
                        className={formulaTab === 'parser' ? 'active' : ''} 
                        onClick={() => handleFormulaTabChange('parser')}
                        style={{
                          fontSize: '11px',
                          padding: '6px',
                          borderRadius: '6px',
                          transition: 'all 0.2s',
                          background: formulaTab === 'parser' ? 'var(--glass-bg)' : 'transparent',
                          color: formulaTab === 'parser' ? 'var(--text-primary)' : 'var(--text-secondary)'
                        }}
                      >
                        Vẽ hình & Phân tích
                      </button>
                      <button 
                        type="button"
                        className={formulaTab === 'integral' ? 'active' : ''} 
                        onClick={() => handleFormulaTabChange('integral')}
                        style={{
                          fontSize: '11px',
                          padding: '6px',
                          borderRadius: '6px',
                          transition: 'all 0.2s',
                          background: formulaTab === 'integral' ? 'var(--glass-bg)' : 'transparent',
                          color: formulaTab === 'integral' ? 'var(--text-primary)' : 'var(--text-secondary)'
                        }}
                      >
                        Tính tích phân
                      </button>
                    </div>

                    {formulaTab === 'parser' && (
                      <>
                        <div className="input-group">
                          <input 
                            id="input-inequality"
                            ref={inputRef}
                            type="text" 
                            placeholder="Ví dụ: x^2 + y^2 + z^2 <= 9 hoặc x^2 + y^2 <= 4" 
                            value={inequality}
                            onChange={(e) => setInequality(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleParse()}
                            onFocus={(e) => setLastFocusedInput(e.target)}
                          />
                          <button className="btn-primary" onClick={handleParse}>
                            <Play size={16} /> Phân tích
                          </button>
                        </div>

                        {/* Mẫu miền quét nhanh */}
                        <div style={{ marginTop: '12px', padding: '10px', background: 'var(--subtle-bg)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                          <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Mẫu miền quét nhanh</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {[
                              { label: 'Hình Cầu (R=2)', value: 'x^2 + y^2 + z^2 <= 4' },
                              { label: 'Hình Trụ (R=2)', value: 'x^2 + y^2 <= 4' },
                              { label: 'Hình Nón', value: 'x^2 + y^2 <= z^2' },
                              { label: 'Paraboloid', value: 'z >= x^2 + y^2' },
                              { label: 'Vành khăn (2D)', value: '1 <= x^2 + y^2 <= 4' }
                            ].map((tpl, idx) => (
                              <button
                                key={'tpl-quick-' + idx}
                                onClick={() => {
                                  setInequality(tpl.value);
                                  // Trigger immediate parsing or just fill value
                                  setTimeout(() => {
                                    const btn = document.querySelector('.btn-primary');
                                    if (btn) btn.click();
                                  }, 50);
                                }}
                                type="button"
                                style={{
                                  fontSize: '11px',
                                  padding: '5px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid var(--glass-border)',
                                  background: 'rgba(168, 85, 247, 0.08)',
                                  color: 'var(--text-primary)',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s'
                                }}
                              >
                                {tpl.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {formulaTab === 'integral' && (
                      <div style={{ marginTop: '4px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-cyan)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          Cấu hình tích phân Tự chọn
                        </div>
                        
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', flexWrap: 'wrap' }}>
                          {[
                            { label: 'Đơn (1D)', value: 'single' },
                            { label: 'Kép (2D)', value: 'double' },
                            { label: 'Bội 3 (3D)', value: 'triple' },
                            { label: 'Đường', value: 'line' },
                            { label: 'Mặt', value: 'surface' }
                          ].map((opt) => (
                            <button
                               key={opt.value}
                              type="button"
                              className={`btn-preset ${params.integrationType === opt.value ? 'active' : ''}`}
                              onClick={() => handleParamChange('integrationType', opt.value)}
                              style={{
                                flex: '1 1 auto',
                                fontSize: '10px',
                                padding: '6px 8px',
                                borderRadius: '6px',
                                border: '1px solid var(--glass-border)',
                                background: params.integrationType === opt.value ? 'rgba(6, 182, 212, 0.15)' : 'var(--subtle-bg)',
                                color: params.integrationType === opt.value ? 'var(--accent-cyan)' : 'var(--text-primary)',
                                borderColor: params.integrationType === opt.value ? 'var(--accent-cyan)' : 'var(--glass-border)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontWeight: params.integrationType === opt.value ? 'bold' : 'normal'
                              }}
                              onMouseEnter={(e) => {
                                if (params.integrationType !== opt.value) {
                                  e.target.style.background = 'rgba(6, 182, 212, 0.08)';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (params.integrationType !== opt.value) {
                                  e.target.style.background = 'var(--subtle-bg)';
                                }
                              }}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                         {/* Tính nhanh theo định lý / Hệ tọa độ */}
                        <div style={{ marginBottom: '12px', padding: '10px', background: 'var(--subtle-bg)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                          <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tính nhanh theo định lý / Hệ tọa độ</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {[
                              { label: 'Định lý Green', key: 'green' },
                              { label: 'Định lý Gauss', key: 'gauss' },
                              { label: 'Tích phân Cực (R=2)', key: 'polar' },
                              { label: 'Tích phân Cầu (R=2)', key: 'spherical' },
                              { label: 'Elip (2D)', key: 'ellipse2d' },
                              { label: 'Elipsoit (3D)', key: 'ellipsoid3d' }
                            ].map((thm, idx) => (
                              <button
                                key={'thm-quick-' + idx}
                                onClick={() => loadTheoremTemplate(thm.key)}
                                type="button"
                                style={{
                                  fontSize: '11px',
                                  padding: '5px 8px',
                                  borderRadius: '4px',
                                  border: activeTheorem === thm.key ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
                                  background: activeTheorem === thm.key ? 'rgba(6, 182, 212, 0.2)' : 'rgba(6, 182, 212, 0.08)',
                                  color: activeTheorem === thm.key ? 'var(--accent-cyan)' : 'var(--text-primary)',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s',
                                  fontWeight: activeTheorem === thm.key ? 'bold' : 'normal'
                                }}
                              >
                                {thm.label}
                              </button>
                            ))}
                            <button
                              onClick={() => handleTypeChange('custom')}
                              type="button"
                              style={{
                                fontSize: '11px',
                                padding: '5px 8px',
                                borderRadius: '4px',
                                border: '1px solid var(--accent-cyan)',
                                background: type === 'custom' ? 'rgba(6, 182, 212, 0.2)' : 'transparent',
                                color: 'var(--accent-cyan)',
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                fontWeight: type === 'custom' ? 'bold' : 'normal'
                              }}
                            >
                              👁️ Miền tự chọn
                            </button>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {params.integrationType === 'single' && (
                            <>
                              <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                  Hàm số <Latex math="f(x):" />
                                </label>
                                <input 
                                  type="text" style={getThemeInputStyle()}
                                  data-param-key="singleIntegrand"
                                  onFocus={(e) => setLastFocusedInput(e.target)}
                                  value={params.singleIntegrand} onChange={(e) => handleParamChange('singleIntegrand', e.target.value)} 
                                />
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x_{\min}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="singleXMin"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.singleXMin} onChange={(e) => handleParamChange('singleXMin', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x_{\max}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="singleXMax"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.singleXMax} onChange={(e) => handleParamChange('singleXMax', e.target.value)} 
                                  />
                                </div>
                              </div>
                            </>
                          )}

                          {params.integrationType === 'double' && (
                            <>
                              <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                  Hàm số <Latex math="f(x,y):" />
                                </label>
                                <input 
                                  type="text" style={getThemeInputStyle()}
                                  data-param-key="integrand"
                                  onFocus={(e) => setLastFocusedInput(e.target)}
                                  value={params.integrand} onChange={(e) => handleParamChange('integrand', e.target.value)} 
                                />
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x_{\min}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="xMin"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.xMin} onChange={(e) => handleParamChange('xMin', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x_{\max}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="xMax"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.xMax} onChange={(e) => handleParamChange('xMax', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="y_1(x):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="y1"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.y1} onChange={(e) => handleParamChange('y1', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="y_2(x):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="y2"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.y2} onChange={(e) => handleParamChange('y2', e.target.value)} 
                                  />
                                </div>
                              </div>
                            </>
                          )}

                          {params.integrationType === 'triple' && (
                            <>
                              <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '12px' }}>
                                <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                  Hàm số / Mật độ <Latex math="f(x,y,z):" />
                                </label>
                                <input 
                                  type="text" style={getThemeInputStyle()}
                                  data-param-key="integrand"
                                  onFocus={(e) => setLastFocusedInput(e.target)}
                                  value={params.integrand} onChange={(e) => handleParamChange('integrand', e.target.value)} 
                                />
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x_{\min}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="xMin"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.xMin} onChange={(e) => handleParamChange('xMin', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x_{\max}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="xMax"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.xMax} onChange={(e) => handleParamChange('xMax', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="y_1(x):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="y1"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.y1} onChange={(e) => handleParamChange('y1', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="y_2(x):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="y2"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.y2} onChange={(e) => handleParamChange('y2', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="z_1(x,y):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="z1"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.z1} onChange={(e) => handleParamChange('z1', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="z_2(x,y):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="z2"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.z2} onChange={(e) => handleParamChange('z2', e.target.value)} 
                                  />
                                </div>
                              </div>
                            </>
                          )}

                          {params.integrationType === 'line' && (
                            <>
                              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x(t):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="lineX"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.lineX} onChange={(e) => handleParamChange('lineX', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="y(t):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="lineY"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.lineY} onChange={(e) => handleParamChange('lineY', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="z(t):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="lineZ"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.lineZ} onChange={(e) => handleParamChange('lineZ', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="t_{\min}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="tMin"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.tMin} onChange={(e) => handleParamChange('tMin', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="t_{\max}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="tMax"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.tMax} onChange={(e) => handleParamChange('tMax', e.target.value)} 
                                  />
                                </div>
                              </div>

                              <div style={{ margin: '4px 0 12px 0' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '500' }}>Loại trường:</label>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  {['scalar', 'vector'].map((ltype) => (
                                    <button
                                      key={ltype}
                                      type="button"
                                      className={`btn-preset ${params.lineType === ltype ? 'active' : ''}`}
                                      onClick={() => handleParamChange('lineType', ltype)}
                                      style={{
                                        flex: 1,
                                        padding: '8px',
                                        fontSize: '11px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--glass-border)',
                                        background: params.lineType === ltype ? 'rgba(6, 182, 212, 0.15)' : 'var(--subtle-bg)',
                                        color: params.lineType === ltype ? 'var(--accent-cyan)' : 'var(--text-primary)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                      }}
                                    >
                                      {ltype === 'scalar' ? 'Vô hướng' : 'Véc-tơ'}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {params.lineType === 'vector' && (
                                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                      <Latex math="P(x,y,z):" />
                                    </label>
                                    <input 
                                      type="text" style={getThemeInputStyle()}
                                      data-param-key="lineFieldP"
                                      onFocus={(e) => setLastFocusedInput(e.target)}
                                      value={params.lineFieldP} onChange={(e) => handleParamChange('lineFieldP', e.target.value)} 
                                    />
                                  </div>
                                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                      <Latex math="Q(x,y,z):" />
                                    </label>
                                    <input 
                                      type="text" style={getThemeInputStyle()}
                                      data-param-key="lineFieldQ"
                                      onFocus={(e) => setLastFocusedInput(e.target)}
                                      value={params.lineFieldQ} onChange={(e) => handleParamChange('lineFieldQ', e.target.value)} 
                                    />
                                  </div>
                                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                      <Latex math="R(x,y,z):" />
                                    </label>
                                    <input 
                                      type="text" style={getThemeInputStyle()}
                                      data-param-key="lineFieldR"
                                      onFocus={(e) => setLastFocusedInput(e.target)}
                                      value={params.lineFieldR} onChange={(e) => handleParamChange('lineFieldR', e.target.value)} 
                                    />
                                  </div>
                                </div>
                              )}
                            </>
                          )}

                          {params.integrationType === 'surface' && (
                            <>
                              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="x(u,v):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="surfX"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.surfX} onChange={(e) => handleParamChange('surfX', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="y(u,v):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="surfY"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.surfY} onChange={(e) => handleParamChange('surfY', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="z(u,v):" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="surfZ"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.surfZ} onChange={(e) => handleParamChange('surfZ', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="u_{\min}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="uMin"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.uMin} onChange={(e) => handleParamChange('uMin', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="u_{\max}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="uMax"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.uMax} onChange={(e) => handleParamChange('uMax', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="v_{\min}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="vMin"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.vMin} onChange={(e) => handleParamChange('vMin', e.target.value)} 
                                  />
                                </div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                  <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                    <Latex math="v_{\max}:" />
                                  </label>
                                  <input 
                                    type="text" style={getThemeInputStyle()}
                                    data-param-key="vMax"
                                    onFocus={(e) => setLastFocusedInput(e.target)}
                                    value={params.vMax} onChange={(e) => handleParamChange('vMax', e.target.value)} 
                                  />
                                </div>
                              </div>

                              <div style={{ margin: '4px 0 12px 0' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '500' }}>Loại trường:</label>
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  {['scalar', 'vector'].map((stype) => (
                                    <button
                                      key={stype}
                                      type="button"
                                      className={`btn-preset ${params.surfType === stype ? 'active' : ''}`}
                                      onClick={() => handleParamChange('surfType', stype)}
                                      style={{
                                        flex: 1,
                                        padding: '8px',
                                        fontSize: '11px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--glass-border)',
                                        background: params.surfType === stype ? 'rgba(6, 182, 212, 0.15)' : 'var(--subtle-bg)',
                                        color: params.surfType === stype ? 'var(--accent-cyan)' : 'var(--text-primary)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                      }}
                                    >
                                      {stype === 'scalar' ? 'Vô hướng' : 'Véc-tơ'}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {params.surfType === 'vector' && (
                                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                      <Latex math="P(x,y,z):" />
                                    </label>
                                    <input 
                                      type="text" style={getThemeInputStyle()}
                                      data-param-key="surfFieldP"
                                      onFocus={(e) => setLastFocusedInput(e.target)}
                                      value={params.surfFieldP} onChange={(e) => handleParamChange('surfFieldP', e.target.value)} 
                                    />
                                  </div>
                                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                      <Latex math="Q(x,y,z):" />
                                    </label>
                                    <input 
                                      type="text" style={getThemeInputStyle()}
                                      data-param-key="surfFieldQ"
                                      onFocus={(e) => setLastFocusedInput(e.target)}
                                      value={params.surfFieldQ} onChange={(e) => handleParamChange('surfFieldQ', e.target.value)} 
                                    />
                                  </div>
                                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                      <Latex math="R(x,y,z):" />
                                    </label>
                                    <input 
                                      type="text" style={getThemeInputStyle()}
                                      data-param-key="surfFieldR"
                                      onFocus={(e) => setLastFocusedInput(e.target)}
                                      value={params.surfFieldR} onChange={(e) => handleParamChange('surfFieldR', e.target.value)} 
                                    />
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    )}

                        {/* Fast Math Buttons inside Tab 2 */}
                        <div style={{ marginTop: '12px', padding: '10px', background: 'var(--subtle-bg)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Phím nhanh tiện ích</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => setIsCustomizingKeys(!isCustomizingKeys)}
                                style={{ background: 'none', border: 'none', color: isCustomizingKeys ? 'var(--accent-purple)' : 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '10px', padding: 0 }}
                                title="Tùy chỉnh phím nhanh"
                              >
                                Tùy chỉnh
                              </button>
                              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '11px', color: 'var(--accent-cyan)' }}>
                                <input 
                                  type="checkbox" 
                                  checked={showQuickKeys} 
                                  onChange={(e) => setShowQuickKeys(e.target.checked)} 
                                  style={{ cursor: 'pointer', width: '13px', height: '13px' }}
                                />
                                Bật/Tắt
                              </label>
                            </div>
                          </div>

                          {isCustomizingKeys && (
                            <div style={{ marginBottom: '8px', padding: '10px', background: 'var(--subtle-bg)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 'bold' }}>CHỌN CÁC NÚT MUỐN HIỂN THỊ:</div>
                              
                              {/* Customize panel tabs */}
                              <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                                {[
                                  { id: 'basic', label: 'Cơ bản' },
                                  { id: 'fx', label: 'Hàm số f(x)' },
                                  { id: 'exponents', label: 'Số mũ & T.Phân' }
                                ].map((ktab) => (
                                  <button
                                    key={'cust-tab-' + ktab.id}
                                    type="button"
                                    onClick={() => setCustTab(ktab.id)}
                                    style={{
                                      padding: '4px 8px',
                                      fontSize: '11px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      background: custTab === ktab.id ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                                      color: custTab === ktab.id ? 'var(--accent-purple)' : 'var(--text-secondary)',
                                      cursor: 'pointer',
                                      fontWeight: custTab === ktab.id ? 'bold' : 'normal',
                                      transition: 'all 0.2s'
                                    }}
                                  >
                                    {ktab.label}
                                  </button>
                                ))}
                              </div>

                              {/* Toggle keys wrapper */}
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                                {(custTab === 'basic' 
                                  ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '+', '-', '×', '÷', '(', ')', '.', '=']
                                  : custTab === 'fx' 
                                  ? ['x', 'y', 'z', 't', 'u', 'v', 'π', 'e', 'sin', 'cos', 'tan', 'sqrt', 'log', 'ln']
                                  : ['∫', '∬', '∭', '|x|', '^', 'x²', 'y²', 'z²', '≤', '≥', 'dx', 'dy', 'dz', 'dt', 'du', 'dv']
                                ).map((keyVal) => {
                                  const isSelected = quickKeysList.includes(keyVal);
                                  return (
                                    <button
                                      key={'cust-key-' + keyVal}
                                      type="button"
                                      onClick={() => {
                                        if (isSelected) {
                                          setQuickKeysList(quickKeysList.filter(k => k !== keyVal));
                                        } else {
                                          setQuickKeysList([...quickKeysList, keyVal]);
                                        }
                                      }}
                                      style={{
                                        padding: '4px 8px',
                                        fontSize: '11px',
                                        borderRadius: '4px',
                                        border: isSelected ? '1px solid var(--accent-purple)' : '1px solid var(--glass-border)',
                                        background: isSelected ? 'rgba(168, 85, 247, 0.25)' : 'var(--subtle-bg)',
                                        color: isSelected ? '#ffffff' : 'var(--text-primary)',
                                        cursor: 'pointer',
                                        fontWeight: isSelected ? 'bold' : 'normal',
                                        transition: 'all 0.15s'
                                      }}
                                    >
                                      {keyVal}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Customize footer actions */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
                                <button
                                  type="button"
                                  onClick={() => setQuickKeysList(['.', 'x', 'y', 'z', '(', ')', '∫', '∬', '∭', 'dx', 'dy', 'dz'])}
                                  style={{ fontSize: '10px', padding: '4px 8px', background: 'var(--subtle-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', borderRadius: '4px', cursor: 'pointer' }}
                                >
                                  Mặc định
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsCustomizingKeys(false)}
                                  style={{ fontSize: '11px', padding: '5px 12px', background: 'var(--accent-purple)', color: '#ffffff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                  Lưu cấu hình
                                </button>
                              </div>
                            </div>
                          )}

                          {showQuickKeys && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                              {quickKeysList.map((keyItem, idx) => (
                                <button 
                                  key={'fastkey-' + idx} 
                                  className="btn-math-key" 
                                  onClick={() => handleInsertMathSymbol(getInsertValue(keyItem))}
                                  type="button"
                                  style={{ flex: '1 1 calc(20% - 4px)', minWidth: '36px', height: '32px', fontSize: '11px', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.2)', fontWeight: '600' }}
                                >
                                  {keyItem}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                    {/* Expandable Tabbed Virtual Keyboard - Shared by both tabs */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Bàn phím ảo hỗ trợ</span>
                      <button 
                        type="button"
                        onClick={() => setIsKeyboardVisible(!isKeyboardVisible)}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: 0 }}
                      >
                        {isKeyboardVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                        <span style={{ fontSize: '11px', fontWeight: '500' }}>{isKeyboardVisible ? 'Ẩn bớt' : 'Hiện thêm'}</span>
                      </button>
                    </div>

                    {isKeyboardVisible && (
                      <div style={{ marginTop: '4px', background: 'var(--subtle-bg)', padding: '10px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                        {/* Tabbed Keyboard Headers */}
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
                          {[
                            { id: 'basic', label: 'Cơ bản' },
                            { id: 'fx', label: 'Hàm số f(x)' },
                            { id: 'exponents', label: 'Số mũ & T.Phân' }
                          ].map((ktab) => (
                            <button
                              key={ktab.id}
                              type="button"
                              onClick={() => setKeyboardTab(ktab.id)}
                              style={{
                                padding: '4px 8px',
                                fontSize: '11px',
                                borderRadius: '4px',
                                border: 'none',
                                background: keyboardTab === ktab.id ? 'rgba(6, 182, 212, 0.15)' : 'transparent',
                                color: keyboardTab === ktab.id ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontWeight: keyboardTab === ktab.id ? 'bold' : 'normal',
                                transition: 'all 0.2s'
                              }}
                            >
                              {ktab.label}
                            </button>
                          ))}
                        </div>

                        {keyboardTab === 'basic' && (
                          <>
                            <div className="math-keyboard-row">
                              {[
                                { label: '1', insert: '1' },
                                { label: '2', insert: '2' },
                                { label: '3', insert: '3' },
                                { label: '4', insert: '4' },
                                { label: '5', insert: '5' },
                                { label: '6', insert: '6' },
                                { label: '7', insert: '7' },
                                { label: '8', insert: '8' },
                                { label: '9', insert: '9' },
                                { label: '0', insert: '0' }
                              ].map((keyItem, idx) => (
                                <button 
                                  key={'numkey-' + idx} 
                                  className="btn-math-key btn-num-key" 
                                  onClick={() => handleInsertMathSymbol(keyItem.insert)}
                                  type="button"
                                  style={{ fontWeight: 'bold' }}
                                >
                                  {keyItem.label}
                                </button>
                              ))}
                            </div>
                            <div className="math-keyboard-row" style={{ marginTop: '5px' }}>
                              {[
                                { label: '+', insert: '+' },
                                { label: '-', insert: '-' },
                                { label: '×', insert: '*' },
                                { label: '÷', insert: '/' },
                                { label: '(', insert: '(' },
                                { label: ')', insert: ')' },
                                { label: '.', insert: '.' },
                                { label: '=', insert: '=' }
                              ].map((keyItem, idx) => (
                                <button 
                                  key={'opkey-' + idx} 
                                  className="btn-math-key btn-op-key" 
                                  onClick={() => handleInsertMathSymbol(keyItem.insert)}
                                  type="button"
                                  style={{ fontWeight: '500', background: 'rgba(6, 182, 212, 0.05)' }}
                                >
                                  {keyItem.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}

                        {keyboardTab === 'fx' && (
                          <div className="math-keyboard-row">
                            {[
                              { label: 'x', insert: 'x' },
                              { label: 'y', insert: 'y' },
                              { label: 'z', insert: 'z' },
                              { label: 't', insert: 't' },
                              { label: 'u', insert: 'u' },
                              { label: 'v', insert: 'v' },
                              { label: 'π', insert: 'pi' },
                              { label: 'e', insert: 'e' },
                              { label: 'sin', insert: 'sin(' },
                              { label: 'cos', insert: 'cos(' },
                              { label: 'tan', insert: 'tan(' },
                              { label: 'sqrt', insert: 'sqrt(' },
                              { label: 'log', insert: 'log(' },
                              { label: 'ln', insert: 'log(' }
                            ].map((keyItem, idx) => (
                              <button 
                                key={'fxkey-' + idx} 
                                  className="btn-math-key" 
                                onClick={() => handleInsertMathSymbol(keyItem.insert)}
                                type="button"
                              >
                                {keyItem.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {keyboardTab === 'exponents' && (
                          <div className="math-keyboard-row">
                            {[
                              { label: '∫', insert: 'integrate(' },
                              { label: '∬', insert: 'integrate(integrate(' },
                              { label: '∭', insert: 'integrate(integrate(integrate(' },
                              { label: '|x|', insert: 'abs(' },
                              { label: '^', insert: '^' },
                              { label: 'x²', insert: 'x^2' },
                              { label: 'y²', insert: 'y^2' },
                              { label: 'z²', insert: 'z^2' },
                              { label: '≤', insert: '<=' },
                              { label: '≥', insert: '>=' },
                              { label: 'dx', insert: 'dx' },
                              { label: 'dy', insert: 'dy' },
                              { label: 'dz', insert: 'dz' },
                              { label: 'dt', insert: 'dt' },
                              { label: 'du', insert: 'du' },
                              { label: 'dv', insert: 'dv' }
                            ].map((keyItem, idx) => (
                              <button 
                                key={'expkey-' + idx} 
                                className="btn-math-key" 
                                onClick={() => handleInsertMathSymbol(keyItem.insert)}
                                type="button"
                                style={{ flex: keyItem.label.length > 2 ? '1 1 30%' : '1' }}
                              >
                                {keyItem.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {keyboardTab === 'templates' && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div>
                              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', fontWeight: 'bold' }}>Mẫu miền quét (Vẽ hình):</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                {[
                                  { label: 'Hình Cầu (R=2)', value: 'x^2 + y^2 + z^2 <= 4' },
                                  { label: 'Hình Trụ (R=2)', value: 'x^2 + y^2 <= 4' },
                                  { label: 'Hình Nón', value: 'x^2 + y^2 <= z^2' },
                                  { label: 'Paraboloid', value: 'z >= x^2 + y^2' },
                                  { label: 'Vành khăn (2D)', value: '1 <= x^2 + y^2 <= 4' }
                                ].map((tpl, idx) => (
                                  <button
                                    key={'tpl-key-' + idx}
                                    onClick={() => {
                                      setInequality(tpl.value);
                                      setFormulaTab('parser');
                                    }}
                                    type="button"
                                    style={{
                                      fontSize: '11px',
                                      padding: '5px 8px',
                                      borderRadius: '4px',
                                      border: '1px solid var(--glass-border)',
                                      background: 'rgba(168, 85, 247, 0.08)',
                                      color: 'var(--text-primary)',
                                      cursor: 'pointer',
                                      transition: 'all 0.15s'
                                    }}
                                  >
                                    {tpl.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div style={{ borderTop: '1px dashed var(--glass-border)', paddingTop: '8px' }}>
                              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', fontWeight: 'bold' }}>Tính nhanh theo định lý (Nạp số & Tính):</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                {[
                                  { label: 'Định lý Green', key: 'green' },
                                  { label: 'Định lý Gauss', key: 'gauss' },
                                  { label: 'Tích phân Cực (R=2)', key: 'polar' },
                                  { label: 'Tích phân Cầu (R=2)', key: 'spherical' }
                                ].map((thm, idx) => (
                                  <button
                                    key={'thm-key-' + idx}
                                    onClick={() => loadTheoremTemplate(thm.key)}
                                    type="button"
                                    style={{
                                      fontSize: '11px',
                                      padding: '5px 8px',
                                      borderRadius: '4px',
                                      border: '1px solid var(--glass-border)',
                                      background: 'rgba(6, 182, 212, 0.08)',
                                      color: 'var(--accent-cyan)',
                                      borderColor: 'rgba(6, 182, 212, 0.2)',
                                      cursor: 'pointer',
                                      transition: 'all 0.15s',
                                      fontWeight: '600'
                                    }}
                                  >
                                    {thm.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Live Parser Preview & TXĐ Box */}
                    <div className="live-preview-box" style={{
                      marginTop: '12px',
                      padding: '10px 12px',
                      background: 'rgba(6, 182, 212, 0.04)',
                      borderRadius: '8px',
                      border: '1px solid var(--accent-cyan)',
                      boxShadow: '0 0 10px rgba(6, 182, 212, 0.05)'
                    }}>
                      <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-cyan)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Xem trước & Phân tích trực tiếp:</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                        {formulaTab === 'parser' ? (
                          <>
                            <div><strong>Hình dạng:</strong> {liveParams?.name || 'Chưa xác định'}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <strong>LaTeX:</strong> <Latex math={liveParams?.latex || ''} />
                            </div>
                            {(() => {
                              const domain = analyzeDomain(inequality);
                              if (domain && domain.length > 0) {
                                return (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                    <strong>TXĐ:</strong> <Latex math={domain.join(', ')} />
                                  </div>
                                );
                              }
                              return null;
                            })()}
                          </>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <strong>Loại tích phân:</strong> {
                                params.integrationType === 'single' ? 'Tích phân Đơn (1D)' :
                                params.integrationType === 'double' ? 'Tích phân Kép (2D)' :
                                params.integrationType === 'triple' ? 'Tích phân Bội ba (3D)' :
                                params.integrationType === 'line' ? 'Tích phân Đường' : 'Tích phân Mặt'
                              }
                            </div>
                            <div style={{ fontSize: '16px', color: 'var(--accent-cyan)', background: 'var(--subtle-bg)', padding: '10px', borderRadius: '6px', textAlign: 'center', minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Latex math={(() => {
                                const toL = toLatexFormula;
                                if (params.integrationType === 'single') {
                                  return `\\int_{${toL(params.singleXMin)}}^{${toL(params.singleXMax)}} ${toL(params.singleIntegrand)} \\, dx`;
                                } else if (params.integrationType === 'double') {
                                  return `\\int_{${toL(params.xMin)}}^{${toL(params.xMax)}} \\int_{${toL(params.y1)}}^{${toL(params.y2)}} ${toL(params.integrand)} \\, dx\\, dy`;
                                } else if (params.integrationType === 'triple') {
                                  return `\\int_{${toL(params.xMin)}}^{${toL(params.xMax)}} \\int_{${toL(params.y1)}}^{${toL(params.y2)}} \\int_{${toL(params.z1)}}^{${toL(params.z2)}} ${toL(params.integrand)} \\, dx\\, dy\\, dz`;
                                } else if (params.integrationType === 'line') {
                                  if (params.lineType === 'scalar') {
                                    return `\\int_{${toL(params.tMin)}}^{${toL(params.tMax)}} f(${toL(params.lineX)}, ${toL(params.lineY)}, ${toL(params.lineZ)}) \\, ds`;
                                  } else {
                                    return `\\int_{${toL(params.tMin)}}^{${toL(params.tMax)}} \\left( ${toL(params.lineFieldP)} \\, dx + ${toL(params.lineFieldQ)} \\, dy + ${toL(params.lineFieldR)} \\, dz \\right)`;
                                  }
                                } else if (params.integrationType === 'surface') {
                                  if (params.surfType === 'scalar') {
                                    return `\\iint_{D} f(${toL(params.surfX)}, ${toL(params.surfY)}, ${toL(params.surfZ)}) \\, dS`;
                                  } else {
                                    return `\\iint_{D} \\left( ${toL(params.surfFieldP)} \\, dydz + ${toL(params.surfFieldQ)} \\, dzdx + ${toL(params.surfFieldR)} \\, dxdy \\right)`;
                                  }
                                }
                                return '';
                              })()} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {inequality.trim() && !liveParams && (
                      <div className="latex-preview-box" style={{ marginTop: '10px', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '6px', border: '1px dashed var(--glass-border)', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Xem trước LaTeX:</div>
                        <div style={{ fontSize: '15px', color: 'var(--accent-cyan)' }}>
                          <Latex math={(() => {
                            try {
                              let clean = inequality.replace(/\s+/g, '').toLowerCase();
                              clean = clean.replace(/x2/g, 'x^2').replace(/y2/g, 'y^2').replace(/z2/g, 'z^2');
                              clean = clean.replace(/<=/g, '\\le').replace(/>=/g, '\\ge');
                              return clean;
                            } catch (e) {
                              return inequality;
                            }
                          })()} block={false} />
                        </div>
                      </div>
                    )}

                    {/* Interactive calculate & graph button */}
                    <div style={{ marginTop: '12px' }}>
                      <button 
                        className="btn-primary" 
                        onClick={handleParse}
                        style={{
                          width: '100%',
                          padding: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          fontSize: '13px',
                          fontWeight: 'bold',
                          borderRadius: '8px',
                          background: 'linear-gradient(135deg, var(--accent-cyan) 0%, #0891b2 100%)',
                          border: 'none',
                          color: '#000000',
                          cursor: 'pointer',
                          boxShadow: '0 4px 12px rgba(6, 182, 212, 0.2)',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'translateY(-1px)';
                          e.target.style.boxShadow = '0 6px 16px rgba(6, 182, 212, 0.35)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 4px 12px rgba(6, 182, 212, 0.2)';
                        }}
                      >
                        <Play size={16} fill="currentColor" /> Tính toán & Vẽ hình (=)
                      </button>
                    </div>

                    {parseStatus.message && (
                      <div className={`status-box ${parseStatus.success ? 'success' : 'info'}`} style={{ marginTop: '10px' }}>
                        {parseStatus.message}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          }

          if (cardName === 'sliders') {
            return (
              <section 
                key="sliders" 
                className="card glass-card"
                style={{ cursor: 'default' }}
              >
                <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', gap: '3px', marginRight: '4px' }}>
                      <button
                        type="button"
                        title="Di chuyển lên"
                        onClick={(e) => { e.stopPropagation(); moveCard('sliders', 'up'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        type="button"
                        title="Di chuyển xuống"
                        onClick={(e) => { e.stopPropagation(); moveCard('sliders', 'down'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <Sliders size={18} /> Giới hạn miền quét
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8, cursor: 'pointer' }} onClick={() => setIsSlidersCardVisible(!isSlidersCardVisible)}>
                    {isSlidersCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </span>
                </h2>

                {isSlidersCardVisible && (
                  <div style={{ marginTop: '10px' }}>
                    {/* Tab selector for Coordinate System */}
                    <nav className="tab-navigation" style={{ margin: '0 0 16px 0' }}>
                      <button 
                        className={type === 'polar' ? 'active' : ''} 
                        onClick={() => handleTypeChange('polar')}
                      >
                        <Compass size={16} /> Cực (2D)
                      </button>
                      <button 
                        className={type === 'spherical' ? 'active' : ''} 
                        onClick={() => handleTypeChange('spherical')}
                      >
                        <Globe size={16} /> Cầu (3D)
                      </button>
                      <button 
                        className={type === 'cylindrical' ? 'active' : ''} 
                        onClick={() => handleTypeChange('cylindrical')}
                      >
                        <Cylinder size={16} /> Trụ (3D)
                      </button>
                      <button 
                        className={type === 'simplex' ? 'active' : ''} 
                        onClick={() => handleTypeChange('simplex')}
                      >
                        <Calculator size={16} /> Dirichlet
                      </button>
                    </nav>

                    {type !== 'simplex' && type !== 'custom' && (
                      <>
                        {/* Offsets (a, b, c) */}
                        <div className="sliders-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>Vị trí tâm miền xét: O({params.a}, {params.b}, {type !== 'polar' ? params.c : 0})</span>
                          <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }} onClick={() => setIsCenterVisible(!isCenterVisible)}>
                            {isCenterVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                          </span>
                        </div>
                        {isCenterVisible && (
                          <>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Tâm a (X):</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="-10" max="10"
                                  value={params.a} onChange={(e) => handleParamChange('a', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="-5" max="5" step="0.1" 
                                value={params.a} onChange={(e) => handleParamChange('a', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Tâm b (Y):</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="-10" max="10"
                                  value={params.b} onChange={(e) => handleParamChange('b', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="-5" max="5" step="0.1" 
                                value={params.b} onChange={(e) => handleParamChange('b', e.target.value)} 
                              />
                            </div>
                            {type !== 'polar' && (
                              <div className="slider-row">
                                <div className="slider-header">
                                  <label>Tâm c (Z):</label>
                                  <input 
                                    type="number" className="number-input" step="0.1" min="-10" max="10"
                                    value={params.c} onChange={(e) => handleParamChange('c', e.target.value)} 
                                  />
                                </div>
                                <input 
                                  type="range" min="-5" max="5" step="0.1" 
                                  value={params.c} onChange={(e) => handleParamChange('c', e.target.value)} 
                                />
                              </div>
                            )}
                          </>
                        )}

                        <hr className="divider" />

                        {/* Radius Bounds (rMin, rMax) */}
                        <div className="sliders-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>Bán kính r: [{params.rMin} → {params.rMax}]</span>
                          <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }} onClick={() => setIsRadiusVisible(!isRadiusVisible)}>
                            {isRadiusVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                          </span>
                        </div>
                        {isRadiusVisible && (
                          <>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>r Min:</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="0" max="10"
                                  value={params.rMin} onChange={(e) => handleParamChange('rMin', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="10" step="0.1" 
                                value={params.rMin} onChange={(e) => handleParamChange('rMin', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>r Max:</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="0" max="10"
                                  value={params.rMax} onChange={(e) => handleParamChange('rMax', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="10" step="0.1" 
                                value={params.rMax} onChange={(e) => handleParamChange('rMax', e.target.value)} 
                              />
                            </div>
                          </>
                        )}

                        <hr className="divider" />

                        {/* Azimuth angle bounds (phiMin, phiMax) */}
                        <div className="sliders-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>
                            Góc phương vị φ: [{((params.phiMin * Math.PI) / 180).toFixed(2)} rad ({params.phiMin}°) → {((params.phiMax * Math.PI) / 180).toFixed(2)} rad ({params.phiMax}°)]
                          </span>
                          <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }} onClick={() => setIsPhiVisible(!isPhiVisible)}>
                            {isPhiVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                          </span>
                        </div>
                        {isPhiVisible && (
                          <>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>φ Min (°):</label>
                                <input 
                                  type="number" className="number-input" step="5" min="0" max="360"
                                  value={params.phiMin} onChange={(e) => handleParamChange('phiMin', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="360" step="5" 
                                value={params.phiMin} onChange={(e) => handleParamChange('phiMin', e.target.value)} 
                              />
                              <div className="quick-angle-row">
                                {[{ label: '0', val: 0 }, { label: 'π/6', val: 30 }, { label: 'π/4', val: 45 }, { label: 'π/3', val: 60 }, { label: 'π/2', val: 90 }, { label: 'π', val: 180 }, { label: '2π', val: 360 }].map(qa => (
                                  <button key={'phimin-' + qa.label} className="btn-quick-angle" onClick={() => handleParamChange('phiMin', qa.val)}>{qa.label}</button>
                                ))}
                              </div>
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>φ Max (°):</label>
                                <input 
                                  type="number" className="number-input" step="5" min="0" max="360"
                                  value={params.phiMax} onChange={(e) => handleParamChange('phiMax', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="360" step="5" 
                                value={params.phiMax} onChange={(e) => handleParamChange('phiMax', e.target.value)} 
                              />
                              <div className="quick-angle-row">
                                {[{ label: '0', val: 0 }, { label: 'π/6', val: 30 }, { label: 'π/4', val: 45 }, { label: 'π/3', val: 60 }, { label: 'π/2', val: 90 }, { label: 'π', val: 180 }, { label: '2π', val: 360 }].map(qa => (
                                  <button key={'phimax-' + qa.label} className="btn-quick-angle" onClick={() => handleParamChange('phiMax', qa.val)}>{qa.label}</button>
                                ))}
                              </div>
                            </div>
                          </>
                        )}

                        {/* Spherical Zenith angles (thetaMin, thetaMax) */}
                        {type === 'spherical' && (
                          <>
                            <hr className="divider" />
                            <div className="sliders-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>
                                Góc thiên đỉnh θ: [{((params.thetaMin * Math.PI) / 180).toFixed(2)} rad ({params.thetaMin}°) → {((params.thetaMax * Math.PI) / 180).toFixed(2)} rad ({params.thetaMax}°)]
                              </span>
                              <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }} onClick={() => setIsThetaVisible(!isThetaVisible)}>
                                {isThetaVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                              </span>
                            </div>
                            {isThetaVisible && (
                              <>
                                <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                                  <button
                                    type="button"
                                    className={`btn-preset ${params.thetaMax === 180 ? 'active' : ''}`}
                                    onClick={() => handleParamChange('thetaMax', 180)}
                                    style={{ flex: 1, fontSize: '11px', padding: '5px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}
                                  >
                                    Cả quả cầu (θ Max: 180°)
                                  </button>
                                  <button
                                    type="button"
                                    className={`btn-preset ${params.thetaMax === 90 ? 'active' : ''}`}
                                    onClick={() => handleParamChange('thetaMax', 90)}
                                    style={{ flex: 1, fontSize: '11px', padding: '5px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}
                                  >
                                    Nửa quả cầu (θ Max: 90°)
                                  </button>
                                </div>
                                <div className="slider-row">
                                  <div className="slider-header">
                                    <label>θ Min (°):</label>
                                    <input 
                                      type="number" className="number-input" step="5" min="0" max="180"
                                      value={params.thetaMin} onChange={(e) => handleParamChange('thetaMin', e.target.value)} 
                                    />
                                  </div>
                                  <input 
                                    type="range" min="0" max="180" step="5" 
                                    value={params.thetaMin} onChange={(e) => handleParamChange('thetaMin', e.target.value)} 
                                  />
                                  <div className="quick-angle-row">
                                    {[{ label: '0', val: 0 }, { label: 'π/6', val: 30 }, { label: 'π/4', val: 45 }, { label: 'π/3', val: 60 }, { label: 'π/2', val: 90 }, { label: '2π/3', val: 120 }, { label: '5π/6', val: 150 }, { label: 'π', val: 180 }].map(qa => (
                                      <button key={'thetamin-' + qa.label} className="btn-quick-angle" onClick={() => handleParamChange('thetaMin', qa.val)}>{qa.label}</button>
                                    ))}
                                  </div>
                                </div>
                                <div className="slider-row">
                                  <div className="slider-header">
                                    <label>θ Max (°):</label>
                                    <input 
                                      type="number" className="number-input" step="5" min="0" max="180"
                                      value={params.thetaMax} onChange={(e) => handleParamChange('thetaMax', e.target.value)} 
                                    />
                                  </div>
                                  <input 
                                    type="range" min="0" max="180" step="5" 
                                    value={params.thetaMax} onChange={(e) => handleParamChange('thetaMax', e.target.value)} 
                                  />
                                  <div className="quick-angle-row">
                                    {[{ label: '0', val: 0 }, { label: 'π/6', val: 30 }, { label: 'π/4', val: 45 }, { label: 'π/3', val: 60 }, { label: 'π/2', val: 90 }, { label: '2π/3', val: 120 }, { label: '5π/6', val: 150 }, { label: 'π', val: 180 }].map(qa => (
                                      <button key={'thetamax-' + qa.label} className="btn-quick-angle" onClick={() => handleParamChange('thetaMax', qa.val)}>{qa.label}</button>
                                    ))}
                                  </div>
                                </div>
                              </>
                            )}
                          </>
                        )}

                        {/* Cylindrical height bounds (zMin, zMax) */}
                        {type === 'cylindrical' && (
                          <>
                            <hr className="divider" />
                            <div className="sliders-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>Chiều cao z: [{params.zMin} → {params.zMax}]</span>
                              <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }} onClick={() => setIsZVisible(!isZVisible)}>
                                {isZVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                              </span>
                            </div>
                            {isZVisible && (
                              <>
                                <div className="slider-row">
                                  <div className="slider-header">
                                    <label>z Min:</label>
                                    <input 
                                      type="number" className="number-input" step="0.1" min="-10" max="10"
                                      value={params.zMin} onChange={(e) => handleParamChange('zMin', e.target.value)} 
                                    />
                                  </div>
                                  <input 
                                    type="range" min="-3" max="3" step="0.1" 
                                    value={params.zMin} onChange={(e) => handleParamChange('zMin', e.target.value)} 
                                  />
                                </div>
                                <div className="slider-row">
                                  <div className="slider-header">
                                    <label>z Max:</label>
                                    <input 
                                      type="number" className="number-input" step="0.1" min="-10" max="10"
                                      value={params.zMax} onChange={(e) => handleParamChange('zMax', e.target.value)} 
                                    />
                                  </div>
                                  <input 
                                    type="range" min="-3" max="3" step="0.1" 
                                    value={params.zMax} onChange={(e) => handleParamChange('zMax', e.target.value)} 
                                  />
                                </div>
                              </>
                            )}
                          </>
                        )}
                      </>
                    )}

                    {type === 'simplex' && (
                      <>
                        {/* Dirichlet Simplex Sliders */}
                        <div className="sliders-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>Mặt phẳng chắn & Đa thức tích phân</span>
                          <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }} onClick={() => setIsDirichletParamsVisible(!isDirichletParamsVisible)}>
                            {isDirichletParamsVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                          </span>
                        </div>
                        {isDirichletParamsVisible && (
                          <>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Hệ số a:</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="0.1" max="10"
                                  value={params.simplexA || 1} onChange={(e) => handleParamChange('simplexA', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0.5" max="3" step="0.1" 
                                value={params.simplexA || 1} onChange={(e) => handleParamChange('simplexA', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Hệ số b:</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="0.1" max="10"
                                  value={params.simplexB || 1} onChange={(e) => handleParamChange('simplexB', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0.5" max="3" step="0.1" 
                                value={params.simplexB || 1} onChange={(e) => handleParamChange('simplexB', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Hệ số c:</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="0.1" max="10"
                                  value={params.simplexC || 1} onChange={(e) => handleParamChange('simplexC', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0.5" max="3" step="0.1" 
                                value={params.simplexC || 1} onChange={(e) => handleParamChange('simplexC', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Giới hạn d:</label>
                                <input 
                                  type="number" className="number-input" step="0.1" min="0.1" max="10"
                                  value={params.simplexD || 1} onChange={(e) => handleParamChange('simplexD', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="1" max="5" step="0.1" 
                                value={params.simplexD || 1} onChange={(e) => handleParamChange('simplexD', e.target.value)} 
                              />
                            </div>

                            <hr className="divider" />

                            <div className="sliders-section-title">Đa thức tích phân: xᵐ · yⁿ · zᵖ</div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Số mũ m (x):</label>
                                <input 
                                  type="number" className="number-input" step="1" min="0" max="10"
                                  value={params.m || 0} onChange={(e) => handleParamChange('m', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="5" step="1" 
                                value={params.m || 0} onChange={(e) => handleParamChange('m', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Số mũ n (y):</label>
                                <input 
                                  type="number" className="number-input" step="1" min="0" max="10"
                                  value={params.n || 0} onChange={(e) => handleParamChange('n', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="5" step="1" 
                                value={params.n || 0} onChange={(e) => handleParamChange('n', e.target.value)} 
                              />
                            </div>
                            <div className="slider-row">
                              <div className="slider-header">
                                <label>Số mũ p (z):</label>
                                <input 
                                  type="number" className="number-input" step="1" min="0" max="10"
                                  value={params.p || 0} onChange={(e) => handleParamChange('p', e.target.value)} 
                                />
                              </div>
                              <input 
                                type="range" min="0" max="5" step="1" 
                                value={params.p || 0} onChange={(e) => handleParamChange('p', e.target.value)} 
                              />
                            </div>
                          </>
                        )}
                      </>
                    )}

                    {type === 'custom' && (
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center', margin: '10px 0' }}>
                        Toàn bộ cấu hình tích phân tự chọn được quản lý trực tiếp trong "Công thức & Tích phân" ở trên.
                      </p>
                    )}
                  </div>
                )}
              </section>
            );
          }

          if (cardName === 'calculations') {
            return (
              <section 
                key="calculations" 
                className="card glass-card calculations-card"
                style={{ cursor: 'default' }}
              >
                <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', gap: '3px', marginRight: '4px' }}>
                      <button
                        type="button"
                        title="Di chuyển lên"
                        onClick={(e) => { e.stopPropagation(); moveCard('calculations', 'up'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        type="button"
                        title="Di chuyển xuống"
                        onClick={(e) => { e.stopPropagation(); moveCard('calculations', 'down'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <Calculator size={18} /> Tính toán & Kết quả
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8, cursor: 'pointer' }} onClick={() => setIsCalcsCardVisible(!isCalcsCardVisible)}>
                    {isCalcsCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </span>
                </h2>
                
                {isCalcsCardVisible && (
                  <div style={{ marginTop: '10px' }}>
                    <div className="formula-display">
                      <div className="math-label">Hệ thức Jacobi & Tích phân chuyển đổi:</div>
                      
                      {type === 'polar' && (
                        <div className="integral-latex-unified" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Jacobi (Hệ tọa độ cực lệch tâm):</span>
                            <span className="jacobi-formula" style={{ margin: 0 }}><Latex math={`J = r \\quad \\text{với } x = ${params.a !== 0 ? params.a + ' + ' : ''}r\\cos\\varphi, y = ${params.b !== 0 ? params.b + ' + ' : ''}r\\sin\\varphi`} /></span>
                          </div>
                          <div className="integral-latex" style={{ display: 'flex', justifyContent: 'center', padding: '12px 0', background: 'rgba(255,255,255,0.01)', borderRadius: '6px' }}>
                            <Latex math={`S = \\iint_D dx\\,dy = \\int_{${formatFractionAndDecimal((params.phiMin * Math.PI)/180, true)}}^{${formatFractionAndDecimal((params.phiMax * Math.PI)/180, true)}} \\! d\\varphi \\int_{${params.rMin}}^{${params.rMax}} \\! r \\, dr`} block={true} />
                          </div>
                        </div>
                      )}

                      {type === 'cylindrical' && (
                        <div className="integral-latex-unified" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Jacobi (Hệ tọa độ trụ lệch tâm):</span>
                            <span className="jacobi-formula" style={{ margin: 0 }}><Latex math={`J = r \\quad \\text{với } x = ${params.a !== 0 ? params.a + ' + ' : ''}r\\cos\\varphi, y = ${params.b !== 0 ? params.b + ' + ' : ''}r\\sin\\varphi, z = ${params.c !== 0 ? params.c + ' + ' : ''}z`} /></span>
                          </div>
                          <div className="integral-latex" style={{ display: 'flex', justifyContent: 'center', padding: '12px 0', background: 'rgba(255,255,255,0.01)', borderRadius: '6px' }}>
                            <Latex math={`V = \\iiint_V dx\\,dy\\,dz = \\int_{${formatFractionAndDecimal((params.phiMin * Math.PI)/180, true)}}^{${formatFractionAndDecimal((params.phiMax * Math.PI)/180, true)}} \\! d\\varphi \\int_{${params.rMin}}^{${params.rMax}} \\! r \\, dr \\int_{${params.zMin}}^{${params.zMax}} \\! dz`} block={true} />
                          </div>
                        </div>
                      )}

                      {type === 'spherical' && (
                        <div className="integral-latex-unified" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Jacobi (Hệ tọa độ cầu lệch tâm):</span>
                            <span className="jacobi-formula" style={{ margin: 0 }}><Latex math={`J = r^2 \\sin\\theta \\quad \\text{với } x = ${params.a !== 0 ? params.a + ' + ' : ''}r\\sin\\theta\\cos\\varphi, y = ${params.b !== 0 ? params.b + ' + ' : ''}r\\sin\\theta\\sin\\varphi, z = ${params.c !== 0 ? params.c + ' + ' : ''}r\\cos\\theta`} /></span>
                          </div>
                          <div className="integral-latex" style={{ display: 'flex', justifyContent: 'center', padding: '12px 0', background: 'rgba(255,255,255,0.01)', borderRadius: '6px' }}>
                            <Latex math={`V = \\iiint_V dx\\,dy\\,dz = \\int_{${formatFractionAndDecimal((params.phiMin * Math.PI)/180, true)}}^{${formatFractionAndDecimal((params.phiMax * Math.PI)/180, true)}} \\! d\\varphi \\int_{${formatFractionAndDecimal((params.thetaMin * Math.PI)/180, true)}}^{${formatFractionAndDecimal((params.thetaMax * Math.PI)/180, true)}} \\! d\\theta \\int_{${params.rMin}}^{${params.rMax}} \\! r^2 \\sin\\theta \\, dr`} block={true} />
                          </div>
                        </div>
                      )}

                      {type === 'simplex' && (
                        <div className="integral-latex-unified" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Phương pháp:</span>
                            <span className="jacobi-formula" style={{ margin: 0, background: 'rgba(234, 179, 8, 0.08)', color: 'var(--accent-yellow)' }}><Latex math="\\text{Công thức Dirichlet}" /></span>
                          </div>
                          <div className="integral-latex" style={{ display: 'flex', justifyContent: 'center', padding: '12px 0', background: 'rgba(255,255,255,0.01)', borderRadius: '6px' }}>
                            <Latex math={`I = \\iiint_V x^{${params.m || 0}} y^{${params.n || 0}} z^{${params.p || 0}} \\, dx \\, dy \\, dz`} block={true} />
                          </div>
                          <div style={{ marginTop: '2px', fontSize: '11px', opacity: 0.8, textAlign: 'center' }}>
                            <Latex math={`V: x\\ge 0, y\\ge 0, z\\ge 0, ${params.simplexA || 1}x + ${params.simplexB || 0.8}y + ${params.simplexC || 1}z \\le ${params.simplexD || 2.6}`} />
                          </div>
                        </div>
                      )}

                      {type === 'custom' && (
                        <div className="integral-latex-unified" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Biểu thức:</span>
                            <span className="jacobi-formula" style={{ margin: 0 }}><Latex math={(() => {
                              const iType = params.integrationType || 'double';
                              if (iType === 'single') return `\\int_{a}^{b} f(x)\\,dx \\quad \\text{với } f(x) = ${params.singleIntegrand || 'sin(x)'}`;
                              if (iType === 'double') return `\\iint_D f(x,y)\\,dx\\,dy \\quad \\text{với } f(x,y) = ${params.integrand || '1'}`;
                              if (iType === 'triple') return `\\iiint_V f(x,y,z)\\,dx\\,dy\\,dz \\quad \\text{với } f(x,y,z) = ${params.integrand || '1'}`;
                              if (iType === 'line') return params.lineType === 'vector' 
                                ? `\\int_C \\mathbf{F}\\cdot d\\mathbf{r} \\quad \\text{với } \\mathbf{F} = (${params.lineFieldP || '-y'}, ${params.lineFieldQ || 'x'}, ${params.lineFieldR || '0'})`
                                : `\\int_C f\\,ds \\quad \\text{chiều dài đường cong}`;
                              return params.surfType === 'vector'
                                ? `\\iint_S \\mathbf{F}\\cdot d\\mathbf{S} \\quad \\text{với } \\mathbf{F} = (${params.surfFieldP || '0'}, ${params.surfFieldQ || '0'}, ${params.surfFieldR || '1'})`
                                : `\\iint_S f\\,dS \\quad \\text{diện tích mặt cong}`;
                            })()} /></span>
                          </div>
                          <div className="integral-latex" style={{ display: 'flex', justifyContent: 'center', padding: '12px 0', background: 'rgba(255,255,255,0.01)', borderRadius: '6px' }}>
                            <Latex math={(() => {
                              const iType = params.integrationType || 'double';
                              if (iType === 'single') return `\\int_{${params.singleXMin || '0'}}^{${params.singleXMax || 'pi'}} \\! f(x)\\,dx`;
                              if (iType === 'double') return `\\int_{${params.xMin || '-2'}}^{${params.xMax || '2'}} \\int_{${params.y1 || '0'}}^{${params.y2 || '1'}} \\! f(x,y)\\,dx\\,dy`;
                              if (iType === 'triple') return `\\int_{${params.xMin || '-2'}}^{${params.xMax || '2'}} \\int_{${params.y1 || '0'}}^{${params.y2 || '1'}} \\int_{${params.z1 || '0'}}^{${params.z2 || '1'}} \\! f(x,y,z)\\,dx\\,dy\\,dz`;
                              if (iType === 'line') return `\\int_{${params.tMin || '0'}}^{${params.tMax || '2*pi'}} \\! (${params.lineType === 'vector' ? 'P x\' + Q y\' + R z\'' : '\\|\\mathbf{r}\'(t)\\|'})\\,dt`;
                              return `\\int_{${params.uMin || '0'}}^{${params.uMax || '2'}} \\int_{${params.vMin || '0'}}^{${params.vMax || '2*pi'}} \\! (\\text{tích phân mặt})\\,du\\,dv`;
                            })()} block={true} />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="calc-result-box">
                      <div className="result-metric">{calcInfo.metric} =</div>
                      <div className="result-value" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {(() => {
                          const decimalValue = parseFloat(calcInfo.value);
                          const isPiVolume = type === 'polar' || type === 'cylindrical' || type === 'spherical';
                          const fractionLatex = formatFractionAndDecimal(decimalValue, isPiVolume);
                          return (
                            <>
                              <Latex math={fractionLatex} />
                              <span style={{ fontSize: '12px', opacity: 0.7, fontWeight: 'normal' }}>({decimalValue.toFixed(4)})</span>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          }

          if (cardName === 'dirichlet') {
            return (
              <section 
                key="dirichlet" 
                className="card glass-card dirichlet-card" 
                style={{ borderLeftColor: colors.simplex, cursor: 'default' }}
              >
                <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', gap: '3px', marginRight: '4px' }}>
                      <button
                        type="button"
                        title="Di chuyển lên"
                        onClick={(e) => { e.stopPropagation(); moveCard('dirichlet', 'up'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        type="button"
                        title="Di chuyển xuống"
                        onClick={(e) => { e.stopPropagation(); moveCard('dirichlet', 'down'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <Calculator size={18} style={{ color: colors.simplex }} /> Tích phân Dirichlet
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8, cursor: 'pointer' }} onClick={() => setIsDirichletCardVisible(!isDirichletCardVisible)}>
                    {isDirichletCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </span>
                </h2>
                
                {isDirichletCardVisible && (
                  <div style={{ marginTop: '10px' }}>
                    <div className="dirichlet-formula-item">
                      <div className="formula-desc">
                        <strong>Dạng 1:</strong> Miền tứ diện giới hạn phẳng đơn vị:
                        <div className="formula-condition">
                          <Latex math={`V: x \\ge 0, y \\ge 0, z \\ge 0, x + y + z \\le 1`} />
                        </div>
                      </div>
                      <div className="formula-math-box" style={{ borderLeftColor: colors.simplex, color: colors.simplex }}>
                        <Latex math={`I = \\iiint_V x^{${params.m || 0}} y^{${params.n || 0}} z^{${params.p || 0}} \\, dx \\, dy \\, dz = \\frac{${params.m || 0}! \\cdot ${params.n || 0}! \\cdot ${params.p || 0}!}{(${params.m || 0} + ${params.n || 0} + ${params.p || 0} + 3)!}`} block={true} />
                      </div>
                    </div>
                    
                    <div className="dirichlet-formula-item" style={{ marginTop: '12px' }}>
                      <div className="formula-desc">
                        <strong>Dạng 2:</strong> Miền tứ diện giới hạn phẳng tổng quát:
                        <div className="formula-condition">
                          <Latex math={`V: x \\ge 0, y \\ge 0, z \\ge 0, ${params.simplexA || 1}x + ${params.simplexB || 0.8}y + ${params.simplexC || 1}z \\le ${params.simplexD || 2.6}`} />
                        </div>
                      </div>
                      <div className="formula-math-box" style={{ fontSize: '11px', borderLeftColor: colors.simplex, color: colors.simplex }}>
                        <Latex math={`I = \\iiint_V x^{${params.m || 0}} y^{${params.n || 0}} z^{${params.p || 0}} \\, dx \\, dy \\, dz = \\frac{${params.m || 0}! \\cdot ${params.n || 0}! \\cdot ${params.p || 0}! \\cdot (${params.simplexD || 2.6})^{${params.m || 0} + ${params.n || 0} + ${params.p || 0} + 3}}{(${params.simplexA || 1})^{${params.m || 0} + 1} (${params.simplexB || 0.8})^{${params.n || 0} + 1} (${params.simplexC || 1})^{${params.p || 0} + 1} (${params.m || 0} + ${params.n || 0} + ${params.p || 0} + 3)!}`} block={true} />
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          }

          if (cardName === 'history') {
            return (
              <section 
                key="history" 
                className="card glass-card history-card" 
                style={{ borderLeftColor: 'var(--accent-purple)', cursor: 'default' }}
              >
                <div className="history-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'inline-flex', gap: '3px', marginRight: '4px' }}>
                      <button
                        type="button"
                        title="Di chuyển lên"
                        onClick={(e) => { e.stopPropagation(); moveCard('history', 'up'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        type="button"
                        title="Di chuyển xuống"
                        onClick={(e) => { e.stopPropagation(); moveCard('history', 'down'); }}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={() => setIsHistoryVisible(!isHistoryVisible)}>
                      <History size={18} /> Lịch sử cấu hình
                      <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
                        {isHistoryVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </span>
                    </span>
                  </h2>
                  <div className="history-actions" style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn-icon" title="Lưu cấu hình hiện tại" onClick={openSaveModal}>
                      <Save size={14} /> Lưu
                    </button>
                    <button className="btn-icon danger" title="Xóa toàn bộ lịch sử" onClick={handleClearHistory} disabled={history.length === 0}>
                      <Trash2 size={14} /> Xóa hết
                    </button>
                  </div>
                </div>

                {isHistoryVisible && (
                  <div style={{ marginTop: '12px' }}>
                    {history.length === 0 ? (
                      <p className="no-history" style={{ margin: '5px 0 0', opacity: 0.6 }}>Chưa lưu cấu hình nào.</p>
                    ) : (
                      <div className="history-list" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                        {history.map((item) => (
                          <div 
                            key={item.id} 
                            className="history-item"
                            onClick={() => handleLoadHistory(item)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '6px', cursor: 'pointer' }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden', flex: 1, paddingRight: '10px' }}>
                              <span className="history-name" style={{ fontWeight: '500', fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
                              {item.inequality && (
                                <span style={{ fontSize: '10px', opacity: 0.6, fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {item.inequality}
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span className={`history-badge ${item.type}`} style={{ fontSize: '9px', padding: '2px 5px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 'bold', backgroundColor: item.type === 'polar' ? colors.polar + '25' : item.type === 'cylindrical' ? colors.cylindrical + '25' : item.type === 'spherical' ? colors.spherical + '25' : item.type === 'simplex' ? colors.simplex + '25' : colors.custom + '25', color: item.type === 'polar' ? colors.polar : item.type === 'cylindrical' ? colors.cylindrical : item.type === 'spherical' ? colors.spherical : item.type === 'simplex' ? colors.simplex : colors.custom }}>
                                {item.type === 'polar' ? 'Cực' : item.type === 'cylindrical' ? 'Trụ' : item.type === 'spherical' ? 'Cầu' : item.type === 'simplex' ? 'Dirichlet' : 'Tự chọn'}
                              </span>
                              <button 
                                className="btn-delete-item" 
                                title="Xóa cấu hình này" 
                                onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                                style={{ background: 'none', border: 'none', color: '#ef4444', padding: '2px', cursor: 'pointer', opacity: 0.7, display: 'flex', alignItems: 'center' }}
                                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                                onMouseLeave={(e) => e.currentTarget.style.opacity = 0.7}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          }
          return null;
        })}
      </aside>

      {/* Main 3D Viewport */}
      <main className="main-viewport">
        {isSidebarCollapsed && (
          <button
            onClick={() => setIsSidebarCollapsed(false)}
            title="Hiện bảng điều khiển bên trái"
            className="theme-toggle-btn"
            style={{
              position: 'absolute',
              left: '20px',
              top: '20px',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--panel-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              zIndex: 110,
              boxShadow: 'var(--shadow-lg)',
              transition: 'all 0.3s'
            }}
          >
            <Menu size={18} />
          </button>
        )}
        <Visualizer3D 
          type={type} 
          setType={setType}
          params={params} 
          zoom={zoom} 
          setZoom={setZoom}
          isLocked={isLocked} 
          setIsLocked={setIsLocked}
          theme={theme} 
          colors={colors} 
          toggleTheme={toggleTheme} 
          meshDivisions={meshDivisions} 
          unitSpacing={unitSpacing}
          setUnitSpacing={setUnitSpacing}
          renderMode={renderMode}
          setRenderMode={setRenderMode}
          particleCount={particleCount}
          setParticleCount={setParticleCount}
          shortcutMap={shortcutMap}
        />
        
        {/* Bottom-left vertical premium stack (Zoom vertical slider + Coordinates Cycle + Lock + Reset) without labels */}
        <div 
          className="bottom-left-stack"
          style={{
            padding: isBottomLeftCollapsed ? '8px 6px' : '12px 10px',
            width: isBottomLeftCollapsed ? '40px' : '46px',
          }}
        >
          {isBottomLeftCollapsed ? (
            <>
              {/* Expand Button (Con mắt) */}
              <button
                onClick={() => setIsBottomLeftCollapsed(false)}
                title="Mở rộng phím tắt"
                style={{
                  width: '28px',
                  height: '28px',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  background: 'var(--color-picker-bg-active)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                <Eye size={14} />
              </button>

              {/* Lock View Button (Hiển thị ngay cả khi ẩn) */}
              <button 
                onClick={() => setIsLocked(!isLocked)}
                title={isLocked ? "Mở khóa góc nhìn" : "Cố định góc nhìn"}
                style={{
                  width: '28px',
                  height: '28px',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  background: isLocked ? 'var(--accent-red)' : 'var(--color-picker-bg-active)',
                  border: isLocked ? '1px solid var(--accent-red)' : '1px solid var(--glass-border)',
                  color: isLocked ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
              </button>
            </>
          ) : (
            <>
              {/* Zoom Slider without text label */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
                <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)', fontWeight: 'bold', fontFamily: 'monospace' }}>
                    {zoom.toFixed(1)}x
                  </span>
                  <button
                    onClick={() => setIsBottomLeftCollapsed(true)}
                    title="Thu nhỏ"
                    style={{ background: 'none', border: 'none', padding: '0', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <EyeOff size={11} />
                  </button>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="2.5" 
                  step="0.1" 
                  value={zoom} 
                  onChange={(e) => setZoom(parseFloat(e.target.value))} 
                  style={{ 
                    writingMode: 'bt-lr',
                    WebkitAppearance: 'slider-vertical',
                    width: '6px',
                    height: '70px',
                    padding: '0',
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '3px',
                    outline: 'none'
                  }} 
                />
              </div>

              <div style={{ width: '100%', height: '1px', background: 'var(--glass-border)', margin: '4px 0' }} />

              {/* Cycle Coordinates Button */}
              <button 
                onClick={() => {
                  const nextTypeMap = {
                    polar: 'spherical',
                    spherical: 'cylindrical',
                    cylindrical: 'simplex',
                    simplex: 'polar'
                  };
                  handleTypeChange(nextTypeMap[type]);
                }}
                title={`Hệ tọa độ (Đang chọn: ${type === 'polar' ? 'Cực' : type === 'spherical' ? 'Cầu' : type === 'cylindrical' ? 'Trụ' : 'Dirichlet'}). Click để đổi.`}
                style={{
                  width: '28px',
                  height: '28px',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  background: 'var(--accent-cyan)',
                  border: '1px solid var(--accent-cyan)',
                  color: theme === 'dark' ? '#000' : '#fff',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {type === 'polar' ? <Compass size={14} /> : type === 'spherical' ? <Globe size={14} /> : type === 'cylindrical' ? <Cylinder size={14} /> : <Calculator size={14} />}
              </button>

              {/* Lock View Button */}
              <button 
                onClick={() => setIsLocked(!isLocked)}
                title={isLocked ? "Mở khóa góc nhìn" : "Cố định góc nhìn"}
                style={{
                  width: '28px',
                  height: '28px',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  background: isLocked ? 'var(--accent-red)' : 'var(--color-picker-bg-active)',
                  border: isLocked ? '1px solid var(--accent-red)' : '1px solid var(--glass-border)',
                  color: isLocked ? '#fff' : 'var(--text-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
              </button>

              {/* Reset Mode/Parameters Button (Mũi tên quay vòng dưới nút khóa) */}
              <button 
                onClick={() => {
                  setParams(defaultParams[type]);
                  setZoom(1);
                }}
                title="Khôi phục chế độ & thông số mặc định"
                style={{
                  width: '28px',
                  height: '28px',
                  padding: '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  background: 'var(--color-picker-bg-active)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <RotateCw size={14} />
              </button>
            </>
          )}
        </div>

        {/* Comparison Table (Top-Left Parallel Table) */}
        <div className="comparison-overlay" style={{ left: isSidebarCollapsed ? '70px' : '20px', width: isComparisonCollapsed ? '160px' : '280px', transition: 'all 0.3s ease-in-out', zIndex: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isComparisonCollapsed ? '0' : '8px' }}>
            <div className="legend-title" style={{ margin: 0 }}>So sánh hệ tọa độ</div>
            <button 
              className="btn-icon" 
              onClick={() => setIsComparisonCollapsed(!isComparisonCollapsed)}
              title={isComparisonCollapsed ? "Mở rộng bảng so sánh" : "Thu nhỏ bảng so sánh"}
              style={{ padding: '2px 4px', display: 'flex', alignItems: 'center', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              {isComparisonCollapsed ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
          </div>
          {!isComparisonCollapsed && (
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>{type === 'simplex' ? 'Miền Simplex V' : 'Descartes (x, y, z)'}</th>
                  <th>
                    {type === 'polar' ? 'Tọa độ Cực (r, φ)' : type === 'cylindrical' ? 'Tọa độ Trụ (r, φ, z)' : type === 'spherical' ? 'Tọa độ Cầu (r, θ, φ)' : 'Tham số Dirichlet'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {type !== 'simplex' ? (
                  <>
                    <tr>
                      <td className="math-cell" style={{ color: type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : colors.spherical }}>{`x = ${params.a !== 0 ? params.a + ' + ' : ''}r·${type === 'spherical' ? 'sin(θ)·' : ''}cos(φ)`}</td>
                      <td className="val-cell">{`r ∈ [${params.rMin}, ${params.rMax}]`}</td>
                    </tr>
                    <tr>
                      <td className="math-cell" style={{ color: type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : colors.spherical }}>{`y = ${params.b !== 0 ? params.b + ' + ' : ''}r·${type === 'spherical' ? 'sin(θ)·' : ''}sin(φ)`}</td>
                      <td className="val-cell">{`φ ∈ [${params.phiMin}°, ${params.phiMax}°]`}</td>
                    </tr>
                    {type === 'cylindrical' && (
                      <tr>
                        <td className="math-cell" style={{ color: colors.cylindrical }}>z = z</td>
                        <td className="val-cell">{`z ∈ [${params.zMin}, ${params.zMax}]`}</td>
                      </tr>
                    )}
                    {type === 'spherical' && (
                      <tr>
                        <td className="math-cell" style={{ color: colors.spherical }}>{`z = ${params.c !== 0 ? params.c + ' + ' : ''}r·cos(θ)`}</td>
                        <td className="val-cell">{`θ ∈ [${params.thetaMin}°, ${params.thetaMax}°]`}</td>
                      </tr>
                    )}
                  </>
                ) : (
                  <>
                    <tr>
                      <td className="math-cell" style={{ color: colors.simplex }}>x ≥ 0, y ≥ 0, z ≥ 0</td>
                      <td className="val-cell">{`Số mũ x: m = ${params.m || 0}`}</td>
                    </tr>
                    <tr>
                      <td className="math-cell" style={{ color: colors.simplex }}>{`(${params.simplexA || 1})x + (${params.simplexB || 0.8})y + (${params.simplexC || 1})z ≤ ${params.simplexD || 2.6}`}</td>
                      <td className="val-cell">{`Số mũ y: n = ${params.n || 0}`}</td>
                    </tr>
                    <tr>
                      <td className="math-cell" style={{ color: colors.simplex }}>{`Giao điểm Ox: x = ${(params.simplexD / (params.simplexA || 1)).toFixed(1)}`}</td>
                      <td className="val-cell">{`Số mũ z: p = ${params.p || 0}`}</td>
                    </tr>
                    <tr>
                      <td className="math-cell" style={{ color: colors.simplex }}>{`Giao điểm Oy: y = ${(params.simplexD / (params.simplexB || 0.8)).toFixed(1)}`}</td>
                      <td className="val-cell">{`Hệ số a,b,c: ${params.simplexA || 1}, ${params.simplexB || 0.8}, ${params.simplexC || 1}`}</td>
                    </tr>
                    <tr>
                      <td className="math-cell" style={{ color: colors.simplex }}>{`Giao điểm Oz: z = ${(params.simplexD / (params.simplexC || 1)).toFixed(1)}`}</td>
                      <td className="val-cell">{`Giới hạn d = ${params.simplexD || 2.6}`}</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Help & Axis Legend Overlays with settings button */}
        <div className="legend-overlay" style={{ width: isLegendCollapsed ? '160px' : '220px', transition: 'all 0.3s ease-in-out', zIndex: 110 }}>
          <div className="legend-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isLegendCollapsed ? '0' : '8px' }}>
            <div className="legend-title" style={{ marginBottom: 0 }}>Chú giải hệ trục</div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {!isLegendCollapsed && (
                <button 
                  className="btn-icon" 
                  onClick={() => setIsColorModalOpen(true)} 
                  title="Tùy chỉnh màu sắc chú giải"
                  style={{ padding: '2px 6px', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px' }}
                >
                  <Sliders size={12} />
                  <span>Màu</span>
                </button>
              )}
              <button 
                className="btn-icon" 
                onClick={() => setIsLegendCollapsed(!isLegendCollapsed)}
                title={isLegendCollapsed ? "Hiện chú giải" : "Ẩn chú giải"}
                style={{ padding: '2px 4px', display: 'flex', alignItems: 'center', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                {isLegendCollapsed ? <Eye size={12} /> : <EyeOff size={12} />}
              </button>
            </div>
          </div>
          {!isLegendCollapsed && (
            <>
              <div className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: colors.xAxis }}></span>
                <span>Trục X (Descartes)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: colors.yAxis }}></span>
                <span>Trục Y (Descartes)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: colors.zAxis }}></span>
                <span>Trục Z (Descartes)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : type === 'spherical' ? colors.spherical : colors.simplex }}></span>
                <span>Miền quét ({type === 'polar' ? 'Cực' : type === 'cylindrical' ? 'Trụ' : type === 'spherical' ? 'Cầu' : 'Dirichlet'})</span>
              </div>
              {type !== 'simplex' && (
                <>
                  <div className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: '#fbbf24' }}></span>
                    <span>Bán kính r (Chỉ hướng)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: colors.phiMaxColor }}></span>
                    <span>Góc phương vị φ</span>
                  </div>
                </>
              )}
              {type === 'spherical' && (
                <div className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: colors.thetaMinColor }}></span>
                  <span>Góc thiên đỉnh θ</span>
                </div>
              )}
              {type === 'cylindrical' && (
                <div className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: colors.zMaxColor }}></span>
                  <span>Chiều cao z</span>
                </div>
              )}
              {params.rMin > 0 && type !== 'simplex' && (
                <div className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: colors.innerCore }}></span>
                  <span>Vùng khoét (r &lt; rMin)</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="instruction-overlay" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', pointerEvents: 'auto' }}>
          <button
            onClick={() => setIsInstructionCollapsed(!isInstructionCollapsed)}
            title={isInstructionCollapsed ? "Hiện hướng dẫn thao tác chi tiết" : "Thu gọn chỉ hiện trạng thái"}
            style={{
              background: 'none',
              border: 'none',
              padding: '0',
              cursor: 'pointer',
              color: 'var(--accent-cyan)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.2s',
              opacity: 0.95
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <HelpCircle size={15} />
          </button>
          
          <span style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 'bold', backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
            Hệ tọa độ: {type === 'polar' ? 'Cực (2D)' : type === 'cylindrical' ? 'Trụ (3D)' : type === 'spherical' ? 'Cầu (3D)' : 'Dirichlet Simplex'}
          </span>
          <span style={{ fontSize: '9px', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 'bold', backgroundColor: 'var(--accent-cyan-glow, rgba(6, 182, 212, 0.15))', color: 'var(--accent-cyan)', border: '1px solid var(--accent-cyan)' }}>
            Chế độ: {renderMode === 'solid' ? 'Khối đặc' : renderMode === 'wireframe' ? 'Khung dây' : 'Dạng hạt'}
          </span>

          {!isInstructionCollapsed && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', opacity: 0.85, fontSize: '11px' }}>
              <span>{isLocked ? "Góc nhìn đang khóa. Bấm nút khóa để mở xoay tự do." : "Trượt chuột để xoay. Cuộn chuột hoặc dùng thanh trượt zoom để phóng to/thu nhỏ."}</span>
            </span>
          )}

          <button
            onClick={() => setShowShortcuts(!showShortcuts)}
            title={showShortcuts ? "Ẩn danh sách phím tắt" : "Hiện danh sách phím tắt nhanh (X, Y, Z, C, M, G, S, W, P, L, 1-4)"}
            style={{
              background: showShortcuts ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.08)',
              border: '1px solid ' + (showShortcuts ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)'),
              padding: '2px 6px',
              borderRadius: '4px',
              cursor: 'pointer',
              color: showShortcuts ? '#000' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              transition: 'all 0.2s',
              fontSize: '10px',
              fontWeight: 'bold',
              pointerEvents: 'auto'
            }}
          >
            <Keyboard size={13} />
            <span>Phím tắt</span>
          </button>
        </div>

        {showShortcuts && (
          <div 
            className="shortcuts-hud glass-card"
            style={{
              position: 'absolute',
              bottom: '70px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 100,
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(10, 11, 16, 0.95)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
              width: '340px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              pointerEvents: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '6px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '12px', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Keyboard size={14} /> Phím tắt thao tác nhanh
              </span>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  onClick={() => setIsShortcutModalOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-cyan)',
                    fontSize: '10px',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    padding: '2px 4px',
                    fontWeight: 'bold'
                  }}
                  title="Cài đặt phím tắt tự chọn"
                >
                  Tùy chỉnh
                </button>
                <button 
                  onClick={() => setShowShortcuts(false)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 0 }}
                >
                  <X size={12} />
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 12px', fontSize: '11px', color: '#fff', maxHeight: '240px', overflowY: 'auto', paddingRight: '4px' }}>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: '#ef4444' }}>{(shortcutMap.toggleX || 'X').toUpperCase()}</span>
              <span>Bật/Tắt Trục X</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: '#22c55e' }}>{(shortcutMap.toggleY || 'Y').toUpperCase()}</span>
              <span>Bật/Tắt Trục Y</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: '#3b82f6' }}>{(shortcutMap.toggleZ || 'Z').toUpperCase()}</span>
              <span>Bật/Tắt Trục Z</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleGridXY || 'G').toUpperCase()}</span>
              <span>Bật/Tắt Lưới phẳng XY</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleGridXZ || 'J').toUpperCase()}</span>
              <span>Bật/Tắt Lưới phẳng XZ</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleGridYZ || 'K').toUpperCase()}</span>
              <span>Bật/Tắt Lưới phẳng YZ</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleCut || 'C').toUpperCase()}</span>
              <span>Bật/Tắt Viền mặt cắt</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleMeridian || 'M').toUpperCase()}</span>
              <span>Bật/Tắt Viền kinh tuyến</span>
              
              <div style={{ gridColumn: 'span 2' }}><hr className="divider" style={{ margin: '2px 0', opacity: 0.1 }} /></div>
              
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-yellow)' }}>{(shortcutMap.toggleGuideR || 'U').toUpperCase()}</span>
              <span>Bật/Tắt Gióng trục r</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-yellow)' }}>{(shortcutMap.toggleGuidePhi || 'I').toUpperCase()}</span>
              <span>Bật/Tắt Gióng trục φ</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-yellow)' }}>{(shortcutMap.toggleGuideDelta || 'O').toUpperCase()}</span>
              <span>Bật/Tắt Gióng trục θ/z</span>

              <div style={{ gridColumn: 'span 2' }}><hr className="divider" style={{ margin: '2px 0', opacity: 0.1 }} /></div>

              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>
                {(shortcutMap.modeSolid || 'S').toUpperCase()} / {(shortcutMap.modeWireframe || 'W').toUpperCase()} / {(shortcutMap.modeParticles || 'P').toUpperCase()}
              </span>
              <span>Vẽ: Đặc / Khung dây / Hạt</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleLock || 'L').toUpperCase()}</span>
              <span>Khóa / Mở xoay góc nhìn</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>
                {(shortcutMap.viewIso || '1').toUpperCase()}..{(shortcutMap.viewTop || '4').toUpperCase()}
              </span>
              <span>Góc nhìn: Iso / Trước / Bên / Trên</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>
                {(shortcutMap.zoomIn || '=').toUpperCase()} / {(shortcutMap.zoomOut || '-').toUpperCase()}
              </span>
              <span>Phóng to / Thu nhỏ góc nhìn</span>

              <div style={{ gridColumn: 'span 2' }}><hr className="divider" style={{ margin: '2px 0', opacity: 0.1 }} /></div>

              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleComparison || 'V').toUpperCase()}</span>
              <span>Bật/Tắt So sánh hệ tọa độ</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleLegend || 'N').toUpperCase()}</span>
              <span>Bật/Tắt Chú giải hệ trục</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleBottomLeft || 'E').toUpperCase()}</span>
              <span>Bật/Tắt Bảng điều khiển góc trái</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start', color: 'var(--accent-cyan)' }}>{(shortcutMap.toggleSidebar || 'B').toUpperCase()}</span>
              <span>Bật/Tắt Thu gọn Sidebar</span>

              
              {/* Card toggle keys */}
              <div style={{ gridColumn: 'span 2' }}><hr className="divider" style={{ margin: '4px 0', opacity: 0.15 }} /></div>
              
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleFormulaCard || 'F').toUpperCase()}</span>
              <span>Bật/Tắt thẻ Công thức & Tích phân</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleSlidersCard || 'T').toUpperCase()}</span>
              <span>Bật/Tắt thẻ Giới hạn miền quét</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleCalculationsCard || 'R').toUpperCase()}</span>
              <span>Bật/Tắt thẻ Tính toán & Kết quả</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleDirichletCard || 'D').toUpperCase()}</span>
              <span>Bật/Tắt thẻ Tích phân Dirichlet</span>
              <span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.15)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold', justifySelf: 'start' }}>{(shortcutMap.toggleHistoryCard || 'H').toUpperCase()}</span>
              <span>Bật/Tắt thẻ Lịch sử cấu hình</span>
            </div>
          </div>
        )}
      </main>

      {/* Save Configuration Popup Modal (Header, Body, Footer with premium glassmorphic visual layout) */}
      {isSaveModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-container glass-card">
            <header className="modal-header">
              <div className="modal-title-group">
                <Save className="modal-logo-icon" size={18} />
                <h3>Lưu cấu hình & công thức toán</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setIsSaveModalOpen(false)}>
                <X size={18} />
              </button>
            </header>
            
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p className="modal-description" style={{ margin: 0 }}>Cấu hình hiện tại sẽ được lưu trữ vào lịch sử trình duyệt để bạn mở lại nhanh bất cứ lúc nào.</p>
              
              {/* Type Badge and Info Panel */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255, 255, 255, 0.02)', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--glass-border)', flexWrap: 'wrap' }}>
                <span className={`history-badge ${type}`} style={{ fontSize: '10px', padding: '4px 8px', borderRadius: '6px', textTransform: 'uppercase', fontWeight: 'bold', backgroundColor: type === 'polar' ? colors.polar + '30' : type === 'cylindrical' ? colors.cylindrical + '30' : type === 'spherical' ? colors.spherical + '30' : colors.simplex + '30', color: type === 'polar' ? colors.polar : type === 'cylindrical' ? colors.cylindrical : type === 'spherical' ? colors.spherical : colors.simplex }}>
                  {type === 'polar' ? 'Tọa độ Cực' : type === 'cylindrical' ? 'Tọa độ Trụ' : type === 'spherical' ? 'Tọa độ Cầu' : 'Dirichlet Simplex'}
                </span>
                
                {/* Geometric Shape Label Badge */}
                {(() => {
                  const cleanIn = inequality.toLowerCase().replace(/\s+/g, '');
                  let shapeLabel = 'Miền tự định nghĩa';
                  let badgeColor = 'var(--text-secondary)';
                  if (cleanIn.includes('x^2+y^2<=z^2') || cleanIn.includes('z^2>=x^2+y^2') || cleanIn.includes('x^2+y^2<=z2') || cleanIn.includes('z2>=x^2+y^2')) {
                    shapeLabel = 'Hình Nón';
                    badgeColor = 'var(--accent-purple)';
                  } else if (cleanIn.includes('x^2+y^2<=z') || cleanIn.includes('z>=x^2+y^2')) {
                    shapeLabel = 'Paraboloid';
                    badgeColor = 'var(--accent-cyan)';
                  } else if (cleanIn.includes('x^2+y^2+z^2') || cleanIn.includes('x2+y2+z2')) {
                    shapeLabel = 'Hình Cầu';
                    badgeColor = 'var(--accent-pink)';
                  } else if (cleanIn.includes('x^2+y^2') || cleanIn.includes('x2+y2')) {
                    shapeLabel = 'Hình Trụ';
                    badgeColor = 'var(--accent-green)';
                  }
                  return (
                    <span style={{ fontSize: '10px', padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold', background: 'rgba(255,255,255,0.06)', color: badgeColor, border: '1px solid ' + badgeColor + '50' }}>
                      {shapeLabel}
                    </span>
                  );
                })()}
              </div>

              {/* Formula Panel */}
              {inequality.trim() && (
                <div style={{ background: 'rgba(6, 182, 212, 0.04)', border: '1px solid rgba(6, 182, 212, 0.15)', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Công thức tích phân nhập vào:</span>
                  <div style={{ fontSize: '15px', color: '#fff', textAlign: 'center', padding: '6px 0' }}>
                    <Latex math={(() => {
                      try {
                        let clean = inequality.replace(/\s+/g, '').toLowerCase();
                        clean = clean.replace(/x2/g, 'x^2').replace(/y2/g, 'y^2').replace(/z2/g, 'z^2');
                        clean = clean.replace(/<=/g, '\\le').replace(/>=/g, '\\ge');
                        return clean;
                      } catch (e) {
                        return inequality;
                      }
                    })()} block={false} />
                  </div>
                </div>
              )}

              {/* Sweeping Coordinates configuration overview */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '10px', padding: '12px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Thông số quét 3D đang chọn:</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontFamily: 'var(--font-mono)' }}>
                  {type !== 'simplex' ? (
                    <>
                      <div>Tâm O: <span style={{ color: 'var(--accent-cyan)' }}>({params.a}, {params.b}, {type !== 'polar' ? params.c : 0})</span></div>
                      <div>Bán kính R: <span style={{ color: 'var(--accent-yellow)' }}>[{params.rMin} - {params.rMax}]</span></div>
                      <div style={{ gridColumn: 'span 2' }}>Góc φ: <span style={{ color: 'var(--accent-purple)' }}>{params.phiMin}° - {params.phiMax}°</span></div>
                      {type === 'spherical' && <div style={{ gridColumn: 'span 2' }}>Góc θ: <span style={{ color: 'var(--accent-pink)' }}>{params.thetaMin}° - {params.thetaMax}°</span></div>}
                      {type === 'cylindrical' && <div style={{ gridColumn: 'span 2' }}>Chiều cao Z: <span style={{ color: 'var(--accent-green)' }}>{params.zMin} - {params.zMax}</span></div>}
                    </>
                  ) : (
                    <>
                      <div>Mặt chắn: <span style={{ color: 'var(--accent-yellow)' }}>{params.simplexA}x + {params.simplexB}y + {params.simplexC}z ≤ {params.simplexD}</span></div>
                      <div>Đa thức: <span style={{ color: 'var(--accent-cyan)' }}>x^{params.m}·y^{params.n}·z^{params.p}</span></div>
                    </>
                  )}
                </div>
              </div>

              <div className="input-field-group">
                <label htmlFor="config-name-input" style={{ color: 'var(--accent-cyan)' }}>Tên nhãn cấu hình lưu trữ:</label>
                <input 
                  id="config-name-input"
                  type="text" 
                  value={configName} 
                  onChange={(e) => setConfigName(e.target.value)}
                  placeholder="Ví dụ: Khối cầu bán kính 5..."
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveToHistory()}
                  style={{ marginTop: '4px' }}
                />
              </div>
            </div>
            
            <footer className="modal-footer">
              <button className="btn-secondary" onClick={() => setIsSaveModalOpen(false)}>Hủy bỏ</button>
              <button className="btn-primary" onClick={handleSaveToHistory}>Lưu cấu hình</button>
            </footer>
          </div>
        </div>
      )}

      {/* Color Customization Popup Modal */}
      {isColorModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-container glass-card" style={{ maxWidth: '960px', width: '95%' }}>
            <header className="modal-header">
              <div className="modal-title-group">
                <Sliders className="modal-logo-icon" size={18} />
                <h3>Tùy chỉnh màu sắc hiển thị</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setIsColorModalOpen(false)}>
                <X size={18} />
              </button>
            </header>
            
            <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', padding: '16px', maxHeight: '75vh', overflowY: 'auto' }}>
              <div className="input-field-group" style={{ gridColumn: 'span 4' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Hệ trục & Màu nền Canvas</span>
              </div>
              <ColorPickerItem label="Màu Trục X" colorKey="xAxis" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'xAxis'} onToggle={() => setActiveColorKey(activeColorKey === 'xAxis' ? null : 'xAxis')} />
              <ColorPickerItem label="Màu Trục Y" colorKey="yAxis" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'yAxis'} onToggle={() => setActiveColorKey(activeColorKey === 'yAxis' ? null : 'yAxis')} />
              <ColorPickerItem label="Màu Trục Z" colorKey="zAxis" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'zAxis'} onToggle={() => setActiveColorKey(activeColorKey === 'zAxis' ? null : 'zAxis')} />
              <ColorPickerItem label="Nền Canvas (Tối)" colorKey="canvasBgDark" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'canvasBgDark'} onToggle={() => setActiveColorKey(activeColorKey === 'canvasBgDark' ? null : 'canvasBgDark')} />
              <ColorPickerItem label="Nền Canvas (Sáng)" colorKey="canvasBgLight" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'canvasBgLight'} onToggle={() => setActiveColorKey(activeColorKey === 'canvasBgLight' ? null : 'canvasBgLight')} />
              
              <div className="input-field-group" style={{ gridColumn: 'span 4' }}>
                <hr className="divider" style={{ margin: '4px 0' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Miền tích phân & Vùng lõi</span>
              </div>
              <ColorPickerItem label="Lõi khoét (r < rMin)" colorKey="innerCore" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'innerCore'} onToggle={() => setActiveColorKey(activeColorKey === 'innerCore' ? null : 'innerCore')} />
              <ColorPickerItem label="Tọa độ Cực (2D)" colorKey="polar" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'polar'} onToggle={() => setActiveColorKey(activeColorKey === 'polar' ? null : 'polar')} />
              <ColorPickerItem label="Tọa độ Trụ (3D)" colorKey="cylindrical" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'cylindrical'} onToggle={() => setActiveColorKey(activeColorKey === 'cylindrical' ? null : 'cylindrical')} />
              <ColorPickerItem label="Tọa độ Cầu (3D)" colorKey="spherical" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'spherical'} onToggle={() => setActiveColorKey(activeColorKey === 'spherical' ? null : 'spherical')} />
              <ColorPickerItem label="Tứ diện Dirichlet" colorKey="simplex" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'simplex'} onToggle={() => setActiveColorKey(activeColorKey === 'simplex' ? null : 'simplex')} />
              
              <div className="input-field-group" style={{ gridColumn: 'span 4' }}>
                <hr className="divider" style={{ margin: '4px 0' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Đường lưới & Cạnh viền</span>
              </div>
              <ColorPickerItem label="Viền Mặt Cắt" colorKey="cutEdges" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'cutEdges'} onToggle={() => setActiveColorKey(activeColorKey === 'cutEdges' ? null : 'cutEdges')} fallbackColor={activeSweepColor} />
              <ColorPickerItem label="Lưới Kinh Vĩ Tuyến" colorKey="meridianGrid" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'meridianGrid'} onToggle={() => setActiveColorKey(activeColorKey === 'meridianGrid' ? null : 'meridianGrid')} fallbackColor={activeSweepColor} />
              
              <div className="input-field-group" style={{ gridColumn: 'span 4' }}>
                <hr className="divider" style={{ margin: '4px 0' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Các chỉ số giới hạn quét</span>
              </div>
              <ColorPickerItem label="Bán kính r Min" colorKey="rMinColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'rMinColor'} onToggle={() => setActiveColorKey(activeColorKey === 'rMinColor' ? null : 'rMinColor')} />
              <ColorPickerItem label="Bán kính r Max" colorKey="rMaxColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'rMaxColor'} onToggle={() => setActiveColorKey(activeColorKey === 'rMaxColor' ? null : 'rMaxColor')} />
              <ColorPickerItem label="Chiều cao z Min" colorKey="zMinColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'zMinColor'} onToggle={() => setActiveColorKey(activeColorKey === 'zMinColor' ? null : 'zMinColor')} />
              <ColorPickerItem label="Chiều cao z Max" colorKey="zMaxColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'zMaxColor'} onToggle={() => setActiveColorKey(activeColorKey === 'zMaxColor' ? null : 'zMaxColor')} />
              <ColorPickerItem label="Góc φ Min" colorKey="phiMinColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'phiMinColor'} onToggle={() => setActiveColorKey(activeColorKey === 'phiMinColor' ? null : 'phiMinColor')} />
              <ColorPickerItem label="Góc φ Max" colorKey="phiMaxColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'phiMaxColor'} onToggle={() => setActiveColorKey(activeColorKey === 'phiMaxColor' ? null : 'phiMaxColor')} />
              <ColorPickerItem label="Góc θ Min" colorKey="thetaMinColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'thetaMinColor'} onToggle={() => setActiveColorKey(activeColorKey === 'thetaMinColor' ? null : 'thetaMinColor')} />
              <ColorPickerItem label="Góc θ Max" colorKey="thetaMaxColor" colors={colors} handleColorChange={handleColorChange} isActive={activeColorKey === 'thetaMaxColor'} onToggle={() => setActiveColorKey(activeColorKey === 'thetaMaxColor' ? null : 'thetaMaxColor')} />
            </div>
            
            <footer className="modal-footer">
              <button className="btn-secondary" onClick={() => setColors(defaultColors)}>Mặc định</button>
              <button className="btn-primary" onClick={() => setIsColorModalOpen(false)}>Hoàn tất</button>
            </footer>
          </div>
        </div>
      )}

      {/* Custom Confirmation Popup Modal */}
      {confirmModal.isOpen && (
        <div className="modal-backdrop">
          <div className="modal-container glass-card" style={{ maxWidth: '420px' }}>
            <header className="modal-header">
              <div className="modal-title-group">
                <Trash2 className="modal-logo-icon" size={18} style={{ color: 'var(--accent-red)' }} />
                <h3>{confirmModal.title}</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}>
                <X size={18} />
              </button>
            </header>
            
            <div className="modal-body">
              <p className="modal-description" style={{ color: 'var(--text-primary)', fontSize: '14px', margin: 0 }}>
                {confirmModal.message}
              </p>
            </div>
            
            <footer className="modal-footer">
              <button className="btn-secondary" onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}>Hủy bỏ</button>
              <button className="btn-primary" style={{ background: 'linear-gradient(135deg, var(--accent-red), #b91c1c)' }} onClick={confirmModal.onConfirm}>Đồng ý</button>
            </footer>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Customization Modal */}
      {isShortcutModalOpen && (
        <div className="modal-backdrop" style={{ zIndex: 200 }}>
          <div className="modal-container glass-card" style={{ maxWidth: '600px', width: '95%' }}>
            <header className="modal-header">
              <div className="modal-title-group">
                <Keyboard className="modal-logo-icon" size={18} />
                <h3>Cấu hình phím tắt thao tác</h3>
              </div>
              <button className="btn-close-modal" onClick={() => { setIsShortcutModalOpen(false); setActiveListeningAction(null); }}>
                <X size={18} />
              </button>
            </header>
            
            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.85, color: 'var(--text-secondary)' }}>
                Click chọn nút phím bấm của thao tác mong muốn rồi ấn phím bất kỳ trên bàn phím của bạn để thiết lập gán phím tắt mới.
              </p>
              
              {/* Category: Hệ trục & Lưới */}
              <div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-cyan)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Hệ trục & Lưới phẳng</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px 16px', alignItems: 'center' }}>
                  {[
                    { key: 'toggleX', label: 'Bật/Tắt Trục X' },
                    { key: 'toggleY', label: 'Bật/Tắt Trục Y' },
                    { key: 'toggleZ', label: 'Bật/Tắt Trục Z' },
                    { key: 'toggleGridXY', label: 'Bật/Tắt Lưới phẳng XY' },
                    { key: 'toggleGridXZ', label: 'Bật/Tắt Lưới phẳng XZ' },
                    { key: 'toggleGridYZ', label: 'Bật/Tắt Lưới phẳng YZ' }
                  ].map(item => (
                    <React.Fragment key={item.key}>
                      <span style={{ fontSize: '12px' }}>{item.label}</span>
                      <button 
                        onClick={() => setActiveListeningAction(item.key)}
                        style={{
                          background: activeListeningAction === item.key ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.06)',
                          color: activeListeningAction === item.key ? '#000' : '#fff',
                          border: '1px solid ' + (activeListeningAction === item.key ? 'var(--accent-cyan)' : 'var(--glass-border)'),
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          minWidth: '100px',
                          textAlign: 'center'
                        }}
                      >
                        {activeListeningAction === item.key ? 'Ấn phím...' : (shortcutMap[item.key] || '').toUpperCase()}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <hr className="divider" style={{ margin: 0, opacity: 0.1 }} />

              {/* Category: Trực quan hóa */}
              <div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-cyan)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Trực quan hóa khối quét & Gióng trục</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px 16px', alignItems: 'center' }}>
                  {[
                    { key: 'toggleCut', label: 'Bật/Tắt Viền mặt cắt' },
                    { key: 'toggleMeridian', label: 'Bật/Tắt Viền kinh tuyến' },
                    { key: 'toggleGuideR', label: 'Bật/Tắt Chỉ số gióng r' },
                    { key: 'toggleGuidePhi', label: 'Bật/Tắt Chỉ số gióng φ (Góc phương vị)' },
                    { key: 'toggleGuideDelta', label: 'Bật/Tắt Chỉ số gióng θ/z (Thiên đỉnh/Chiều cao)' },
                    { key: 'modeSolid', label: 'Chuyển sang Khối đặc (Solid)' },
                    { key: 'modeWireframe', label: 'Chuyển sang Khung dây (Wireframe)' },
                    { key: 'modeParticles', label: 'Chuyển sang Dạng hạt (Particles)' }
                  ].map(item => (
                    <React.Fragment key={item.key}>
                      <span style={{ fontSize: '12px' }}>{item.label}</span>
                      <button 
                        onClick={() => setActiveListeningAction(item.key)}
                        style={{
                          background: activeListeningAction === item.key ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.06)',
                          color: activeListeningAction === item.key ? '#000' : '#fff',
                          border: '1px solid ' + (activeListeningAction === item.key ? 'var(--accent-cyan)' : 'var(--glass-border)'),
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          minWidth: '100px',
                          textAlign: 'center'
                        }}
                      >
                        {activeListeningAction === item.key ? 'Ấn phím...' : (shortcutMap[item.key] || '').toUpperCase()}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <hr className="divider" style={{ margin: 0, opacity: 0.1 }} />

              {/* Category: Camera & Zoom */}
              <div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-cyan)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Góc nhìn & Thu phóng (Photoshop)</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px 16px', alignItems: 'center' }}>
                  {[
                    { key: 'toggleLock', label: 'Khóa / Mở xoay tự do camera' },
                    { key: 'zoomIn', label: 'Phóng to thu phóng (Zoom In)' },
                    { key: 'zoomOut', label: 'Thu nhỏ thu phóng (Zoom Out)' },
                    { key: 'viewIso', label: 'Góc nhìn Iso (3D)' },
                    { key: 'viewFront', label: 'Góc nhìn Trước (Z)' },
                    { key: 'viewSide', label: 'Góc nhìn Bên (X)' },
                    { key: 'viewTop', label: 'Góc nhìn Trên (Y)' }
                  ].map(item => (
                    <React.Fragment key={item.key}>
                      <span style={{ fontSize: '12px' }}>{item.label}</span>
                      <button 
                        onClick={() => setActiveListeningAction(item.key)}
                        style={{
                          background: activeListeningAction === item.key ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.06)',
                          color: activeListeningAction === item.key ? '#000' : '#fff',
                          border: '1px solid ' + (activeListeningAction === item.key ? 'var(--accent-cyan)' : 'var(--glass-border)'),
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          minWidth: '100px',
                          textAlign: 'center'
                        }}
                      >
                        {activeListeningAction === item.key ? 'Ấn phím...' : (shortcutMap[item.key] || '').toUpperCase()}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <hr className="divider" style={{ margin: 0, opacity: 0.1 }} />

              {/* Category: Sidebar cards & UI overlays */}
              <div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-cyan)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Ẩn/Hiện thẻ nội dung & Khung giao diện</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px 16px', alignItems: 'center' }}>
                  {[
                    { key: 'toggleFormulaCard', label: 'Bật/Tắt Thẻ Công thức & Tích phân' },
                    { key: 'toggleSlidersCard', label: 'Bật/Tắt Thẻ Giới hạn miền quét' },
                    { key: 'toggleCalculationsCard', label: 'Bật/Tắt Thẻ Tính toán & Kết quả' },
                    { key: 'toggleDirichletCard', label: 'Bật/Tắt Thẻ Tích phân Dirichlet' },
                    { key: 'toggleHistoryCard', label: 'Bật/Tắt Thẻ Lịch sử cấu hình' },
                    { key: 'toggleComparison', label: 'Bật/Tắt Thẻ So sánh hệ tọa độ' },
                    { key: 'toggleLegend', label: 'Bật/Tắt Chú giải hệ trục' },
                    { key: 'toggleBottomLeft', label: 'Bật/Tắt Bảng điều khiển góc trái (Zoom/Reset)' },
                    { key: 'toggleSidebar', label: 'Bật/Tắt Thu gọn Sidebar bên trái' }
                  ].map(item => (
                    <React.Fragment key={item.key}>
                      <span style={{ fontSize: '12px' }}>{item.label}</span>
                      <button 
                        onClick={() => setActiveListeningAction(item.key)}
                        style={{
                          background: activeListeningAction === item.key ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.06)',
                          color: activeListeningAction === item.key ? '#000' : '#fff',
                          border: '1px solid ' + (activeListeningAction === item.key ? 'var(--accent-cyan)' : 'var(--glass-border)'),
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          minWidth: '100px',
                          textAlign: 'center'
                        }}
                      >
                        {activeListeningAction === item.key ? 'Ấn phím...' : (shortcutMap[item.key] || '').toUpperCase()}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </div>

            </div>
            
            <footer className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => {
                  setShortcutMap(defaultShortcuts);
                  localStorage.setItem('custom_shortcut_map', JSON.stringify(defaultShortcuts));
                  setActiveListeningAction(null);
                }}
              >
                Mặc định
              </button>
              <button className="btn-primary" onClick={() => setIsShortcutModalOpen(false)}>Hoàn tất</button>
            </footer>
          </div>
        </div>
      )}

      {/* Sổ tay công thức & Lý thuyết giải tích Modal */}
      {isHandbookOpen && (
        <div className="modal-backdrop">
          <div className="modal-container glass-card" style={{ maxWidth: '850px', width: '90%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <header className="modal-header">
              <div className="modal-title-group">
                <BookOpen className="modal-logo-icon" size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3>Sổ tay lý thuyết & Công thức giải tích</h3>
              </div>
              <button className="btn-close-modal" onClick={() => setIsHandbookOpen(false)}>
                <X size={18} />
              </button>
            </header>
            
            {/* Modal Sub-navigation */}
            <div style={{ display: 'flex', gap: '8px', padding: '0 20px', borderBottom: '1px solid var(--glass-border)' }}>
              {[
                { id: 'dimension', label: 'Trực quan hóa không gian' },
                { id: 'curves', label: 'Tích phân Đường & Mặt' },
                { id: 'formulas', label: 'Định lý & Đổi biến' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHandbookTab(tab.id)}
                  style={{
                    padding: '10px 16px',
                    fontSize: '13px',
                    border: 'none',
                    background: 'none',
                    borderBottom: handbookTab === tab.id ? '2px solid var(--accent-cyan)' : '2px solid transparent',
                    color: handbookTab === tab.id ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: handbookTab === tab.id ? 'bold' : 'normal',
                    transition: 'all 0.2s',
                    outline: 'none'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="modal-body" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {handbookTab === 'dimension' && (
                <>
                  <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                    <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân 1D (Đơn)</h4>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-primary)' }}>
                      Tính diện tích giới hạn dưới đường cong. Miền tích phân là một đoạn thẳng nằm trên trục tọa độ.
                    </p>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                      <Latex math="S = \int_{a}^{b} f(x) \, dx" />
                    </div>
                  </div>

                  <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                    <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân 2D (Kép)</h4>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-primary)' }}>
                      Tính thể tích hình trụ dưới mặt cong giới hạn bởi <Latex math="z = f(x,y)" />. Miền tích phân là một vùng phẳng trong mặt phẳng 2D.
                    </p>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                      <Latex math="V = \iint_{D} f(x,y) \, dxdy" />
                    </div>
                  </div>

                  <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                    <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân 3D (Bội ba)</h4>
                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-primary)' }}>
                      Tính khối lượng hoặc dung tích của một khối đặc 3D với hàm mật độ phân bố <Latex math="f(x,y,z)" />. Miền tích phân là một khối đặc trong không gian.
                    </p>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                      <Latex math="M = \iiint_{V} f(x,y,z) \, dxdydz" />
                    </div>
                  </div>
                </>
              )}

              {handbookTab === 'curves' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                      <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân Đường loại 1</h4>
                      <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <strong>Ý nghĩa:</strong> Tính khối lượng của sợi dây uốn cong. Kết quả <em>không phụ thuộc</em> chiều đi của đường cong.
                      </p>
                      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                        <Latex math="\int_{L} f(x,y,z) \, ds" />
                      </div>
                    </div>

                    <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                      <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân Đường loại 2</h4>
                      <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <strong>Ý nghĩa:</strong> Tính công sinh ra bởi lực dọc theo đường đi. Kết quả <em>đổi dấu</em> khi đi ngược chiều.
                      </p>
                      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                        <Latex math="\int_{L} P\,dx + Q\,dy + R\,dz" />
                      </div>
                    </div>

                    <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                      <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân Mặt loại 1</h4>
                      <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <strong>Ý nghĩa:</strong> Tính diện tích mặt cong hoặc khối lượng màng mỏng phân bố phi tuyến.
                      </p>
                      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                        <Latex math="\iint_{S} f(x,y,z) \, dS" />
                      </div>
                    </div>

                    <div style={{ padding: '12px', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent-cyan)' }}>
                      <h4 style={{ margin: '0 0 6px 0', color: 'var(--accent-cyan)', fontSize: '14px' }}>Tích phân Mặt loại 2</h4>
                      <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <strong>Ý nghĩa:</strong> Tính lưu lượng dòng chất lỏng đi qua màng lọc. Hướng xác định bởi vectơ pháp tuyến.
                      </p>
                      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                        <Latex math="\iint_{S} P\,dydz + Q\,dzdx + R\,dxdy" />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {handbookTab === 'formulas' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Định lý Green:</strong>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        <Latex math="\oint_{\partial D} P\,dx + Q\,dy = \iint_{D} \left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right) dxdy" />
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Ứng dụng: Chuyển tích phân đường loại 2 khép kín phẳng sang tích phân kép phẳng.</span>
                    </div>

                    <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Định lý Stokes:</strong>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        <Latex math="\oint_{\partial S} P\,dx + Q\,dy + R\,dz = \iint_{S} \left(\frac{\partial R}{\partial y} - \frac{\partial Q}{\partial z}\right) dydz + \left(\frac{\partial P}{\partial z} - \frac{\partial R}{\partial x}\right) dzdx + \left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right) dxdy" />
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Ứng dụng: Chuyển tích phân đường loại 2 trong không gian sang tích phân mặt loại 2.</span>
                    </div>

                    <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Định lý Gauss-Ostrogradsky:</strong>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        <Latex math="\iint_{\partial V} P\,dydz + Q\,dzdx + R\,dxdy = \iiint_{V} \left(\frac{\partial P}{\partial x} + \frac{\partial Q}{\partial y} + \frac{\partial R}{\partial z}\right) dxdydz" />
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Ứng dụng: Chuyển tích phân mặt loại 2 khép kín sang tích phân bội ba.</span>
                    </div>

                    <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Đổi biến Tọa độ cực (2D):</strong>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        Đặt <Latex math="x = r\cos\varphi, y = r\sin\varphi" />. Định thức Jacobi <Latex math="J = r" />.
                      </div>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        <Latex math="\iint_D f(x,y) \,dxdy = \iint_{D'} f(r\cos\varphi, r\sin\varphi) \cdot r \,dr d\varphi" />
                      </div>
                    </div>

                    <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Đổi biến Tọa độ cầu (3D):</strong>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        Đặt <Latex math="x = \rho\sin\theta\cos\varphi, y = \rho\sin\theta\sin\varphi, z = \rho\cos\theta" />. Định thức Jacobi <Latex math="J = \rho^2\sin\theta" />.
                      </div>
                      <div style={{ margin: '6px 0', fontSize: '13px' }}>
                        <Latex math="\iiint_V f(x,y,z) \,dxdydz = \iiint_{V'} f(\rho,\theta,\varphi) \cdot \rho^2\sin\theta \,d\rho d\theta d\varphi" />
                      </div>
                    </div>

                    <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Công thức vi phân miền hình học:</strong>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '6px', fontSize: '12px' }}>
                        <div>Đoạn đường cong: <Latex math="L = \int_a^b \sqrt{1 + [y'(x)]^2} \,dx" /></div>
                        <div>Diện tích phẳng: <Latex math="S = \iint_D dxdy" /></div>
                        <div>Diện tích mặt cong: <Latex math="S_c = \iint_D \sqrt{1 + (z'_x)^2 + (z'_y)^2} \,dxdy" /></div>
                        <div>Thể tích khối đặc: <Latex math="V = \iiint_V dxdydz" /></div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            
            <footer className="modal-footer">
              <button className="btn-primary" onClick={() => setIsHandbookOpen(false)}>Đóng lại</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

const getPath = () => {
  const path = window.location.pathname;
  if (path.endsWith('/tichphandabien')) return '/tichphandabien';
  if (path.endsWith('/conlacdon')) return '/conlacdon';
  return '/';
};

function App() {
  const [currentPath, setCurrentPath] = useState(getPath());
  const [theme, setTheme] = useState('dark');

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'dark-theme' : 'light-theme';
  }, [theme]);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  useEffect(() => {
    const handleLocationChange = () => setCurrentPath(getPath());
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (currentPath === '/tichphandabien') {
    return <TichPhanDaBien navigate={navigate} theme={theme} toggleTheme={toggleTheme} />;
  } else if (currentPath === '/conlacdon') {
    return <PendulumVisualizer navigate={navigate} theme={theme} toggleTheme={toggleTheme} />;
  } else {
    return <HomePage navigate={navigate} theme={theme} toggleTheme={toggleTheme} />;
  }
}

export default App;
