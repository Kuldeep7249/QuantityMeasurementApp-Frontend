import { useState } from "react";
import { saveMeasurement } from "../utils/api";

const OPS = [
  { id: "add",      label: "Add",      symbol: "+" },
  { id: "subtract", label: "Subtract", symbol: "−" },
  { id: "multiply", label: "Multiply", symbol: "×" },
  { id: "divide",   label: "Divide",   symbol: "÷" },
];

export default function Measurement() {
  const [op,      setOp]      = useState("add");
  const [op1,     setOp1]     = useState("");
  const [op2,     setOp2]     = useState("");
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const user   = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.userId || null;
  const symbol = OPS.find(o => o.id === op)?.symbol;

  async function calculate() {
    setResult(null); setError("");
    const a = parseFloat(op1), b = parseFloat(op2);
    if (isNaN(a) || isNaN(b)) { setError("Enter valid numbers."); return; }
    if (op === "divide" && b === 0) { setError("Cannot divide by zero."); return; }
    setLoading(true);
    try {
      const res = await saveMeasurement({ operation: op, operand1: a, operand2: b, ...(userId ? { userId } : {}) });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Calculation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Calculate</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">

          <div className="grid grid-cols-4 gap-2">
            {OPS.map(o => (
              <button key={o.id} onClick={() => { setOp(o.id); setResult(null); setError(""); }}
                className={`flex flex-col items-center py-3 rounded-xl border transition text-sm font-medium gap-1 ${op === o.id ? "bg-indigo-100 text-indigo-700 border-indigo-300" : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"}`}>
                <span className="text-xl">{o.symbol}</span>
                <span className="text-xs">{o.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-3 items-end">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">Operand 1</label>
              <input type="number" placeholder="0" value={op1} onChange={e => setOp1(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-gray-200 text-center text-lg font-semibold bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div className="text-center text-2xl text-gray-300 font-light pb-2">{symbol}</div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1.5">Operand 2</label>
              <input type="number" placeholder="0" value={op2} onChange={e => setOp2(e.target.value)}
                onKeyDown={e => e.key === "Enter" && calculate()}
                className="w-full px-3 py-3 rounded-xl border border-gray-200 text-center text-lg font-semibold bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
          </div>

          <button onClick={calculate} disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-semibold hover:scale-105 transition disabled:opacity-50">
            {loading ? "Calculating..." : "Calculate"}
          </button>

          {result && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-1">Result</p>
              <p className="text-4xl font-bold text-indigo-800">{result.result}</p>
              <p className="text-sm text-indigo-500 mt-1">{result.operand1} {symbol} {result.operand2} = {result.result}</p>
            </div>
          )}
          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">{error}</p>}
        </div>
      </div>
    </div>
  );
}
