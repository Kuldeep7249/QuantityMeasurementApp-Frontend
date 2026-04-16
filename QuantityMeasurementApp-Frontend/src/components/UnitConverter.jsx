import { useState } from "react";
import { convertUnit } from "../utils/api";

// Fixed unit names to match backend enums exactly
const UNITS = {
  LENGTH:      ["METER", "KILOMETER", "CENTIMETER", "YARD", "FOOT", "INCH"],
  WEIGHT:      ["KILOGRAM", "GRAM", "POUND"],
  TEMPERATURE: ["CELSIUS", "FAHRENHEIT", "KELVIN"],
  VOLUME:      ["LITER", "MILLILITER", "GALLON"],
};

const TYPE_COLORS = {
  LENGTH:      { bg: "#E6F1FB", border: "#85B7EB", text: "#0C447C" },
  WEIGHT:      { bg: "#E1F5EE", border: "#5DCAA5", text: "#085041" },
  TEMPERATURE: { bg: "#FAECE7", border: "#F0997B", text: "#712B13" },
  VOLUME:      { bg: "#FAEEDA", border: "#EF9F27", text: "#633806" },
};

const ICONS = {
  LENGTH: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ width: 14, height: 14 }}>
      <path d="M2 8h12M2 5v6M14 5v6" />
    </svg>
  ),
  WEIGHT: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
      <path d="M4 14h8l1-7H3l1 7z" /><path d="M6 7a2 2 0 1 1 4 0" />
    </svg>
  ),
  TEMPERATURE: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ width: 14, height: 14 }}>
      <path d="M8 2v7M8 13a3 3 0 1 0 0-2.5" /><circle cx="8" cy="13" r="2.5" />
    </svg>
  ),
  VOLUME: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
      <path d="M4 3h8l1 10H3L4 3z" /><path d="M6 3V2M10 3V2" />
    </svg>
  ),
};

