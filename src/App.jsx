import { useState, useEffect } from "react";
import RatePage from "./RatePage";

// ─── Local Storage Helpers ────────────────────────────────────────────────────
const store = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

// ─── Initial Seed Data ────────────────────────────────────────────────────────
const SEED_NORMS = [
  {
    id: "n1", sn: 1, refSS: "DOR-1.1", desc: "Earthwork in excavation in foundation trenches", unit: "m³",
    normsBasis: "Labour based", category: "DOR", status: "approved",
    resources: [
      { id: "r1", name: "Unskilled Labour", type: "Labour", quantity: 2.5, unit: "day" },
      { id: "r2", name: "Mason", type: "Labour", quantity: 0.1, unit: "day" },
    ]
  },
  {
    id: "n2", sn: 2, refSS: "DUDBC-2.3", desc: "Brick masonry in cement mortar 1:4", unit: "m³",
    normsBasis: "Material based", category: "DUDBC", status: "approved",
    resources: [
      { id: "r3", name: "Brick", type: "Material", quantity: 500, unit: "nos" },
      { id: "r4", name: "Cement", type: "Material", quantity: 0.25, unit: "bag" },
      { id: "r5", name: "Sand", type: "Material", quantity: 0.05, unit: "m³" },
      { id: "r6", name: "Mason", type: "Labour", quantity: 1.5, unit: "day" },
      { id: "r7", name: "Helper", type: "Labour", quantity: 1.5, unit: "day" },
    ]
  },
  {
    id: "n3", sn: 3, refSS: "DOR-3.2", desc: "Plain cement concrete 1:3:6 in foundation", unit: "m³",
    normsBasis: "Material based", category: "DOR", status: "approved",
    resources: [
      { id: "r8", name: "Cement", type: "Material", quantity: 3.5, unit: "bag" },
      { id: "r9", name: "Sand", type: "Material", quantity: 0.44, unit: "m³" },
      { id: "r10", name: "Aggregate 20mm", type: "Material", quantity: 0.88, unit: "m³" },
      { id: "r11", name: "Mason", type: "Labour", quantity: 0.5, unit: "day" },
      { id: "r12", name: "Helper", type: "Labour", quantity: 3.0, unit: "day" },
    ]
  }
];

