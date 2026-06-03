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
  ArrowLeft
} from 'lucide-react';
import Visualizer3D from './Visualizer3D';
import { parseInequality } from './mathParser';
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
};

const defaultColors = {
  xAxis: '#ef4444',
  yAxis: '#22c55e',
  zAxis: '#3b82f6',
  polar: '#06b6d4',
  cylindrical: '#a855f7',
  spherical: '#f97316',
  simplex: '#eab308',
  innerCore: '#22c55e',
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

const ColorPickerItem = ({ label, colorKey, colors, handleColorChange, isActive, onToggle }) => {
  const hexValue = colors[colorKey] || '#ffffff';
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

// Convert decimal value to fraction representation (supporting Pi terms and plain fractions)
const formatFractionAndDecimal = (val, hasPi = false) => {
  if (val === 0) return "0";
  
  // If value contains Pi term, we can divide by Pi first to find the rational coefficient
  let target = hasPi ? val / Math.PI : val;
  
  // Find fraction approximation using simple search
  const tolerance = 1.e-6;
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = target;
  do {
    let a = Math.floor(b);
    let aux = h1; h1 = a * h1 + h2; h2 = aux;
    aux = k1; k1 = a * k1 + k2; k2 = aux;
    b = 1 / (b - a);
  } while (Math.abs(target - h1 / k1) > target * tolerance);

  // Filter out overly large denominators (revert to decimal directly)
  if (k1 > 100) {
    return val.toFixed(4);
  }

  let fracStr = "";
  if (k1 === 1) {
    fracStr = h1.toString();
  } else {
    fracStr = `\\frac{${h1}}{${k1}}`;
  }

  if (hasPi) {
    if (fracStr === "1") return "\\pi";
    if (fracStr === "-1") return "-\\pi";
    if (k1 === 1) return `${fracStr}\\pi`;
    // for fraction: \frac{h1}{k1}\pi => \frac{h1\pi}{k1}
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
  
  // Custom Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null
  });

  // Sidebar collapse state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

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

    const cachedColors = localStorage.getItem('integration_colors');
    if (cachedColors) {
      setColors(prev => ({
        ...prev,
        ...JSON.parse(cachedColors)
      }));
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
    localStorage.setItem('integration_colors', JSON.stringify(colors));
  }, [colors]);

  const handleParamChange = (key, val) => {
    setParams(prev => ({
      ...prev,
      [key]: parseFloat(val)
    }));
  };

  const handleColorChange = (key, val) => {
    setColors(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const inputRef = React.useRef(null);

  const handleInsertMathSymbol = (symbol) => {
    if (!inputRef.current) return;
    const input = inputRef.current;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    setInequality(before + symbol + after);
    
    // Put cursor after the inserted symbol
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(start + symbol.length, start + symbol.length);
    }, 10);
  };

  // Switch systems and load corresponding default values
  const handleTypeChange = (newType) => {
    setType(newType);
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

  // Mathematical Integrals Calculations
  const calculateResult = () => {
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
    } else {
      // simplex tetrahedron Dirichlet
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
    }
  };

  const calcInfo = calculateResult();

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
        </header>

        {/* Input Equation & Parser */}
        <section className="card glass-card">
          <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsParserCardVisible(!isParserCardVisible)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Info size={18} /> Phân tích Bất phương trình
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
              {isParserCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}
            </span>
          </h2>
          {isParserCardVisible && (
            <div style={{ marginTop: '10px' }}>
              <div className="input-group">
                <input 
                  ref={inputRef}
                  type="text" 
                  placeholder="Ví dụ: x^2 + y^2 + z^2 <= 9 hoặc x^2 + y^2 <= 4" 
                  value={inequality}
                  onChange={(e) => setInequality(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleParse()}
                />
                <button className="btn-primary" onClick={handleParse}>
                  <Play size={16} /> Phân tích
                </button>
              </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Bàn phím & Công thức mẫu</span>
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
            <>
              <div className="math-keyboard-row">
                {[
                  { label: '∫', insert: 'integrate(' },
                  { label: 'x²', insert: 'x^2' },
                  { label: 'y²', insert: 'y^2' },
                  { label: 'z²', insert: 'z^2' },
                  { label: '√', insert: 'sqrt(' },
                  { label: '^', insert: '^' },
                  { label: 'log', insert: 'log(' },
                  { label: 'π', insert: 'pi' },
                  { label: '≤', insert: '<=' },
                  { label: '≥', insert: '>=' }
                ].map((keyItem, idx) => (
                  <button 
                    key={'mkey-' + idx} 
                    className="btn-math-key" 
                    onClick={() => handleInsertMathSymbol(keyItem.insert)}
                    type="button"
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
                  { label: 'x', insert: 'x' },
                  { label: 'y', insert: 'y' },
                  { label: 'z', insert: 'z' }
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

              <div className="math-keyboard-row" style={{ marginTop: '5px' }}>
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

              <div style={{ marginTop: '10px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '5px', fontWeight: '500' }}>Biểu thức mẫu thường gặp:</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {[
                    { label: 'Hình Cầu (r=2)', value: 'x^2 + y^2 + z^2 <= 4' },
                    { label: 'Hình Trụ (r=2)', value: 'x^2 + y^2 <= 4' },
                    { label: 'Hình Nón', value: 'x^2 + y^2 <= z^2' },
                    { label: 'Paraboloid', value: 'z >= x^2 + y^2' },
                    { label: 'Cầu lệch tâm', value: '(x-1)^2 + y^2 + z^2 <= 1' }
                  ].map((template, idx) => (
                    <button
                      key={'tpl-' + idx}
                      onClick={() => {
                        setInequality(template.value);
                        // Automatically focus input to edit numbers
                        setTimeout(() => {
                          if (inputRef.current) {
                            inputRef.current.focus();
                            inputRef.current.select();
                          }
                        }, 50);
                      }}
                      type="button"
                      style={{
                        fontSize: '11px',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--glass-border)',
                        background: 'rgba(168, 85, 247, 0.08)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'rgba(168, 85, 247, 0.2)';
                        e.target.style.borderColor = 'var(--accent-purple)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'rgba(168, 85, 247, 0.08)';
                        e.target.style.borderColor = 'var(--glass-border)';
                      }}
                    >
                      {template.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {inequality.trim() && (
            <div className="latex-preview-box" style={{ marginTop: '10px', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '6px', border: '1px dashed var(--glass-border)', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Xem trước LaTeX:</div>
              <div style={{ fontSize: '15px', color: 'var(--accent-cyan)' }}>
                <Latex math={(() => {
                  try {
                    let clean = inequality.replace(/\s+/g, '').toLowerCase();
                    clean = clean.replace(/x2/g, 'x^2').replace(/y2/g, 'y^2').replace(/z2/g, 'z^2');
                    // Replace inequalities for rendering
                    clean = clean.replace(/<=/g, '\\le').replace(/>=/g, '\\ge');
                    return clean;
                  } catch (e) {
                    return inequality;
                  }
                })()} block={false} />
              </div>
            </div>
          )}

          {parseStatus.message && (
            <div className={`status-box ${parseStatus.success ? 'success' : 'info'}`}>
              {parseStatus.message}
            </div>
          )}
          </div>
          )}
        </section>

        {/* Parameter Sliders */}
        <section className="card glass-card">
          <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsSlidersCardVisible(!isSlidersCardVisible)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sliders size={18} /> Tùy chỉnh Giới hạn Miền Quét
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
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

              {type !== 'simplex' ? (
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
                      {/* Hemisphere cut quick toggle */}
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
          ) : (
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



          </div>
          )}
        </section>

        {/* Integration Calculations, Jacobi Determinant & Area/Volume Display */}
        <section className="card glass-card calculations-card">
          <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsCalcsCardVisible(!isCalcsCardVisible)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calculator size={18} /> Công thức & Kết quả miền xét
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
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

        {/* Dirichlet Quick Formulas Reference Card */}
        <section className="card glass-card dirichlet-card" style={{ borderLeftColor: colors.simplex }}>
          <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsDirichletCardVisible(!isDirichletCardVisible)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calculator size={18} style={{ color: colors.simplex }} /> Công thức Dirichlet
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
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

        {/* Configuration History Section at the bottom */}
        <section className="card glass-card history-card" style={{ borderLeftColor: 'var(--accent-purple)' }}>
          <div className="history-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title" style={{ margin: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setIsHistoryVisible(!isHistoryVisible)}>
              <History size={18} /> Lịch sử
              <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
                {isHistoryVisible ? <Eye size={14} /> : <EyeOff size={14} />}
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
                        <span className={`history-badge ${item.type}`} style={{ fontSize: '9px', padding: '2px 5px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 'bold', backgroundColor: item.type === 'polar' ? colors.polar + '25' : item.type === 'cylindrical' ? colors.cylindrical + '25' : item.type === 'spherical' ? colors.spherical + '25' : colors.simplex + '25', color: item.type === 'polar' ? colors.polar : item.type === 'cylindrical' ? colors.cylindrical : item.type === 'spherical' ? colors.spherical : colors.simplex }}>
                          {item.type === 'polar' ? 'Cực' : item.type === 'cylindrical' ? 'Trụ' : item.type === 'spherical' ? 'Cầu' : 'Dirichlet'}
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
        <div className="comparison-overlay" style={{ left: isSidebarCollapsed ? '70px' : '20px', width: isComparisonCollapsed ? '160px' : '280px', transition: 'all 0.3s ease-in-out', zIndex: 90 }}>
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
        <div className="legend-overlay" style={{ width: isLegendCollapsed ? '160px' : '220px', transition: 'all 0.3s ease-in-out', zIndex: 90 }}>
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
        </div>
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