function formatUnit(u) {
  return u.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function UnitConverter() {
  const [activeType, setActiveType]   = useState("LENGTH");
  const [fromUnit, setFromUnit]       = useState(UNITS.LENGTH[0]);
  const [toUnit, setToUnit]           = useState(UNITS.LENGTH[1]);
  const [value, setValue]             = useState("");
  const [result, setResult]           = useState(null);
  const [meta, setMeta]               = useState("");
  const [error, setError]             = useState("");
  const [loading, setLoading]         = useState(false);
  const [history, setHistory]         = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Get userId from stored user
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.userId || null;

  function selectType(type) {
    setActiveType(type);
    setFromUnit(UNITS[type][0]);
    setToUnit(UNITS[type][1] || UNITS[type][0]);
    setResult(null);
    setError("");
  }

  function swapUnits() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setResult(null);
    setError("");
  }

  function replayEntry(entry) {
    selectType(entry.type);
    setFromUnit(entry.from);
    setToUnit(entry.to);
    setValue(String(entry.inputValue));
    setShowHistory(false);
  }

  async function doConvert() {
    setResult(null);
    setError("");
    const num = parseFloat(value);
    if (isNaN(num))          { setError("Please enter a valid number."); return; }
    if (fromUnit === toUnit) { setError("'From' and 'To' units are the same."); return; }

    setLoading(true);
    try {
      const params = { type: activeType, from: fromUnit, to: toUnit, value: num };
      if (userId) params.userId = userId;
      const res = await convertUnit(params);
      const text = String(res.data.result);
      if (text.toLowerCase().includes("invalid")) {
        setError(text || "Conversion failed.");
      } else {
        setResult(text);
        setMeta(`${num} ${formatUnit(fromUnit)} → ${formatUnit(toUnit)}`);
        setHistory((prev) => [
          { id: Date.now(), type: activeType, from: fromUnit, to: toUnit, inputValue: num, result: text, timestamp: Date.now() },
          ...prev,
        ]);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500&display=swap');
        .uc-wrap  { font-family: 'DM Sans', sans-serif; padding: 2rem 1rem; max-width: 560px; margin: 0 auto; }
        .uc-head  { display: flex; align-items: center; justify-content: center; margin-bottom: 2rem; position: relative; }
        .uc-titles { text-align: center; }
        .uc-title { font-family: 'DM Serif Display', serif; font-size: 32px; font-weight: 400; margin: 0 0 6px; color: #1a1a2e; letter-spacing: -0.5px; }
        .uc-hist-btn { position: absolute; right: 0; display: flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 999px; border: 1px solid #ddd; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; background: transparent; color: #666; transition: all 0.18s; }
        .uc-hist-btn:hover { background: #EEEDFE; color: #3C3489; border-color: #AFA9EC; }
        .uc-hist-btn.active { background: #EEEDFE; color: #3C3489; border-color: #AFA9EC; font-weight: 500; }
        .uc-badge { background: #534AB7; color: #fff; border-radius: 999px; font-size: 11px; font-weight: 500; padding: 1px 6px; min-width: 18px; text-align: center; }
        .uc-tabs  { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-bottom: 1.75rem; }
        .uc-tab   { display: flex; align-items: center; gap: 6px; padding: 7px 16px; border-radius: 999px; border: 1px solid #ddd; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; background: transparent; color: #666; transition: all 0.18s; }
        .uc-tab.active { background: #EEEDFE; color: #3C3489; border-color: #AFA9EC; font-weight: 500; }
        .uc-tab:not(.active):hover { background: #f5f5f5; color: #333; }
        .uc-card  { background: #fff; border: 1px solid #eee; border-radius: 20px; padding: 2rem; box-shadow: 0 2px 24px rgba(83,74,183,0.06); }
        .uc-grid  { display: grid; grid-template-columns: 1fr 40px 1fr; gap: 10px; align-items: end; margin-bottom: 1.25rem; }
        .uc-field label { font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #aaa; margin-bottom: 6px; display: block; }
        .uc-field select { width: 100%; font-family: 'DM Sans', sans-serif; font-size: 14px; border: 1px solid #e0e0e0; border-radius: 10px; padding: 9px 12px; background: #fafafa; color: #333; outline: none; cursor: pointer; }
        .uc-swap  { width: 36px; height: 36px; border-radius: 50%; border: 1px solid #e0e0e0; background: #f8f8f8; cursor: pointer; display: flex; align-items: center; justify-content: center; align-self: end; margin-bottom: 1px; color: #888; }
        .uc-swap:hover { background: #EEEDFE; border-color: #AFA9EC; color: #534AB7; }
        .uc-val   { margin-bottom: 1.5rem; }
        .uc-val label { font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #aaa; margin-bottom: 6px; display: block; }
        .uc-val input { width: 100%; box-sizing: border-box; font-family: 'DM Sans', sans-serif; font-size: 15px; border: 1px solid #e0e0e0; border-radius: 10px; padding: 10px 14px; background: #fafafa; color: #333; outline: none; }
        .uc-btn   { width: 100%; padding: 12px; font-size: 14px; font-weight: 500; font-family: 'DM Sans', sans-serif; cursor: pointer; border-radius: 12px; border: none; background: #534AB7; color: #EEEDFE; letter-spacing: 0.02em; transition: all 0.18s; }
        .uc-btn:hover:not(:disabled) { background: #3C3489; }
        .uc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .uc-spinner-wrap { text-align: center; padding: 1rem 0; }
        .uc-spinner { width: 20px; height: 20px; border: 2px solid #AFA9EC; border-top-color: #534AB7; border-radius: 50%; animation: uc-spin 0.65s linear infinite; margin: 0 auto; }
        @keyframes uc-spin { to { transform: rotate(360deg); } }
        .uc-result { margin-top: 1.25rem; padding: 1.25rem 1.5rem; border-radius: 14px; background: #EEEDFE; border: 1px solid #AFA9EC; animation: uc-fadein 0.2s ease; }
        .uc-result-label { font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #534AB7; margin-bottom: 6px; }
        .uc-result-val   { font-family: 'DM Serif Display', serif; font-size: 36px; font-weight: 400; color: #26215C; line-height: 1.1; margin-bottom: 6px; }
        .uc-result-meta  { font-size: 12px; color: #534AB7; }
        .uc-error { margin-top: 1.25rem; padding: 0.875rem 1.25rem; border-radius: 12px; background: #FCEBEB; border: 1px solid #F09595; font-size: 13px; color: #A32D2D; animation: uc-fadein 0.2s ease; }
        @keyframes uc-fadein { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .uc-history-panel { margin-top: 1.5rem; background: #fff; border: 1px solid #eee; border-radius: 20px; overflow: hidden; box-shadow: 0 2px 24px rgba(83,74,183,0.06); animation: uc-fadein 0.2s ease; }
        .uc-history-header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid #f0f0f0; }
        .uc-history-title { font-size: 14px; font-weight: 500; color: #1a1a2e; margin: 0; }
        .uc-history-count { font-size: 12px; color: #888; }
        .uc-clear-btn { font-size: 12px; color: #A32D2D; background: #FCEBEB; border: none; border-radius: 8px; padding: 4px 10px; cursor: pointer; font-family: 'DM Sans', sans-serif; }
        .uc-history-empty { padding: 2.5rem 1.5rem; text-align: center; color: #bbb; font-size: 13px; }
        .uc-history-list { max-height: 340px; overflow-y: auto; }
        .uc-hist-item { display: flex; align-items: center; gap: 12px; padding: 0.875rem 1.5rem; border-bottom: 1px solid #f5f5f5; }
        .uc-hist-item:last-child { border-bottom: none; }
        .uc-hist-item:hover { background: #fafafa; }
        .uc-hist-type-badge { font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 999px; flex-shrink: 0; }
        .uc-hist-info { flex: 1; min-width: 0; }
        .uc-hist-expr { font-size: 13px; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .uc-hist-result { font-size: 12px; color: #888; margin-top: 2px; }
        .uc-hist-time { font-size: 11px; color: #bbb; flex-shrink: 0; }
        .uc-hist-replay { font-size: 11px; color: #534AB7; background: #EEEDFE; border: none; border-radius: 6px; padding: 3px 8px; cursor: pointer; font-family: 'DM Sans', sans-serif; flex-shrink: 0; }
        .uc-summary { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px; padding: 1rem 1.5rem; border-bottom: 1px solid #f0f0f0; }
        .uc-sum-card { border-radius: 10px; padding: 8px 10px; text-align: center; }
        .uc-sum-num  { font-size: 20px; font-family: 'DM Serif Display', serif; font-weight: 400; }
        .uc-sum-lbl  { font-size: 10px; font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase; margin-top: 2px; }
      `}</style>

      <div className="uc-wrap">
        <div className="uc-head">
          <div className="uc-titles">
            <h1 className="uc-title">Unit Converter</h1>
          </div>
          <button className={`uc-hist-btn${showHistory ? " active" : ""}`} onClick={() => setShowHistory((v) => !v)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
              <circle cx="8" cy="8" r="6" /><path d="M8 5v3l2 2" />
            </svg>
            History
            {history.length > 0 && <span className="uc-badge">{history.length}</span>}
          </button>
        </div>

        <div className="uc-tabs">
          {Object.keys(UNITS).map((type) => (
            <button key={type} className={`uc-tab${activeType === type ? " active" : ""}`} onClick={() => selectType(type)}>
              {ICONS[type]}
              {type.charAt(0) + type.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="uc-card">
          <div className="uc-grid">
            <div className="uc-field">
              <label>From</label>
              <select value={fromUnit} onChange={(e) => { setFromUnit(e.target.value); setResult(null); setError(""); }}>
                {UNITS[activeType].map((u) => <option key={u} value={u}>{formatUnit(u)}</option>)}
              </select>
            </div>
            <button className="uc-swap" onClick={swapUnits} title="Swap units">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
                <path d="M3 5h10M10 2l3 3-3 3M13 11H3M6 8l-3 3 3 3" />
              </svg>
            </button>
            <div className="uc-field">
              <label>To</label>
              <select value={toUnit} onChange={(e) => { setToUnit(e.target.value); setResult(null); setError(""); }}>
                {UNITS[activeType].map((u) => <option key={u} value={u}>{formatUnit(u)}</option>)}
              </select>
            </div>
          </div>

          <div className="uc-val">
            <label>Value</label>
            <input type="number" placeholder="e.g. 1000" value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && doConvert()} />
          </div>

          <button className="uc-btn" onClick={doConvert} disabled={loading}>
            {loading ? "Converting..." : "Convert"}
          </button>

          {loading && <div className="uc-spinner-wrap"><div className="uc-spinner" /></div>}

          {result && !loading && (
            <div className="uc-result">
              <div className="uc-result-label">Result</div>
              <div className="uc-result-val">{result}</div>
              <div className="uc-result-meta">{meta}</div>
            </div>
          )}
          {error && !loading && <div className="uc-error">{error}</div>}
        </div>

        {showHistory && (
          <div className="uc-history-panel">
            <div className="uc-history-header">
              <p className="uc-history-title">Conversion history</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="uc-history-count">{history.length} total</span>
                {history.length > 0 && <button className="uc-clear-btn" onClick={() => setHistory([])}>Clear all</button>}
              </div>
            </div>
            {history.length > 0 && (
              <div className="uc-summary">
                {Object.keys(UNITS).map((type) => {
                  const count = history.filter((h) => h.type === type).length;
                  const c = TYPE_COLORS[type];
                  return (
                    <div key={type} className="uc-sum-card" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                      <div className="uc-sum-num" style={{ color: c.text }}>{count}</div>
                      <div className="uc-sum-lbl" style={{ color: c.text }}>{type.charAt(0) + type.slice(1).toLowerCase()}</div>
                    </div>
                  );
                })}
              </div>
            )}
            {history.length === 0 ? (
              <div className="uc-history-empty">No conversions yet. Try converting something!</div>
            ) : (
              <div className="uc-history-list">
                {history.map((entry) => {
                  const c = TYPE_COLORS[entry.type];
                  return (
                    <div key={entry.id} className="uc-hist-item">
                      <span className="uc-hist-type-badge" style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
                        {entry.type.charAt(0) + entry.type.slice(1).toLowerCase()}
                      </span>
                      <div className="uc-hist-info">
                        <div className="uc-hist-expr">{entry.inputValue} {formatUnit(entry.from)} → {formatUnit(entry.to)}</div>
                        <div className="uc-hist-result">= {entry.result}</div>
                      </div>
                      <span className="uc-hist-time">{formatTime(entry.timestamp)}</span>
                      <button className="uc-hist-replay" onClick={() => replayEntry(entry)}>Reuse</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
