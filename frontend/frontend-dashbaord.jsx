import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Users, UserCheck, UserX, Camera, ShieldAlert, Activity,
  Video, Truck, Eye, Bell, LayoutDashboard, CalendarCheck,
  UserPlus, AlertCircle, AlertTriangle, Shield, Layers,
  Bot, RefreshCw, Clock, CheckCircle, TrendingUp,
  Package, ArrowUpDown, MapPin, Home, BarChart3, ClipboardList,
  Clock as ClockIcon, AlertOctagon, Wifi, WifiOff, LogIn, LogOut,
  Coffee, Briefcase, Car, Calendar, TrendingDown, DoorOpen, FileText,
  ChevronDown
} from "lucide-react";
import { useTheme } from "../../ui/Settings/themeUtils";

// API Configuration
const API_URL_RAJYUG = import.meta.env.VITE_API_URL_RAJYUG;
const API_URL_CAMERA = "http://110.227.253.23:8702";
const API_URL_TRANSPORT = "http://110.227.253.23:8730";
const API_URL_VISITOR = "http://110.227.253.23:8730"; // Visitor API base URL
const INSTRUCTION_API_URLS = "http://110.227.253.23:8703";
const ASSEMBLY_API_URLS = import.meta.env.VITE_ASSEMBLY_API_URLS || "http://110.227.253.23:8709";

// ─── Custom Hooks ──────────────────────────────────────────────────────────────
const useTooltip = () => {
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0, content: "" });
  const showTooltip = (e, content) => setTooltip({ show: true, x: e.clientX + 14, y: e.clientY - 36, content });
  const hideTooltip = () => setTooltip({ show: false, x: 0, y: 0, content: "" });
  return { tooltip, showTooltip, hideTooltip };
};

// ─── Tooltip Portal ────────────────────────────────────────────────────────────
const TooltipPortal = ({ tooltip }) => {
  if (!tooltip.show) return null;
  return (
    <div style={{
      position: "fixed", left: tooltip.x, top: tooltip.y, zIndex: 9999,
      background: "rgba(15,23,42,0.97)", color: "#e2e8f0",
      padding: "6px 13px", borderRadius: 7, fontSize: 11, fontWeight: 600,
      pointerEvents: "none", whiteSpace: "nowrap",
      border: "1px solid rgba(148,163,184,0.15)",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)"
    }}>
      {tooltip.content}
    </div>
  );
};

