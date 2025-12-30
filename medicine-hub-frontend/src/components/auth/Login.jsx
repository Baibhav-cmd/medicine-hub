import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Pill, Shield, Lock, Mail, AlertCircle, User } from "lucide-react";

const Login = () => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState(null); // 'user' or 'admin'
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // ✅ FIXED: Pass email and password as separate parameters
      const userData = await login(credentials.email, credentials.password);

      if (loginType === "admin" && userData.role !== "ADMIN") {
        setError("Access denied. Admin credentials required.");
        setLoading(false);
        return;
      }

      if (loginType === "user" && userData.role === "ADMIN") {
        setError("Please use Admin login for admin accounts.");
        setLoading(false);
        return;
      }

      navigate(userData.role === "ADMIN" ? "/admin" : "/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setLoginType(null);
    setCredentials({ email: "", password: "" });
    setError("");
  };

  // Role selection screen
  if (!loginType) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
        <div className="max-w-4xl w-full space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Welcome to Medicine Hub
            </h2>
            <p className="mt-2 text-gray-600">Select your login type</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* User Login Card */}
            <button
              onClick={() => setLoginType("user")}
              className="group p-8 bg-white rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 border-2 border-transparent hover:border-indigo-500"
            >
              <div className="flex flex-col items-center space-y-4">
                <div className="p-4 bg-indigo-100 rounded-full group-hover:bg-indigo-200 transition-colors">
                  <User size={48} className="text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">User Login</h3>
                <p className="text-sm text-gray-500 text-center">
                  Access your account, browse medicines, and place orders
                </p>
              </div>
            </button>

            {/* Admin Login Card */}
            <button
              onClick={() => setLoginType("admin")}
              className="group p-8 bg-white rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 border-2 border-transparent hover:border-amber-500"
            >
              <div className="flex flex-col items-center space-y-4">
                <div className="p-4 bg-amber-100 rounded-full group-hover:bg-amber-200 transition-colors">
                  <Shield size={48} className="text-amber-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Admin Login</h3>
                <p className="text-sm text-gray-500 text-center">
                  Manage inventory, users, and view analytics
                </p>
              </div>
            </button>
          </div>

          {/* Test Credentials Info */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-xs text-blue-800 space-y-1"></div>
          </div>
        </div>
      </div>
    );
  }

  // Login form
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-xl">
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="text-sm text-gray-600 hover:text-gray-900 flex items-center space-x-1"
        >
          <span>←</span>
          <span>Back to role selection</span>
        </button>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
            <AlertCircle size={20} className="mr-2 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Header */}
        <div className="text-center">
          <div
            className={`inline-flex p-3 rounded-full mb-4 ${
              loginType === "admin" ? "bg-amber-100" : "bg-indigo-100"
            }`}
          >
            {loginType === "admin" ? (
              <Shield size={32} className="text-amber-600" />
            ) : (
              <User size={32} className="text-indigo-600" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            {loginType === "admin" ? "Admin Login" : "User Login"}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your {loginType} account
          </p>
        </div>

        {/* Login Form */}
        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-gray-400" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={credentials.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={credentials.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 text-white font-medium rounded-lg transition-colors duration-200 ${
              loginType === "admin"
                ? "bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300"
                : "bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300"
            } disabled:cursor-not-allowed`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Signing in...
              </span>
            ) : (
              `Sign in as ${loginType === "admin" ? "Admin" : "User"}`
            )}
          </button>
        </form>

        {/* Register Link (only for user login) */}
        {loginType === "user" && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-indigo-600 hover:text-indigo-500"
              >
                Register here
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
