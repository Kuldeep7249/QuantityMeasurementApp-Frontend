import { useState } from "react";
import { compareUnits } from "../utils/api";

const UNITS = {
  LENGTH:      ["METER", "KILOMETER", "CENTIMETER", "YARD", "FOOT", "INCH"],
  WEIGHT:      ["KILOGRAM", "GRAM", "POUND"],
  TEMPERATURE: ["CELSIUS", "FAHRENHEIT", "KELVIN"],
  VOLUME:      ["LITER", "MILLILITER", "GALLON"],
};

function fmt(u) { return u.replace(/_/g, " ").toLowerCase().replace(/^\w/, c => c.toUpperCase()); }

export default function Compare() {
  const [unitType,  setUnitType]  = useState("LENGTH");
  const [fromUnit1, setFromUnit1] = useState("METER");
  const [value1,    setValue1]    = useState("");
  const [fromUnit2, setFromUnit2] = useState("FOOT");
  const [value2,    setValue2]    = useState("");
  const [toUnit,    setToUnit]    = useState("METER");
  const [result,    setResult]    = useState(null);
  const [error,     setError]     = useState("");
  const [loading,   setLoading]   = useState(false);

  function selectType(t) {
    setUnitType(t); setFromUnit1(UNITS[t][0]); setFromUnit2(UNITS[t][1]); setToUnit(UNITS[t][0]);
    setResult(null); setError("");
  }

  async function compare() {
    setResult(null); setError("");
    if (!value1 || !value2) { setError("Enter both values."); return; }
    setLoading(true);
    try {
      const res = await compareUnits({ unitType, fromUnit1, value1: parseFloat(value1), fromUnit2, value2: parseFloat(value2), toUnit });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Comparison failed.");
    } finally {
      setLoading(false);
    }
  }

  const winnerColor = result
    ? result.larger === "EQUAL"  ? "bg-amber-50 border-amber-200 text-amber-800"
    : "bg-indigo-50 border-indigo-200 text-indigo-800"
    : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Compare Units</h1>

        <div className="flex gap-2 flex-wrap mb-6">
          {Object.keys(UNITS).map(t => (
            <button key={t} onClick={() => selectType(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${unitType === t ? "bg-indigo-100 text-indigo-700 border-indigo-300" : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"}`}>
              {t.charAt(0) + t.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-indigo-50 rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Value 1</p>
              <select value={fromUnit1} onChange={e => { setFromUnit1(e.target.value); setResult(null); }}
                className="w-full px-3 py-2 rounded-lg border border-indigo-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
                {UNITS[unitType].map(u => <option key={u} value={u}>{fmt(u)}</option>)}
              </select>
              <input type="number" placeholder="e.g. 1000" value={value1} onChange={e => setValue1(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-indigo-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div className="bg-purple-50 rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">Value 2</p>
              <select value={fromUnit2} onChange={e => { setFromUnit2(e.target.value); setResult(null); }}
                className="w-full px-3 py-2 rounded-lg border border-purple-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-300">
                {UNITS[unitType].map(u => <option key={u} value={u}>{fmt(u)}</option>)}
              </select>
              <input type="number" placeholder="e.g. 500" value={value2} onChange={e => setValue2(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-purple-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-300" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">Compare in</label>
            <select value={toUnit} onChange={e => { setToUnit(e.target.value); setResult(null); }}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
              {UNITS[unitType].map(u => <option key={u} value={u}>{fmt(u)}</option>)}
            </select>
          </div>

          <button onClick={compare} disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-semibold hover:scale-105 transition disabled:opacity-50">
            {loading ? "Comparing..." : "Compare"}
          </button>

          {result && (
            <div className={`rounded-xl border p-4 ${winnerColor}`}>
              <p className="text-sm font-semibold mb-2">{result.message}</p>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Value 1 in {fmt(toUnit)}</p>
                  <p className="text-xl font-bold mt-1">{result.convertedValue1}</p>
                </div>
                <div className="bg-white/60 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Value 2 in {fmt(toUnit)}</p>
                  <p className="text-xl font-bold mt-1">{result.convertedValue2}</p>
                </div>
              </div>
            </div>
          )}
          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">{error}</p>}
        </div>
      </div>
    </div>
  );
}
