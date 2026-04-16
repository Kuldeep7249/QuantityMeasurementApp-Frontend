import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signupUser } from "../utils/api";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', phoneNumber: '', email: '', password: '' });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signupUser(formData);
      alert("User Registered Successfully ✅");
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        // Validation errors: { name: "...", email: "..." }
        setError(Object.values(data).join(", "));
      } else {
        setError(data?.error || data || "Registration Failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200">
      <form
        onSubmit={handleSubmit}
        className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-96 space-y-6 border border-white/40"
      >
        <h2 className="text-3xl font-bold text-center text-gray-800">
          Create Account ✨
        </h2>

        <div className="space-y-4">
          <input type="text"     name="name"        placeholder="Full Name"       onChange={handleChange} required
            className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/70 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition" />
          <input type="tel"      name="phoneNumber"  placeholder="Phone Number"    onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/70 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition" />
          <input type="email"    name="email"        placeholder="Email Address"   onChange={handleChange} required
            className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/70 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition" />
          <input type="password" name="password"     placeholder="Password"        onChange={handleChange} required
            className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white/70 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition" />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">{error}</p>
        )}

        <button type="submit" disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-semibold tracking-wide hover:scale-105 hover:shadow-lg transition disabled:opacity-50">
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="text-sm text-center text-gray-600">
          Already have an account?
          <span className="text-indigo-600 font-medium cursor-pointer hover:underline ml-1">
            <Link to='/'>Login</Link>
          </span>
        </p>
      </form>
    </div>
  );
};

export default Register;
