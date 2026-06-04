import React, { useState, useEffect, useRef } from 'react';
import { Waves, ArrowLeft, Sun, Moon, Lock, Unlock, RotateCw, Play, Pause, ZoomIn, ZoomOut, ChevronLeft, Eye, EyeOff, Menu, HelpCircle, X, Book, Settings, Activity, Keyboard } from 'lucide-react';
import 'katex/dist/katex.min.css';
import katex from 'katex';
import * as mathjs from 'mathjs';

// KaTeX Helper
const Latex = ({ math, block = false }) => {
  const containerRef = useRef();
  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(math, containerRef.current, { displayMode: block, throwOnError: false });
      } catch (e) { containerRef.current.textContent = math; }
    }
  }, [math, block]);
  return <span ref={containerRef} />;
};

// Fraction Helper
const formatFraction = (val) => {
  try {
    const f = mathjs.fraction(mathjs.round(val, 3));
    if (f.d === 1 || f.d > 100) return val.toFixed(3);
    return `${f.n}/${f.d} ≈ ${val.toFixed(3)}`;
  } catch(e) { return val.toFixed(3); }
};

const defaultShortcuts = {
  togglePlay: ' ', // Space
  reset: 'r',
  zoomIn: '=',
  zoomOut: '-',
  toggleSidebar: 'b',
  toggleSliders: '1',
  toggleCalcs: '2',
  toggleCharts: '3'
};

