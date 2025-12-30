import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  Pill,
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  Heart,
  Package,
  Settings,
  LayoutDashboard,
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Pill size={24} className="text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Medicine Hub</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-indigo-600 transition font-medium">
              Home
            </Link>
            <Link to="/medicines" className="text-gray-700 hover:text-indigo-600 transition font-medium">
              Medicines
            </Link>
            <Link to="/recommendations" className="text-gray-700 hover:text-indigo-600 transition font-medium">
              AI Recommendations
            </Link>
            {user && (
              <Link to="/orders" className="text-gray-700 hover:text-indigo-600 transition font-medium">
                My Orders
              </Link>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* Cart Icon */}
                <Link
                  to="/cart"
                  className="relative p-2 text-gray-700 hover:text-indigo-600 transition"
                >
                  <ShoppingCart size={24} />
                  {getCartCount() > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {getCartCount()}
                    </span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 transition"
                  >
                    <div className="bg-indigo-100 p-2 rounded-full">
                      <User size={20} className="text-indigo-600" />
                    </div>
                    <span className="font-medium">{user.username}</span>
                  </button>

                  {/* Dropdown Menu */}
                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 border border-gray-200">
                      {isAdmin() && (
                        <Link
                          to="/admin"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50"
                          onClick={() => setProfileMenuOpen(false)}
                        >
                          <LayoutDashboard size={16} className="mr-2" />
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <Settings size={16} className="mr-2" />
                        Profile Settings
                      </Link>
                      <Link
                        to="/orders"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <Package size={16} className="mr-2" />
                        My Orders
                      </Link>
                      <Link
                        to="/prescriptions"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <Heart size={16} className="mr-2" />
                        Prescriptions
                      </Link>
                      <hr className="my-2" />
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={16} className="mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-indigo-600 transition font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-700"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="space-y-2">
              <Link
                to="/"
                className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/medicines"
                className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                onClick={() => setMobileMenuOpen(false)}
              >
                Medicines
              </Link>
              <Link
                to="/recommendations"
                className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                onClick={() => setMobileMenuOpen(false)}
              >
                AI Recommendations
              </Link>
              {user ? (
                <>
                  <Link
                    to="/cart"
                    className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Cart ({getCartCount()})
                  </Link>
                  <Link
                    to="/orders"
                    className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="block px-4 py-2 bg-indigo-600 text-white text-center rounded-lg hover:bg-indigo-700"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
