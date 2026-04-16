import { Routes, Route, Navigate, } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import UnitConverter from "./components/UnitConverter";
import Compare from "./pages/Compare";
import Measurement from "./pages/Measurement";
import History from "./pages/History";
import Navbar from "./components/Navbar";
import OAuthSuccess from "./pages/OAuthSuccess";
function ProtectedLayout({ children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/"         element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/convert"  element={<ProtectedLayout><UnitConverter /></ProtectedLayout>} />
      <Route path="/oauth-success" element={<OAuthSuccess />} />
      <Route path="/compare"  element={<ProtectedLayout><Compare /></ProtectedLayout>} />
      <Route path="/measurement" element={<ProtectedLayout><Measurement /></ProtectedLayout>} />
      <Route path="/history"  element={<ProtectedLayout><History /></ProtectedLayout>} />
    </Routes>
  );
}

export default App;
