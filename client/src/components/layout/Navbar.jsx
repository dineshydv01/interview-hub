import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  PlusCircle,
  Briefcase,
  Building2,
  User,
  LogOut,
  ShieldCheck,
  MessageSquare,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { Button } from "../common/Button";
import { BrandLogo } from "../common/BrandLogo";

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
      isActive
        ? "text-brand-600 bg-brand-50"
        : "text-ink-secondary hover:text-ink hover:bg-slate-100/80"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          >
            <BrandLogo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1" aria-label="Main navigation">
            <NavLink to="/experiences" className={navLinkClass}>
              <Briefcase className="w-4 h-4 mr-1.5" />
              Experiences
            </NavLink>
            <NavLink to="/companies" className={navLinkClass}>
              <Building2 className="w-4 h-4 mr-1.5" />
              Companies
            </NavLink>
            <NavLink to="/feedback" className={navLinkClass}>
              <MessageSquare className="w-4 h-4 mr-1.5" />
              Feedback
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="w-4 h-4 mr-1.5 text-semantic-warning" />
                Admin Portal
              </NavLink>
            )}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center space-x-3">
            <Button to="/experiences/new" variant="primary" size="sm">
              <PlusCircle className="w-4 h-4" />
              <span>Share Experience</span>
            </Button>

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  aria-label="Open account menu"
                  className="flex items-center space-x-2 p-1.5 pr-2.5 rounded-xl border border-transparent hover:border-line hover:bg-slate-50 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-line"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-semibold flex items-center justify-center text-xs">
                      {user?.name ? user.name.slice(0, 2).toUpperCase() : "U"}
                    </div>
                  )}
                  <span className="text-sm font-medium text-ink max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-muted transition-transform duration-150 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 bg-surface rounded-2xl shadow-elevated border border-line py-2 z-50 animate-fadeIn"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs text-ink-muted font-medium">Signed in as</p>
                      <p className="text-sm font-semibold text-ink truncate mt-0.5">
                        {user?.email}
                      </p>
                      <span className="inline-block px-2 py-0.5 mt-1.5 bg-brand-50 text-brand-700 border border-brand-200/80 rounded-full text-[11px] font-medium capitalize">
                        {user?.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink hover:bg-slate-50 transition"
                      >
                        <User className="w-4 h-4 mr-2.5 text-ink-muted" />
                        Student Dashboard
                      </Link>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50/70 transition"
                        >
                          <ShieldCheck className="w-4 h-4 mr-2.5 text-semantic-warning" />
                          Admin Review Queue
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2 text-sm font-medium text-semantic-error hover:bg-rose-50 transition"
                      >
                        <LogOut className="w-4 h-4 mr-2.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button to="/login" variant="ghost" size="sm">
                  Sign In
                </Button>
                <Button to="/register" variant="dark" size="sm">
                  Join Hub
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2.5 rounded-xl text-ink-secondary hover:text-ink hover:bg-slate-100 transition min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-line bg-surface px-4 pt-3 pb-5 space-y-1.5 animate-fadeIn">
          <NavLink
            to="/experiences"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] ${
                isActive ? "bg-brand-50 text-brand-600" : "text-ink-secondary hover:bg-slate-50 hover:text-ink"
              }`
            }
          >
            <Briefcase className="w-4 h-4 mr-3" />
            Experiences
          </NavLink>
          <NavLink
            to="/companies"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] ${
                isActive ? "bg-brand-50 text-brand-600" : "text-ink-secondary hover:bg-slate-50 hover:text-ink"
              }`
            }
          >
            <Building2 className="w-4 h-4 mr-3" />
            Companies
          </NavLink>
          <NavLink
            to="/feedback"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] ${
                isActive ? "bg-brand-50 text-brand-600" : "text-ink-secondary hover:bg-slate-50 hover:text-ink"
              }`
            }
          >
            <MessageSquare className="w-4 h-4 mr-3" />
            Feedback
          </NavLink>
          <Link
            to="/experiences/new"
            onClick={() => setMenuOpen(false)}
            className="flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium text-brand-600 bg-brand-50 min-h-[44px]"
          >
            <PlusCircle className="w-4 h-4 mr-3" />
            Share Experience
          </Link>

          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium text-amber-800 bg-amber-50 min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4 mr-3 text-semantic-warning" />
              Admin Portal
            </NavLink>
          )}

          <div className="pt-3 mt-3 border-t border-slate-100">
            {isAuthenticated ? (
              <div className="space-y-1.5">
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-slate-50 min-h-[44px]"
                >
                  <User className="w-4 h-4 mr-3 text-ink-muted" />
                  Dashboard ({user?.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium text-semantic-error hover:bg-rose-50 min-h-[44px]"
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Button
                  to="/login"
                  variant="secondary"
                  onClick={() => setMenuOpen(false)}
                  className="w-full"
                >
                  Sign In
                </Button>
                <Button
                  to="/register"
                  variant="primary"
                  onClick={() => setMenuOpen(false)}
                  className="w-full"
                >
                  Join Hub
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
