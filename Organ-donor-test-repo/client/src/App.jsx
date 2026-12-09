import React, { useState } from 'react';
import Navbar from './components/Navbar';
import ChatWidget from './components/ChatWidget';
import AuthGate from './components/AuthGate';
import LandingPage from './pages/LandingPage';
import AdminMatchingView from './pages/AdminMatching';
import DonorDashboard from './pages/DonorDashboard';
import RecipientDashboard from './pages/RecipientDashboard';
import { useAuth } from './context/AuthContext';
import { ShieldAlert } from 'lucide-react';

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

export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const { user, loading, logout } = useAuth();

  const renderProtectedView = () => {
    const rule = VIEW_RULES[currentView];
    if (!rule) return null;

    if (loading) {
      return (
        <div className="max-w-md mx-auto my-16 text-center text-sm text-neutral-500">
          Verifying session...
        </div>
      );
    }

    if (!user) {
      return (
        <AuthGate
          requiredRoleLabel={rule.label}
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
        <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.05)] p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF2ED] text-[#FF4D12] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-[#111111]">Role Access Restricted</h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            You are currently signed in as <strong className="text-[#111111]">{user.full_name}</strong> ({user.role}), which does not have permission to open <strong>{rule.label}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setCurrentView(ROLE_HOME_VIEW[user.role] || 'landing')}
              className="px-5 py-2.5 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer"
            >
              Go to My Portal
            </button>
            <button
              onClick={() => logout()}
              className="px-5 py-2.5 rounded-full bg-[#FF4D12] text-white text-xs font-bold cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        </div>
      );
    }

    if (currentView === 'admin_matching') return <AdminMatchingView />;
    if (currentView === 'donor_dashboard') return <DonorDashboard />;
    if (currentView === 'recipient_dashboard') return <RecipientDashboard />;
    return null;
  };

  return (
    <div className="min-h-screen bg-[#FAF4EC] text-[#111111] flex flex-col font-sans selection:bg-[#FF4D12]/20 selection:text-[#111111]">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {currentView === 'landing' && (
          <LandingPage setCurrentView={setCurrentView} setActiveRole={() => {}} />
        )}
        {currentView === 'auth' && (
          <AuthGate
            onSuccess={(signedInUser) => {
              setCurrentView(ROLE_HOME_VIEW[signedInUser.role] || 'landing');
            }}
          />
        )}
        {currentView !== 'landing' && currentView !== 'auth' && renderProtectedView()}
      </main>

      <ChatWidget />

      <footer className="border-t border-black/10 py-10 mt-16 text-center text-xs text-neutral-500 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <div className="flex items-center justify-center gap-2 font-semibold text-neutral-800">
            <span className="w-2 h-2 rounded-full bg-[#FF4D12]" />
            OrganEase — Clinical Decision Support & Allocation Platform
          </div>
          <p className="text-[11px] text-neutral-400 max-w-xl mx-auto">
            Strictly for medical decision support and research simulation. Organ allocations require licensed transplant surgical review and regulatory sign-off.
          </p>
        </div>
      </footer>
    </div>
  );
}
