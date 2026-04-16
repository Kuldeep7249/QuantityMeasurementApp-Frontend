import { useState, useEffect } from "react";
import { getConvertHistory, getConvertFiltered, getMeasurementHistory } from "../utils/api";

const TYPES = ["ALL", "LENGTH", "WEIGHT", "TEMPERATURE", "VOLUME"];
const OP_SYMBOL = { add: "+", subtract: "−", multiply: "×", divide: "÷" };

function fmt(u) {
  return u ? u.replace(/_/g, " ").toLowerCase().replace(/^\w/, c => c.toUpperCase()) : "";
}

// Reliably extract userId from JWT token stored in localStorage
function getUserIdFromToken() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const payload = JSON.parse(atob(token.split(".")[1]));
    // JWT stores userId as a Number — convert to ensure it's usable
    return payload.userId ? Number(payload.userId) : null;
  } catch {
    return null;
  }
}

export default function History() {
  const [tab,          setTab]          = useState("conversions");
  const [conversions,  setConversions]  = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [filter,       setFilter]       = useState("ALL");
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState("");

  // Always read userId fresh from the JWT token
  const userId = getUserIdFromToken();

  useEffect(() => {
    if (userId) {
      loadAll();
    }
  }, []);

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [c, m] = await Promise.all([
        getConvertHistory(userId),
        getMeasurementHistory(userId),
      ]);
      setConversions(Array.isArray(c.data) ? c.data : []);
      setMeasurements(Array.isArray(m.data) ? m.data : []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to load history.");
    } finally {
      setLoading(false);
    }
  }
  async function applyFilter(f) {
    setFilter(f);
    setLoading(true);
    setError("");

    try {
      const res = f === "ALL" 
        ? await getConvertHistory(userId) 
        : await getConvertFiltered(userId, f.toUpperCase());

      setConversions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to filter.");
    } finally {
      setLoading(false);
    }
  }
  // Show clear message if userId is missing from token
  if (!userId) {
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center max-w-sm">
          <p className="text-gray-500 font-medium mb-2">Session expired or userId missing</p>
          <p className="text-gray-400 text-sm">Please log out and log in again to refresh your session.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-2xl mx-auto">

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">History</h1>
          <button
            onClick={loadAll}
            className="text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-full hover:bg-white transition"
          >
            ↺ Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {[
            { id: "conversions",  label: `Conversions (${conversions.length})` },
            { id: "measurements", label: `Calculations (${measurements.length})` },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition
                ${tab === t.id
                  ? "bg-indigo-100 text-indigo-700 border-indigo-300"
                  : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Unit type filter — only for conversions tab */}
        {tab === "conversions" && (
          <div className="flex gap-2 flex-wrap mb-4">
            {TYPES.map(f => (
              <button key={f} onClick={() => applyFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition
                  ${filter === f
                    ? "bg-indigo-100 text-indigo-700 border-indigo-300"
                    : "bg-white text-gray-400 border-gray-200 hover:bg-gray-50"}`}>
                {f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <p className="text-center text-gray-400 py-10 text-sm">Loading...</p>
        )}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2 mb-4">
            {error}
          </p>
        )}

        {/* Conversions list */}
        {!loading && tab === "conversions" && (
          conversions.length === 0
            ? <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-300 text-sm">
                No conversions yet. Go convert something!
              </div>
            : <div className="space-y-2">
                {conversions.map((c, i) => (
                  <div key={c.id || i}
                    className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center gap-3">
                    <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full shrink-0">
                      {fmt(c.unitType)}
                    </span>
                    <span className="text-sm text-gray-700 flex-1">
                      {c.inputValue} {fmt(c.fromUnit)} → {fmt(c.toUnit)}
                    </span>
                    <span className="text-sm font-semibold text-indigo-600">
                      {c.outputValue}
                    </span>
                  </div>
                ))}
              </div>
        )}

        {/* Measurements list */}
        {!loading && tab === "measurements" && (
          measurements.length === 0
            ? <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-300 text-sm">
                No calculations yet. Go do some math!
              </div>
            : <div className="space-y-2">
                {measurements.map((m, i) => (
                  <div key={m.id || i}
                    className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center gap-3">
                    <span className="text-xs font-semibold bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full shrink-0">
                      {OP_SYMBOL[m.operation] || m.operation}
                    </span>
                    <span className="text-sm text-gray-700 flex-1">
                      {m.operand1} {OP_SYMBOL[m.operation]} {m.operand2}
                    </span>
                    <span className="text-sm font-semibold text-purple-600">
                      = {m.result}
                    </span>
                  </div>
                ))}
              </div>
        )}
      </div>
    </div>
  );
}