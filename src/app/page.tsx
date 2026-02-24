"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  Truck,
  Fuel,
  Clock,
  AlertTriangle,
  MapPin,
  Activity,
  TrendingUp,
  TrendingDown,
  Zap,
  Radio,
  ChevronRight,
  Package,
  Navigation,
  Shield,
  Bell,
  Settings,
  Search,
  BarChart3,
  Globe,
} from "lucide-react";

// ─── Dummy Data ────────────────────────────────────────────────────────────────

const revenueData = [
  { month: "Jul", fuelCost: 42000, revenue: 128000 },
  { month: "Aug", fuelCost: 45000, revenue: 135000 },
  { month: "Sep", fuelCost: 39000, revenue: 142000 },
  { month: "Oct", fuelCost: 52000, revenue: 138000 },
  { month: "Nov", fuelCost: 48000, revenue: 156000 },
  { month: "Dec", fuelCost: 55000, revenue: 149000 },
  { month: "Jan", fuelCost: 51000, revenue: 162000 },
  { month: "Feb", fuelCost: 47000, revenue: 171000 },
];

const weeklyMileage = [
  { day: "Mon", miles: 12400 },
  { day: "Tue", miles: 14200 },
  { day: "Wed", miles: 13800 },
  { day: "Thu", miles: 15600 },
  { day: "Fri", miles: 16200 },
  { day: "Sat", miles: 9800 },
  { day: "Sun", miles: 7200 },
];

const fleetData = [
  {
    id: "TRK-402",
    driver: "Marcus Johnson",
    route: "I-95 Northbound → JFK Distribution",
    origin: "Miami, FL",
    destination: "New York, NY",
    eta: "14:32 EST",
    status: "On Time",
    progress: 78,
    fuel: 62,
    load: "Electronics — 18 pallets",
  },
  {
    id: "TRK-118",
    driver: "Sarah Chen",
    route: "I-10 Westbound → LA Port Terminal",
    origin: "Houston, TX",
    destination: "Los Angeles, CA",
    eta: "09:15 PST",
    status: "On Time",
    progress: 45,
    fuel: 81,
    load: "Auto Parts — 22 pallets",
  },
  {
    id: "TRK-067",
    driver: "Raj Patel",
    route: "I-80 Eastbound → Chicago Hub",
    origin: "Sacramento, CA",
    destination: "Chicago, IL",
    eta: "22:50 CST",
    status: "Delayed",
    progress: 32,
    fuel: 44,
    load: "Perishables — 14 pallets",
  },
  {
    id: "TRK-291",
    driver: "Elena Rodriguez",
    route: "I-75 Southbound → ATL Warehouse",
    origin: "Detroit, MI",
    destination: "Atlanta, GA",
    eta: "17:20 EST",
    status: "On Time",
    progress: 61,
    fuel: 55,
    load: "Pharmaceuticals — 8 pallets",
  },
  {
    id: "TRK-583",
    driver: "Tom Walker",
    route: "Bay 12 — Tire Rotation & Brake Insp.",
    origin: "Denver, CO",
    destination: "Maintenance Depot",
    eta: "—",
    status: "Maintenance",
    progress: 0,
    fuel: 90,
    load: "N/A — Scheduled Service",
  },
  {
    id: "TRK-744",
    driver: "Aisha Khan",
    route: "I-90 Westbound → Seattle Terminal",
    origin: "Boston, MA",
    destination: "Seattle, WA",
    eta: "06:45 PST",
    status: "Delayed",
    progress: 18,
    fuel: 38,
    load: "Textiles — 20 pallets",
  },
];

const aiAlerts = [
  {
    severity: "critical",
    message: "Severe Weather Alert: Ice storm on I-80 (Route 4). Reroute TRK-067 via I-70.",
    time: "2 min ago",
  },
  {
    severity: "warning",
    message: "TRK-744 fuel level critical (38%). Next fuel stop: 47 miles. ETA impact: +22 min.",
    time: "8 min ago",
  },
  {
    severity: "info",
    message: "TRK-402 ahead of schedule by 18 min. Optimized route saving $42 in fuel.",
    time: "15 min ago",
  },
  {
    severity: "warning",
    message: "Port congestion detected at LA Terminal. TRK-118 may face 45-min unloading delay.",
    time: "23 min ago",
  },
];