const SEED_RATES = {
  "Unskilled Labour": 800, "Mason": 1200, "Helper": 900,
  "Brick": 18, "Cement": 850, "Sand": 2500, "Aggregate 20mm": 3000,
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0d0f14;
    --surface: #13161e;
    --surface2: #1a1e2a;
    --surface3: #222736;
    --border: #2a2f3f;
    --accent: #f0a500;
    --accent2: #3b82f6;
    --accent3: #10b981;
    --danger: #ef4444;
    --text: #e8eaf0;
    --text2: #8891a8;
    --text3: #555e74;
  }

  body { background: var(--bg); color: var(--text); font-family: 'DM Mono', monospace; overflow-x: hidden; }

  .app { display: flex; min-height: 100vh; }

  .sidebar {
    width: 240px; background: var(--surface); border-right: 1px solid var(--border);
    display: flex; flex-direction: column; position: fixed; top: 0; left: 0; bottom: 0; z-index: 100;
  }
  .sidebar-logo { padding: 24px 20px; border-bottom: 1px solid var(--border); font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.5px; }
  .sidebar-logo span { color: var(--accent); }
  .sidebar-logo small { display: block; font-size: 10px; color: var(--text3); font-weight: 400; margin-top: 2px; letter-spacing: 2px; text-transform: uppercase; }
  .nav-section { padding: 16px 12px 8px; font-size: 10px; color: var(--text3); letter-spacing: 2px; text-transform: uppercase; }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 16px; margin: 2px 8px; border-radius: 8px; cursor: pointer; font-size: 13px; color: var(--text2); transition: all 0.15s; }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active { background: #f0a50015; color: var(--accent); border: 1px solid #f0a50030; }
  .nav-item .icon { font-size: 16px; width: 20px; text-align: center; }
  .sidebar-footer { margin-top: auto; padding: 16px; border-top: 1px solid var(--border); }
  .user-badge { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--surface2); border-radius: 8px; cursor: pointer; transition: all 0.15s; }
  .user-badge:hover { background: var(--surface3); }
  .user-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: var(--bg); font-family: 'Syne', sans-serif; }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 12px; color: var(--text); font-weight: 500; }
  .user-role { font-size: 10px; color: var(--text3); text-transform: uppercase; letter-spacing: 1px; }

  .main { margin-left: 240px; flex: 1; display: flex; flex-direction: column; }
  .topbar { height: 60px; background: var(--surface); border-bottom: 1px solid var(--border); display: flex; align-items: center; padding: 0 28px; gap: 16px; position: sticky; top: 0; z-index: 50; }
  .topbar-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 18px; flex: 1; }
  .topbar-breadcrumb { font-size: 11px; color: var(--text3); }
  .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; }
  .badge-pending { background: #f0a50020; color: var(--accent); border: 1px solid #f0a50040; }
  .badge-approved { background: #10b98120; color: var(--accent3); border: 1px solid #10b98140; }
  .badge-dor { background: #3b82f620; color: var(--accent2); border: 1px solid #3b82f640; }
  .badge-dudbc { background: #8b5cf620; color: #a78bfa; border: 1px solid #8b5cf640; }
  .content { padding: 28px; flex: 1; }

  .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
  .stat-label { font-size: 11px; color: var(--text3); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 8px; }
  .stat-value { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; color: var(--text); }
  .stat-sub { font-size: 11px; color: var(--text3); margin-top: 4px; }
  .stat-accent { color: var(--accent); }
  .stat-green { color: var(--accent3); }
  .stat-blue { color: var(--accent2); }

  .table-wrapper { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
  .table-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--border); }
  .table-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; }
  th { padding: 12px 16px; text-align: left; font-size: 10px; color: var(--text3); text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid var(--border); background: var(--surface2); }
  td { padding: 14px 16px; font-size: 12px; border-bottom: 1px solid var(--border); vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: var(--surface2); }
  .resource-tag { display: inline-flex; align-items: center; gap: 4px; background: var(--surface3); border: 1px solid var(--border); padding: 2px 8px; border-radius: 4px; font-size: 10px; margin: 2px; }
  .resource-tag.labour { border-color: #3b82f640; color: var(--accent2); }
  .resource-tag.material { border-color: #10b98140; color: var(--accent3); }

  .btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; border: none; cursor: pointer; font-size: 12px; font-family: 'DM Mono', monospace; font-weight: 500; transition: all 0.15s; }
  .btn-primary { background: var(--accent); color: var(--bg); }
  .btn-primary:hover { background: #d4910a; }
  .btn-secondary { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
  .btn-secondary:hover { background: var(--surface3); }
  .btn-danger { background: #ef444420; color: var(--danger); border: 1px solid #ef444440; }
  .btn-danger:hover { background: #ef444430; }
  .btn-sm { padding: 5px 10px; font-size: 11px; }
  .btn-green { background: #10b98120; color: var(--accent3); border: 1px solid #10b98140; }
  .btn-green:hover { background: #10b98130; }

  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 200; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); }
  .modal { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; width: 680px; max-width: 95vw; max-height: 90vh; overflow-y: auto; }
  .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid var(--border); }
  .modal-title { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; }
  .modal-body { padding: 24px; }
  .modal-footer { display: flex; gap: 10px; justify-content: flex-end; padding: 16px 24px; border-top: 1px solid var(--border); }

  .form-group { margin-bottom: 16px; }
  label { display: block; font-size: 11px; color: var(--text3); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
  input, select, textarea { width: 100%; background: var(--surface2); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: var(--text); font-family: 'DM Mono', monospace; outline: none; transition: border-color 0.15s; }
  input:focus, select:focus, textarea:focus { border-color: var(--accent); }
  select option { background: var(--surface); }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

  .tabs { display: flex; gap: 4px; background: var(--surface2); border-radius: 10px; padding: 4px; margin-bottom: 24px; width: fit-content; }
  .tab { padding: 8px 20px; border-radius: 7px; cursor: pointer; font-size: 12px; color: var(--text2); transition: all 0.15s; }
  .tab.active { background: var(--surface); color: var(--text); box-shadow: 0 1px 3px rgba(0,0,0,0.3); }

  .section-divider { font-size: 11px; color: var(--text3); text-transform: uppercase; letter-spacing: 2px; margin: 24px 0 12px; display: flex; align-items: center; gap: 12px; }
  .section-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  .resource-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr auto; gap: 8px; align-items: start; margin-bottom: 8px; }
  .resource-row input, .resource-row select { padding: 8px 10px; font-size: 12px; }

  .project-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .project-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px; cursor: pointer; transition: all 0.2s; }
  .project-card:hover { border-color: var(--accent); transform: translateY(-2px); }
  .project-card-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; margin-bottom: 6px; }
  .project-card-meta { font-size: 11px; color: var(--text3); }
  .project-card-stats { display: flex; gap: 16px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border); }
  .project-card-stat { text-align: center; }
  .project-card-stat-val { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; color: var(--accent); }
  .project-card-stat-label { font-size: 10px; color: var(--text3); }

  .back-btn { display: inline-flex; align-items: center; gap: 6px; color: var(--text3); font-size: 12px; cursor: pointer; margin-bottom: 20px; padding: 6px 0; }
  .back-btn:hover { color: var(--text); }

  .total-row td { background: var(--surface2) !important; font-weight: 600; color: var(--accent); }

  .empty-state { text-align: center; padding: 60px 20px; color: var(--text3); }
  .empty-icon { font-size: 40px; margin-bottom: 12px; }
  .empty-title { font-family: 'Syne', sans-serif; font-size: 16px; color: var(--text2); margin-bottom: 6px; }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .fade-in { animation: fadeIn 0.25s ease; }
`;

const uid = () => Math.random().toString(36).slice(2, 9);

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState({ name: "Admin User", role: "admin" });
  const [norms, setNorms] = useState([]);
  const [rates, setRates] = useState({});
  const [projects, setProjects] = useState([]);
  const [workItems, setWorkItems] = useState([]);
  const [pendingNorms, setPendingNorms] = useState([]);
  const [normsTab, setNormsTab] = useState("DOR");
  const [activeProject, setActiveProject] = useState(null);
  const [projectView, setProjectView] = useState("estimate");
  const [showAddNorm, setShowAddNorm] = useState(false);
  const [showAddRate, setShowAddRate] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddBOQItem, setShowAddBOQItem] = useState(false);

  useEffect(() => {
    setNorms(store.get("norms") || SEED_NORMS);
    setRates(store.get("rates") || SEED_RATES);
    setProjects(store.get("projects") || []);
    setWorkItems(store.get("workItems") || []);
    setPendingNorms(store.get("pendingNorms") || []);
  }, []);

  const saveNorms = (v) => { setNorms(v); store.set("norms", v); };
  const saveRates = (v) => { setRates(v); store.set("rates", v); };
  const saveProjects = (v) => { setProjects(v); store.set("projects", v); };
  const saveWorkItems = (v) => { setWorkItems(v); store.set("workItems", v); };
  const savePending = (v) => { setPendingNorms(v); store.set("pendingNorms", v); };

  const approveNorm = (id) => {
    const norm = pendingNorms.find(n => n.id === id);
    if (!norm) return;
    saveNorms([...norms, { ...norm, status: "approved" }]);
    savePending(pendingNorms.filter(n => n.id !== id));
  };
  const rejectNorm = (id) => savePending(pendingNorms.filter(n => n.id !== id));

  const allResources = {};
  norms.forEach(n => n.resources.forEach(r => { allResources[r.name] = r; }));

  const rateAnalysis = norms.map(norm => ({
    ...norm,
    total: norm.resources.reduce((sum, r) => sum + r.quantity * (rates[r.name] || 0), 0)
  }));

  const filteredNorms = norms.filter(n => n.category === normsTab);

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <span>CONSTRUCT</span>OS
            <small>Engineering Suite</small>
          </div>
          <div className="nav-section">Main</div>
          <div className={`nav-item ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}>
            <span className="icon">⊞</span> Dashboard
          </div>
          <div className="nav-section">Standards</div>
          <div className={`nav-item ${page === "norms" ? "active" : ""}`} onClick={() => setPage("norms")}>
            <span className="icon">≡</span> Norms
          </div>
          <div className={`nav-item ${page === "rate" ? "active" : ""}`} onClick={() => setPage("rate")}>
            <span className="icon">₿</span> Rate
          </div>
          <div className={`nav-item ${page === "rateanalysis" ? "active" : ""}`} onClick={() => setPage("rateanalysis")}>
            <span className="icon">∑</span> Rate Analysis
          </div>
          <div className="nav-section">Work</div>
          <div className={`nav-item ${page === "projects" ? "active" : ""}`} onClick={() => { setPage("projects"); setActiveProject(null); }}>
            <span className="icon">◈</span> My Projects
          </div>
          {user.role === "admin" && <>
            <div className="nav-section">Admin</div>
            <div className={`nav-item ${page === "admin" ? "active" : ""}`} onClick={() => setPage("admin")}>
              <span className="icon">⚙</span> Approvals
              {pendingNorms.length > 0 && <span style={{ marginLeft: "auto", background: "#f0a500", color: "#0d0f14", borderRadius: "10px", padding: "1px 7px", fontSize: "10px", fontWeight: 700 }}>{pendingNorms.length}</span>}
            </div>
          </>}
          <div className="sidebar-footer">
            <div className="user-badge" onClick={() => setUser(u => ({ ...u, role: u.role === "admin" ? "user" : "admin" }))}>
              <div className="user-avatar">{user.name[0]}</div>
              <div className="user-info">
                <div className="user-name">{user.name}</div>
                <div className="user-role">{user.role} · click to switch</div>
              </div>
            </div>
          </div>
        </aside>

        <main className="main">
          {page === "dashboard" && <DashboardPage norms={norms} rateAnalysis={rateAnalysis} projects={projects} pendingNorms={pendingNorms} workItems={workItems} />}
          {page === "norms" && <NormsPage norms={filteredNorms} tab={normsTab} setTab={setNormsTab} savePending={savePending} pendingNorms={pendingNorms} workItems={workItems} saveWorkItems={saveWorkItems} />}
          {page === "rate" && <RatePage allResources={allResources} rates={rates} saveRates={saveRates} showAddRate={showAddRate} setShowAddRate={setShowAddRate} />}
          {page === "rateanalysis" && <RateAnalysisPage rateAnalysis={rateAnalysis} rates={rates} normsTab={normsTab} setNormsTab={setNormsTab} />}
          {page === "projects" && !activeProject && <ProjectsPage projects={projects} saveProjects={saveProjects} showAddProject={showAddProject} setShowAddProject={setShowAddProject} setActiveProject={setActiveProject} setProjectView={setProjectView} />}
          {page === "projects" && activeProject && <ProjectDetailPage project={activeProject} projects={projects} saveProjects={saveProjects} setActiveProject={setActiveProject} projectView={projectView} setProjectView={setProjectView} workItems={workItems} norms={norms} showAddBOQItem={showAddBOQItem} setShowAddBOQItem={setShowAddBOQItem} rates={rates} />}
          {page === "admin" && user.role === "admin" && <AdminPage pendingNorms={pendingNorms} approveNorm={approveNorm} rejectNorm={rejectNorm} />}
        </main>
      </div>
    </>
  );
}

