import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import ChatWidget from './components/ChatWidget';
import AuthGate from './components/AuthGate';
import LandingPage from './pages/LandingPage';
import AdminMatchingView from './pages/AdminMatching';
import DonorDashboard from './pages/DonorDashboard';
import RecipientDashboard from './pages/RecipientDashboard';
import { useAuth } from './context/AuthContext';
import { ShieldAlert, Loader2 } from 'lucide-react';

const ROLE_HOME_VIEW = {
  hospital_admin: 'admin_matching',
  donor: 'donor_dashboard',
  recipient: 'recipient_dashboard',
};

const VIEW_RULES = {
  admin_matching: { roles: ['hospital_admin'], label: 'Hospital Admin Matching' },
  donor_dashboard: { roles: ['donor'], label: 'Donor Hub' },
  recipient_dashboard: { roles: ['recipient', 'hospital_admin'], label: 'Recipient Waitlist' },
};

const HASH_TO_VIEW = {
  '#overview': 'landing',
  '#matching': 'admin_matching',
  '#donor': 'donor_dashboard',
  '#recipient': 'recipient_dashboard',
  '#signin': 'auth',
};

const VIEW_TO_HASH = {
  landing: '#overview',
  admin_matching: '#matching',
  donor_dashboard: '#donor',
  recipient_dashboard: '#recipient',
  auth: '#signin',
};

function getInitialView() {
  return HASH_TO_VIEW[window.location.hash] || 'landing';
}

export default function App() {
  const [currentView, setCurrentViewState] = useState(getInitialView);
  const [intendedRole, setIntendedRole] = useState('donor');
  const [selectedAdminRecipientId, setSelectedAdminRecipientId] = useState('');
  const { user, loading, logout } = useAuth();

  const setCurrentView = useCallback((view) => {
    setCurrentViewState(view);
    const targetHash = VIEW_TO_HASH[view] || '#overview';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const mapped = HASH_TO_VIEW[window.location.hash];
      if (mapped) setCurrentViewState(mapped);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openRecipientInMatching = useCallback(
    (recipientId) => {
      setSelectedAdminRecipientId(recipientId);
      setCurrentView('admin_matching');
    },
    [setCurrentView]
  );

  const renderProtectedView = () => {
    const rule = VIEW_RULES[currentView];
    if (!rule) return null;

    if (loading) {
      return (
        <div className="max-w-md mx-auto my-20 flex flex-col items-center gap-3 text-sm text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
          <span>Verifying clinical session...</span>
        </div>
      );
    }

    if (!user) {
      return (
        <AuthGate
          requiredRoleLabel={rule.label}
          defaultRole={intendedRole}
          onSuccess={(signedInUser) => {
            if (!rule.roles.includes(signedInUser.role)) {
              setCurrentView(ROLE_HOME_VIEW[signedInUser.role] || 'landing');
            }
          }}
        />
      );
    }

    if (!rule.roles.includes(user.role)) {
      return (
        <div className="max-w-lg mx-auto my-12 clinical-card rounded-3xl p-8 text-center space-y-4 animate-fadeIn">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">Portal Access Restricted</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            You are signed in as <strong className="text-slate-900">{user.full_name}</strong>{' '}
            (<span className="font-mono text-xs text-teal-700">{user.role}</span>), which does not have permission to open{' '}
            <strong>{rule.label}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setCurrentView(ROLE_HOME_VIEW[user.role] || 'landing')}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Go to My Portal
            </button>
            <button
              onClick={() => {
                logout();
                setCurrentView('auth');
              }}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        </div>
      );
    }

    if (currentView === 'admin_matching') {
      return (
        <AdminMatchingView
          initialRecipientId={selectedAdminRecipientId}
          onSelectRecipientId={setSelectedAdminRecipientId}
        />
      );
    }
    if (currentView === 'donor_dashboard') return <DonorDashboard />;
    if (currentView === 'recipient_dashboard') {
      return <RecipientDashboard onOpenMatching={openRecipientInMatching} />;
    }
    return null;
  };

  return (
    <div className="min-h-screen text-slate-900 flex flex-col font-sans selection:bg-teal-500/20 selection:text-slate-900">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        {currentView === 'landing' && (
          <LandingPage
            setCurrentView={setCurrentView}
            setActiveRole={(role) => setIntendedRole(role || 'donor')}
          />
        )}
        {currentView === 'auth' && (
          <AuthGate
            defaultRole={intendedRole}
            onSuccess={(signedInUser) => {
              setCurrentView(ROLE_HOME_VIEW[signedInUser.role] || 'landing');
            }}
          />
        )}
        {currentView !== 'landing' && currentView !== 'auth' && renderProtectedView()}
      </main>

      <ChatWidget />

      <footer className="border-t border-slate-200/90 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h6.28" />
                </svg>
              </div>
              <span className="text-sm font-extrabold tracking-tight text-slate-900">
                Organ<span className="text-teal-600">Sync</span>
              </span>
              <span className="hidden sm:inline text-xs text-slate-400">•</span>
              <span className="hidden sm:inline text-xs text-slate-500">
                Clinical Transplant Coordination
              </span>
            </div>

            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="hover:text-teal-700 transition-colors cursor-pointer"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('admin_matching')}
                className="hover:text-teal-700 transition-colors cursor-pointer"
              >
                Admin Matching
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('donor_dashboard')}
                className="hover:text-teal-700 transition-colors cursor-pointer"
              >
                Donor Hub
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('recipient_dashboard')}
                className="hover:text-teal-700 transition-colors cursor-pointer"
              >
                Recipient Waitlist
              </button>
            </nav>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500 sm:pr-36">
            <span>&copy; 2026 OrganSync. Prototype using sample clinical data only.</span>
            <span>Decision support only — licensed surgeons retain final allocation authority.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