const PendulumVisualizer = ({ navigate, theme, toggleTheme }) => {
  // Config limits state
  const [limits, setLimits] = useState({
    lMin: 0.1, lMax: 4.0, mMin: 0.1, mMax: 10.0, gMin: 1.0, gMax: 30.0, t0Min: 1, t0Max: 90
  });

  // Simulator parameters
  const [length, setLength] = useState(2.0); 
  const [gravity, setGravity] = useState(9.81); 
  const [mass, setMass] = useState(1.0); 
  const [damping, setDamping] = useState(0.00); 
  const [initAngle, setInitAngle] = useState(45); 
  
  // UI States
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSlidersCardVisible, setIsSlidersCardVisible] = useState(true);
  const [isCalcsCardVisible, setIsCalcsCardVisible] = useState(true);
  const [isChartsCardVisible, setIsChartsCardVisible] = useState(true);
  const [isBottomRightCollapsed, setIsBottomRightCollapsed] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isHandbookOpen, setIsHandbookOpen] = useState(false);
  const [isLegendCollapsed, setIsLegendCollapsed] = useState(false);
  
  // Shortcuts UI state
  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false);
  const [activeListeningAction, setActiveListeningAction] = useState(null);
  const [shortcutMap, setShortcutMap] = useState(() => {
    const cached = localStorage.getItem('pendulum_shortcuts');
    return cached ? { ...defaultShortcuts, ...JSON.parse(cached) } : defaultShortcuts;
  });
  
  const [showGravityVector, setShowGravityVector] = useState(true);
  const [showTensionVector, setShowTensionVector] = useState(true);
  const [showRestoringVector, setShowRestoringVector] = useState(true);
  const [showGuideBanner, setShowGuideBanner] = useState(true);
  
  const [zoom, setZoom] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [time, setTime] = useState(0);

  // Physics refs
  const thetaRef = useRef((45 * Math.PI) / 180);
  const omegaRef = useRef(0);
  const timeRef = useRef(0);
  const historyRef = useRef([]); 
  
  const requestRef = useRef();
  const lastTimeRef = useRef();
  
  const simCanvasRef = useRef(null);
  const waveCanvasRef = useRef(null);
  const trigCanvasRef = useRef(null);
  const isDraggingRef = useRef(false);

  // Keyboard Shortcuts Listening during config
  useEffect(() => {
    if (!activeListeningAction) return;
    const handleKeyRecord = (e) => {
      e.preventDefault(); e.stopPropagation();
      let key = e.key;
      if (key === ' ') key = 'Space';
      const newMap = { ...shortcutMap, [activeListeningAction]: key.toLowerCase() };
      setShortcutMap(newMap);
      localStorage.setItem('pendulum_shortcuts', JSON.stringify(newMap));
      setActiveListeningAction(null);
    };
    window.addEventListener('keydown', handleKeyRecord, true);
    return () => window.removeEventListener('keydown', handleKeyRecord, true);
  }, [activeListeningAction, shortcutMap]);

  // Global Keydown Handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toUpperCase() : '';
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || isShortcutModalOpen || isConfigModalOpen) return;
      
      const key = e.key.toLowerCase();
      let spaceMatched = (e.key === ' ' && shortcutMap.togglePlay.toLowerCase() === 'space');

      if (key === shortcutMap.zoomIn.toLowerCase() || (e.ctrlKey && key === '=')) {
        e.preventDefault(); setZoom(z => Math.min(2.0, z + 0.1));
      } else if (key === shortcutMap.zoomOut.toLowerCase() || (e.ctrlKey && key === '-')) {
        e.preventDefault(); setZoom(z => Math.max(0.5, z - 0.1));
      } else if (key === shortcutMap.togglePlay.toLowerCase() || spaceMatched) {
        e.preventDefault(); togglePlay();
      } else if (key === shortcutMap.reset.toLowerCase()) {
        e.preventDefault(); handleReset();
      } else if (key === shortcutMap.toggleSidebar.toLowerCase()) {
        e.preventDefault(); setIsSidebarCollapsed(s => !s);
      } else if (key === shortcutMap.toggleSliders.toLowerCase()) {
        e.preventDefault(); setIsSlidersCardVisible(s => !s);
      } else if (key === shortcutMap.toggleCalcs.toLowerCase()) {
        e.preventDefault(); setIsCalcsCardVisible(s => !s);
      } else if (key === shortcutMap.toggleCharts.toLowerCase()) {
        e.preventDefault(); setIsChartsCardVisible(s => !s);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcutMap, isShortcutModalOpen, isConfigModalOpen]);

  // Preset gravity values
  const presets = [
    { label: 'Trái Đất (9.81)', val: 9.81 },
    { label: 'Mặt Trăng (1.62)', val: 1.62 },
    { label: 'Sao Hỏa (3.72)', val: 3.72 },
    { label: 'Sao Mộc (24.79)', val: 24.79 }
  ];

  const handleReset = () => {
    setLength(2.0); setGravity(9.81); setMass(1.0); setDamping(0.00); setInitAngle(45); setZoom(1.0);
    thetaRef.current = (45 * Math.PI) / 180; omegaRef.current = 0; timeRef.current = 0; historyRef.current = []; setTime(0);
  };

  const rk4 = (th, om, dt) => {
    const g = gravity, l = length, b = damping, m = mass;
    const f = (t, o) => ({ dt: o, do: -(g/l)*Math.sin(t) - (b/m)*o });
    const k1 = f(th, om);
    const k2 = f(th + 0.5*dt*k1.dt, om + 0.5*dt*k1.do);
    const k3 = f(th + 0.5*dt*k2.dt, om + 0.5*dt*k2.do);
    const k4 = f(th + dt*k3.dt, om + dt*k3.do);
    return { theta: th + (dt/6)*(k1.dt + 2*k2.dt + 2*k3.dt + k4.dt), omega: om + (dt/6)*(k1.do + 2*k2.do + 2*k3.do + k4.do) };
  };

  useEffect(() => {
    if (!isPlaying && !isDraggingRef.current) {
      thetaRef.current = (initAngle * Math.PI) / 180;
      omegaRef.current = 0; timeRef.current = 0; historyRef.current = []; setTime(0);
    }
  }, [initAngle, isPlaying]);

  useEffect(() => {
    const animate = (timestamp) => {
      if (lastTimeRef.current !== undefined && isPlaying && !isDraggingRef.current) {
        let dt = (timestamp - lastTimeRef.current) / 1000;
        if (dt > 0.05) dt = 0.05; 
        const res = rk4(thetaRef.current, omegaRef.current, dt);
        thetaRef.current = res.theta; omegaRef.current = res.omega; timeRef.current += dt;
        historyRef.current.push({ t: timeRef.current, th: thetaRef.current, v: omegaRef.current * length, sin: Math.sin(thetaRef.current), cos: Math.cos(thetaRef.current) });
        if (historyRef.current.length > 200) historyRef.current.shift();
        setTime(timeRef.current);
      } else if (!isPlaying || isDraggingRef.current) {
        setTime(timeRef.current);
      }
      lastTimeRef.current = timestamp;
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isPlaying, gravity, length, damping, mass]);

  const togglePlay = () => { setIsPlaying(prev => !prev); lastTimeRef.current = undefined; };

  const omegaVal = Math.sqrt(gravity / length);
  const periodVal = 2 * Math.PI * Math.sqrt(length / gravity);
  const sinHalfThetaSq = Math.pow(Math.sin((initAngle * Math.PI) / 360), 2);
  const exactPeriodVal = periodVal * (1 + (1/4)*sinHalfThetaSq + (9/64)*Math.pow(sinHalfThetaSq, 2));

  const currentAngleDeg = (thetaRef.current * 180) / Math.PI;
  const velocityMs = omegaRef.current * length;
  const currentX = length * Math.sin(thetaRef.current);
  const currentY = -length * Math.cos(thetaRef.current);
  
  const h = length * (1 - Math.cos(thetaRef.current));
  const potentialEnergy = mass * gravity * h;
  const kineticEnergy = 0.5 * mass * Math.pow(velocityMs, 2);
  const totalEnergy = potentialEnergy + kineticEnergy;

  // --- Mouse Drag Logic ---
  const getPivot = (canvas) => ({ x: canvas.width / 2, y: 60 });
  const handleMouseDown = (e) => {
    const canvas = simCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const P = getPivot(canvas);
    const scale = 110 * zoom;
    const bx = P.x + (length * scale) * Math.sin(thetaRef.current);
    const by = P.y + (length * scale) * Math.cos(thetaRef.current);
    
    if (Math.hypot(mx - bx, my - by) < 40 + mass * 5 * zoom) {
      isDraggingRef.current = true; setIsPlaying(false); omegaRef.current = 0; historyRef.current = [];
    }
  };
  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    const canvas = simCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const P = getPivot(canvas);
    let newTheta = Math.max(-Math.PI/2.2, Math.min(Math.PI/2.2, Math.atan2(mx - P.x, my - P.y)));
    thetaRef.current = newTheta; omegaRef.current = 0;
    setInitAngle(Math.max(limits.t0Min, Math.min(limits.t0Max, Math.round(Math.abs((newTheta * 180) / Math.PI)))));
    setTime(timeRef.current);
  };
  const handleMouseUpOrLeave = () => { if (isDraggingRef.current) { isDraggingRef.current = false; timeRef.current = 0; } };

  // --- Draw Physics Simulation ---
  const drawArrow = (ctx, fromx, fromy, tox, toy, color) => {
    const headlen = 8; const angle = Math.atan2(toy - fromy, tox - fromx);
    ctx.beginPath(); ctx.moveTo(fromx, fromy); ctx.lineTo(tox, toy); ctx.stroke();
    ctx.beginPath(); ctx.fillStyle = color;
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.fill();
  };

  useEffect(() => {
    const canvas = simCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width; const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const isDark = theme === 'dark';
    
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const P = getPivot(canvas); const scale = 110 * zoom; const lPx = length * scale; const angle = thetaRef.current;
    const bx = P.x + lPx * Math.sin(angle); const by = P.y + lPx * Math.cos(angle);

    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(P.x - 40, P.y); ctx.lineTo(P.x + 40, P.y); ctx.stroke();

    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)'; ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x, P.y + scale * limits.lMax); ctx.stroke(); ctx.setLineDash([]);

    ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 1.5; ctx.beginPath();
    if (angle > 0) ctx.arc(P.x, P.y, 40, Math.PI / 2, Math.PI / 2 + angle);
    else ctx.arc(P.x, P.y, 40, Math.PI / 2 + angle, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#ec4899'; ctx.font = '11px monospace'; ctx.fillText(`θ = ${currentAngleDeg.toFixed(1)}°`, P.x + (angle > 0 ? 15 : -65), P.y + 55);

    ctx.strokeStyle = isDark ? '#f1f3f9' : '#0f172a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(bx, by); ctx.stroke();

    const forceScale = 20 * zoom; 
    if (showGravityVector) {
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; drawArrow(ctx, bx, by, bx, by + mass * gravity * forceScale, '#ef4444');
      ctx.fillStyle = '#ef4444'; ctx.font = '10px sans-serif'; ctx.fillText('Fg', bx + 8, by + mass * gravity * forceScale + 2);
    }
    if (showTensionVector) {
      const tensionVal = mass * gravity * Math.cos(angle) + mass * Math.pow(omegaRef.current * length, 2) / length;
      const tx = bx - tensionVal * Math.sin(angle) * forceScale; const ty = by - tensionVal * Math.cos(angle) * forceScale;
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; drawArrow(ctx, bx, by, tx, ty, '#3b82f6');
      ctx.fillStyle = '#3b82f6'; ctx.fillText('T', tx - 15 * Math.sin(angle) - 10, ty - 5);
    }
    if (showRestoringVector) {
      const fRest = -mass * gravity * Math.sin(angle);
      const rx = bx + fRest * Math.cos(angle) * forceScale; const ry = by - fRest * Math.sin(angle) * forceScale;
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2; drawArrow(ctx, bx, by, rx, ry, '#22c55e');
      ctx.fillStyle = '#22c55e'; ctx.fillText('Fr', rx + (fRest > 0 ? 5 : -15), ry + (fRest > 0 ? 12 : -5));
    }

    const bobRadius = (12 + mass * 4) * Math.sqrt(zoom);
    const bobGradient = ctx.createRadialGradient(bx - 3, by - 3, 2, bx, by, bobRadius);
    if (isDark) { bobGradient.addColorStop(0, '#a855f7'); bobGradient.addColorStop(1, '#6b21a8'); } 
    else { bobGradient.addColorStop(0, '#c084fc'); bobGradient.addColorStop(1, '#7e22ce'); }
    
    ctx.fillStyle = bobGradient; ctx.shadowBlur = 10; ctx.shadowColor = 'rgba(168, 85, 247, 0.4)';
    ctx.beginPath(); ctx.arc(bx, by, bobRadius, 0, 2 * Math.PI); ctx.fill(); ctx.shadowBlur = 0; 
    ctx.strokeStyle = isDark ? '#fff' : '#000'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(P.x, P.y, 5, 0, 2 * Math.PI); ctx.fill();

    // Draw pause stats on canvas
    if (!isPlaying && !isDraggingRef.current) {
      ctx.fillStyle = isDark ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.85)';
      ctx.fillRect(bx + 15, by - 65, 120, 60);
      ctx.strokeStyle = 'var(--accent-cyan)'; ctx.lineWidth = 1;
      ctx.strokeRect(bx + 15, by - 65, 120, 60);
      ctx.fillStyle = isDark ? '#fff' : '#0f172a';
      ctx.font = '10px monospace';
      ctx.fillText(`v  = ${velocityMs.toFixed(3)} m/s`, bx + 22, by - 48);
      ctx.fillText(`PE = ${potentialEnergy.toFixed(3)} J`, bx + 22, by - 33);
      ctx.fillText(`KE = ${kineticEnergy.toFixed(3)} J`, bx + 22, by - 18);
      ctx.fillText(`θ  = ${(angle * 180 / Math.PI).toFixed(1)}°`, bx + 22, by - 3);
    }

    if (isDraggingRef.current) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.arc(bx, by, bobRadius + 8, 0, 2 * Math.PI); ctx.fill();
    }
  }, [length, gravity, mass, damping, time, theme, zoom, showGravityVector, showTensionVector, showRestoringVector, limits.lMax, isPlaying]);

  // --- Draw Charts ---
  const drawChart = (canvas, dataSets, yMin, yMax, formatYAxis) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d'); const w = canvas.width; const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const isDark = theme === 'dark';
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, h/2); ctx.lineTo(w, h/2); ctx.stroke();

    const pts = historyRef.current; if (pts.length < 2) return;
    dataSets.forEach(ds => {
      ctx.strokeStyle = ds.color; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = (i / (pts.length - 1)) * w;
        let val = Math.max(yMin, Math.min(yMax, ds.mapFunc(pts[i])));
        const y = h/2 - (val / yMax) * (h/2 * 0.85);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.fillStyle = isDark ? '#9aa2b5' : '#475569'; ctx.font = '9px monospace';
    ctx.fillText(formatYAxis(yMax), 5, 10); ctx.fillText('0', 5, h/2 - 3); ctx.fillText(formatYAxis(yMin), 5, h - 5);
  };

  useEffect(() => {
    drawChart(waveCanvasRef.current, [
      { color: '#a855f7', mapFunc: p => (p.th * 180)/Math.PI },
      { color: '#eab308', mapFunc: p => p.v * 10 }
    ], -90, 90, (v) => `${v}°`);
    drawChart(trigCanvasRef.current, [
      { color: '#22c55e', mapFunc: p => p.sin },
      { color: '#ef4444', mapFunc: p => p.cos }
    ], -1.2, 1.2, (v) => v.toFixed(1));
  }, [time, theme]);

  // --- UI Components ---
  const renderSlidersCard = () => {
    const isSmallAngle = initAngle <= 15;
    return (
      <section className="card glass-card">
        <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsSlidersCardVisible(!isSlidersCardVisible)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Settings size={18} /> Cấu hình tham số
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '9px', fontWeight: 'bold', padding: '3px 6px', borderRadius: '4px', textTransform: 'uppercase', backgroundColor: isSmallAngle ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: isSmallAngle ? '#4ade80' : '#fbbf24', border: `1px solid ${isSmallAngle ? '#22c55e50' : '#f59e0b50'}` }}>
              {isSmallAngle ? 'Góc Nhỏ' : 'Góc Lớn'}
            </span>
            <span style={{ display: 'inline-flex', opacity: 0.8 }}>{isSlidersCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}</span>
          </div>
        </h2>
        {isSlidersCardVisible && (
          <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="slider-row">
              <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label>Chiều dài l (m):</label><span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{length.toFixed(2)} m</span>
              </div>
              <input type="range" min={limits.lMin} max={limits.lMax} step="0.1" value={length} onChange={(e) => setLength(parseFloat(e.target.value))} />
            </div>
            <div className="slider-row">
              <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label>Khối lượng m (kg):</label><span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{mass.toFixed(1)} kg</span>
              </div>
              <input type="range" min={limits.mMin} max={limits.mMax} step="0.1" value={mass} onChange={(e) => setMass(parseFloat(e.target.value))} />
            </div>
            <div className="slider-row">
              <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label>Trọng trường g (m/s²):</label><span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{gravity.toFixed(2)}</span>
              </div>
              <input type="range" min={limits.gMin} max={limits.gMax} step="0.1" value={gravity} onChange={(e) => setGravity(parseFloat(e.target.value))} />
            </div>
            <div className="slider-row">
              <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label>Góc thả ban đầu θ₀:</label>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>
                  {initAngle}° <span style={{fontSize: '9px', opacity: 0.8}}>/ {(initAngle * Math.PI / 180).toFixed(3)} rad</span>
                </span>
              </div>
              <input type="range" min={limits.t0Min} max={limits.t0Max} step="1" value={initAngle} onChange={(e) => setInitAngle(parseInt(e.target.value))} />
            </div>
            <button onClick={() => setIsConfigModalOpen(true)} style={{ marginTop: '8px', padding: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '6px', color: 'var(--text-secondary)', fontSize: '11px', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
              ⚙ Cấu hình giới hạn thanh trượt
            </button>
          </div>
        )}
      </section>
    );
  };

  const renderCalcsCard = () => (
    <section className="card glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsCalcsCardVisible(!isCalcsCardVisible)}>
        <h3 className="card-title" style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><Activity size={18} /> Động Lực Học & Kết quả</h3>
        <span style={{ display: 'inline-flex', opacity: 0.8, color: 'var(--text-secondary)' }}>{isCalcsCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}</span>
      </div>
      {isCalcsCardVisible && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div style={{ background: 'rgba(128,128,128,0.1)', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '2px' }}>Chu kỳ T₀</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-cyan)' }}>{formatFraction(periodVal)} s</div>
            </div>
            <div style={{ background: 'rgba(128,128,128,0.1)', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '2px' }}>Chu kỳ RK4</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-purple)' }}>{formatFraction(exactPeriodVal)} s</div>
            </div>
            <div style={{ background: 'rgba(128,128,128,0.1)', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '2px' }}>Tần số góc ω</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{formatFraction(omegaVal)} rad/s</div>
            </div>
            <div style={{ background: 'rgba(128,128,128,0.1)', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '2px' }}>Góc θ hiện tại</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                {currentAngleDeg.toFixed(2)}° <span style={{fontSize: '9px', opacity: 0.8, fontWeight: 'normal'}}>({(thetaRef.current).toFixed(3)} rad)</span>
              </div>
            </div>
            <div style={{ background: 'rgba(128,128,128,0.1)', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '2px' }}>Tọa độ X</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{formatFraction(currentX)} m</div>
            </div>
            <div style={{ background: 'rgba(128,128,128,0.1)', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '2px' }}>Tọa độ Y</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{formatFraction(currentY)} m</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}><span>Vận tốc dài v:</span><span style={{ color: 'var(--text-primary)', fontFamily: 'monospace', fontWeight: 'bold' }}>{formatFraction(velocityMs)} m/s</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}><span>Động năng KE:</span><span style={{ color: '#ef4444', fontFamily: 'monospace', fontWeight: 'bold' }}>{formatFraction(kineticEnergy)} J</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}><span>Thế năng PE:</span><span style={{ color: '#22c55e', fontFamily: 'monospace', fontWeight: 'bold' }}>{formatFraction(potentialEnergy)} J</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '4px' }}><span>Cơ năng E:</span><span style={{ color: '#f59e0b', fontFamily: 'monospace', fontWeight: 'bold' }}>{formatFraction(totalEnergy)} J</span></div>
          </div>
        </div>
      )}
    </section>
  );

  const renderChartsCard = () => (
    <section className="card glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsChartsCardVisible(!isChartsCardVisible)}>
        <h3 className="card-title" style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><Waves size={18} /> Biểu đồ Dao động</h3>
        <span style={{ display: 'inline-flex', opacity: 0.8, color: 'var(--text-secondary)' }}>{isChartsCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}</span>
      </div>
      {isChartsCardVisible && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}><span>Đồ thị li độ góc và vận tốc</span><div style={{ display: 'flex', gap: '6px' }}><span style={{ color: '#a855f7' }}>● θ(t)</span><span style={{ color: '#eab308' }}>● v(t)*10</span></div></div>
            <div style={{ width: '100%', height: '100px', background: 'rgba(0,0,0,0.3)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}><canvas ref={waveCanvasRef} width={380} height={100} style={{ width: '100%', height: '100%', display: 'block' }} /></div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}><span>Lượng giác học</span><div style={{ display: 'flex', gap: '6px' }}><span style={{ color: '#22c55e' }}>● sin(θ)</span><span style={{ color: '#ef4444' }}>● cos(θ)</span></div></div>
            <div style={{ width: '100%', height: '100px', background: 'rgba(0,0,0,0.3)', borderRadius: '6px', border: '1px solid var(--glass-border)' }}><canvas ref={trigCanvasRef} width={380} height={100} style={{ width: '100%', height: '100%', display: 'block' }} /></div>
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className="app-layout" style={{ display: 'flex', height: '100vh', width: '100vw', boxSizing: 'border-box', overflow: 'hidden' }}>
      
      {/* Sidebar */}
      <aside className="sidebar" style={{ width: isSidebarCollapsed ? '0px' : '460px', overflowY: isSidebarCollapsed ? 'hidden' : 'auto', overflowX: 'hidden', transition: 'width 0.3s ease-in-out, visibility 0.3s', visibility: isSidebarCollapsed ? 'hidden' : 'visible', display: 'flex', flexDirection: 'column' }}>
        <header className="sidebar-header">
          <button className="theme-toggle-btn" onClick={() => navigate('/')} title="Trang chủ" style={{ marginRight: '6px' }}><ArrowLeft size={18} /></button>
          <div style={{ flex: 1 }}>
            <h1>Con lắc đơn</h1>
            <p className="subtitle">Mô phỏng Động lực học & Runge-Kutta 4</p>
          </div>
          <button className="theme-toggle-btn" onClick={() => setIsHandbookOpen(true)} title="Tài liệu Công thức" style={{ marginRight: '6px', color: 'var(--accent-purple)' }}><Book size={18} /></button>
          <button className="theme-toggle-btn" onClick={() => setIsSidebarCollapsed(true)} title="Ẩn sidebar" style={{ marginRight: '6px' }}><ChevronLeft size={18} /></button>
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Giao diện">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        </header>

        {renderSlidersCard()}
        {renderCalcsCard()}
        {renderChartsCard()}

        <footer style={{ padding: '24px 16px', marginTop: 'auto', borderTop: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '11px', color: 'var(--text-secondary)', textAlign: 'center' }}>
          <div>© 2026 Minh Pham Digital. Dự án trực quan hóa Vật Lý.</div>
        </footer>
      </aside>

      {/* Main Viewport */}
      <main className="main-viewport" style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1, position: 'relative' }}>
        
        {/* Hamburger */}
        {isSidebarCollapsed && (
          <button className="theme-toggle-btn" onClick={() => setIsSidebarCollapsed(false)} title="Mở bảng điều khiển" style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 99, background: 'var(--panel-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}><Menu size={18} /></button>
        )}

        {/* Top-Right: Legend */}
        <div className="legend-overlay" style={{ position: 'absolute', top: '20px', right: '20px', width: '240px', padding: '12px', background: 'rgba(14, 15, 20, 0.85)', border: '1px solid var(--glass-border)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 90 }}>
          <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: '#e2e8f0', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsLegendCollapsed(!isLegendCollapsed)}>
            <span>Chú giải Vector lực</span>
            <span style={{ opacity: 0.8 }}>{isLegendCollapsed ? <Eye size={12} /> : <EyeOff size={12} />}</span>
          </h3>
          {!isLegendCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', marginTop: '4px' }}>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span className="legend-dot" style={{ backgroundColor: '#ef4444', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }}></span><span style={{color: '#e2e8f0'}}>Trọng lực Fg (Đỏ)</span></div>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span className="legend-dot" style={{ backgroundColor: '#3b82f6', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }}></span><span style={{color: '#e2e8f0'}}>Lực căng dây T (Xanh lam)</span></div>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span className="legend-dot" style={{ backgroundColor: '#22c55e', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }}></span><span style={{color: '#e2e8f0'}}>Lực kéo về Fr (Xanh lá)</span></div>
            </div>
          )}
        </div>

        {/* Bottom Action Bar (Controls + Guide + Presets) */}
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', pointerEvents: 'none', zIndex: 90 }}>
          
          {/* Bottom-Left: Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', pointerEvents: 'auto' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={togglePlay} style={{ background: 'var(--panel-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-lg)' }} title="Play/Pause">
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button onClick={handleReset} style={{ background: 'var(--panel-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-lg)' }} title="Reset">
                <RotateCw size={18} />
              </button>
              <button onClick={() => setIsShortcutModalOpen(true)} style={{ background: 'var(--panel-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--accent-purple)', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-lg)' }} title="Phím tắt">
                <Keyboard size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center', background: 'var(--panel-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '2px', boxShadow: 'var(--shadow-lg)' }}>
              <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><ZoomOut size={16} /></button>
              <span style={{ fontSize: '11px', fontWeight: 'bold', minWidth: '35px', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom(z => Math.min(2.0, z + 0.1))} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><ZoomIn size={16} /></button>
            </div>
          </div>

          {/* Guide Banner */}
          {showGuideBanner && (
            <div className="instruction-overlay" style={{ pointerEvents: 'auto', maxWidth: '420px', flex: 1, margin: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '8px 12px', background: 'rgba(14, 15, 20, 0.85)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                <HelpCircle size={15} style={{ color: 'var(--accent-cyan)' }} />
                <span style={{ fontSize: '11px', lineHeight: '1.4', color: '#fff' }}>
                  Kéo quả nặng để đổi góc thả. Nhấn phím tắt (vd: `{shortcutMap.togglePlay === 'space' ? 'Space' : shortcutMap.togglePlay.toUpperCase()}` để Dừng/Chạy, `{shortcutMap.reset.toUpperCase()}` để Reset).
                </span>
              </div>
              <button onClick={() => setShowGuideBanner(false)} style={{ background: 'none', border: 'none', color: '#9aa2b5', cursor: 'pointer' }}><X size={14} /></button>
            </div>
          )}

          {/* Bottom-Right: Visibility settings */}
          <div className="view-presets-overlay" style={{ width: '260px', padding: '12px', background: 'rgba(14, 15, 20, 0.85)', border: '1px solid var(--glass-border)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '8px', pointerEvents: 'auto' }}>
            <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsBottomRightCollapsed(!isBottomRightCollapsed)}>
              <span>Tùy chỉnh hiển thị</span>
              <span style={{ opacity: 0.8 }}>{isBottomRightCollapsed ? <Eye size={12} /> : <EyeOff size={12} />}</span>
            </h3>
            {!isBottomRightCollapsed && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                  <label style={{ fontSize: '9px', fontWeight: 'bold', color: '#e2e8f0', textTransform: 'uppercase' }}>Hiển thị Vector Lực</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}><input type="checkbox" checked={showGravityVector} onChange={e => setShowGravityVector(e.target.checked)} /><span style={{ color: '#ef4444' }}>Trọng lực Fg</span></div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}><input type="checkbox" checked={showTensionVector} onChange={e => setShowTensionVector(e.target.checked)} /><span style={{ color: '#3b82f6' }}>Lực căng T</span></div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}><input type="checkbox" checked={showRestoringVector} onChange={e => setShowRestoringVector(e.target.checked)} /><span style={{ color: '#22c55e' }}>Lực kéo về Fr</span></div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                  <label style={{ fontSize: '9px', fontWeight: 'bold', color: '#e2e8f0', textTransform: 'uppercase' }}>Preset Trọng lực g</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {presets.map(p => (
                      <button key={p.label} onClick={() => setGravity(p.val)} style={{ fontSize: '9px', padding: '3px 6px', color: gravity === p.val ? '#fff' : 'var(--accent-cyan)', background: gravity === p.val ? 'var(--accent-cyan)' : 'rgba(6, 182, 212, 0.05)', border: '1px solid var(--glass-border)', borderRadius: '4px', cursor: 'pointer' }}>{p.label.split(' ')[0]}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}><input type="checkbox" checked={showGuideBanner} onChange={e => setShowGuideBanner(e.target.checked)} /><span style={{ color: '#e2e8f0' }}>Thanh hướng dẫn (Dưới)</span></div>
              </div>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div style={{ flex: 1, width: '100%', height: '100%', background: theme === 'dark' ? '#0e0f14' : '#f1f5f9' }}>
          <canvas ref={simCanvasRef} width={800} height={600} style={{ width: '100%', height: '100%', display: 'block', cursor: isDraggingRef.current ? 'grabbing' : 'grab' }} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUpOrLeave} onMouseLeave={handleMouseUpOrLeave} />
        </div>

      </main>

      {/* --- Modals --- */}
      
      {/* Config Limits Modal */}
      {isConfigModalOpen && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 999999999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-container glass-card" style={{ width: '400px', background: 'var(--panel-bg)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Settings size={18}/> Cấu Hình Tham Số (Min/Max)</h3>
              <button onClick={() => setIsConfigModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px', gap: '8px', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Chiều dài l (m)</span>
                <input type="number" value={limits.lMin} onChange={e => setLimits({...limits, lMin: parseFloat(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                <input type="number" value={limits.lMax} onChange={e => setLimits({...limits, lMax: parseFloat(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px', gap: '8px', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Khối lượng m (kg)</span>
                <input type="number" value={limits.mMin} onChange={e => setLimits({...limits, mMin: parseFloat(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                <input type="number" value={limits.mMax} onChange={e => setLimits({...limits, mMax: parseFloat(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px', gap: '8px', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Trọng trường g</span>
                <input type="number" value={limits.gMin} onChange={e => setLimits({...limits, gMin: parseFloat(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                <input type="number" value={limits.gMax} onChange={e => setLimits({...limits, gMax: parseFloat(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 60px', gap: '8px', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Góc thả θ₀ (°)</span>
                <input type="number" value={limits.t0Min} onChange={e => setLimits({...limits, t0Min: parseInt(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                <input type="number" value={limits.t0Max} onChange={e => setLimits({...limits, t0Max: parseInt(e.target.value)})} style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', color: '#fff' }} />
              </div>
            </div>
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setIsConfigModalOpen(false)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}>Hủy</button>
              <button onClick={() => setIsConfigModalOpen(false)} style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: 'var(--accent-cyan)', color: '#fff', cursor: 'pointer', fontWeight: 'bold' }}>Lưu cấu hình</button>
            </div>
          </div>
        </div>
      )}

      {/* Shortcuts Config Modal */}
      {isShortcutModalOpen && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 999999999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-container glass-card" style={{ width: '400px', background: 'var(--panel-bg)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '14px', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '8px' }}><Keyboard size={18}/> Phím Tắt Hệ Thống</h3>
              <button onClick={() => setIsShortcutModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '60vh', overflowY: 'auto' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Click vào ô tương ứng và nhấn một phím bất kỳ trên bàn phím để gán lại phím tắt.</p>
              {[
                { key: 'togglePlay', label: 'Chạy / Tạm dừng mô phỏng' },
                { key: 'reset', label: 'Reset trạng thái' },
                { key: 'zoomIn', label: 'Phóng to (Zoom In)' },
                { key: 'zoomOut', label: 'Thu nhỏ (Zoom Out)' },
                { key: 'toggleSidebar', label: 'Đóng / Mở Sidebar' },
                { key: 'toggleSliders', label: 'Đóng / Mở Thẻ Tham Số' },
                { key: 'toggleCalcs', label: 'Đóng / Mở Thẻ Động Lực Học' },
                { key: 'toggleCharts', label: 'Đóng / Mở Thẻ Biểu Đồ' },
              ].map(item => (
                <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', background: 'rgba(0,0,0,0.2)', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                  <span style={{ color: 'var(--text-primary)' }}>{item.label}</span>
                  <button 
                    onClick={() => setActiveListeningAction(item.key)}
                    style={{ background: activeListeningAction === item.key ? 'var(--accent-cyan)' : 'var(--panel-bg)', color: activeListeningAction === item.key ? '#000' : 'var(--text-primary)', border: '1px solid var(--glass-border)', padding: '4px 12px', borderRadius: '4px', cursor: 'pointer', fontFamily: 'monospace', minWidth: '40px', textAlign: 'center', fontWeight: 'bold' }}
                  >
                    {activeListeningAction === item.key ? 'Nhấn phím...' : (shortcutMap[item.key] === ' ' ? 'Space' : shortcutMap[item.key].toUpperCase())}
                  </button>
                </div>
              ))}
            </div>
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => { setShortcutMap(defaultShortcuts); localStorage.setItem('pendulum_shortcuts', JSON.stringify(defaultShortcuts)); }} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '12px' }}>Khôi phục mặc định</button>
            </div>
          </div>
        </div>
      )}

      {/* Handbook Formulas Modal */}
      {isHandbookOpen && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 999999999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-container glass-card" style={{ width: '500px', maxHeight: '80vh', background: 'var(--panel-bg)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Book size={18}/> Sổ Tay Công Thức Lý Thuyết</h3>
              <button onClick={() => setIsHandbookOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', color: 'var(--text-primary)', fontSize: '13px' }}>
              <div>
                <strong style={{ color: 'var(--accent-cyan)' }}>1. Chu kỳ dao động tự do (Góc nhỏ)</strong>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', marginTop: '6px', textAlign: 'center' }}><Latex math={`T_0 = 2\\pi \\sqrt{\\frac{l}{g}}`} /></div>
              </div>
              <div>
                <strong style={{ color: 'var(--accent-purple)' }}>2. Tần số góc</strong>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', marginTop: '6px', textAlign: 'center' }}><Latex math={`\\omega = \\sqrt{\\frac{g}{l}}`} /></div>
              </div>
              <div>
                <strong style={{ color: '#eab308' }}>3. Phương trình chuyển động (Góc lớn)</strong>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Sử dụng chuỗi phân tích để tính xấp xỉ bậc cao hoặc giải số RK4:</p>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', marginTop: '6px', textAlign: 'center' }}><Latex math={`\\frac{d^2\\theta}{dt^2} = -\\frac{g}{l}\\sin\\theta`} /></div>
              </div>
              <div>
                <strong style={{ color: '#22c55e' }}>4. Cơ năng toàn phần</strong>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', marginTop: '6px', textAlign: 'center' }}><Latex math={`E = \\frac{1}{2}mv^2 + mgl(1 - \\cos\\theta)`} /></div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PendulumVisualizer;
