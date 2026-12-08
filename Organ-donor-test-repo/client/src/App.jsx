import React, { useState } from 'react';
import Navbar from './components/Navbar';
import ChatWidget from './components/ChatWidget';
import LandingPage from './pages/LandingPage';
import AdminMatchingView from './pages/AdminMatching';
import DonorDashboard from './pages/DonorDashboard';
import RecipientDashboard from './pages/RecipientDashboard';

export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [activeRole, setActiveRole] = useState('hospital_admin');

  return (
    <div className="min-h-screen bg-[#FAF4EC] text-[#111111] flex flex-col font-sans selection:bg-[#FF4D12]/20 selection:text-[#111111]">
      <Navbar
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {currentView === 'landing' && (
          <LandingPage setCurrentView={setCurrentView} setActiveRole={setActiveRole} />
        )}
        {currentView === 'admin_matching' && <AdminMatchingView />}
        {currentView === 'donor_dashboard' && <DonorDashboard />}
        {currentView === 'recipient_dashboard' && <RecipientDashboard />}
      </main>

      {/* Persistent Grounded RAG Chat Assistant */}
      <ChatWidget />

      {/* Minimalist Warm Footer */}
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
