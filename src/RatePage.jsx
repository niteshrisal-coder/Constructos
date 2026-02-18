import { useState } from "react";

export default function RatePage({ allResources, rates, saveRates, showAddRate, setShowAddRate }) {
  const [editRate, setEditRate] = useState({});
  const [customRes, setCustomRes] = useState({ name: "", rate: "", unit: "" });
  const resources = Object.values(allResources);

  const handleRateChange = (name, val) => setEditRate(e => ({ ...e, [name]: val }));
  const saveOne = (name, val) => { saveRates({ ...rates, [name]: parseFloat(val) || 0 }); setEditRate(e => { const c = { ...e }; delete c[name]; return c; }); };
  const addCustom = () => {
    if (!customRes.name || !customRes.rate) return;
    saveRates({ ...rates, [customRes.name]: parseFloat(customRes.rate) });
    setCustomRes({ name: "", rate: "", unit: "" });
    setShowAddRate(false);
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">Rate</div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowAddRate(true)}>+ Add Resource Rate</button>
      </div>
      <div className="content fade-in">
        <div className="table-wrapper">
          <div className="table-header"><div className="table-title">Resource Rates</div><span style={{ fontSize: 11, color: "#555e74" }}>All rates in NPR</span></div>
          <table>
            <thead><tr><th>#</th><th>Resource Name</th><th>Type</th><th>Unit</th><th>Rate (NPR)</th><th>Action</th></tr></thead>
            <tbody>
              {resources.map((r, i) => (
                <tr key={r.name}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 500 }}>{r.name}</td>
                  <td><span className={`resource-tag ${r.type?.toLowerCase()}`}>{r.type}</span></td>
                  <td>{r.unit}</td>
                  <td><input type="number" style={{ width: 130, padding: "6px 10px", fontSize: 13 }} value={editRate[r.name] !== undefined ? editRate[r.name] : (rates[r.name] || "")} onChange={e => handleRateChange(r.name, e.target.value)} placeholder="Enter rate" /></td>
                  <td>{editRate[r.name] !== undefined && <button className="btn btn-green btn-sm" onClick={() => saveOne(r.name, editRate[r.name])}>Save</button>}</td>
                </tr>
              ))}
              {Object.keys(rates).filter(k => !allResources[k]).map((k, i) => (
                <tr key={k}>
                  <td>{resources.length + i + 1}</td><td>{k}</td><td><span className="resource-tag">Custom</span></td><td>—</td>
                  <td><input type="number" style={{ width: 130, padding: "6px 10px", fontSize: 13 }} value={editRate[k] !== undefined ? editRate[k] : rates[k]} onChange={e => handleRateChange(k, e.target.value)} /></td>
                  <td>{editRate[k] !== undefined && <button className="btn btn-green btn-sm" onClick={() => saveOne(k, editRate[k])}>Save</button>}</td>
                </tr>
              ))}
              {resources.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "#555e74", padding: 40 }}>Add norms first to see resources here</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showAddRate && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowAddRate(false)}>
          <div className="modal" style={{ width: 440 }}>
            <div className="modal-header"><div className="modal-title">Add Custom Resource Rate</div><button className="btn btn-secondary btn-sm" onClick={() => setShowAddRate(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Resource Name</label><input value={customRes.name} onChange={e => setCustomRes(c => ({ ...c, name: e.target.value }))} placeholder="Name" /></div>
              <div className="form-row">
                <div className="form-group"><label>Rate (NPR)</label><input type="number" value={customRes.rate} onChange={e => setCustomRes(c => ({ ...c, rate: e.target.value }))} placeholder="0.00" /></div>
                <div className="form-group"><label>Unit</label><input value={customRes.unit} onChange={e => setCustomRes(c => ({ ...c, unit: e.target.value }))} placeholder="day, nos, m³..." /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddRate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addCustom}>Add Rate</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
