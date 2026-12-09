import React, { useState } from 'react';
import { Activity, Menu, X, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  hospital_admin: 'Hospital Admin',
  donor: 'Donor',
  recipient: 'Recipient',
};

export default function Navbar({ currentView, setCurrentView }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleNavClick = (view) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setCurrentView('landing');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF4EC]/90 backdrop-blur-md border-b border-black/5 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Identity */}
          <div
            onClick={() => handleNavClick('landing')}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="text-[#FF4D12] transition-transform group-hover:scale-110 duration-200">
              <svg
                className="w-6 h-6 stroke-[#FF4D12]"
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="4" y1="6" x2="11" y2="10" />
                <line x1="2" y1="12" x2="10" y2="12" />
                <line x1="4" y1="18" x2="11" y2="14" />
              </svg>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black tracking-tight text-[#111111]">
                OrganEase
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                PROTOTYPE
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-3">
            <nav className="flex items-center bg-[#0d0d0d] text-white rounded-full px-5 py-2 shadow-md shadow-black/10">
              <button
                onClick={() => handleNavClick('landing')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'landing'
                    ? 'bg-white/20 text-white shadow-xs font-bold'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Overview
              </button>

              <button
                onClick={() => handleNavClick('admin_matching')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentView === 'admin_matching'
                    ? 'bg-white/20 text-white shadow-xs font-bold'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-[#FF4D12]" />
                Admin Matching
              </button>

              <button
                onClick={() => handleNavClick('donor_dashboard')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'donor_dashboard'
                    ? 'bg-white/20 text-white shadow-xs font-bold'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Donor Hub
              </button>

              <button
                onClick={() => handleNavClick('recipient_dashboard')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'recipient_dashboard'
                    ? 'bg-white/20 text-white shadow-xs font-bold'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Recipient Waitlist
              </button>
            </nav>

            {/* Auth Status Pill */}
            {user ? (
              <div className="flex items-center gap-2 bg-white border border-black/10 pl-3.5 pr-1.5 py-1 rounded-full text-xs shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-[#111111] max-w-28 truncate">{user.full_name}</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FAF4EC] text-[#FF4D12]">
                  {ROLE_LABELS[user.role] || user.role}
                </span>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="flex items-center gap-1.5 bg-[#FF4D12] hover:bg-[#E03E05] text-white px-4 py-2 rounded-full text-xs font-bold shadow-xs transition-colors cursor-pointer"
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
              className="p-2 rounded-full bg-black text-white hover:bg-neutral-800 transition-colors"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/10 bg-[#FAF4EC] px-4 py-4 space-y-2 shadow-xl animate-fadeIn">
          <div className="bg-[#0e0e0e] text-white p-2 rounded-2xl space-y-1">
            <button
              onClick={() => handleNavClick('landing')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === 'landing' ? 'bg-white/20 text-white font-bold' : 'text-neutral-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => handleNavClick('admin_matching')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                currentView === 'admin_matching' ? 'bg-white/20 text-white font-bold' : 'text-neutral-300'
              }`}
            >
              <Activity className="w-4 h-4 text-[#FF4D12]" />
              Admin Matching
            </button>
            <button
              onClick={() => handleNavClick('donor_dashboard')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === 'donor_dashboard' ? 'bg-white/20 text-white font-bold' : 'text-neutral-300'
              }`}
            >
              Donor Hub
            </button>
            <button
              onClick={() => handleNavClick('recipient_dashboard')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                currentView === 'recipient_dashboard' ? 'bg-white/20 text-white font-bold' : 'text-neutral-300'
              }`}
            >
              Recipient Waitlist
            </button>
          </div>

          <div className="pt-2 flex items-center justify-between px-2 text-xs">
            {user ? (
              <>
                <span className="font-bold text-[#111111]">
                  {user.full_name} ({ROLE_LABELS[user.role] || user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-white border border-black/10 rounded-full px-3 py-1 font-bold text-xs"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="w-full py-2.5 rounded-full bg-[#FF4D12] text-white font-bold text-xs"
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