function DashboardPage({ norms, rateAnalysis, projects, pendingNorms, workItems }) {
  return (
    <>
      <div className="topbar">
        <div className="topbar-title">Dashboard</div>
        <span style={{ fontSize: 11, color: "#555e74" }}>{new Date().toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
      </div>
      <div className="content fade-in">
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-label">Approved Norms</div><div className="stat-value stat-accent">{norms.length}</div><div className="stat-sub">DOR + DUDBC standards</div></div>
          <div className="stat-card"><div className="stat-label">Work Items</div><div className="stat-value stat-blue">{workItems.length}</div><div className="stat-sub">Available for BOQ</div></div>
          <div className="stat-card"><div className="stat-label">My Projects</div><div className="stat-value stat-green">{projects.length}</div><div className="stat-sub">Active projects</div></div>
          <div className="stat-card"><div className="stat-label">Pending Approvals</div><div className="stat-value" style={{ color: pendingNorms.length > 0 ? "#f0a500" : "#555e74" }}>{pendingNorms.length}</div><div className="stat-sub">Awaiting admin review</div></div>
        </div>
        <div className="table-wrapper">
          <div className="table-header"><div className="table-title">Recent Rate Analysis</div></div>
          <table>
            <thead><tr><th>S.N</th><th>Ref S.S</th><th>Description of Works</th><th>Unit</th><th>Category</th><th>Total Rate (NPR)</th></tr></thead>
            <tbody>
              {rateAnalysis.slice(0, 5).map(n => (
                <tr key={n.id}>
                  <td>{n.sn}</td>
                  <td style={{ fontFamily: "monospace" }}>{n.refSS}</td>
                  <td>{n.desc}</td>
                  <td>{n.unit}</td>
                  <td><span className={`badge badge-${n.category.toLowerCase()}`}>{n.category}</span></td>
                  <td style={{ color: "#f0a500", fontWeight: 600 }}>NPR {n.total.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
              ))}
              {rateAnalysis.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "#555e74", padding: 32 }}>No data yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function NormsPage({ norms, tab, setTab, savePending, pendingNorms, workItems, saveWorkItems }) {
  const [showNormModal, setShowNormModal] = useState(false);
  const [showWIModal, setShowWIModal] = useState(false);
  const [norm, setNorm] = useState({ refSS: "", desc: "", unit: "", normsBasis: "Labour based", category: "DOR", resources: [] });
  const [wi, setWI] = useState({ desc: "", unit: "" });

  const addResource = () => setNorm(n => ({ ...n, resources: [...n.resources, { id: uid(), name: "", type: "Labour", quantity: 1, unit: "day" }] }));
  const updateRes = (idx, field, val) => setNorm(n => { const r = [...n.resources]; r[idx] = { ...r[idx], [field]: val }; return { ...n, resources: r }; });
  const removeRes = (idx) => setNorm(n => { const r = [...n.resources]; r.splice(idx, 1); return { ...n, resources: r }; });

  const submitNorm = () => {
    if (!norm.refSS || !norm.desc) return;
    savePending([...pendingNorms, { ...norm, id: uid(), sn: Date.now(), status: "pending" }]);
    setNorm({ refSS: "", desc: "", unit: "", normsBasis: "Labour based", category: "DOR", resources: [] });
    setShowNormModal(false);
  };

  const submitWI = () => {
    if (!wi.desc || !wi.unit) return;
    saveWorkItems([...workItems, { id: uid(), ...wi }]);
    setWI({ desc: "", unit: "" });
    setShowWIModal(false);
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">Norms</div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowWIModal(true)}>+ Add Work Item</button>
        <button className="btn btn-primary btn-sm" onClick={() => setShowNormModal(true)}>+ Add Norm</button>
      </div>
      <div className="content fade-in">
        <div className="tabs">
          <div className={`tab ${tab === "DOR" ? "active" : ""}`} onClick={() => setTab("DOR")}>DOR</div>
          <div className={`tab ${tab === "DUDBC" ? "active" : ""}`} onClick={() => setTab("DUDBC")}>DUDBC</div>
        </div>
        <div className="table-wrapper">
          <div className="table-header"><div className="table-title">{tab} Norms</div><span className="badge badge-approved">{norms.length} items</span></div>
          <table>
            <thead><tr><th>S.N</th><th>Ref S.S</th><th>Description of Works</th><th>Unit</th><th>Norms Basis</th><th>Resources</th></tr></thead>
            <tbody>
              {norms.map(n => (
                <tr key={n.id}>
                  <td>{n.sn}</td>
                  <td style={{ fontFamily: "monospace", color: "#8891a8" }}>{n.refSS}</td>
                  <td style={{ maxWidth: 220 }}>{n.desc}</td>
                  <td>{n.unit}</td>
                  <td><span className="badge badge-pending">{n.normsBasis}</span></td>
                  <td>{n.resources.map(r => <span key={r.id} className={`resource-tag ${r.type.toLowerCase()}`}>{r.name} ({r.quantity} {r.unit})</span>)}</td>
                </tr>
              ))}
              {norms.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "#555e74", padding: 40 }}>No approved {tab} norms yet</td></tr>}
            </tbody>
          </table>
        </div>

        {workItems.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <div className="table-wrapper">
              <div className="table-header"><div className="table-title">Work Items</div><span className="badge badge-approved">{workItems.length} items</span></div>
              <table>
                <thead><tr><th>#</th><th>Description of Works</th><th>Unit</th></tr></thead>
                <tbody>{workItems.map((w, i) => <tr key={w.id}><td>{i + 1}</td><td>{w.desc}</td><td>{w.unit}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showNormModal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowNormModal(false)}>
          <div className="modal">
            <div className="modal-header"><div className="modal-title">Add Norm (Pending Approval)</div><button className="btn btn-secondary btn-sm" onClick={() => setShowNormModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group"><label>Category</label><select value={norm.category} onChange={e => setNorm(n => ({ ...n, category: e.target.value }))}><option>DOR</option><option>DUDBC</option></select></div>
                <div className="form-group"><label>Ref S.S</label><input value={norm.refSS} onChange={e => setNorm(n => ({ ...n, refSS: e.target.value }))} placeholder="e.g. DOR-1.1" /></div>
              </div>
              <div className="form-group"><label>Description of Works</label><input value={norm.desc} onChange={e => setNorm(n => ({ ...n, desc: e.target.value }))} placeholder="Enter description" /></div>
              <div className="form-row">
                <div className="form-group"><label>Unit</label><input value={norm.unit} onChange={e => setNorm(n => ({ ...n, unit: e.target.value }))} placeholder="m³, m², nos..." /></div>
                <div className="form-group"><label>Norms Basis</label><select value={norm.normsBasis} onChange={e => setNorm(n => ({ ...n, normsBasis: e.target.value }))}><option>Labour based</option><option>Material based</option><option>Equipment based</option></select></div>
              </div>
              <div className="section-divider">Resources</div>
              {norm.resources.map((r, idx) => (
                <div className="resource-row" key={r.id}>
                  <input placeholder="Resource name" value={r.name} onChange={e => updateRes(idx, "name", e.target.value)} />
                  <select value={r.type} onChange={e => updateRes(idx, "type", e.target.value)}><option>Labour</option><option>Material</option><option>Equipment</option></select>
                  <input type="number" placeholder="Qty" value={r.quantity} onChange={e => updateRes(idx, "quantity", parseFloat(e.target.value) || 0)} />
                  <input placeholder="Unit" value={r.unit} onChange={e => updateRes(idx, "unit", e.target.value)} />
                  <button className="btn btn-danger btn-sm" onClick={() => removeRes(idx)}>✕</button>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" onClick={addResource}>+ Add Resource</button>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowNormModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitNorm}>Submit for Approval</button>
            </div>
          </div>
        </div>
      )}

      {showWIModal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowWIModal(false)}>
          <div className="modal" style={{ width: 460 }}>
            <div className="modal-header"><div className="modal-title">Add Work Item</div><button className="btn btn-secondary btn-sm" onClick={() => setShowWIModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Description of Works</label><input value={wi.desc} onChange={e => setWI(w => ({ ...w, desc: e.target.value }))} placeholder="Enter work description" /></div>
              <div className="form-group"><label>Unit</label><input value={wi.unit} onChange={e => setWI(w => ({ ...w, unit: e.target.value }))} placeholder="m³, m², nos..." /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowWIModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitWI}>Add Work Item</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function RateAnalysisPage({ rateAnalysis, rates, normsTab, setNormsTab }) {
  const [selected, setSelected] = useState(null);
  const filtered = rateAnalysis.filter(n => n.category === normsTab);

  return (
    <>
      <div className="topbar"><div className="topbar-title">Rate Analysis</div></div>
      <div className="content fade-in">
        <div className="tabs">
          <div className={`tab ${normsTab === "DOR" ? "active" : ""}`} onClick={() => setNormsTab("DOR")}>DOR</div>
          <div className={`tab ${normsTab === "DUDBC" ? "active" : ""}`} onClick={() => setNormsTab("DUDBC")}>DUDBC</div>
        </div>
        <div className="table-wrapper">
          <div className="table-header"><div className="table-title">{normsTab} Rate Analysis</div></div>
          <table>
            <thead><tr><th>S.N</th><th>Ref S.S</th><th>Description of Works</th><th>Unit</th><th>Total Rate (NPR)</th><th>Details</th></tr></thead>
            <tbody>
              {filtered.map(n => (
                <>
                  <tr key={n.id} style={{ cursor: "pointer" }} onClick={() => setSelected(selected === n.id ? null : n.id)}>
                    <td>{n.sn}</td>
                    <td style={{ fontFamily: "monospace", color: "#8891a8" }}>{n.refSS}</td>
                    <td>{n.desc}</td><td>{n.unit}</td>
                    <td style={{ color: "#f0a500", fontWeight: 700 }}>NPR {n.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td><span style={{ color: "#8891a8", fontSize: 11 }}>{selected === n.id ? "▲ hide" : "▼ expand"}</span></td>
                  </tr>
                  {selected === n.id && (
                    <tr key={n.id + "_d"}>
                      <td colSpan={6} style={{ padding: 0, background: "#1a1e2a" }}>
                        <table style={{ width: "100%" }}>
                          <thead><tr style={{ background: "#222736" }}><th>Resource</th><th>Type</th><th>Quantity</th><th>Unit</th><th>Rate (NPR)</th><th>Amount (NPR)</th></tr></thead>
                          <tbody>
                            {n.resources.map(r => {
                              const rate = rates[r.name] || 0;
                              return (
                                <tr key={r.id}>
                                  <td>{r.name}</td>
                                  <td><span className={`resource-tag ${r.type?.toLowerCase()}`}>{r.type}</span></td>
                                  <td>{r.quantity}</td><td>{r.unit}</td>
                                  <td>{rate.toLocaleString("en-IN")}</td>
                                  <td style={{ color: "#10b981" }}>{(r.quantity * rate).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                </tr>
                              );
                            })}
                            <tr className="total-row"><td colSpan={5} style={{ textAlign: "right", paddingRight: 16 }}>TOTAL RATE</td><td>NPR {n.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "#555e74", padding: 40 }}>No {normsTab} norms found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function ProjectsPage({ projects, saveProjects, showAddProject, setShowAddProject, setActiveProject, setProjectView }) {
  const [form, setForm] = useState({ name: "", location: "", client: "", startDate: "" });

  const createProject = () => {
    if (!form.name) return;
    saveProjects([...projects, { id: uid(), ...form, boq: [], estimate: [] }]);
    setForm({ name: "", location: "", client: "", startDate: "" });
    setShowAddProject(false);
  };

  return (
    <>
      <div className="topbar"><div className="topbar-title">My Projects</div><button className="btn btn-primary btn-sm" onClick={() => setShowAddProject(true)}>+ New Project</button></div>
      <div className="content fade-in">
        {projects.length === 0
          ? <div className="empty-state"><div className="empty-icon">◈</div><div className="empty-title">No projects yet</div><p>Create your first project to get started</p></div>
          : <div className="project-grid">
            {projects.map(p => (
              <div className="project-card" key={p.id}>
                <div className="project-card-title">{p.name}</div>
                <div className="project-card-meta">{p.client && `Client: ${p.client}`} {p.location && `· ${p.location}`}</div>
                {p.startDate && <div className="project-card-meta" style={{ marginTop: 4 }}>Started: {p.startDate}</div>}
                <div className="project-card-stats">
                  <div className="project-card-stat"><div className="project-card-stat-val">{(p.boq || []).length}</div><div className="project-card-stat-label">BOQ Items</div></div>
                  <div className="project-card-stat"><div className="project-card-stat-val" style={{ color: "#3b82f6" }}>{(p.estimate || []).length}</div><div className="project-card-stat-label">Estimates</div></div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => { setActiveProject(p); setProjectView("estimate"); }}>Estimate</button>
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => { setActiveProject(p); setProjectView("boq"); }}>BOQ</button>
                </div>
              </div>
            ))}
          </div>
        }
      </div>

      {showAddProject && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowAddProject(false)}>
          <div className="modal" style={{ width: 480 }}>
            <div className="modal-header"><div className="modal-title">New Project</div><button className="btn btn-secondary btn-sm" onClick={() => setShowAddProject(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Project Name *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Road Construction XYZ" /></div>
              <div className="form-row">
                <div className="form-group"><label>Client</label><input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} placeholder="Client name" /></div>
                <div className="form-group"><label>Location</label><input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="City/District" /></div>
              </div>
              <div className="form-group"><label>Start Date</label><input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddProject(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createProject}>Create Project</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ProjectDetailPage({ project, projects, saveProjects, setActiveProject, projectView, setProjectView, workItems, norms, showAddBOQItem, setShowAddBOQItem, rates }) {
  const [boqForm, setBOQForm] = useState({ workItemId: "", quantity: "" });
  const [estimateForm, setEstimateForm] = useState({ desc: "", amount: "", unit: "", qty: "" });
  const [showEstimateModal, setShowEstimateModal] = useState(false);

  const updateProject = (updated) => { saveProjects(projects.map(p => p.id === updated.id ? updated : p)); setActiveProject(updated); };

  const addBOQItem = () => {
    const wi = workItems.find(w => w.id === boqForm.workItemId);
    if (!wi || !boqForm.quantity) return;
    const matchedNorm = norms.find(n => n.desc === wi.desc);
    const rate = matchedNorm ? matchedNorm.resources.reduce((s, r) => s + r.quantity * (rates[r.name] || 0), 0) : 0;
    const qty = parseFloat(boqForm.quantity);
    updateProject({ ...project, boq: [...(project.boq || []), { id: uid(), desc: wi.desc, unit: wi.unit, quantity: qty, rate, amount: qty * rate }] });
    setBOQForm({ workItemId: "", quantity: "" });
    setShowAddBOQItem(false);
  };

  const addEstimate = () => {
    if (!estimateForm.desc) return;
    updateProject({ ...project, estimate: [...(project.estimate || []), { id: uid(), ...estimateForm, qty: parseFloat(estimateForm.qty) || 0, amount: parseFloat(estimateForm.amount) || 0 }] });
    setEstimateForm({ desc: "", amount: "", unit: "", qty: "" });
    setShowEstimateModal(false);
  };

  const boqTotal = (project.boq || []).reduce((s, b) => s + b.amount, 0);
  const estimateTotal = (project.estimate || []).reduce((s, e) => s + e.amount, 0);

  return (
    <>
      <div className="topbar">
        <div className="topbar-breadcrumb">My Projects /</div>
        <div className="topbar-title">{project.name}</div>
        {projectView === "boq" && <button className="btn btn-primary btn-sm" onClick={() => setShowAddBOQItem(true)}>+ Add BOQ Item</button>}
        {projectView === "estimate" && <button className="btn btn-primary btn-sm" onClick={() => setShowEstimateModal(true)}>+ Add Estimate</button>}
      </div>
      <div className="content fade-in">
        <div className="back-btn" onClick={() => setActiveProject(null)}>← Back to Projects</div>
        <div className="tabs">
          <div className={`tab ${projectView === "estimate" ? "active" : ""}`} onClick={() => setProjectView("estimate")}>Estimate</div>
          <div className={`tab ${projectView === "boq" ? "active" : ""}`} onClick={() => setProjectView("boq")}>Bill of Quantities</div>
        </div>

        {projectView === "boq" && (
          <div className="table-wrapper">
            <div className="table-header"><div className="table-title">Bill of Quantities</div><span style={{ color: "#f0a500", fontWeight: 700, fontSize: 13 }}>Total: NPR {boqTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
            <table>
              <thead><tr><th>#</th><th>Description of Works</th><th>Unit</th><th>Quantity</th><th>Rate (NPR)</th><th>Amount (NPR)</th></tr></thead>
              <tbody>
                {(project.boq || []).map((b, i) => (
                  <tr key={b.id}><td>{i + 1}</td><td>{b.desc}</td><td>{b.unit}</td><td>{b.quantity}</td><td>{b.rate.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td><td style={{ color: "#f0a500" }}>{b.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
                ))}
                {(project.boq || []).length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "#555e74", padding: 40 }}>No BOQ items yet</td></tr>}
                {(project.boq || []).length > 0 && <tr className="total-row"><td colSpan={5} style={{ textAlign: "right" }}>GRAND TOTAL</td><td>NPR {boqTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {projectView === "estimate" && (
          <div className="table-wrapper">
            <div className="table-header"><div className="table-title">Project Estimate</div><span style={{ color: "#f0a500", fontWeight: 700, fontSize: 13 }}>Total: NPR {estimateTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></div>
            <table>
              <thead><tr><th>#</th><th>Description</th><th>Unit</th><th>Quantity</th><th>Amount (NPR)</th></tr></thead>
              <tbody>
                {(project.estimate || []).map((e, i) => (
                  <tr key={e.id}><td>{i + 1}</td><td>{e.desc}</td><td>{e.unit}</td><td>{e.qty}</td><td style={{ color: "#f0a500" }}>{e.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
                ))}
                {(project.estimate || []).length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: "#555e74", padding: 40 }}>No estimates yet</td></tr>}
                {(project.estimate || []).length > 0 && <tr className="total-row"><td colSpan={4} style={{ textAlign: "right" }}>TOTAL ESTIMATE</td><td>NPR {estimateTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddBOQItem && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowAddBOQItem(false)}>
          <div className="modal" style={{ width: 480 }}>
            <div className="modal-header"><div className="modal-title">Add BOQ Item</div><button className="btn btn-secondary btn-sm" onClick={() => setShowAddBOQItem(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group">
                <label>Work Item (Description of Works)</label>
                <select value={boqForm.workItemId} onChange={e => setBOQForm(f => ({ ...f, workItemId: e.target.value }))}>
                  <option value="">Select work item...</option>
                  {workItems.map(w => <option key={w.id} value={w.id}>{w.desc} ({w.unit})</option>)}
                </select>
                {workItems.length === 0 && <small style={{ color: "#555e74", fontSize: 11, marginTop: 4, display: "block" }}>No work items available. Add them in the Norms section first.</small>}
              </div>
              <div className="form-group"><label>Quantity</label><input type="number" value={boqForm.quantity} onChange={e => setBOQForm(f => ({ ...f, quantity: e.target.value }))} placeholder="Enter quantity" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddBOQItem(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addBOQItem}>Add to BOQ</button>
            </div>
          </div>
        </div>
      )}

      {showEstimateModal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowEstimateModal(false)}>
          <div className="modal" style={{ width: 480 }}>
            <div className="modal-header"><div className="modal-title">Add Estimate Item</div><button className="btn btn-secondary btn-sm" onClick={() => setShowEstimateModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Description</label><input value={estimateForm.desc} onChange={e => setEstimateForm(f => ({ ...f, desc: e.target.value }))} placeholder="Description of work" /></div>
              <div className="form-row">
                <div className="form-group"><label>Unit</label><input value={estimateForm.unit} onChange={e => setEstimateForm(f => ({ ...f, unit: e.target.value }))} placeholder="m³, m², nos..." /></div>
                <div className="form-group"><label>Quantity</label><input type="number" value={estimateForm.qty} onChange={e => setEstimateForm(f => ({ ...f, qty: e.target.value }))} placeholder="0" /></div>
              </div>
              <div className="form-group"><label>Amount (NPR)</label><input type="number" value={estimateForm.amount} onChange={e => setEstimateForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowEstimateModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addEstimate}>Add Estimate</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AdminPage({ pendingNorms, approveNorm, rejectNorm }) {
  return (
    <>
      <div className="topbar"><div className="topbar-title">Admin · Norm Approvals</div><span className="badge badge-pending">{pendingNorms.length} pending</span></div>
      <div className="content fade-in">
        {pendingNorms.length === 0
          ? <div className="empty-state"><div className="empty-icon">✓</div><div className="empty-title">All caught up!</div><p>No pending norms to review</p></div>
          : <div className="table-wrapper">
            <div className="table-header"><div className="table-title">Pending Norms</div></div>
            <table>
              <thead><tr><th>Ref S.S</th><th>Description</th><th>Unit</th><th>Category</th><th>Norms Basis</th><th>Resources</th><th>Actions</th></tr></thead>
              <tbody>
                {pendingNorms.map(n => (
                  <tr key={n.id}>
                    <td style={{ fontFamily: "monospace" }}>{n.refSS}</td>
                    <td>{n.desc}</td><td>{n.unit}</td>
                    <td><span className={`badge badge-${n.category?.toLowerCase()}`}>{n.category}</span></td>
                    <td>{n.normsBasis}</td>
                    <td>{n.resources?.map(r => <span key={r.id} className={`resource-tag ${r.type?.toLowerCase()}`}>{r.name}</span>)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-green btn-sm" onClick={() => approveNorm(n.id)}>✓ Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => rejectNorm(n.id)}>✕ Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </div>
    </>
  );
}