// ─── Animation Variants ────────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
} as const satisfies Variants;

const itemVariants = {
  hidden: { opacity: 0, y: 24, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
} as const satisfies Variants;

const slideInLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
} as const satisfies Variants;

const slideInRight = {
  hidden: { opacity: 0, x: 40 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
} as const satisfies Variants;

// ─── Helper Components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const classMap: Record<string, string> = {
    "On Time": "badge-ontime",
    Delayed: "badge-delayed",
    Maintenance: "badge-maintenance",
  };
  return (
    <span
      className={`${classMap[status] || ""} px-3 py-1 rounded-full text-xs font-semibold tracking-wide`}
    >
      {status}
    </span>
  );
}

function SeverityDot({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    critical: "bg-red-500",
    warning: "bg-amber-400",
    info: "bg-[#06ffd2]",
  };
  return (
    <span className="relative flex h-2.5 w-2.5 mt-1.5 shrink-0">
      {severity === "critical" && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
      )}
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${colors[severity]}`} />
    </span>
  );
}

// Custom Recharts Tooltip
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="glass-card px-4 py-3 !rounded-xl">
      <p className="text-xs text-[#94a3b8] mb-1.5 font-semibold">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm" style={{ color: entry.color }}>
          {entry.name}: <span className="font-mono font-bold">${(entry.value / 1000).toFixed(0)}K</span>
        </p>
      ))}
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────

export default function LogisticsDashboard() {
  const [currentTime, setCurrentTime] = useState("");
  const [ordersToday, setOrdersToday] = useState(847);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
      setOrdersToday((prev) => prev + Math.floor(Math.random() * 3));
    }, 1000);
    setCurrentTime(
      new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
    );
    return () => clearInterval(timer);
  }, []);

  const kpis = [
    {
      label: "Active Fleet",
      value: "42 / 48",
      sub: "87.5% utilization",
      icon: Truck,
      trend: "+3 vs last week",
      trendUp: true,
      accentColor: "#06ffd2",
    },
    {
      label: "Avg Delivery Time",
      value: "2.4 days",
      sub: "Target: 2.8 days",
      icon: Clock,
      trend: "-14% faster",
      trendUp: true,
      accentColor: "#39ff14",
    },
    {
      label: "Fuel Efficiency",
      value: "7.2 MPG",
      sub: "Fleet average",
      icon: Fuel,
      trend: "+0.4 MPG",
      trendUp: true,
      accentColor: "#06ffd2",
    },
    {
      label: "Active Deliveries",
      value: ordersToday.toString(),
      sub: "Live counter",
      icon: Package,
      trend: "Real-time",
      trendUp: true,
      accentColor: "#39ff14",
    },
  ];

  return (
    <div className="min-h-screen mesh-gradient grid-pattern">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 border-b border-[#1e293b] bg-[#020617]/80 backdrop-blur-xl"
      >
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#06ffd2] to-[#39ff14] flex items-center justify-center">
                <Navigation className="w-5 h-5 text-[#020617]" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#39ff14] rounded-full pulse-neon" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                <span className="text-[#06ffd2] neon-text">FleetPulse</span>{" "}
                <span className="text-[#94a3b8] font-medium">OS</span>
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-[#475569] uppercase font-semibold">
                Powered by Start Daily HQ
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f172a] border border-[#1e293b]">
              <Search className="w-4 h-4 text-[#475569]" />
              <span className="text-sm text-[#475569]">Search fleet...</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#1e293b] text-[#64748b] font-mono">⌘K</kbd>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#64748b]">
              <Radio className="w-3.5 h-3.5 text-[#06ffd2]" />
              <span className="text-[#06ffd2]">{currentTime || "--:--:--"}</span>
              <span>UTC-5</span>
            </div>
            <button className="relative p-2 rounded-xl hover:bg-[#0f172a] transition-colors">
              <Bell className="w-5 h-5 text-[#64748b]" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-2 rounded-xl hover:bg-[#0f172a] transition-colors">
              <Settings className="w-5 h-5 text-[#64748b]" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#06ffd2] to-[#39ff14] flex items-center justify-center text-sm font-bold text-[#020617]">
              SD
            </div>
          </div>
        </div>
      </motion.header>

      {/* ── Main Content ───────────────────────────────────────────── */}
      <main className="max-w-[1600px] mx-auto px-6 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi, i) => (
              <motion.div key={i} variants={itemVariants} className="glass-card neon-border p-5 group">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ background: `${kpi.accentColor}15` }}
                  >
                    <kpi.icon className="w-5 h-5" style={{ color: kpi.accentColor }} />
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[#4ade80]">
                    {kpi.trendUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5 text-red-400" />}
                    <span>{kpi.trend}</span>
                  </div>
                </div>
                <p className="text-sm text-[#94a3b8] mb-1">{kpi.label}</p>
                <p className="text-2xl font-bold font-mono tracking-tight" style={{ color: kpi.accentColor }}>
                  {kpi.value}
                </p>
                <p className="text-xs text-[#475569] mt-1">{kpi.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue vs Fuel Cost Chart */}
            <motion.div variants={slideInLeft} className="glass-card neon-border p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-base font-semibold flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#06ffd2]" />
                    Fuel Costs vs. Freight Revenue
                  </h2>
                  <p className="text-xs text-[#64748b] mt-1">Last 8 months — All corridors</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#06ffd2]" /> Revenue
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#f87171]" /> Fuel Cost
                  </span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06ffd2" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#06ffd2" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradFuel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f87171" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#f87171" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}K`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#06ffd2" strokeWidth={2.5} fill="url(#gradRevenue)" dot={false} activeDot={{ r: 5, fill: "#06ffd2", stroke: "#020617", strokeWidth: 2 }} />
                  <Area type="monotone" dataKey="fuelCost" name="Fuel Cost" stroke="#f87171" strokeWidth={2} fill="url(#gradFuel)" dot={false} activeDot={{ r: 4, fill: "#f87171", stroke: "#020617", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Weekly Mileage + Quick Stats */}
            <motion.div variants={slideInRight} className="glass-card neon-border p-6 flex flex-col">
              <h2 className="text-base font-semibold flex items-center gap-2 mb-1">
                <Activity className="w-4 h-4 text-[#39ff14]" />
                Weekly Fleet Mileage
              </h2>
              <p className="text-xs text-[#64748b] mb-4">Total: 89,200 mi this week</p>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={weeklyMileage} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="day" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}K`} />
                    <Bar dataKey="miles" fill="#39ff14" radius={[4, 4, 0, 0]} opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-[#1e293b]">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#64748b]">On-Time Rate</p>
                  <p className="text-lg font-bold font-mono text-[#4ade80]">94.2%</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#64748b]">Incidents</p>
                  <p className="text-lg font-bold font-mono text-[#06ffd2]">0</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#64748b]">Avg Load</p>
                  <p className="text-lg font-bold font-mono text-[#06ffd2]">17.4 t</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#64748b]">CO₂ Saved</p>
                  <p className="text-lg font-bold font-mono text-[#39ff14]">12.8 t</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* AI Alerts Banner */}
          <motion.div variants={itemVariants} className="glass-card neon-border p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Zap className="w-4.5 h-4.5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">AI Route Intelligence</h2>
                <p className="text-[10px] text-[#64748b] uppercase tracking-wider">Live alerts from FleetPulse AI</p>
              </div>
              <span className="ml-auto flex items-center gap-1.5 text-xs text-[#06ffd2]">
                <span className="w-2 h-2 rounded-full bg-[#06ffd2] pulse-neon" />
                Live
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiAlerts.map((alert, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex items-start gap-3 px-4 py-3 rounded-xl bg-[#020617]/50 border border-[#1e293b] hover:border-[#334155] transition-colors"
                >
                  <SeverityDot severity={alert.severity} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs leading-relaxed text-[#cbd5e1]">{alert.message}</p>
                    <p className="text-[10px] text-[#475569] mt-1">{alert.time}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#334155] shrink-0 mt-0.5" />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Live Fleet Radar Table */}
          <motion.div variants={itemVariants} className="glass-card neon-border overflow-hidden">
            <div className="p-6 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#06ffd2]/10 flex items-center justify-center">
                  <Globe className="w-4.5 h-4.5 text-[#06ffd2]" />
                </div>
                <div>
                  <h2 className="text-base font-semibold">Live Fleet Radar</h2>
                  <p className="text-[10px] text-[#64748b] uppercase tracking-wider">Real-time vehicle tracking — 6 active units</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-3 py-1.5 rounded-lg bg-[#0f172a] border border-[#1e293b] text-[#94a3b8]">
                  <Shield className="w-3 h-3 inline mr-1" />All Corridors
                </span>
              </div>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-t border-b border-[#1e293b] text-[#64748b] text-xs uppercase tracking-wider">
                    <th className="text-left px-6 py-3 font-semibold">Unit / Driver</th>
                    <th className="text-left px-6 py-3 font-semibold">Route</th>
                    <th className="text-left px-6 py-3 font-semibold">Load</th>
                    <th className="text-left px-6 py-3 font-semibold">Progress</th>
                    <th className="text-left px-6 py-3 font-semibold">ETA</th>
                    <th className="text-left px-6 py-3 font-semibold">Fuel</th>
                    <th className="text-left px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {fleetData.map((truck, i) => (
                      <motion.tr
                        key={truck.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 + i * 0.07 }}
                        className="border-b border-[#1e293b]/50 hover:bg-[#0f172a]/60 transition-colors group cursor-pointer"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#1e293b] flex items-center justify-center group-hover:bg-[#06ffd2]/10 transition-colors">
                              {truck.status === "Maintenance" ? (
                                <AlertTriangle className="w-4 h-4 text-amber-400" />
                              ) : (
                                <Truck className="w-4 h-4 text-[#06ffd2]" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold font-mono text-[#f1f5f9]">{truck.id}</p>
                              <p className="text-[11px] text-[#64748b]">{truck.driver}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-[#06ffd2] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs text-[#cbd5e1] leading-relaxed">{truck.route}</p>
                              <p className="text-[10px] text-[#475569]">{truck.origin} → {truck.destination}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs text-[#94a3b8]">{truck.load}</p>
                        </td>
                        <td className="px-6 py-4">
                          {truck.progress > 0 ? (
                            <div className="w-24">
                              <div className="flex items-center justify-between text-[10px] mb-1">
                                <span className="text-[#94a3b8]">{truck.progress}%</span>
                              </div>
                              <div className="h-1.5 bg-[#1e293b] rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${truck.progress}%` }}
                                  transition={{ duration: 1.2, delay: 1 + i * 0.1, ease: "easeOut" }}
                                  className="h-full rounded-full"
                                  style={{
                                    background: `linear-gradient(90deg, #06ffd2, #39ff14)`,
                                  }}
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-[#cbd5e1]">{truck.eta}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Fuel className="w-3.5 h-3.5 text-[#64748b]" />
                            <span
                              className={`text-xs font-mono font-semibold ${truck.fuel < 40
                                ? "text-red-400"
                                : truck.fuel < 60
                                  ? "text-amber-400"
                                  : "text-[#4ade80]"
                                }`}
                            >
                              {truck.fuel}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={truck.status} />
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.footer
            variants={itemVariants}
            className="flex items-center justify-between py-6 border-t border-[#1e293b] text-[11px] text-[#475569]"
          >
            <p>© 2025 Start Daily HQ. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                All systems operational
              </span>
              <span>v2.4.1</span>
            </div>
          </motion.footer>
        </motion.div>
      </main>
    </div>
  );
}