// ─── Helper function to format time ───────────────────────────────────────────
const formatTime = (dateString) => {
  if (!dateString) return "Just now";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

// ─── Global Keyframe CSS ───────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

    * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }

    @keyframes barRise {
      from { transform: scaleY(0); transform-origin: bottom; }
      to   { transform: scaleY(1); transform-origin: bottom; }
    }
    @keyframes lineTrace {
      from { stroke-dashoffset: 2000; }
      to   { stroke-dashoffset: 0; }
    }
    @keyframes areaFade  { from { opacity: 0; } to { opacity: 1; } }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(18px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.96); }
      to   { opacity: 1; transform: scale(1); }
    }
    @keyframes pulseRing {
      0%   { transform: scale(0.8); opacity: 0.8; }
      100% { transform: scale(1.9); opacity: 0; }
    }
    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-14px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes countUp {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes adminPulse { 
      0%, 100% { opacity: 1; transform: scale(1); } 
      50% { opacity: 0.4; transform: scale(0.85); } 
    }
    @keyframes spin { 
      from { transform: rotate(0deg); } 
      to { transform: rotate(360deg); } 
    }
    
    .dash-card {
      transition: box-shadow 0.22s ease, transform 0.22s ease;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
    }
    .dash-card:hover {
      box-shadow: 0 8px 32px rgba(0,0,0,0.13) !important;
      transform: translateY(-2px);
    }
    .stat-card {
      transition: box-shadow 0.22s ease, transform 0.22s ease, border-color 0.22s ease;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
    }
    .stat-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 36px rgba(0,0,0,0.25) !important;
    }
    .filter-select {
      appearance: none;
      -webkit-appearance: none;
      outline: none;
      cursor: pointer;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .filter-select:focus {
      box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
      border-color: #6366f1 !important;
    }
    .activity-row {
      transition: background 0.18s ease, padding-left 0.18s ease;
      border-radius: 10px;
    }
    .activity-row:hover {
      background: rgba(99,102,241,0.05);
      padding-left: 8px;
    }
    .icon-wrap {
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    .icon-wrap:hover {
      transform: scale(1.12);
    }
    .bar-segment {
      transition: filter 0.18s ease;
    }
    .bar-segment:hover {
      filter: brightness(1.15);
    }
  `}</style>
);

// ─── Badge ─────────────────────────────────────────────────────────────────────
const Badge = ({ label, variant = "blue", customColor }) => {
  const { theme } = useTheme();
  const isDark = theme.mode === "Dark";
  const variants = {
    blue: isDark
      ? { bg: "rgba(99,102,241,0.1)", text: "#818cf8", border: "rgba(99,102,241,0.2)" }
      : { bg: "rgba(99,102,241,0.1)", text: "#4f46e5", border: "rgba(99,102,241,0.2)" },
    green: isDark
      ? { bg: "rgba(16,185,129,0.1)", text: "#34d399", border: "rgba(16,185,129,0.2)" }
      : { bg: "rgba(16,185,129,0.1)", text: "#059669", border: "rgba(16,185,129,0.2)" },
    red: isDark
      ? { bg: "rgba(239,68,68,0.1)", text: "#f87171", border: "rgba(239,68,68,0.2)" }
      : { bg: "rgba(239,68,68,0.1)", text: "#dc2626", border: "rgba(239,68,68,0.2)" },
    amber: isDark
      ? { bg: "rgba(245,158,11,0.1)", text: "#fbbf24", border: "rgba(245,158,11,0.2)" }
      : { bg: "rgba(245,158,11,0.1)", text: "#d97706", border: "rgba(245,158,11,0.2)" },
    purple: isDark
      ? { bg: "rgba(139,92,246,0.1)", text: "#a78bfa", border: "rgba(139,92,246,0.2)" }
      : { bg: "rgba(139,92,246,0.1)", text: "#7c3aed", border: "rgba(139,92,246,0.2)" },
    gold: isDark
      ? { bg: "rgba(255,212,127,0.1)", text: "#FFD47F", border: "rgba(255,212,127,0.2)" }
      : { bg: "rgba(255,212,127,0.1)", text: "#b45309", border: "rgba(255,212,127,0.2)" },
    gray: isDark
      ? { bg: "rgba(148,163,184,0.08)", text: "#94a3b8", border: "rgba(148,163,184,0.15)" }
      : { bg: "rgba(148,163,184,0.08)", text: "#64748b", border: "rgba(148,163,184,0.15)" },
  };
  const s = customColor
    ? { bg: `${customColor}14`, text: customColor, border: `${customColor}22` }
    : (variants[variant] || variants.blue);
  return (
    <span style={{
      background: s.bg, color: s.text,
      border: `1px solid ${s.border}`,
      padding: "2px 9px", borderRadius: 20,
      fontSize: 10, fontWeight: 600, letterSpacing: "0.04em",
      display: "inline-flex", alignItems: "center"
    }}>
      {label}
    </span>
  );
};

// ─── Divider ───────────────────────────────────────────────────────────────────
const Divider = ({ color }) => {
  const { themeUtils } = useTheme();
  return (
    <div style={{ height: 1, background: color || themeUtils.getBorderColor(), margin: "2px 0" }} />
  );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const ClassicStatCard = ({ icon: Icon, iconColor, title, value, sub, loading, accentBg, onClick }) => {
  const { theme, themeUtils } = useTheme();
  const getDisplayColor = (color, isDark) => {
    if (isDark) return color;
    if (color === "#FFD47F") return "#b45309";
    if (color === "#f59e0b") return "#d97706";
    return color;
  };
  const isDark = theme.mode === "Dark";
  const displayColor = getDisplayColor(iconColor, isDark);

  return (
    <div className="stat-card" onClick={onClick} style={{
      background: accentBg || themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 10,
      padding: "12px 12px 10px",
      display: "flex",
      flexDirection: "column",
      gap: 6,
      animation: "scaleIn 0.38s ease both",
      cursor: "pointer",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Subtle top accent line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        height: 2.5, background: `linear-gradient(90deg, ${displayColor}80, ${displayColor}20)`,
        borderRadius: "10px 10px 0 0"
      }} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div className="icon-wrap" style={{
          width: 32, height: 32, borderRadius: 8,
          background: `${displayColor}14`,
          border: `1px solid ${displayColor}28`,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <Icon size={15} color={displayColor} strokeWidth={1.8} />
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: 9.5, fontWeight: 500, color: themeUtils.getTextColor(false), letterSpacing: "0.03em", lineHeight: 1.4 }}>{title}</p>
          {loading ? (
            <div style={{ height: 20, width: 48, borderRadius: 4, background: themeUtils.getBgColor("input"), marginTop: 4 }} />
          ) : (
            <p style={{
              fontSize: 18, fontWeight: 800, color: displayColor,
              lineHeight: 1.15, letterSpacing: "-0.02em",
              animation: "countUp 0.4s ease both"
            }}>{value}</p>
          )}
        </div>
      </div>

      {sub && (
        <p style={{
          fontSize: 9, color: themeUtils.getTextColor(false), fontWeight: 500,
          borderTop: `1px solid ${themeUtils.getBorderColor()}80`, paddingTop: 6,
          lineHeight: 1.4
        }}>{sub}</p>
      )}
    </div>
  );
};

// ─── Section Header ────────────────────────────────────────────────────────────
const SectionHeader = ({ icon: Icon, color, title, badge, badgeVariant }) => {
  const { theme, themeUtils } = useTheme();
  const getDisplayColor = (col, isDark) => {
    if (isDark) return col;
    if (col === "#FFD47F") return "#b45309";
    if (col === "#f59e0b") return "#d97706";
    return col;
  };
  const isDark = theme.mode === "Dark";
  const displayColor = getDisplayColor(color, isDark);

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 14px 10px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: `${displayColor}14`, border: `1px solid ${displayColor}22`,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <Icon size={14} color={displayColor} strokeWidth={2} />
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: themeUtils.getTextColor(), letterSpacing: "0.01em" }}>{title}</span>
      </div>
      {badge && <Badge label={badge} variant={badgeVariant || "blue"} />}
    </div>
  );
};

// ─── Section Label ─────────────────────────────────────────────────────────────
const SectionLabel = ({ children, themeUtils }) => (
  <p style={{
    fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em",
    color: themeUtils.getTextColor(false), marginBottom: 8, opacity: 0.7
  }}>
    {children}
  </p>
);

// ─── Enhanced Donut Chart ──────────────────────────────────────────────────────
const DonutChart = ({ segments = [], size = 104, thickness = 14, label, sublabel, showTicks = true }) => {
  const { theme, themeUtils } = useTheme();
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [ready, setReady] = useState(false);
  const chartId = useMemo(() => "donut_" + Math.random().toString(36).substr(2, 9), []);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, [segments]);

  const total = segments.reduce((s, g) => s + (g.value || 0), 0);
  const cx = size / 2;
  const cy = size / 2;
  const outerR = (size - 4) / 2;
  const innerR = outerR - thickness;

  const slices = [];
  let startAngle = -Math.PI / 2;

  segments.forEach((item, i) => {
    const val = item.value || 0;
    const sliceAngle = total > 0 ? (val / total) * 2 * Math.PI : 0;
    const endAngle = startAngle + sliceAngle;
    const midAngle = startAngle + sliceAngle / 2;

    const x1 = cx + outerR * Math.cos(startAngle);
    const y1 = cy + outerR * Math.sin(startAngle);
    const x2 = cx + outerR * Math.cos(endAngle);
    const y2 = cy + outerR * Math.sin(endAngle);
    const ix1 = cx + innerR * Math.cos(startAngle);
    const iy1 = cy + innerR * Math.sin(startAngle);
    const ix2 = cx + innerR * Math.cos(endAngle);
    const iy2 = cy + innerR * Math.sin(endAngle);
    const largeArc = sliceAngle > Math.PI ? 1 : 0;

    const path = sliceAngle === 0 ? "" : [
      `M ${ix1} ${iy1}`,
      `L ${x1} ${y1}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix1} ${iy1}`,
      "Z",
    ].join(" ");

    const pct = total > 0 ? Math.round((val / total) * 100) : 0;

    const baseColor = item.color || "#3b82f6";
    const gradStart = item.gradStart || baseColor;
    const gradEnd = item.gradEnd || baseColor;
    const glowColor = item.glowColor || baseColor;

    slices.push({ ...item, path, midAngle, startAngle, endAngle, pct, gradStart, gradEnd, glowColor });
    startAngle = endAngle;
  });

  const ticks = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * 2 * Math.PI - Math.PI / 2;
    const r1 = outerR + 4, r2 = outerR + (i % 3 === 0 ? 8 : 6);
    return {
      x1: cx + r1 * Math.cos(angle), y1: cy + r1 * Math.sin(angle),
      x2: cx + r2 * Math.cos(angle), y2: cy + r2 * Math.sin(angle),
      major: i % 3 === 0
    };
  });

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
        <defs>
          {slices.map((s, i) => (
            <radialGradient key={i} id={`pieGradAdmin-${chartId}-${i}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={s.gradStart} stopOpacity="1" />
              <stop offset="100%" stopColor={s.gradEnd} stopOpacity="0.75" />
            </radialGradient>
          ))}
        </defs>

        {showTicks && ready && ticks.map((t, i) => (
          <line key={i}
            x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={t.major ? "rgba(148,163,184,0.25)" : "rgba(148,163,184,0.1)"}
            strokeWidth={t.major ? 1.2 : 0.8}
            strokeLinecap="round"
            style={{ opacity: ready ? 1 : 0, transition: `opacity 0.4s ease ${i * 8}ms` }}
          />
        ))}

        <circle cx={cx} cy={cy} r={(outerR + innerR) / 2}
          fill="none" stroke={theme.mode === "Dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"}
          strokeWidth={outerR - innerR}
        />

        {slices.map((slice, i) => {
          const isHov = hoveredIndex === i;
          const offset = isHov ? 3 : 0;
          const tx = Math.cos(slice.midAngle) * offset;
          const ty = Math.sin(slice.midAngle) * offset;

          return (
            <g key={i} style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {isHov && (
                <path
                  d={slice.path}
                  fill={slice.color}
                  transform={`translate(${tx}, ${ty})`}
                  style={{ filter: `blur(5px)`, opacity: 0.4 }}
                />
              )}
              <path
                d={slice.path}
                fill={`url(#pieGradAdmin-${chartId}-${i})`}
                stroke={themeUtils.getBgColor("card")}
                strokeWidth={isHov ? 1 : 1.5}
                transform={`translate(${tx}, ${ty})`}
                style={{
                  opacity: ready ? (hoveredIndex !== null && !isHov ? 0.6 : 1) : 0,
                  transition: "opacity 0.25s ease, transform 0.22s ease",
                  filter: isHov ? `drop-shadow(0 0 6px ${slice.glowColor})` : "none",
                }}
              />
            </g>
          );
        })}
      </svg>
      {label && (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          pointerEvents: "none"
        }}>
          <span style={{
            fontSize: label.length > 4 ? 13 : 16,
            fontWeight: 800,
            color: hoveredIndex !== null ? slices[hoveredIndex].color : themeUtils.getTextColor(),
            letterSpacing: "-0.02em", lineHeight: 1.1,
            transition: "color 0.2s ease"
          }}>
            {hoveredIndex !== null ? `${slices[hoveredIndex].pct}%` : label}
          </span>
          {sublabel && (
            <span style={{
              fontSize: 7.5,
              fontWeight: 600,
              textTransform: "uppercase",
              color: themeUtils.getTextColor(false),
              letterSpacing: "0.03em", marginTop: 2
            }}>
              {hoveredIndex !== null ? slices[hoveredIndex].name || slices[hoveredIndex].label || slices[hoveredIndex].type || "VALUE" : sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Stacked Bar Chart (Compact SVG) ──────────────────────────────────────────
const StackedBarChart = ({ data = [], days = [], height = 90, onHover }) => {
  const { theme, themeUtils } = useTheme();
  const [hovered, setHovered] = useState(null);
  const [ready, setReady] = useState(false);
  const chartId = useMemo(() => "stacked_" + Math.random().toString(36).substr(2, 9), []);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(t);
  }, [data]);

  const maxValue = Math.max(...data.map(d => (d.present || 0) + (d.absent || 0)), 1);

  const W = 320, H = height;
  const padL = 20, padR = 4, padT = 12, padB = 0;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const barCount = data.length;
  const groupW = chartW / (barCount || 1);
  const barW = Math.min(groupW * 0.5, 16);

  const toX = (i) => padL + i * groupW + groupW / 2;
  const toY = (val) => padT + chartH - (val / maxValue) * chartH;
  const toH = (val) => (val / maxValue) * chartH;

  return (
    <div style={{ width: "100%", userSelect: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height, display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id={`adminWkPresentGrad-${chartId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.75" />
          </linearGradient>
          <linearGradient id={`adminWkAbsentGrad-${chartId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#e11d48" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0.5, 1].map(f => {
          const y = padT + chartH * (1 - f);
          return (
            <line key={f}
              x1={padL} y1={y} x2={W - padR} y2={y}
              stroke={theme.mode === "Dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"} strokeWidth="1" strokeDasharray="2 3"
            />
          );
        })}

        {data.map((v, i) => {
          const cx = toX(i);
          const present = v.present || 0;
          const absent = v.absent || 0;
          const total = present + absent;
          const pH = ready ? toH(present) : 0;
          const aH = ready ? toH(absent) : 0;
          const pY = toY(present);
          const aY = pY - aH;
          const isHov = hovered === i;
          const bx = cx - barW / 2;

          return (
            <g key={i}
              onMouseEnter={(e) => {
                setHovered(i);
                onHover?.(e, `Present: ${present} | Absent: ${absent}`);
              }}
              onMouseLeave={() => {
                setHovered(null);
                onHover?.({}, null);
              }}
              style={{ cursor: "pointer" }}
            >
              {isHov && (
                <rect x={cx - groupW * 0.45} y={padT} width={groupW * 0.9} height={chartH}
                  fill={theme.mode === "Dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)"} rx={4} />
              )}
              {pH > 0 && (
                <rect x={bx} y={pY} width={barW} height={pH}
                  fill={isHov ? "#22c55e" : `url(#adminWkPresentGrad-${chartId})`}
                  rx={absent > 0 ? 0 : 3}
                  style={{ transition: "y 0.5s ease, height 0.5s ease" }}
                />
              )}
              {aH > 0 && (
                <rect x={bx} y={aY} width={barW} height={aH}
                  fill={isHov ? "rgba(244,63,94,0.8)" : `url(#adminWkAbsentGrad-${chartId})`}
                  rx="3 3 0 0"
                  style={{ transition: "y 0.5s ease, height 0.5s ease" }}
                />
              )}
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", paddingLeft: padL, paddingRight: padR, marginTop: 4 }}>
        {days.map((d, i) => (
          <div key={i} style={{
            flex: 1, textAlign: "center", fontSize: 8.5,
            color: hovered === i ? themeUtils.getTextColor() : themeUtils.getTextColor(false),
            fontWeight: hovered === i ? 700 : 500,
            transition: "color 0.2s"
          }}>
            {d}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Mini Bar Chart (Compact SVG) ──────────────────────────────────────────────
const MiniBarChart = ({ data = [], days = [], color = "#3b82f6", height = 56, onHover }) => {
  const { theme, themeUtils } = useTheme();
  const [hovered, setHovered] = useState(null);
  const [ready, setReady] = useState(false);
  const chartId = useMemo(() => "minibar_" + Math.random().toString(36).substr(2, 9), []);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(t);
  }, [data]);

  const max = Math.max(...data.map(v => v || 0), 1);
  const cleanColorId = color.replace(/[^a-zA-Z0-9]/g, '');

  const W = 320, H = height;
  const padL = 20, padR = 4, padT = 8, padB = 0;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const barCount = data.length;
  const groupW = chartW / (barCount || 1);
  const barW = Math.min(groupW * 0.5, 16);

  const toX = (i) => padL + i * groupW + groupW / 2;
  const toY = (val) => padT + chartH - (val / max) * chartH;
  const toH = (val) => (val / max) * chartH;

  return (
    <div style={{ width: "100%", userSelect: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height, display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id={`grad-${chartId}-${cleanColorId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.5" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0.5, 1].map(f => {
          const y = padT + chartH * (1 - f);
          return (
            <line key={f}
              x1={padL} y1={y} x2={W - padR} y2={y}
              stroke={theme.mode === "Dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"} strokeWidth="1" strokeDasharray="2 3"
            />
          );
        })}

        {data.map((v, i) => {
          const cx = toX(i);
          const val = v || 0;
          const bH = ready ? toH(val) : 0;
          const bY = toY(val);
          const isHov = hovered === i;
          const bx = cx - barW / 2;

          return (
            <g key={i}
              onMouseEnter={(e) => {
                setHovered(i);
                onHover?.(e, `${days[i] ? `${days[i]}: ` : ""}${val}`);
              }}
              onMouseLeave={() => {
                setHovered(null);
                onHover?.({}, null);
              }}
              style={{ cursor: "pointer" }}
            >
              {isHov && (
                <rect x={cx - groupW * 0.45} y={padT} width={groupW * 0.9} height={chartH}
                  fill={theme.mode === "Dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)"} rx={4} />
              )}
              {bH > 0 && (
                <rect x={bx} y={bY} width={barW} height={bH}
                  fill={isHov ? color : `url(#grad-${chartId}-${cleanColorId})`}
                  rx={3}
                  style={{ transition: "y 0.5s ease, height 0.5s ease" }}
                />
              )}
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", paddingLeft: padL, paddingRight: padR, marginTop: 4 }}>
        {days.map((d, i) => (
          <div key={i} style={{
            flex: 1, textAlign: "center", fontSize: 8.5,
            color: hovered === i ? themeUtils.getTextColor() : themeUtils.getTextColor(false),
            fontWeight: hovered === i ? 700 : 400,
            transition: "color 0.2s"
          }}>
            {d}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Pulse Dot ────────────────────────────────────────────────────────────────
const PulseDot = ({ color = "#f43f5e" }) => (
  <span style={{
    display: "inline-block", width: 7, height: 7, borderRadius: "50%",
    background: color, flexShrink: 0, animation: "adminPulse 1.8s infinite",
  }} />
);

// ─── Premium Summary Pill (StatMini) ──────────────────────────────────────────
const StatMini = ({ label, value, color, themeUtils, icon: Icon }) => {
  const { theme } = useTheme();
  const isDark = theme.mode === "Dark";
  const displayColor = isDark ? color : (color === "#FFD47F" ? "#b45309" : color);
  return (
    <div style={{
      flex: 1,
      padding: "10px 8px",
      background: `${displayColor}08`,
      borderRadius: 12,
      border: `1px solid ${displayColor}18`,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      minHeight: 52
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
        <span style={{ fontSize: 8.5, color: themeUtils.getTextColor(false), fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>{label}</span>
        {Icon && <Icon size={11} color={displayColor} opacity={0.8} />}
      </div>
      <p style={{ fontSize: 15, fontWeight: 800, color: displayColor, letterSpacing: "-0.01em", lineHeight: 1.15 }}>
        {value ?? "—"}
      </p>
    </div>
  );
};

// ─── Premium Activity Item ────────────────────────────────────────────────────
const ActivityItem = ({ icon: Icon, iconColor, title, time, status, themeUtils, statusColor, bgColor, customStatusColor, index = 0 }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 60 + 100);
    return () => clearTimeout(t);
  }, [index]);

  const getDisplayColor = (col, isDark) => {
    if (isDark) return col;
    if (col === "#FFD47F") return "#b45309";
    if (col === "#f59e0b") return "#d97706";
    return col;
  };
  const { theme } = useTheme();
  const isDark = theme.mode === "Dark";
  const displayColor = getDisplayColor(iconColor, isDark);

  return (
    <div className="activity-row" style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: bgColor ? "10px 12px" : "10px 6px",
      borderRadius: bgColor ? 12 : 0,
      background: bgColor || "transparent",
      borderBottom: bgColor ? "none" : `1px solid ${themeUtils.getBorderColor()}50`,
      marginBottom: bgColor ? 8 : 0,
      opacity: visible ? 1 : 0,
      transform: visible ? "translateX(0)" : "translateX(-8px)",
      transition: "opacity 0.28s ease, transform 0.28s ease, background 0.18s ease, padding-left 0.18s ease",
      cursor: "pointer",
    }}>
      <div className="icon-wrap" style={{
        width: 32, height: 32, borderRadius: 9,
        background: `${displayColor}14`,
        border: `1px solid ${displayColor}25`,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
      }}>
        <Icon size={13} color={displayColor} strokeWidth={1.8} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 11.5,
          fontWeight: 600,
          color: themeUtils.getTextColor(true),
          letterSpacing: "0.01em",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis"
        }}>
          {title}
        </p>
        <p style={{ fontSize: 9.5, color: themeUtils.getTextColor(false), marginTop: 2, fontWeight: 500 }}>
          {time}
        </p>
      </div>

      {status && (
        <Badge label={status} variant={statusColor || "blue"} customColor={customStatusColor} />
      )}
    </div>
  );
};

// ─── Global KPI Strip ─────────────────────────────────────────────────────────
const KPIStrip = ({ data, loading, themeUtils, cameraTotal, transportStats }) => {
  const kpis = [
    { label: "Total Workforce", value: data.attendance?.totalWorkers, color: "#FFD47F", icon: Users, sub: "Registered employees" },
    { label: "Present Today", value: data.attendance?.presentToday, color: "#10b981", icon: UserCheck, sub: "Checked in" },
    { label: "CCTV Cameras", value: cameraTotal, color: "#3b82f6", icon: Camera, sub: "Active feeds" },
    { label: "Visitors Today", value: data.visitor?.todayVisitors, color: "#a78bfa", icon: UserPlus, sub: "Logged visits" },
    { label: "Vehicles Inside", value: transportStats?.trucksInside || data.transport?.trucksInside || 0, color: "#f59e0b", icon: Truck, sub: "Inside yard" },
    { label: "Active Alerts", value: data.cctv?.alertsToday, color: "#ef4444", icon: Bell, sub: "Security events" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 mb-3">
      {kpis.map((k, i) => (
        <ClassicStatCard
          key={i}
          icon={k.icon}
          iconColor={k.color}
          title={k.label}
          value={loading ? "—" : (k.value ?? "0")}
          sub={k.sub}
          loading={loading}
        />
      ))}
    </div>
  );
};

// ─── Attendance Module ────────────────────────────────────────────────────────
const AttendanceModule = ({ data, loading, themeUtils, onHover }) => {
  const total = data?.totalWorkers || 0;
  const present = data?.presentToday || 0;
  const absent = data?.absentToday || 0;
  const weeklyData = data?.weekly || [];
  const departments = data?.departments || [];
  const designations = data?.designations || [];

  const donutSegs = [
    { name: "Present", value: present, color: "#10b981", gradStart: "#10b981", gradEnd: "#34d399" },
    { name: "Absent", value: absent, color: "#f43f5e", gradStart: "#f43f5e", gradEnd: "#fb7185" },
  ];

  return (
    <div className="dash-card" style={{
      background: themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 16, overflow: "hidden",
      backdropFilter: "blur(12px)",
      animation: "fadeUp 0.5s ease both",
      display: "flex", flexDirection: "column",
      height: "100%"
    }}>
      <SectionHeader
        icon={CalendarCheck} color="#10b981"
        title="Attendance System"
        badge="Live" badgeVariant="green"
      />
      <Divider />
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          {loading ? (
            <div style={{ width: 104, height: 104, borderRadius: "50%", background: "rgba(255,255,255,0.03)", flexShrink: 0 }} />
          ) : (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
              <DonutChart segments={donutSegs} label={`${Math.round(present / (total || 1) * 100) || 0}%`} sublabel="present" />
            </div>
          )}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <StatMini label="Present" value={loading ? "…" : present} color="#10b981" themeUtils={themeUtils} icon={UserCheck} />
              <StatMini label="Absent" value={loading ? "…" : absent} color="#f43f5e" themeUtils={themeUtils} icon={UserX} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <StatMini label="Departments" value={loading ? "…" : departments.length} color="#8b5cf6" themeUtils={themeUtils} icon={Layers} />
              <StatMini label="Designations" value={loading ? "…" : designations.length} color="#f59e0b" themeUtils={themeUtils} icon={Briefcase} />
            </div>
          </div>
        </div>

        <div>
          <SectionLabel themeUtils={themeUtils}>This Week Trend</SectionLabel>
          {loading ? (
            <div style={{ height: 90, background: "rgba(255,255,255,0.03)", borderRadius: 8 }} />
          ) : (
            <StackedBarChart data={weeklyData} days={data?.weeklyDays || []} height={90} onHover={onHover} />
          )}
        </div>

        <Divider />
        <div>
          <SectionLabel themeUtils={themeUtils}>Recent Activities</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {loading ? (
              [1, 2, 3].map(i => <div key={i} style={{ height: 40, background: "rgba(255,255,255,0.03)", borderRadius: 8, marginBottom: 8 }} />)
            ) : (
              data?.recentActivities?.slice(0, 3).map((activity, i) => (
                <ActivityItem key={i} {...activity} themeUtils={themeUtils} index={i} />
              )) || (
                <>
                  <ActivityItem icon={LogIn} iconColor="#10b981" title="John Doe checked in" time="09:00 AM" status="On Time" themeUtils={themeUtils} index={0} />
                  <ActivityItem icon={LogIn} iconColor="#f59e0b" title="Sarah Smith checked in" time="09:15 AM" status="Late" statusColor="amber" themeUtils={themeUtils} index={1} />
                  <ActivityItem icon={LogOut} iconColor="#f43f5e" title="Mike Johnson checked out" time="05:30 PM" status="Early" statusColor="red" themeUtils={themeUtils} index={2} />
                </>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── CCTV Module ──────────────────────────────────────────────────────────────
const CCTVModule = ({ data, loading, themeUtils, onHover, onDataUpdate }) => {
  const [cameraData, setCameraData] = useState({
    totalCameras: 0,
    online: 0,
    offline: 0,
    alertsToday: 0,
    distribution: [],
    recentAlerts: []
  });
  const [cameraLoading, setCameraLoading] = useState(false);

  const dataRef = useRef(data);
  const onDataUpdateRef = useRef(onDataUpdate);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    onDataUpdateRef.current = onDataUpdate;
  }, [onDataUpdate]);

  const fetchCameraData = useCallback(async () => {
    try {
      setCameraLoading(true);
      const user = JSON.parse(localStorage.getItem("user") || "{}");


      const user_id = user?.user_id || 1;

      const cameraResponse = await fetch(`${API_URL_CAMERA}/api/v1/cameraRouter/get-camera?userid=${user_id}`);
      const cameras = await cameraResponse.json();

      const totalCameras = cameras.length;
      const onlineCount = cameras.filter(cam => cam.camera_status === true).length;
      const offlineCount = totalCameras - onlineCount;

      const distributionResponse = await fetch(`${API_URL_CAMERA}/api/v1/Dashboards/events-distribution?user_id=${user_id}&days=999`);
      const distributionResult = await distributionResponse.json();

      let distributionData = [];
      if (distributionResult.success && distributionResult.data) {
        distributionData = distributionResult.data.map(item => ({
          name: item.name,
          value: item.value,
          color: item.color || "#3b82f6"
        }));
      } else {
        distributionData = [
          { name: "Motion Detection", value: 42, color: "#3b82f6" },
          { name: "People Counting", value: 28, color: "#10b981" },
          { name: "Unauthorized Access", value: 15, color: "#f43f5e" },
          { name: "Abnormal Activity", value: 12, color: "#f59e0b" },
        ];
      }

      const alertsResponse = await fetch(`${API_URL_CAMERA}/api/v1/Dashboards/recent-alerts?user_id=${user_id}`);
      const alertsResult = await alertsResponse.json();

      let recentAlertsData = [];
      if (alertsResult.success && alertsResult.data) {
        recentAlertsData = alertsResult.data.slice(0, 3).map(alert => {
          const title = alert.title || alert.description || "Alert Detected";
          let icon = Eye;
          let iconColor = "#3b82f6";
          let status = "Info";
          let statusColor = "blue";

          if (title.toLowerCase().includes("tamper")) {
            icon = ShieldAlert;
            iconColor = "#f43f5e";
            status = "Critical";
            statusColor = "red";
          } else if (title.toLowerCase().includes("weapon")) {
            icon = AlertTriangle;
            iconColor = "#ef4444";
            status = "Critical";
            statusColor = "red";
          } else if (title.toLowerCase().includes("unauthorized")) {
            icon = ShieldAlert;
            iconColor = "#f59e0b";
            status = "Warning";
            statusColor = "amber";
          }

          return {
            icon: icon,
            iconColor: iconColor,
            title: title,
            time: alert.time || formatTime(alert.datetime),
            status: status,
            statusColor: statusColor
          };
        });
      } else {
        recentAlertsData = [
          { icon: ShieldAlert, iconColor: "#f43f5e", title: "Motion detected at Gate A", time: "2 min ago", status: "Critical", statusColor: "red" },
          { icon: AlertTriangle, iconColor: "#f59e0b", title: "Unusual activity in Parking", time: "15 min ago", status: "Warning", statusColor: "amber" },
          { icon: Eye, iconColor: "#3b82f6", title: "Face recognition: Visitor", time: "30 min ago", status: "Info", statusColor: "blue" },
        ];
      }

      const factsResponse = await fetch(`${API_URL_CAMERA}/api/v1/Dashboard/dashboard-facts?user_id=${user_id}`);
      const factsResult = await factsResponse.json();

      let alertsToday = 0;
      if (factsResult.success && factsResult.data) {
        alertsToday = factsResult.data.alerts_today?.value ||
          factsResult.data.alertsToday?.value ||
          factsResult.data.dailyAlerts?.value || 0;
      }

      const newCameraData = {
        totalCameras: totalCameras,
        online: onlineCount,
        offline: offlineCount,
        alertsToday: alertsToday,
        distribution: distributionData,
        recentAlerts: recentAlertsData
      };

      setCameraData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(newCameraData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(newCameraData);
        }
        return hasChanged ? newCameraData : prev;
      });

    } catch (err) {
      console.error('Failed to fetch camera data:', err);
      const fallbackData = {
        totalCameras: dataRef.current?.totalCameras || 128,
        online: dataRef.current?.online || 124,
        offline: (dataRef.current?.totalCameras || 128) - (dataRef.current?.online || 124),
        alertsToday: dataRef.current?.alertsToday || 7,
        distribution: dataRef.current?.distribution && dataRef.current.distribution.length ? dataRef.current.distribution : [
          { name: "Motion Detection", value: 42, color: "#3b82f6" },
          { name: "People Counting", value: 28, color: "#10b981" },
          { name: "Unauthorized Access", value: 15, color: "#f43f5e" },
          { name: "Abnormal Activity", value: 12, color: "#f59e0b" },
        ],
        recentAlerts: dataRef.current?.recentAlerts && dataRef.current.recentAlerts.length ? dataRef.current.recentAlerts : [
          { icon: ShieldAlert, iconColor: "#f43f5e", title: "Motion detected at Gate A", time: "2 min ago", status: "Critical", statusColor: "red" },
          { icon: AlertTriangle, iconColor: "#f59e0b", title: "Unusual activity in Parking", time: "15 min ago", status: "Warning", statusColor: "amber" },
          { icon: Eye, iconColor: "#3b82f6", title: "Face recognition: Visitor", time: "30 min ago", status: "Info", statusColor: "blue" },
        ]
      };

      setCameraData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(fallbackData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(fallbackData);
        }
        return hasChanged ? fallbackData : prev;
      });
    } finally {
      setCameraLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCameraData();
    const interval = setInterval(fetchCameraData, 60000);
    return () => clearInterval(interval);
  }, [fetchCameraData]);

  const total = cameraData.totalCameras;
  const online = cameraData.online;
  const offline = cameraData.offline;
  const alertsToday = cameraData.alertsToday;
  const distribution = cameraData.distribution;
  const recentAlerts = cameraData.recentAlerts;

  const isLoading = loading || cameraLoading;

  const donutSegs = distribution.length > 0
    ? distribution.map(d => ({ name: d.name, value: d.value, color: d.color }))
    : [{ name: "Offline", value: 1, color: "#374151" }];

  return (
    <div className="dash-card" style={{
      background: themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 16, overflow: "hidden",
      backdropFilter: "blur(12px)",
      animation: "fadeUp 0.5s ease both",
      display: "flex", flexDirection: "column",
      height: "100%"
    }}>
      <SectionHeader
        icon={Video} color="#3b82f6"
        title="CCTV Surveillance"
        badge={`${alertsToday} Alerts`} badgeVariant="red"
      />
      <Divider />
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="grid grid-cols-3 gap-2">
          <StatMini label="Online" value={isLoading ? "…" : online} color="#10b981" themeUtils={themeUtils} icon={Wifi} />
          <StatMini label="Offline" value={isLoading ? "…" : offline} color="#f43f5e" themeUtils={themeUtils} icon={WifiOff} />
          <StatMini label="Total" value={isLoading ? "…" : total} color="#FFD47F" themeUtils={themeUtils} icon={Camera} />
        </div>

        <div>
          <SectionLabel themeUtils={themeUtils}>Event Distribution</SectionLabel>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
              <DonutChart
                segments={donutSegs}
                size={80}
                thickness={12}
                label={String(distribution.reduce((s, d) => s + d.value, 0))}
                sublabel="events"
              />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5, width: "100%" }}>
              {distribution.slice(0, 4).map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: d.color }} />
                    <span style={{ fontSize: 10, color: themeUtils.getTextColor(false), fontWeight: 500 }}>{d.name}</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: d.color }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Divider />
        <div>
          <SectionLabel themeUtils={themeUtils}>Recent Alerts</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {recentAlerts.map((alert, i) => (
              <ActivityItem key={i} {...alert} themeUtils={themeUtils} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Transport Module ─────────────────────────────────────────────────────────
const TransportModule = ({ data, loading, themeUtils, onHover, onDataUpdate }) => {
  const [transportData, setTransportData] = useState({
    totalVehiclesToday: 0,
    trucksInside: 0,
    pendingGatePasses: 0,
    activeDriversInside: 0,
    weeklyEntries: [0, 0, 0, 0, 0, 0, 0],
    recentEntries: []
  });
  const [transportLoading, setTransportLoading] = useState(false);

  const dataRef = useRef(data);
  const onDataUpdateRef = useRef(onDataUpdate);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    onDataUpdateRef.current = onDataUpdate;
  }, [onDataUpdate]);

  const fetchTransportData = useCallback(async () => {
    try {
      setTransportLoading(true);

      const vehicleResponse = await fetch(`${API_URL_TRANSPORT}/api/transport/vehicle-passes`);
      const vehicleResult = await vehicleResponse.json();

      let totalVehiclesToday = 0;
      let trucksInside = 0;
      let weeklyData = [0, 0, 0, 0, 0, 0, 0];

      if (vehicleResult.success && vehicleResult.data) {
        const today = new Date().toLocaleDateString("en-CA");
        const vehicles = vehicleResult.data;

        totalVehiclesToday = vehicles.filter(v => {
          const entryDate = v.entry_date ? new Date(v.entry_date).toLocaleDateString("en-CA") : null;
          return entryDate === today;
        }).length;

        trucksInside = vehicles.filter(v => v.status === "IN" || v.status === "Inside").length;

        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toLocaleDateString("en-CA");
          const count = vehicles.filter(v => {
            const entryDate = v.entry_date ? new Date(v.entry_date).toLocaleDateString("en-CA") : null;
            return entryDate === dateStr;
          }).length;
          last7Days.push(count);
        }
        weeklyData = last7Days;
      }

      const driverResponse = await fetch(`${API_URL_TRANSPORT}/api/transport/driver-passes`);
      const driverResult = await driverResponse.json();

      let pendingGatePasses = 0;
      let activeDriversInside = 0;
      let recentEntriesData = [];

      if (driverResult.success && driverResult.data) {
        const drivers = driverResult.data;

        pendingGatePasses = drivers.filter(d => d.status === "Pending" || d.approval_status === "PENDING").length;
        activeDriversInside = drivers.filter(d => d.status === "Inside" || d.status === "IN").length;

        const sortedDrivers = [...drivers].sort((a, b) => {
          const dateA = a.in_time_formatted || a.created_at;
          const dateB = b.in_time_formatted || b.created_at;
          return new Date(dateB) - new Date(dateA);
        });

        recentEntriesData = sortedDrivers.slice(0, 3).map(driver => {
          let status = "Inside";
          let statusColor = "green";
          let icon = LogIn;
          let iconColor = "#10b981";

          if (driver.status === "Pending") {
            status = "Pending";
            statusColor = "amber";
            icon = ClockIcon;
            iconColor = "#f59e0b";
          } else if (driver.status === "Exited" || driver.status === "OUT") {
            status = "Exited";
            statusColor = "blue";
            icon = LogOut;
            iconColor = "#6366f1";
          }

          return {
            icon: icon,
            iconColor: iconColor,
            title: `${driver.driver_name} ${driver.status === "Inside" ? "entered" : driver.status === "Pending" ? "requested" : "exited"}`,
            time: driver.in_time_formatted ? `${driver.in_time_formatted}` : formatTime(driver.created_at),
            status: status,
            statusColor: statusColor
          };
        });
      }

      if (recentEntriesData.length < 3 && vehicleResult.success && vehicleResult.data) {
        const vehicles = vehicleResult.data;
        const sortedVehicles = [...vehicles].sort((a, b) => {
          const dateA = a.gate_in_time || a.created_at;
          const dateB = b.gate_in_time || b.created_at;
          return new Date(dateB) - new Date(dateA);
        });

        const vehicleRecent = sortedVehicles.slice(0, 3 - recentEntriesData.length).map(vehicle => ({
          icon: Truck,
          iconColor: "#10b981",
          title: `${vehicle.vehicle_number} entered`,
          time: vehicle.gate_in_time ? formatTime(vehicle.gate_in_time) : formatTime(vehicle.created_at),
          status: vehicle.status === "IN" ? "Inside" : "Exited",
          statusColor: vehicle.status === "IN" ? "green" : "blue"
        }));

        recentEntriesData = [...recentEntriesData, ...vehicleRecent];
      }

      const newTransportData = {
        totalVehiclesToday: totalVehiclesToday,
        trucksInside: trucksInside,
        pendingGatePasses: pendingGatePasses,
        activeDriversInside: activeDriversInside,
        weeklyEntries: weeklyData,
        recentEntries: recentEntriesData.length > 0 ? recentEntriesData : [
          { icon: Truck, iconColor: "#10b981", title: "MH 12 AB 1234 entered", time: formatTime(new Date()), status: "Inside", statusColor: "green" },
          { icon: LogIn, iconColor: "#10b981", title: "Driver John entered", time: formatTime(new Date(Date.now() - 15 * 60000)), status: "Inside", statusColor: "green" },
          { icon: LogOut, iconColor: "#6366f1", title: "Driver Mike exited", time: formatTime(new Date(Date.now() - 30 * 60000)), status: "Exited", statusColor: "blue" },
        ]
      };

      setTransportData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(newTransportData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(newTransportData);
        }
        return hasChanged ? newTransportData : prev;
      });

    } catch (err) {
      console.error('Failed to fetch transport data:', err);
      const fallbackData = {
        totalVehiclesToday: dataRef.current?.totalVehiclesToday || 156,
        trucksInside: dataRef.current?.trucksInside || 44,
        pendingGatePasses: dataRef.current?.pendingGatePasses || 8,
        activeDriversInside: dataRef.current?.activeDriversInside || 42,
        weeklyEntries: dataRef.current?.weeklyEntries && dataRef.current.weeklyEntries.length ? dataRef.current.weeklyEntries : [142, 138, 145, 150, 148, 153, 156],
        recentEntries: dataRef.current?.recentEntries && dataRef.current.recentEntries.length ? dataRef.current.recentEntries : [
          { icon: Truck, iconColor: "#10b981", title: "MH 12 AB 1234 entered", time: formatTime(new Date()), status: "Inside", statusColor: "green" },
          { icon: LogIn, iconColor: "#10b981", title: "Driver John entered", time: formatTime(new Date(Date.now() - 15 * 60000)), status: "Inside", statusColor: "green" },
          { icon: LogOut, iconColor: "#6366f1", title: "Driver Mike exited", time: formatTime(new Date(Date.now() - 30 * 60000)), status: "Exited", statusColor: "blue" },
        ]
      };

      setTransportData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(fallbackData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(fallbackData);
        }
        return hasChanged ? fallbackData : prev;
      });
    } finally {
      setTransportLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransportData();
    const interval = setInterval(fetchTransportData, 60000);
    return () => clearInterval(interval);
  }, [fetchTransportData]);

  const weeklyEntries = transportData.weeklyEntries;
  const recentEntries = transportData.recentEntries;
  const isLoading = loading || transportLoading;
  const days7 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="dash-card" style={{
      background: themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 16, overflow: "hidden",
      backdropFilter: "blur(12px)",
      animation: "fadeUp 0.5s ease both",
      display: "flex", flexDirection: "column",
      height: "100%"
    }}>
      <SectionHeader
        icon={Truck} color="#f59e0b"
        title="Transport Management"
        badge={`${transportData.pendingGatePasses} Pending`} badgeVariant="amber"
      />
      <Divider />
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <StatMini label="Vehicles" value={isLoading ? "…" : transportData.totalVehiclesToday} color="#3b82f6" themeUtils={themeUtils} icon={Truck} />
          <StatMini label="Inside" value={isLoading ? "…" : transportData.trucksInside} color="#10b981" themeUtils={themeUtils} icon={DoorOpen} />
          <StatMini label="Pending" value={isLoading ? "…" : transportData.pendingGatePasses} color="#f59e0b" themeUtils={themeUtils} icon={FileText} />
          <StatMini label="Drivers" value={isLoading ? "…" : transportData.activeDriversInside} color="#8b5cf6" themeUtils={themeUtils} icon={Users} />
        </div>

        <div>
          <SectionLabel themeUtils={themeUtils}>Weekly Vehicle Activity</SectionLabel>
          {isLoading ? (
            <div style={{ height: 56, background: "rgba(255,255,255,0.03)", borderRadius: 8 }} />
          ) : (
            <MiniBarChart data={weeklyEntries} days={days7} color="#f59e0b" height={56} onHover={onHover} />
          )}
        </div>

        <Divider />
        <div>
          <SectionLabel themeUtils={themeUtils}>Recent Vehicle Movements</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {recentEntries.map((entry, i) => (
              <ActivityItem key={i} {...entry} themeUtils={themeUtils} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Visitor Module ───────────────────────────────────────────────────────────
const VisitorModule = ({ data, loading, themeUtils, onHover, onDataUpdate }) => {
  const [visitorData, setVisitorData] = useState({
    todayVisitors: 0,
    approvedCount: 0,
    pendingCount: 0,
    weeklyData: [],
    purposeStats: [],
    recentVisitors: []
  });
  const [visitorLoading, setVisitorLoading] = useState(false);

  const dataRef = useRef(data);
  const onDataUpdateRef = useRef(onDataUpdate);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    onDataUpdateRef.current = onDataUpdate;
  }, [onDataUpdate]);

  const fetchVisitorData = useCallback(async () => {
    try {
      setVisitorLoading(true);

      const todayResponse = await fetch(`${API_URL_VISITOR}/api/dashboard/today-stats`);
      const todayResult = await todayResponse.json();

      const weeklyResponse = await fetch(`${API_URL_VISITOR}/api/dashboard/weekly-stats`);
      const weeklyResult = await weeklyResponse.json();

      const purposeResponse = await fetch(`${API_URL_VISITOR}/api/dashboard/purpose-stats`);
      const purposeResult = await purposeResponse.json();

      const visitorsResponse = await fetch(`${API_URL_VISITOR}/api/dashboard/visitors`);
      const visitorsResult = await visitorsResponse.json();

      let todayVisitors = 0;
      let approvedCount = 0;
      let pendingCount = 0;
      let weeklyData = [];
      let purposeStats = [];
      let recentVisitorsData = [];

      if (todayResult.success && todayResult.data) {
        todayVisitors = todayResult.data.today_visitors || 0;
        approvedCount = todayResult.data.checked_in || 0;
        pendingCount = todayResult.data.pending_count || 0;
      }

      if (weeklyResult.success && weeklyResult.data && weeklyResult.data.length > 0) {
        weeklyData = weeklyResult.data.map(item => ({
          day: item.day || item.name || "Day",
          visitors: item.count || item.visitors || item.value || 0
        }));
      } else {
        weeklyData = [
          { day: "Mon", visitors: 52 },
          { day: "Tue", visitors: 48 },
          { day: "Wed", visitors: 55 },
          { day: "Thu", visitors: 61 },
          { day: "Fri", visitors: 64 },
          { day: "Sat", visitors: 68 },
          { day: "Sun", visitors: 45 }
        ];
      }

      if (purposeResult.success && purposeResult.data && purposeResult.data.length > 0) {
        purposeStats = purposeResult.data.map(item => ({
          name: item.name,
          count: item.count || item.value || 0,
          color: item.color || "#6366f1"
        }));
      } else {
        purposeStats = [
          { name: "Business Meeting", count: 28, color: "#6366f1" },
          { name: "Vendor Visit", count: 18, color: "#10b981" },
          { name: "Interview", count: 12, color: "#f59e0b" },
          { name: "Maintenance", count: 10, color: "#f43f5e" }
        ];
      }

      if (visitorsResult.success && visitorsResult.data && visitorsResult.data.length > 0) {
        recentVisitorsData = visitorsResult.data.slice(0, 3).map(visitor => {
          let status = "Inside";
          let statusColor = "green";
          let icon = UserCheck;
          let iconColor = "#10b981";

          if (visitor.status === "pending" || visitor.status === "scheduled") {
            status = "Pending";
            statusColor = "amber";
            icon = ClockIcon;
            iconColor = "#f59e0b";
          } else if (visitor.status === "rejected" || visitor.status === "cancelled") {
            status = "Rejected";
            statusColor = "red";
            icon = UserX;
            iconColor = "#f43f5e";
          } else if (visitor.status === "exited" || visitor.status === "checked_out") {
            status = "Exited";
            statusColor = "blue";
            icon = LogOut;
            iconColor = "#6366f1";
          }

          return {
            icon: icon,
            iconColor: iconColor,
            title: `${visitor.visitor_name}${visitor.purpose_of_visit ? ` - ${visitor.purpose_of_visit}` : ''}`,
            time: visitor.check_in_time || visitor.formatted_check_in_time || visitor.date_of_visit || "Just now",
            status: status,
            statusColor: statusColor
          };
        });
      }

      if (recentVisitorsData.length === 0) {
        recentVisitorsData = [
          { icon: UserPlus, iconColor: "#6366f1", title: "Rahul Sharma - Business Meeting", time: "09:45 AM", status: "Inside", statusColor: "green" },
          { icon: UserCheck, iconColor: "#10b981", title: "Priya Patel - Interview", time: "10:00 AM", status: "Approved", statusColor: "green" },
          { icon: UserX, iconColor: "#f43f5e", title: "Amit Kumar - Vendor Visit", time: "09:30 AM", status: "Exited", statusColor: "blue" }
        ];
      }

      const newVisitorData = {
        todayVisitors: todayVisitors,
        approvedCount: approvedCount,
        pendingCount: pendingCount,
        weeklyData: weeklyData,
        purposeStats: purposeStats,
        recentVisitors: recentVisitorsData
      };

      setVisitorData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(newVisitorData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(newVisitorData);
        }
        return hasChanged ? newVisitorData : prev;
      });

    } catch (err) {
      console.error('Failed to fetch visitor data:', err);
      const fallbackData = {
        todayVisitors: dataRef.current?.todayVisitors || 68,
        approvedCount: dataRef.current?.approvedCount || 52,
        pendingCount: dataRef.current?.pendingCount || 16,
        weeklyData: dataRef.current?.weeklyData || [
          { day: "Mon", visitors: 52 }, { day: "Tue", visitors: 48 },
          { day: "Wed", visitors: 55 }, { day: "Thu", visitors: 61 },
          { day: "Fri", visitors: 64 }, { day: "Sat", visitors: 68 },
          { day: "Sun", visitors: 45 }
        ],
        purposeStats: dataRef.current?.purposeStats || [
          { name: "Business Meeting", count: 28, color: "#6366f1" },
          { name: "Vendor Visit", count: 18, color: "#10b981" },
          { name: "Interview", count: 12, color: "#f59e0b" },
          { name: "Maintenance", count: 10, color: "#f43f5e" }
        ],
        recentVisitors: dataRef.current?.recentVisitors || [
          { icon: UserPlus, iconColor: "#6366f1", title: "Rahul Sharma - Business Meeting", time: "09:45 AM", status: "Inside", statusColor: "green" },
          { icon: UserCheck, iconColor: "#10b981", title: "Priya Patel - Interview", time: "10:00 AM", status: "Approved", statusColor: "green" },
          { icon: UserX, iconColor: "#f43f5e", title: "Amit Kumar - Vendor Visit", time: "09:30 AM", status: "Exited", statusColor: "blue" }
        ]
      };

      setVisitorData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(fallbackData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(fallbackData);
        }
        return hasChanged ? fallbackData : prev;
      });
    } finally {
      setVisitorLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVisitorData();
    const interval = setInterval(fetchVisitorData, 60000);
    return () => clearInterval(interval);
  }, [fetchVisitorData]);

  const weeklyData = visitorData.weeklyData;
  const purpose = visitorData.purposeStats;
  const recentVisitors = visitorData.recentVisitors;

  const days7 = weeklyData.map(w => w.day || "");
  const visitorCounts = weeklyData.map(w => w.visitors || w.count || 0);

  const isLoading = loading || visitorLoading;

  return (
    <div className="dash-card" style={{
      background: themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 16, overflow: "hidden",
      backdropFilter: "blur(12px)",
      animation: "fadeUp 0.5s ease both",
      display: "flex", flexDirection: "column",
      height: "100%"
    }}>
      <SectionHeader
        icon={UserPlus} color="#6366f1"
        title="Visitor Management"
        badge={`${visitorData.todayVisitors} Today`} badgeVariant="purple"
      />
      <Divider />
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="grid grid-cols-3 gap-2">
          <StatMini label="Today" value={isLoading ? "…" : visitorData.todayVisitors} color="#a78bfa" themeUtils={themeUtils} icon={Calendar} />
          <StatMini label="Approved" value={isLoading ? "…" : visitorData.approvedCount} color="#10b981" themeUtils={themeUtils} icon={CheckCircle} />
          <StatMini label="Pending" value={isLoading ? "…" : visitorData.pendingCount} color="#f59e0b" themeUtils={themeUtils} icon={ClockIcon} />
        </div>

        <div>
          <SectionLabel themeUtils={themeUtils}>Daily Visitors Trend</SectionLabel>
          {isLoading ? (
            <div style={{ height: 56, background: "rgba(255,255,255,0.03)", borderRadius: 8 }} />
          ) : (
            <MiniBarChart data={visitorCounts} days={days7} color="#6366f1" height={56} onHover={onHover} />
          )}
        </div>

        <Divider />
        <div>
          <SectionLabel themeUtils={themeUtils}>Recent Visitors</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {recentVisitors.map((visitor, i) => (
              <ActivityItem key={i} {...visitor} themeUtils={themeUtils} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Assembly Management Card ─────────────────────────────────────────────────
const AssemblyManagementCard = ({ themeUtils, onHover }) => {
  const [assemblyPoints, setAssemblyPoints] = useState([
    { id: 1, name: "Assembly Point A", location: "East Wing", count: 0, capacity: 100, status: "active", color: "#3b82f6" },
    { id: 2, name: "Assembly Point B", location: "West Wing", count: 0, capacity: 100, status: "active", color: "#10b981" },
    { id: 3, name: "Assembly Point C", location: "North Gate", count: 0, capacity: 80, status: "active", color: "#f59e0b" },
    { id: 4, name: "Assembly Point D", location: "South Exit", count: 0, capacity: 70, status: "active", color: "#8b5cf6" },
  ]);

  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAssemblyData = useCallback(async () => {
    try {
      setLoading(true);
      const today = new Date();
      const options = { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" };
      const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(today);
      const y = parts.find(p => p.type === 'year').value;
      const m = parts.find(p => p.type === 'month').value;
      const d = parts.find(p => p.type === 'day').value;
      const todayStr = `${y}-${m}-${d}`;

      const [statsRes, activityRes] = await Promise.all([
        fetch(`${ASSEMBLY_API_URLS}/api/v1/assembly-dashboard/dashboard-data`),
        fetch(`${ASSEMBLY_API_URLS}/api/v1/report-assembly/report-data?startDate=${todayStr}&endDate=${todayStr}`)
      ]);

      if (statsRes.ok) {
        const result = await statsRes.json();
        if (result.success && result.data && result.data.enhancedStats) {
          const colors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#a855f7"];
          const parsedPoints = result.data.enhancedStats
            .filter(stat => stat.title && stat.title.startsWith("Point"))
            .map((stat, idx) => {
              const pointNum = stat.title.replace("Point ", "");
              return {
                id: parseInt(pointNum, 10) || (idx + 1),
                name: `Assembly Point ${pointNum}`,
                location: stat.sub || `Zone ${pointNum}`,
                count: parseInt(stat.value, 10) || 0,
                capacity: 100,
                status: "active",
                color: colors[idx % colors.length]
              };
            });
          if (parsedPoints.length > 0) {
            setAssemblyPoints(parsedPoints);
          }
        }
      }

      if (activityRes.ok) {
        const result = await activityRes.json();
        if (result.success && result.data && result.data.tableData) {
          const mappedRecords = result.data.tableData.slice(0, 3).map(record => {
            let checkinTime = record.entry;
            if (record.entry && record.entry !== "-") {
              const cleanStr = record.entry.replace(/,/g, "").replace("T", " ").split(".")[0];
              const parts = cleanStr.trim().split(/\s+/);
              if (parts.length >= 2) {
                const timePart = parts[1];
                const ampmPart = parts[2] ? ` ${parts[2]}` : "";
                checkinTime = `${timePart}${ampmPart}`;
              }
            }
            return {
              id: record.id,
              name: record.name,
              checkinTime: checkinTime,
              pointName: record.assembly_point
            };
          });
          setRecentActivities(mappedRecords);
        }
      }
    } catch (err) {
      console.error("Failed to fetch assembly data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssemblyData();
    const interval = setInterval(fetchAssemblyData, 60000);
    return () => clearInterval(interval);
  }, [fetchAssemblyData]);

  const totalAssembled = assemblyPoints.reduce((s, p) => s + p.count, 0);
  const donutSegs = assemblyPoints.map(p => ({ name: p.name, value: p.count, color: p.color }));

  return (
    <div className="dash-card" style={{
      background: themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 16, overflow: "hidden",
      backdropFilter: "blur(12px)",
      animation: "fadeUp 0.5s ease both",
      display: "flex", flexDirection: "column",
      height: "100%"
    }}>
      <SectionHeader
        icon={MapPin} color="#14b8a6"
        title="Assembly Management"
        badge={`${totalAssembled}`} badgeVariant="green"
      />
      <Divider />
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
            <DonutChart segments={donutSegs} size={80} thickness={12} label={String(totalAssembled)} sublabel="assembled" />
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5, width: "100%" }}>
            {assemblyPoints.map((p, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                  <span style={{ fontSize: 10, color: themeUtils.getTextColor(false), fontWeight: 500 }}>{p.name}</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: p.color }}>{p.count}</span>
              </div>
            ))}
          </div>
        </div>

        <Divider />
        <div>
          <SectionLabel themeUtils={themeUtils}>Recent Activity</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {loading && recentActivities.length === 0 ? (
              [1, 2, 3].map(i => <div key={i} style={{ height: 40, background: "rgba(255,255,255,0.03)", borderRadius: 8, marginBottom: 8 }} />)
            ) : recentActivities.length > 0 ? (
              recentActivities.map((act, i) => {
                let matchedColor = "#3b82f6";
                const pointNameLower = (act.pointName || "").toLowerCase();

                const digitMatch = pointNameLower.match(/\d+/);
                let pointId = digitMatch ? parseInt(digitMatch[0], 10) : null;

                if (!pointId) {
                  if (pointNameLower.includes("point a")) pointId = 1;
                  else if (pointNameLower.includes("point b")) pointId = 2;
                  else if (pointNameLower.includes("point c")) pointId = 3;
                  else if (pointNameLower.includes("point d")) pointId = 4;
                }

                let foundPoint = null;
                if (pointId) {
                  foundPoint = assemblyPoints.find(p => p.id === pointId);
                }

                if (!foundPoint) {
                  foundPoint = assemblyPoints.find(p => {
                    const nameLower = p.name.toLowerCase();
                    const locLower = (p.location || "").toLowerCase();
                    return pointNameLower.includes(nameLower) ||
                      nameLower.includes(pointNameLower) ||
                      pointNameLower.includes(locLower) ||
                      locLower.includes(pointNameLower);
                  });
                }

                if (foundPoint) {
                  matchedColor = foundPoint.color;
                } else {
                  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#a855f7"];
                  if (pointId) {
                    matchedColor = colors[(pointId - 1) % colors.length];
                  }
                }

                return (
                  <ActivityItem
                    key={i}
                    icon={UserCheck}
                    iconColor={matchedColor}
                    title={`${act.name} (#${act.id}) assembled`}
                    time={act.checkinTime || "Just now"}
                    status={act.pointName}
                    customStatusColor={matchedColor}
                    bgColor={`${matchedColor}15`}
                    themeUtils={themeUtils}
                    index={i}
                  />
                );
              })
            ) : (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "16px 0", color: themeUtils.getTextColor(false), fontSize: 11 }}>
                No recent activity today
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Safety Module ────────────────────────────────────────────────────────────
const SafetyModule = ({ data, loading, themeUtils, onHover, onDataUpdate }) => {
  const [safetyData, setSafetyData] = useState({
    totalCameras: 0,
    online: 0,
    offline: 0,
    alertsToday: 0,
    detectionBreakdown: [],
    recentAlerts: []
  });
  const [safetyLoading, setSafetyLoading] = useState(false);

  const dataRef = useRef(data);
  const onDataUpdateRef = useRef(onDataUpdate);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    onDataUpdateRef.current = onDataUpdate;
  }, [onDataUpdate]);

  const fetchSafetyData = useCallback(async () => {
    try {
      setSafetyLoading(true);
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const user_id = user?.user_id || 1;

      const cameraResponse = await fetch(`${API_URL_CAMERA}/api/v1/cameraRouter/get-camera?userid=${user_id}`);
      const cameras = await cameraResponse.json();

      const totalCameras = cameras.length;
      const onlineCount = cameras.filter(cam => cam.camera_status === true).length;
      const offlineCount = totalCameras - onlineCount;

      const distributionResponse = await fetch(`${INSTRUCTION_API_URLS}/api/v1/dashboard/events-distribution?user_id=${user_id}&days=999`);
      const distributionResult = await distributionResponse.json();

      let detectionBreakdown = [];
      if (distributionResult.success && distributionResult.data) {
        const filteredData = distributionResult.data.filter(item =>
          item.name === "Fire Detection" ||
          item.name === "UnAuthorize Access Detection" ||
          item.name === "Unauthorized Access" ||
          item.name?.toLowerCase().includes("fire") ||
          item.name?.toLowerCase().includes("unauthorized") ||
          item.name?.toLowerCase().includes("access")
        );

        if (filteredData.length > 0) {
          detectionBreakdown = filteredData.map(item => ({
            label: item.name === "UnAuthorize Access Detection" ? "Unauthorized Access" : item.name,
            value: item.value,
            color: item.name === "Fire Detection" || item.name?.toLowerCase().includes("fire") ? "#ef4444" : "#f59e0b"
          }));
        } else {
          detectionBreakdown = [
            { label: "Fire Detection", value: 0, color: "#ef4444" },
            { label: "Unauthorized Access", value: 0, color: "#f59e0b" }
          ];
        }
      } else {
        detectionBreakdown = [
          { label: "Fire Detection", value: 0, color: "#ef4444" },
          { label: "Unauthorized Access", value: 0, color: "#f59e0b" }
        ];
      }

      const factsResponse = await fetch(`${INSTRUCTION_API_URLS}/api/v1/dashboard/dashboard-facts?user_id=${user_id}`);
      const factsResult = await factsResponse.json();

      let alertsToday = 0;
      if (factsResult.success && factsResult.data) {
        alertsToday = factsResult.data.alerts_today?.value ||
          factsResult.data.alertsToday?.value ||
          factsResult.data.dailyAlerts?.value || 0;
      }

      const alertsResponse = await fetch(`${INSTRUCTION_API_URLS}/api/v1/dashboard/recent-alerts?user_id=${user_id}`);
      const alertsResult = await alertsResponse.json();

      let recentAlertsData = [];
      if (alertsResult.success && alertsResult.data && alertsResult.data.length > 0) {
        const filteredAlerts = alertsResult.data.filter(alert => {
          const title = (alert.title || "");
          return title.includes("Fire Detection") ||
            title.includes("UnAuthorize Access Detection") ||
            title.includes("Unknown Alert");
        });

        const alertsToShow = filteredAlerts.slice(0, 3);

        recentAlertsData = alertsToShow.map(alert => {
          const title = alert.title || alert.description || "Alert Detected";
          let icon = AlertTriangle;
          let iconColor = "#ef4444";
          let status = "Critical";
          let statusColor = "red";

          if (title.toLowerCase().includes("unauthorized") || title.toLowerCase().includes("access")) {
            icon = Shield;
            iconColor = "#f59e0b";
            status = "Warning";
            statusColor = "amber";
          }

          let displayTime = alert.time || "Just now";
          if (alert.datetime && !alert.time) {
            displayTime = formatTime(alert.datetime);
          }

          return {
            icon: icon,
            iconColor: iconColor,
            title: title,
            time: displayTime,
            status: status,
            statusColor: statusColor
          };
        });
      }

      if (recentAlertsData.length === 0 && alertsResult.success && alertsResult.data && alertsResult.data.length > 0) {
        const anyAlerts = alertsResult.data.slice(0, 3);
        recentAlertsData = anyAlerts.map(alert => {
          const title = alert.title || alert.description || "Alert Detected";
          let icon = AlertTriangle;
          let iconColor = "#ef4444";
          let status = "Critical";
          let statusColor = "red";

          if (title.toLowerCase().includes("unauthorized") || title.toLowerCase().includes("access")) {
            icon = Shield;
            iconColor = "#f59e0b";
            status = "Warning";
            statusColor = "amber";
          }

          let displayTime = alert.time || "Just now";
          if (alert.datetime && !alert.time) {
            displayTime = formatTime(alert.datetime);
          }

          return {
            icon: icon,
            iconColor: iconColor,
            title: title,
            time: displayTime,
            status: status,
            statusColor: statusColor
          };
        });
      }

      if (recentAlertsData.length === 0) {
        recentAlertsData = [
          { icon: AlertTriangle, iconColor: "#ef4444", title: "Fire Detection Alert", time: formatTime(new Date()), status: "Critical", statusColor: "red" },
          { icon: Shield, iconColor: "#f59e0b", title: "Unauthorized Access Detected", time: formatTime(new Date(Date.now() - 15 * 60000)), status: "Warning", statusColor: "amber" }
        ];
      }

      const newSafetyData = {
        totalCameras: totalCameras,
        online: onlineCount,
        offline: offlineCount,
        alertsToday: alertsToday,
        detectionBreakdown: detectionBreakdown,
        recentAlerts: recentAlertsData
      };

      setSafetyData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(newSafetyData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(newSafetyData);
        }
        return hasChanged ? newSafetyData : prev;
      });

    } catch (err) {
      console.error('Failed to fetch safety data:', err);
      const fallbackData = {
        totalCameras: dataRef.current?.safety?.totalCameras || 24,
        online: dataRef.current?.safety?.online || 22,
        offline: dataRef.current?.safety?.offline || 2,
        alertsToday: dataRef.current?.safety?.alertsToday || 0,
        detectionBreakdown: [
          { label: "Fire Detection", value: 0, color: "#ef4444" },
          { label: "Unauthorized Access", value: 0, color: "#f59e0b" }
        ],
        recentAlerts: [
          { icon: AlertTriangle, iconColor: "#ef4444", title: "Fire Detection Alert", time: "Now", status: "Critical", statusColor: "red" },
          { icon: Shield, iconColor: "#f59e0b", title: "Unauthorized Access Detected", time: "10:40 AM", status: "Warning", statusColor: "amber" }
        ]
      };

      setSafetyData(prev => {
        const hasChanged = JSON.stringify(prev) !== JSON.stringify(fallbackData);
        if (hasChanged && onDataUpdateRef.current) {
          onDataUpdateRef.current(fallbackData);
        }
        return hasChanged ? fallbackData : prev;
      });
    } finally {
      setSafetyLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSafetyData();
    const interval = setInterval(fetchSafetyData, 60000);
    return () => clearInterval(interval);
  }, [fetchSafetyData]);

  const total = safetyData.totalCameras;
  const online = safetyData.online;
  const offline = safetyData.offline;
  const alertsToday = safetyData.alertsToday;
  const detectionBreakdown = safetyData.detectionBreakdown;
  const recentAlerts = safetyData.recentAlerts;

  const isLoading = loading || safetyLoading;
  const totalIDS = detectionBreakdown.reduce((s, d) => s + d.value, 0);
  const donutSegs = detectionBreakdown.map(d => ({ name: d.label, value: d.value, color: d.color }));

  return (
    <div className="dash-card" style={{
      background: themeUtils.getBgColor("card"),
      border: `1px solid ${themeUtils.getBorderColor()}`,
      borderRadius: 16, overflow: "hidden",
      backdropFilter: "blur(12px)",
      animation: "fadeUp 0.5s ease both",
      display: "flex", flexDirection: "column",
      height: "100%"
    }}>
      <SectionHeader
        icon={Eye} color="#8b5cf6"
        title="AI Instruction Detection"
        badge="Active" badgeVariant="purple"
      />
      <Divider />
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <StatMini label="Cameras" value={isLoading ? "…" : total} color="#60a5fa" themeUtils={themeUtils} icon={Camera} />
          <StatMini label="Online" value={isLoading ? "…" : online} color="#10b981" themeUtils={themeUtils} icon={Wifi} />
          <StatMini label="Offline" value={isLoading ? "…" : offline} color="#f43f5e" themeUtils={themeUtils} icon={WifiOff} />
          <StatMini label="Alerts" value={isLoading ? "…" : alertsToday} color="#f87171" themeUtils={themeUtils} icon={Bell} />
        </div>

        <div>
          <SectionLabel themeUtils={themeUtils}>Instruction Detection</SectionLabel>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
              <DonutChart segments={donutSegs} size={80} thickness={12} label={String(totalIDS)} sublabel="detected" />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5, width: "100%" }}>
              {detectionBreakdown.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: d.color }} />
                    <span style={{ fontSize: 10, color: themeUtils.getTextColor(false), fontWeight: 500 }}>{d.label}</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: d.color }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Divider />
        <div>
          <SectionLabel themeUtils={themeUtils}>Recent Safety Alerts</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {recentAlerts.map((alert, i) => (
              <ActivityItem key={i} icon={alert.icon} iconColor={alert.iconColor} title={alert.title} time={alert.time} status={alert.status} statusColor={alert.statusColor} themeUtils={themeUtils} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper to get day of week from date string in a timezone-safe way
const getDayOfWeek = (dateStr) => {
  if (!dateStr) return "";

  if (dateStr.includes("T")) {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      return days[parsed.getDay()];
    }
  }

  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (match) {
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    return days[new Date(year, month, day).getDay()];
  }
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return days[parsed.getDay()];
  }
  return "";
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { theme, themeUtils } = useTheme();
  const { tooltip, showTooltip, hideTooltip } = useTooltip();
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [transportStats, setTransportStats] = useState({ trucksInside: 0 });

  const [cctvDataFromApi, setCctvDataFromApi] = useState({
    totalCameras: 0,
    online: 0,
    offline: 0,
    alertsToday: 0,
    distribution: [],
    recentAlerts: []
  });

  const [dashboardData, setDashboardData] = useState({
    attendance: {
      totalWorkers: 0,
      presentToday: 0,
      absentToday: 0,
      weekly: [],
      weeklyDays: [],
      departments: [],
      designations: [],
      recentActivities: []
    },
    cctv: {
      totalCameras: 128,
      online: 124,
      offline: 4,
      alertsToday: 7,
      distribution: [
        { name: "Motion Detection", value: 42, color: "#3b82f6" },
        { name: "People Counting", value: 28, color: "#10b981" },
        { name: "Unauthorized Access", value: 15, color: "#f43f5e" },
        { name: "Abnormal Activity", value: 12, color: "#f59e0b" },
      ],
    },
    transport: {
      todayEntries: 156,
      currentlyInside: 442,
      pendingApprovals: 8,
      weeklyEntries: [142, 138, 145, 150, 148, 153, 156],
      loadingUnloading: [
        { type: "Loading", count: 28, color: "#10b981" },
        { type: "Unloading", count: 24, color: "#f59e0b" },
        { type: "In Transit", count: 12, color: "#3b82f6" },
      ],
    },
    visitor: {
      totalVisitors: 12580,
      todayVisitors: 68,
      approvedCount: 52,
      pendingCount: 16,
      weeklyData: [
        { day: "Mon", visitors: 52 }, { day: "Tue", visitors: 48 }, { day: "Wed", visitors: 55 },
        { day: "Thu", visitors: 61 }, { day: "Fri", visitors: 64 }, { day: "Sat", visitors: 68 },
        { day: "Sun", visitors: 45 },
      ],
      purposeStats: [
        { name: "Business Meeting", count: 28, color: "#6366f1" },
        { name: "Vendor Visit", count: 18, color: "#10b981" },
        { name: "Interview", count: 12, color: "#f59e0b" },
        { name: "Maintenance", count: 10, color: "#f43f5e" },
      ],
    },
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      const today = new Date();
      const selectedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      const url = `${API_URL_RAJYUG}/api/v1/dashboard?date=${selectedDate}`;

      const response = await fetch(url);

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const result = await response.json();

      if (!result.success) throw new Error('API returned success: false');

      const { todaySummary, monthlyAttendance, totalRegisteredWorkers, departments, designations } = result.data;

      const last7Days = monthlyAttendance.slice(-7);

      const weeklyData = last7Days.map(day => ({
        present: day.present || 0,
        absent: day.absent || 0,
        date: day.date
      }));

      while (weeklyData.length < 7) {
        weeklyData.unshift({ present: 0, absent: 0, date: null });
      }

      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const weeklyDays = weeklyData.map((d, index) => {
        if (d.date) {
          const dOfW = getDayOfWeek(d.date);
          if (dOfW) return dOfW;
        }
        const matchSel = selectedDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (matchSel) {
          const y = parseInt(matchSel[1], 10);
          const m = parseInt(matchSel[2], 10) - 1;
          const dayVal = parseInt(matchSel[3], 10);
          const dateObj = new Date(y, m, dayVal);
          dateObj.setDate(dateObj.getDate() - (6 - index));
          return days[dateObj.getDay()];
        }
        const parsedSel = new Date(selectedDate);
        if (!isNaN(parsedSel.getTime())) {
          parsedSel.setDate(parsedSel.getDate() - (6 - index));
          return days[parsedSel.getDay()];
        }
        return "";
      });

      const filteredDepartments = departments.filter(dept => dept.name !== "All Departments" && dept.id !== null);
      const filteredDesignations = designations.filter(desig => desig.name !== "All Designations" && desig.id !== null);

      const newAttendanceData = {
        totalWorkers: totalRegisteredWorkers || todaySummary.totalWorkers || 0,
        presentToday: todaySummary.present || 0,
        absentToday: todaySummary.absent || 0,
        weekly: weeklyData,
        weeklyDays: weeklyDays,
        departments: filteredDepartments,
        designations: filteredDesignations,
        recentActivities: [
          { icon: LogIn, iconColor: "#10b981", title: `${todaySummary.present || 0} employees checked in`, time: "Today", status: "Present" },
          { icon: UserX, iconColor: "#f43f5e", title: `${todaySummary.absent || 0} employees absent`, time: "Today", status: "Absent" },
        ]
      };

      setDashboardData(prev => ({
        ...prev,
        attendance: newAttendanceData
      }));

    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    await fetchDashboardData();
    setLastRefresh(new Date());
    setLoading(false);
  }, [fetchDashboardData]);

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 60000);
    return () => clearInterval(interval);
  }, [refreshData]);

  const handleHover = (e, content) => {
    if (content) {
      showTooltip(e, content);
    } else {
      hideTooltip();
    }
  };

  return (
    <div style={{ background: themeUtils.getBgColor("default"), minHeight: "100vh", paddingBottom: 40 }}>
      <GlobalStyles />

      {/* ─── Premium Header Bar ────────────────────────────────────────────── */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
        padding: "0 4px",
        flexWrap: "wrap",
        gap: 12,
        animation: "fadeUp 0.45s ease both"
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: theme.headerBg === "custom-indigo-sidebar"
                ? "rgba(79, 70, 229, 0.25)"
                : (theme.headerBg || "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)"),
              border: theme.headerBg === "custom-indigo-sidebar"
                ? "1px solid rgba(99, 102, 241, 0.3)"
                : "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: theme.headerBg === "custom-indigo-sidebar"
                ? "none"
                : (theme.headerBg && theme.headerBg.includes("gradient")
                  ? (theme.headerBg.includes("6, 182, 212")
                    ? "0 4px 14px rgba(6, 182, 212, 0.35)"
                    : (theme.headerBg.includes("99, 102, 241")
                      ? "0 4px 14px rgba(99, 102, 241, 0.35)"
                      : "0 4px 14px rgba(128, 102, 51, 0.35)"))
                  : `0 4px 14px ${theme.headerBg || "#6366f1"}59`)
            }}>
              <LayoutDashboard size={17} color={theme.headerBg === "custom-indigo-sidebar" ? "#6366f1" : "#fff"} strokeWidth={2} />
            </div>
            <div>
              <h1 style={{ fontSize: 16, fontWeight: 800, color: themeUtils.getTextColor(), letterSpacing: "-0.01em", lineHeight: 1.2 }}>
                Dashboard Overview
              </h1>
              <p style={{ fontSize: 11, color: themeUtils.getTextColor(false), fontWeight: 500 }}>
                RIOS Smart Admin • Integrated facilities cockpit
              </p>
            </div>
          </div>
        </div>

        {/* Controls / Refresh Status */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {lastRefresh && (
            <span style={{
              fontSize: 10.5, color: themeUtils.getTextColor(false), fontWeight: 500,
              display: "flex", alignItems: "center", gap: 5
            }}>
              <Clock size={11} color={themeUtils.getTextColor(false)} />
              Last updated: {lastRefresh.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          )}
          <button
            onClick={refreshData}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              background: themeUtils.getPrimaryColor(0.1),
              border: `1px solid ${themeUtils.getPrimaryColor(0.2)}`,
              color: themeUtils.getPrimaryColor(),
              borderRadius: 9, padding: "7px 14px",
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <RefreshCw size={12} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
            Refresh
          </button>
        </div>
      </div>

      <div style={{ padding: "0 4px" }}>
        {/* KPI Strip */}
        <KPIStrip
          data={dashboardData}
          loading={loading}
          themeUtils={themeUtils}
          cameraTotal={cctvDataFromApi.totalCameras || dashboardData.cctv?.totalCameras || 0}
          transportStats={transportStats}
        />

        {/* Modules Grid - Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <AttendanceModule data={dashboardData.attendance} loading={loading} themeUtils={themeUtils} onHover={handleHover} />
          <CCTVModule
            data={dashboardData.cctv}
            loading={loading}
            themeUtils={themeUtils}
            onHover={handleHover}
            onDataUpdate={(cctvData) => {
              setCctvDataFromApi(cctvData);
              setDashboardData(prev => ({
                ...prev,
                cctv: {
                  totalCameras: cctvData.totalCameras,
                  online: cctvData.online,
                  offline: cctvData.offline,
                  alertsToday: cctvData.alertsToday,
                  distribution: cctvData.distribution,
                  recentAlerts: cctvData.recentAlerts
                }
              }));
            }}
          />
          <TransportModule
            data={dashboardData.transport}
            loading={loading}
            themeUtils={themeUtils}
            onHover={handleHover}
            onDataUpdate={(transportData) => {
              setTransportStats({ trucksInside: transportData.trucksInside });
              setDashboardData(prev => ({
                ...prev,
                transport: {
                  ...prev.transport,
                  totalVehiclesToday: transportData.totalVehiclesToday,
                  trucksInside: transportData.trucksInside,
                  pendingGatePasses: transportData.pendingGatePasses,
                  activeDriversInside: transportData.activeDriversInside,
                  weeklyEntries: transportData.weeklyEntries,
                  recentEntries: transportData.recentEntries
                }
              }));
            }}
          />
        </div>

        {/* Modules Grid - Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          <VisitorModule
            data={dashboardData.visitor}
            loading={loading}
            themeUtils={themeUtils}
            onHover={handleHover}
            onDataUpdate={(visitorData) => {
              setDashboardData(prev => ({
                ...prev,
                visitor: {
                  ...prev.visitor,
                  todayVisitors: visitorData.todayVisitors,
                  approvedCount: visitorData.approvedCount,
                  pendingCount: visitorData.pendingCount,
                  weeklyData: visitorData.weeklyData,
                  purposeStats: visitorData.purposeStats,
                  recentVisitors: visitorData.recentVisitors
                }
              }));
            }}
          />
          <SafetyModule data={dashboardData} loading={loading} themeUtils={themeUtils} onHover={handleHover} />
          <AssemblyManagementCard themeUtils={themeUtils} onHover={handleHover} />
        </div>
      </div>

      <TooltipPortal tooltip={tooltip} />
    </div>
  );
};

export default AdminDashboard;