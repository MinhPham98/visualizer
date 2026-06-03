import React, { useState, useEffect, useRef } from 'react';
import { Waves, ArrowLeft, Sun, Moon, Lock, Unlock, RotateCw, Play, Pause, ZoomIn, ZoomOut, ChevronLeft, Eye, EyeOff, Menu, HelpCircle, X } from 'lucide-react';
import 'katex/dist/katex.min.css';
import katex from 'katex';

// KaTeX Helper
const Latex = ({ math, block = false }) => {
  const containerRef = useRef();
  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(math, containerRef.current, {
          displayMode: block,
          throwOnError: false
        });
      } catch (e) {
        containerRef.current.textContent = math;
      }
    }
  }, [math, block]);
  return <span ref={containerRef} />;
};

const PendulumVisualizer = ({ navigate, theme, toggleTheme }) => {
  // Simulator parameters
  const [length, setLength] = useState(2.0); // l (meters)
  const [gravity, setGravity] = useState(9.8); // g (m/s^2)
  const [mass, setMass] = useState(1.0); // m (kg)
  const [damping, setDamping] = useState(0.05); // b (friction coefficient)
  const [initAngle, setInitAngle] = useState(45); // theta_0 (degrees)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSlidersCardVisible, setIsSlidersCardVisible] = useState(true);
  const [isCalcsCardVisible, setIsCalcsCardVisible] = useState(true);
  
  const [isComparisonCollapsed, setIsComparisonCollapsed] = useState(false);
  const [isLegendCollapsed, setIsLegendCollapsed] = useState(true);
  const [isBottomRightCollapsed, setIsBottomRightCollapsed] = useState(false);
  const [isWaveGraphCollapsed, setIsWaveGraphCollapsed] = useState(false);

  const [showGravityVector, setShowGravityVector] = useState(true);
  const [showTensionVector, setShowTensionVector] = useState(true);
  const [showRestoringVector, setShowRestoringVector] = useState(true);
  const [showWaveGraph, setShowWaveGraph] = useState(true);
  const [showGuideBanner, setShowGuideBanner] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  
  // Running simulation state
  const [isPlaying, setIsPlaying] = useState(true);
  const [time, setTime] = useState(0);
  
  // Numerical state of pendulum
  const angleRef = useRef((45 * Math.PI) / 180);
  const angularVelocityRef = useRef(0);
  const timeRef = useRef(0);
  const historyRef = useRef([]); // holds past angles for scrolling chart

  const requestRef = useRef();
  const previousTimeRef = useRef();

  // Preset gravity values
  const presets = [
    { label: 'Trái Đất (9.8)', val: 9.8 },
    { label: 'Mặt Trăng (1.6)', val: 1.6 },
    { label: 'Sao Hỏa (3.7)', val: 3.7 },
    { label: 'Sao Mộc (24.8)', val: 24.8 }
  ];

  // Reset to default settings
  const handleReset = () => {
    setLength(2.0);
    setGravity(9.8);
    setMass(1.0);
    setDamping(0.05);
    setInitAngle(45);
    setZoom(1.0);
    angleRef.current = (45 * Math.PI) / 180;
    angularVelocityRef.current = 0;
    timeRef.current = 0;
    historyRef.current = [];
  };

  // Update starting angle when slider moves
  useEffect(() => {
    if (!isPlaying) {
      angleRef.current = (initAngle * Math.PI) / 180;
      angularVelocityRef.current = 0;
    }
  }, [initAngle, isPlaying]);

  // Main physical integrator loop (Runge-Kutta 2nd Order / Verlet)
  useEffect(() => {
    const animate = (timestamp) => {
      if (previousTimeRef.current !== undefined && isPlaying) {
        // Delta time (seconds)
        let dt = (timestamp - previousTimeRef.current) / 1000;
        if (dt > 0.1) dt = 0.1; // limit frame lag spike

        // Physics equation: theta'' = -(g/l)*sin(theta) - (damping/m)*theta'
        const theta = angleRef.current;
        const omega = angularVelocityRef.current;

        const alpha = -(gravity / length) * Math.sin(theta) - (damping / mass) * omega;
        
        // Update velocity and angle
        angularVelocityRef.current += alpha * dt;
        angleRef.current += angularVelocityRef.current * dt;
        timeRef.current += dt;

        // Save history for wave plot
        historyRef.current.push({
          t: timeRef.current,
          angle: angleRef.current
        });
        if (historyRef.current.length > 200) {
          historyRef.current.shift();
        }

        // Trigger react state update to redraw canvas
        setTime(timeRef.current);
      }
      previousTimeRef.current = timestamp;
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [length, gravity, mass, damping, isPlaying]);

  // Handle Pause/Play toggle
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    previousTimeRef.current = undefined;
  };

  // Calculations
  const omegaVal = Math.sqrt(gravity / length); // natural angular freq
  const periodVal = 2 * Math.PI * Math.sqrt(length / gravity); // T period (small angles)
  
  // Exact Period (using infinite series / power terms for larger angles)
  const sinHalfThetaSq = Math.pow(Math.sin((initAngle * Math.PI) / 360), 2);
  const exactPeriodVal = periodVal * (1 + (1/4)*sinHalfThetaSq + (9/64)*Math.pow(sinHalfThetaSq, 2));

  // Current physical variables
  const currentAngleDeg = (angleRef.current * 180) / Math.PI;
  const velocityMs = angularVelocityRef.current * length; // linear speed v = omega * r
  
  // Energy formulas
  const h = length * (1 - Math.cos(angleRef.current));
  const potentialEnergy = mass * gravity * h;
  const kineticEnergy = 0.5 * mass * Math.pow(velocityMs, 2);
  const totalEnergy = potentialEnergy + kineticEnergy;

  // Refs for drawing canvases
  const simCanvasRef = useRef(null);
  const chartCanvasRef = useRef(null);

  // Draw Physics simulation
  useEffect(() => {
    const canvas = simCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Clear background
    ctx.clearRect(0, 0, w, h);

    const isDark = theme === 'dark';
    
    // Draw grid helpers
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Pivot origin point (centered horizontally near the top)
    const px = w / 2;
    const py = 60;

    // Scale factors: 1 meter = 100 pixels
    const scale = 110 * zoom;
    const lPx = length * scale;

    const angle = angleRef.current;
    const bx = px + lPx * Math.sin(angle);
    const by = py + lPx * Math.cos(angle);

    // Draw ceiling pivot support
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 40, py);
    ctx.lineTo(px + 40, py);
    ctx.stroke();

    // Draw central vertical dashed line (equilibrium position)
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + scale * 3);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw angle arc
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    // Arc of angle swept
    const arcRadius = 40;
    if (angle > 0) {
      ctx.arc(px, py, arcRadius, Math.PI / 2, Math.PI / 2 + angle);
    } else {
      ctx.arc(px, py, arcRadius, Math.PI / 2 + angle, Math.PI / 2);
    }
    ctx.stroke();

    // Draw angle theta text next to arc
    ctx.fillStyle = '#ec4899';
    ctx.font = '11px monospace';
    ctx.fillText(`θ = ${currentAngleDeg.toFixed(1)}°`, px + (angle > 0 ? 15 : -65), py + 55);

    // Draw rope/rod
    ctx.strokeStyle = isDark ? '#f1f3f9' : '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // Draw Force Vector Arrows (if bob is swinging)
    const forceScale = 20 * zoom; // scale forces for rendering along with zoom
    
    // 1. Gravity Force (Downward vector) - Red
    if (showGravityVector) {
      const fg = mass * gravity;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      drawArrow(ctx, bx, by, bx, by + fg * forceScale, '#ef4444');
      ctx.fillStyle = '#ef4444';
      ctx.font = '10px sans-serif';
      ctx.fillText('Fg (Gravity)', bx + 8, by + fg * forceScale + 2);
    }

    // 2. Tension Force (Along the rope vector) - Blue
    // Tension T = m*g*cos(theta) + m*v^2/l
    if (showTensionVector) {
      const tensionVal = mass * gravity * Math.cos(angle) + mass * Math.pow(velocityMs, 2) / length;
      const tx = bx - tensionVal * Math.sin(angle) * forceScale;
      const ty = by - tensionVal * Math.cos(angle) * forceScale;
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      drawArrow(ctx, bx, by, tx, ty, '#3b82f6');
      ctx.fillStyle = '#3b82f6';
      ctx.fillText('T (Tension)', tx - 65 * Math.sin(angle) - 10, ty - 5);
    }

    // 3. Restoring Force (Tangential direction vector) - Green
    // F_restoring = -m*g*sin(theta)
    if (showRestoringVector) {
      const fRest = -mass * gravity * Math.sin(angle);
      const rx = bx + fRest * Math.cos(angle) * forceScale;
      const ry = by - fRest * Math.sin(angle) * forceScale;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      drawArrow(ctx, bx, by, rx, ry, '#22c55e');
      ctx.fillStyle = '#22c55e';
      ctx.fillText('F_r (Restoring)', rx + (fRest > 0 ? 5 : -75), ry + (fRest > 0 ? 12 : -5));
    }

    // Draw mass bob (filled circle)
    const bobRadius = (12 + mass * 4) * Math.sqrt(zoom); // scale size with mass and zoom
    const bobGradient = ctx.createRadialGradient(bx - 3, by - 3, 2, bx, by, bobRadius);
    if (isDark) {
      bobGradient.addColorStop(0, '#a855f7');
      bobGradient.addColorStop(1, '#6b21a8');
    } else {
      bobGradient.addColorStop(0, '#c084fc');
      bobGradient.addColorStop(1, '#7e22ce');
    }
    ctx.fillStyle = bobGradient;
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(168, 85, 247, 0.4)';
    ctx.beginPath();
    ctx.arc(bx, by, bobRadius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0; // reset
    ctx.strokeStyle = isDark ? '#fff' : '#000';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw pivot center point
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, 2 * Math.PI);
    ctx.fill();
  }, [length, gravity, mass, damping, time, theme, zoom, showGravityVector, showTensionVector, showRestoringVector]);

  // Draw Scrolling Wave chart (Angle vs Time)
  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Clear background
    ctx.clearRect(0, 0, w, h);

    const isDark = theme === 'dark';
    
    // Draw center line
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Graph bounds (angles mapped between -90 and 90 degrees)
    const maxGraphAngle = (90 * Math.PI) / 180;
    const points = historyRef.current;
    
    if (points.length < 2) return;

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    for (let i = 0; i < points.length; i++) {
      const ratio = i / (points.length - 1);
      const x = ratio * w;
      
      // Map angle value to Y pixels: angle=0 => mid, angle=max => top
      const y = h / 2 - (points[i].angle / maxGraphAngle) * (h / 2 * 0.85);

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Draw labels
    ctx.fillStyle = isDark ? '#9aa2b5' : '#475569';
    ctx.font = '9px monospace';
    ctx.fillText('+90°', 5, 12);
    ctx.fillText('0°', 5, h / 2 - 3);
    ctx.fillText('-90°', 5, h - 5);
  }, [time, theme]);

  // Helper function to draw force arrows
  const drawArrow = (ctx, fromx, fromy, tox, toy, color) => {
    const headlen = 8; // length of head in pixels
    const dx = tox - fromx;
    const dy = toy - fromy;
    const angle = Math.atan2(dy, dx);

    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.stroke();

    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.fill();
  };

  const renderCalculationsContent = (isInsideSidebar) => (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsComparisonCollapsed(!isComparisonCollapsed)}>
        <h3 className="card-title" style={{ 
          fontSize: isInsideSidebar ? '14px' : '11px', 
          fontWeight: 'bold', 
          color: 'var(--accent-purple)', 
          textTransform: 'uppercase', 
          letterSpacing: '0.5px', 
          margin: 0, 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px' 
        }}>
          <Waves size={18} /> Động Lực Học Con Lắc
        </h3>
        <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8, color: 'var(--text-secondary)' }}>
          {isComparisonCollapsed ? <EyeOff size={14} /> : <Eye size={14} />}
        </span>
      </div>
      
      {!isComparisonCollapsed && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="formula-display" style={{ margin: 0, padding: '10px', background: 'rgba(0, 0, 0, 0.25)' }}>
            <div className="math-label" style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Chu kỳ dao động tự do (Góc nhỏ):</div>
            <div className="jacobi-formula" style={{ color: 'var(--accent-cyan)', background: 'rgba(6,182,212,0.08)', padding: '6px', borderRadius: '6px', margin: '4px 0', fontSize: '12px', display: 'block', textAlign: 'center' }}>
              <Latex math={`T_0 = 2\\pi \\sqrt{\\frac{l}{g}} = ${periodVal.toFixed(3)}s`} />
            </div>
          </div>

          <div className="formula-display" style={{ margin: 0, padding: '10px', background: 'rgba(0, 0, 0, 0.25)' }}>
            <div className="math-label" style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Chu kỳ dao động chính xác (Góc lớn):</div>
            <div className="jacobi-formula" style={{ color: 'var(--accent-purple)', background: 'rgba(168,85,247,0.08)', padding: '6px', borderRadius: '6px', margin: '4px 0', fontSize: '12px', display: 'block', textAlign: 'center' }}>
              <Latex math={`T \\approx T_0 \\left(1 + \\frac{1}{4}\\sin^2\\frac{\\theta_0}{2}\\right) = ${exactPeriodVal.toFixed(3)}s`} />
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
              <span>Lệch góc lớn:</span>
              <span style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>{(((exactPeriodVal - periodVal) / periodVal) * 100).toFixed(2)}%</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <span>Vận tốc v:</span>
              <span style={{ color: '#fff', fontFamily: 'monospace', fontWeight: 'bold' }}>{velocityMs.toFixed(2)} m/s</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <span>Thế năng PE:</span>
              <span style={{ color: '#22c55e', fontFamily: 'monospace', fontWeight: 'bold' }}>{potentialEnergy.toFixed(3)} J</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <span>Động năng KE:</span>
              <span style={{ color: '#ef4444', fontFamily: 'monospace', fontWeight: 'bold' }}>{kineticEnergy.toFixed(3)} J</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '4px' }}>
              <span>Cơ năng E:</span>
              <span style={{ color: '#f59e0b', fontFamily: 'monospace', fontWeight: 'bold' }}>{totalEnergy.toFixed(3)} J</span>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="app-layout" style={{ display: 'flex', height: '100vh', width: '100vw', boxSizing: 'border-box', overflow: 'hidden' }}>
      
      {/* Sidebar Controls */}
      <aside className="sidebar" style={{ 
        width: isSidebarCollapsed ? '0px' : '460px', 
        overflowY: isSidebarCollapsed ? 'hidden' : 'auto', 
        overflowX: 'hidden', 
        transition: 'width 0.3s ease-in-out, visibility 0.3s', 
        visibility: isSidebarCollapsed ? 'hidden' : 'visible',
        display: 'flex', 
        flexDirection: 'column' 
      }}>
        <header className="sidebar-header">
          <button 
            className="theme-toggle-btn"
            onClick={() => navigate('/')}
            title="Quay lại trang chủ"
            style={{ marginRight: '6px' }}
          >
            <ArrowLeft size={18} />
          </button>
          <div style={{ flex: 1 }}>
            <h1>Con lắc đơn 2D/3D</h1>
            <p className="subtitle">Mô phỏng Dao động cơ học & Lực</p>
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

        {/* Sliders Card */}
        <section className="card glass-card">
          <h2 className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsSlidersCardVisible(!isSlidersCardVisible)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Waves size={18} /> Cấu hình các tham số vật lý
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.8 }}>
              {isSlidersCardVisible ? <Eye size={14} /> : <EyeOff size={14} />}
            </span>
          </h2>
          
          {isSlidersCardVisible && (
            <div style={{ marginTop: '10px' }}>
              {/* Length slider */}
              <div className="slider-row" style={{ marginTop: '12px' }}>
                <div className="slider-header">
                  <label>Chiều dài dây l (m):</label>
                  <input 
                    type="number" className="number-input" step="0.1" min="0.5" max="4.0"
                    value={length} onChange={(e) => setLength(Math.max(0.5, parseFloat(e.target.value) || 2.0))} 
                  />
                </div>
                <input 
                  type="range" min="0.5" max="3.5" step="0.1" 
                  value={length} onChange={(e) => setLength(parseFloat(e.target.value))} 
                />
              </div>

              {/* Mass slider */}
              <div className="slider-row">
                <div className="slider-header">
                  <label>Khối lượng m (kg):</label>
                  <input 
                    type="number" className="number-input" step="0.1" min="0.1" max="5.0"
                    value={mass} onChange={(e) => setMass(Math.max(0.1, parseFloat(e.target.value) || 1.0))} 
                  />
                </div>
                <input 
                  type="range" min="0.1" max="2.0" step="0.1" 
                  value={mass} onChange={(e) => setMass(parseFloat(e.target.value))} 
                />
              </div>

              {/* Gravity slider */}
              <div className="slider-row">
                <div className="slider-header">
                  <label>Gia tốc trọng trường g (m/s²):</label>
                  <input 
                    type="number" className="number-input" step="0.1" min="1.0" max="30.0"
                    value={gravity} onChange={(e) => setGravity(Math.max(1.0, parseFloat(e.target.value) || 9.8))} 
                  />
                </div>
                <input 
                  type="range" min="1.0" max="26.0" step="0.2" 
                  value={gravity} onChange={(e) => setGravity(parseFloat(e.target.value))} 
                />
              </div>

              {/* Damping slider */}
              <div className="slider-row">
                <div className="slider-header">
                  <label>Hệ số cản/ma sát b:</label>
                  <input 
                    type="number" className="number-input" step="0.01" min="0" max="0.5"
                    value={damping} onChange={(e) => setDamping(Math.max(0, parseFloat(e.target.value) || 0))} 
                  />
                </div>
                <input 
                  type="range" min="0" max="0.3" step="0.01" 
                  value={damping} onChange={(e) => setDamping(parseFloat(e.target.value))} 
                />
              </div>

              {/* Starting Angle slider */}
              <div className="slider-row">
                <div className="slider-header">
                  <label>Góc lệch ban đầu θ₀ (°):</label>
                  <input 
                    type="number" className="number-input" min="5" max="90"
                    value={initAngle} onChange={(e) => setInitAngle(Math.max(5, Math.min(90, parseInt(e.target.value) || 45)))} 
                  />
                </div>
                <input 
                  type="range" min="5" max="90" step="5" 
                  value={initAngle} onChange={(e) => setInitAngle(parseInt(e.target.value))} 
                />
              </div>
            </div>
          )}
        </section>

        {/* Calculations/Dynamics Card */}
        <section className="card glass-card">
          {renderCalculationsContent(true)}
        </section>

        {/* Sidebar Footer */}
        <footer style={{
          padding: '24px 16px',
          marginTop: 'auto',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          fontSize: '11px',
          color: 'var(--text-secondary)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div>© 2026 Minh Pham Digital.</div>
          <div>Dự án trực quan hóa công thức Vật Lý phổ thông.</div>
        </footer>
      </aside>

      {/* Main Viewport Simulator */}
      <main className="main-viewport" style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1, position: 'relative' }}>
        
        {/* Menu Expand Button (Hamburger) */}
        {isSidebarCollapsed && (
          <button 
            className="theme-toggle-btn"
            onClick={() => setIsSidebarCollapsed(false)}
            title="Mở bảng điều khiển"
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              zIndex: 99,
              background: 'var(--panel-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-lg)',
              transition: 'all 0.2s'
            }}
          >
            <Menu size={18} />
          </button>
        )}

        {/* Top-Left Overlay: Real-time Wave Graph (Sine/Cosine) */}
        {showWaveGraph && (
          <div className="comparison-overlay" style={{
            position: 'absolute',
            top: '20px',
            left: isSidebarCollapsed ? '76px' : '20px',
            width: '320px',
            padding: '12px',
            background: 'rgba(14, 15, 20, 0.85)',
            border: '1px solid var(--glass-border)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            zIndex: 90
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsWaveGraphCollapsed(!isWaveGraphCollapsed)}>
              <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Đồ thị li độ góc θ(t)
              </span>
              <span style={{ opacity: 0.8, color: 'var(--text-secondary)' }}>
                {isWaveGraphCollapsed ? <EyeOff size={12} /> : <Eye size={12} />}
              </span>
            </div>
            
            {!isWaveGraphCollapsed && (
              <>
                <div style={{ width: '100%', height: '100px', background: 'rgba(0,0,0,0.3)', borderRadius: '6px', overflow: 'hidden' }}>
                  <canvas 
                    ref={chartCanvasRef} 
                    width={300} 
                    height={100} 
                    style={{ width: '100%', height: '100%', display: 'block' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#9aa2b5' }}>
                  <span>Quá khứ</span>
                  <span>Thời gian thực →</span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Top-Right Overlay: Legend / Chú giải */}
        <div className="legend-overlay" style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          width: '240px',
          padding: '12px',
          background: 'rgba(14, 15, 20, 0.85)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 90
        }}>
          <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsLegendCollapsed(!isLegendCollapsed)}>
            <span>Chú giải Vector lực</span>
            <span style={{ opacity: 0.8 }}>{isLegendCollapsed ? <Eye size={12} /> : <EyeOff size={12} />}</span>
          </h3>
          
          {!isLegendCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', marginTop: '4px' }}>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="legend-dot" style={{ backgroundColor: '#ef4444', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }}></span>
                <span>Trọng lực Fg (Đỏ)</span>
              </div>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="legend-dot" style={{ backgroundColor: '#3b82f6', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }}></span>
                <span>Lực căng dây T (Xanh lam)</span>
              </div>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="legend-dot" style={{ backgroundColor: '#22c55e', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }}></span>
                <span>Lực kéo về Fr (Xanh lá)</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Left Control Overlay (Play/Pause, Reset, Zoom) */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 90
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={togglePlay}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-lg)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-cyan)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
              title={isPlaying ? "Tạm dừng mô phỏng" : "Tiếp tục chạy mô phỏng"}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>

            <button
              onClick={handleReset}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-lg)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-cyan)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
              title="Đặt lại thông số mặc định"
            >
              <RotateCw size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '4px', alignItems: 'center', background: 'var(--panel-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '2px', boxShadow: 'var(--shadow-lg)' }}>
            <button
              onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              title="Thu nhỏ"
            >
              <ZoomOut size={16} />
            </button>
            <span style={{ fontSize: '11px', fontWeight: 'bold', minWidth: '35px', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(z => Math.min(2.0, z + 0.1))}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              title="Phóng to"
            >
              <ZoomIn size={16} />
            </button>
          </div>
        </div>

        {/* 2D Canvas Simulator viewport */}
        <div style={{ flex: 1, width: '100%', height: '100%', background: theme === 'dark' ? '#0e0f14' : '#f1f5f9' }}>
          <canvas 
            ref={simCanvasRef} 
            width={600} 
            height={500} 
            style={{ width: '100%', height: '100%', display: 'block' }} 
          />
        </div>

        {/* Bottom-Right Overlay: Custom settings / presets */}
        <div className="view-presets-overlay" style={{
          position: 'absolute',
          bottom: '20px',
          right: '20px',
          width: '260px',
          padding: '12px',
          background: 'rgba(14, 15, 20, 0.85)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 90
        }}>
          <h3 style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsBottomRightCollapsed(!isBottomRightCollapsed)}>
            <span>Tùy chỉnh hiển thị</span>
            <span style={{ opacity: 0.8 }}>{isBottomRightCollapsed ? <Eye size={12} /> : <EyeOff size={12} />}</span>
          </h3>

          {!isBottomRightCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              {/* Force Vector Toggles */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <label style={{ fontSize: '9px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Hiển thị Vector Lực</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}>
                  <input type="checkbox" id="g-vector" checked={showGravityVector} onChange={(e) => setShowGravityVector(e.target.checked)} />
                  <label htmlFor="g-vector" style={{ color: '#ef4444', cursor: 'pointer' }}>Trọng lực Fg</label>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}>
                  <input type="checkbox" id="t-vector" checked={showTensionVector} onChange={(e) => setShowTensionVector(e.target.checked)} />
                  <label htmlFor="t-vector" style={{ color: '#3b82f6', cursor: 'pointer' }}>Lực căng T</label>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}>
                  <input type="checkbox" id="r-vector" checked={showRestoringVector} onChange={(e) => setShowRestoringVector(e.target.checked)} />
                  <label htmlFor="r-vector" style={{ color: '#22c55e', cursor: 'pointer' }}>Kéo về Fr</label>
                </div>
              </div>

              {/* Gravity Presets */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <label style={{ fontSize: '9px', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Thiên thể (Trọng lực g)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {presets.map((preset) => (
                    <button 
                      key={preset.label} 
                      className={`btn-quick-angle ${gravity === preset.val ? 'active' : ''}`}
                      onClick={() => setGravity(preset.val)}
                      style={{ fontSize: '9px', padding: '3px 6px', color: 'var(--accent-cyan)', background: 'rgba(6, 182, 212, 0.05)', border: '1px solid var(--glass-border)', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      {preset.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wave Graph Toggle */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <input type="checkbox" id="wave-graph-chk" checked={showWaveGraph} onChange={(e) => setShowWaveGraph(e.target.checked)} />
                <label htmlFor="wave-graph-chk" style={{ cursor: 'pointer' }}>Đồ thị li độ θ(t)</label>
              </div>

              {/* Guide Banner Toggle */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px' }}>
                <input type="checkbox" id="guide-banner-chk" checked={showGuideBanner} onChange={(e) => setShowGuideBanner(e.target.checked)} />
                <label htmlFor="guide-banner-chk" style={{ cursor: 'pointer' }}>Thanh hướng dẫn</label>
              </div>
            </div>
          )}
        </div>



        {/* Guide banner footer */}
        {showGuideBanner && (
          <div className="instruction-overlay" style={{ 
            pointerEvents: 'auto', 
            maxWidth: '380px', 
            width: 'calc(100% - 40px)', 
            boxSizing: 'border-box',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            gap: '10px',
            padding: '8px 12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
              <HelpCircle size={15} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
              <span style={{ 
                fontSize: '9px', 
                fontWeight: 'bold', 
                color: 'var(--accent-cyan)', 
                background: 'rgba(6, 182, 212, 0.15)', 
                padding: '2px 6px', 
                borderRadius: '4px', 
                textTransform: 'uppercase',
                flexShrink: 0
              }}>
                HD
              </span>
              <span style={{ 
                fontSize: '11px', 
                lineHeight: '1.4', 
                color: '#fff', 
                overflow: 'hidden', 
                textOverflow: 'ellipsis', 
                whiteSpace: 'normal',
                flex: 1
              }}>
                Gia tốc g hướng xuống. Sức căng dây T giữ vật quỹ đạo cong. Ma sát b gây tắt dần.
              </span>
            </div>
            <button 
              onClick={() => setShowGuideBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#9aa2b5',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                borderRadius: '4px',
                transition: 'all 0.2s',
                flexShrink: 0
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#9aa2b5'}
              title="Đóng"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default PendulumVisualizer;
