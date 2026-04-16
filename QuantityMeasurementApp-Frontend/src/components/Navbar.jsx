import { Link, useLocation } from "react-router-dom";
import { logout, getUser } from "../utils/api";

export default function Navbar() {
  const location = useLocation();
  const user = getUser();

  const links = [
    { to: "/convert",     label: "Convert" },
    { to: "/compare",     label: "Compare" },
    { to: "/measurement", label: "Calculate" },
    { to: "/history",     label: "History" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 px-6 h-14 flex items-center gap-4 shadow-sm">
      <span className="font-bold text-indigo-700 text-lg mr-4">⚗ Quantity</span>
      <div className="flex gap-1 flex-1">
        {links.map(l => (
          <Link key={l.to} to={l.to}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${location.pathname === l.to ? "bg-indigo-100 text-indigo-700" : "text-gray-500 hover:bg-gray-100"}`}>
            {l.label}
          </Link>
        ))}
      </div>
      {user && <span className="text-xs text-gray-400 hidden sm:block">{user.email}</span>}
      <button onClick={logout} className="text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-full hover:bg-gray-50 transition">Logout</button>
    </nav>
  );
}
