import React, { useEffect, useState } from 'react';
import { Activity, Menu, X, LogOut, LogIn, HeartHandshake, Users, LayoutGrid } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../api/client';

const ROLE_LABELS = {
  hospital_admin: 'Hospital Admin',
  donor: 'Donor',
  recipient: 'Recipient',
};

const NAV_ITEMS = [
  { id: 'landing', label: 'Overview', icon: LayoutGrid, allowedRoles: null },
  { id: 'admin_matching', label: 'Admin Matching', icon: Activity, allowedRoles: ['hospital_admin'] },
  { id: 'donor_dashboard', label: 'Donor Hub', icon: HeartHandshake, allowedRoles: ['donor'] },
  { id: 'recipient_dashboard', label: 'Recipient Waitlist', icon: Users, allowedRoles: ['recipient', 'hospital_admin'] },
];

export default function Navbar({ currentView, setCurrentView }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(null);
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function checkHealth() {
      try {
        await apiRequest('/api/health');
        if (active) setApiOnline(true);
      } catch {
        if (active) setApiOnline(false);
      }
    }
    checkHealth();
    const timer = setInterval(checkHealth, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleNavClick = (view) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setCurrentView('landing');
    setMobileMenuOpen(false);
    showToast('Signed out of OrganSync clinical session.', { type: 'info' });
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Brand Identity */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavClick('landing')}
              className="flex items-center gap-2.5 cursor-pointer group select-none text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white flex items-center justify-center shadow-sm shadow-teal-700/25 group-hover:scale-105 transition-transform">
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h6.28" />
                </svg>
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-slate-900 block leading-tight">
                  Organ<span className="text-teal-600">Sync</span>
                </span>
                <p className="hidden sm:block text-[10px] font-medium text-slate-500">
                  Clinical Transplant Coordination
                </p>
              </div>
            </button>

            {/* Live API Status Pill */}
            <div
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] font-semibold text-slate-600"
              title="Live OrganSync clinical registry status"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  apiOnline === true
                    ? 'bg-emerald-500 animate-pulse'
                    : apiOnline === false
                    ? 'bg-rose-500'
                    : 'bg-slate-400'
                }`}
              />
              <span>{apiOnline === true ? 'Registry Live' : apiOnline === false ? 'API Offline' : 'Connecting...'}</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-3">
            <nav className="flex items-center bg-slate-100/90 border border-slate-200/80 rounded-xl p-1 gap-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                const hasAccess = !user || !item.allowedRoles || item.allowedRoles.includes(user.role);
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs font-bold'
                        : hasAccess
                        ? 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-600' : ''}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Auth Status Pill */}
            {user ? (
              <div className="flex items-center gap-2 bg-white border border-slate-200 pl-3 pr-1.5 py-1 rounded-xl text-xs shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-slate-900 max-w-28 truncate">{user.full_name}</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200/70">
                  {ROLE_LABELS[user.role] || user.role}
                </span>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-xl animate-fadeIn">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 border border-teal-200 font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            {user ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-bold text-slate-900">
                    {user.full_name} ({ROLE_LABELS[user.role] || user.role})
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg px-3 py-1.5 font-bold text-xs cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer"
              >
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
