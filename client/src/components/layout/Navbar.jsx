import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Sparkles,
  PlusCircle,
  Briefcase,
  Building2,
  User,
  LogOut,
  ShieldAlert,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center text-sm font-semibold transition px-3 py-2 rounded-lg ${
      isActive
        ? "text-brand-600 bg-brand-50"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-brand-800 to-brand-600 bg-clip-text text-transparent">
                Interview<span className="text-brand-600">Hub</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <NavLink to="/experiences" className={navLinkClass}>
              <Briefcase className="w-4 h-4 mr-1.5" />
              Experiences
            </NavLink>
            <NavLink to="/companies" className={navLinkClass}>
              <Building2 className="w-4 h-4 mr-1.5" />
              Companies
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldAlert className="w-4 h-4 mr-1.5 text-amber-500" />
                Admin Portal
              </NavLink>
            )}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              to="/experiences/new"
              className="inline-flex items-center px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow transition"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Share Experience
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-100 transition"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-xs">
                      {user?.name ? user.name.slice(0, 2).toUpperCase() : "U"}
                    </div>
                  )}
                  <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {user?.email}
                      </p>
                      <span className="inline-block px-2 py-0.5 mt-1 bg-slate-100 text-slate-600 rounded text-[11px] font-semibold capitalize">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                    >
                      <User className="w-4 h-4 mr-2 text-slate-400" />
                      Student Dashboard
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-amber-700 hover:bg-amber-50 transition font-medium"
                      >
                        <ShieldAlert className="w-4 h-4 mr-2 text-amber-500" />
                        Admin Review Queue
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition"
                >
                  Join Hub
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          <Link
            to="/experiences"
            onClick={() => setMenuOpen(false)}
            className="flex items-center px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            <Briefcase className="w-5 h-5 mr-3 text-slate-400" />
            Experiences
          </Link>
          <Link
            to="/companies"
            onClick={() => setMenuOpen(false)}
            className="flex items-center px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            <Building2 className="w-5 h-5 mr-3 text-slate-400" />
            Companies
          </Link>
          <Link
            to="/experiences/new"
            onClick={() => setMenuOpen(false)}
            className="flex items-center px-3 py-2 rounded-lg text-base font-medium text-brand-600 bg-brand-50"
          >
            <PlusCircle className="w-5 h-5 mr-3 text-brand-600" />
            Share Experience
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center px-3 py-2 rounded-lg text-base font-medium text-amber-700 bg-amber-50"
            >
              <ShieldAlert className="w-5 h-5 mr-3 text-amber-500" />
              Admin Portal
            </Link>
          )}

          <div className="pt-4 border-t border-slate-100">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="w-5 h-5 mr-3 text-slate-400" />
                  My Dashboard ({user?.name})
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center px-3 py-2 rounded-lg text-base font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex justify-center items-center py-2 px-3 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex justify-center items-center py-2 px-3 bg-brand-600 text-white rounded-lg text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
