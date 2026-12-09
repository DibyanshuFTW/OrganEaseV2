import React, { useState } from 'react';
import { 
  ArrowRight, BrainCircuit, Users, ShieldCheck, 
  Activity, RefreshCw, ChevronDown, 
  Sparkles, Building2, Stethoscope 
} from 'lucide-react';

const CLINICAL_FAQS = [
  {
    q: "Who is eligible to register as an organ donor on OrganEase in India?",
    a: "Any citizen aged 18 or above with valid identification (Aadhaar/PAN) can register their pledge under NOTTO (National Organ and Tissue Transplant Organisation) guidelines. Clinical eligibility is confirmed by medical boards upon procurement."
  },
  {
    q: "How does the ML matching decision support system work?",
    a: "OrganEase executes strict clinical filters (ABO compatibility and organ type) first. It then scores permissible pairs across HLA antigen locus agreement, age delta, green corridor cold-ischemia distance, anatomical size concordance, and urgency, returning explainable factor breakdowns for medical staff review."
  },
  {
    q: "Can the algorithm automatically allocate or assign an organ?",
    a: "No. In strict adherence to organ procurement governance (THOTA 1994 & NOTTO guidelines), OrganEase functions solely as a clinical decision-support tool. Final procurement, allocation authorization, and crossmatch verification rest exclusively with licensed transplant surgeons and state/national allocation committees."
  },
  {
    q: "What is a Green Corridor in Indian organ transplantation?",
    a: "A Green Corridor is a dedicated route managed by traffic police and healthcare authorities to transport harvested organs from one hospital to another or to an airport without encountering red lights or traffic bottlenecks, minimizing Cold Ischemia Time."
  }
];

// Left Graphic: Cluster of Stylized Orange Petals / Seed Shapes (matching DesignPro screenshot)
function PetalClusterDecoration() {
  return (
    <div className="absolute left-0 sm:left-2 lg:left-6 top-1/2 -translate-y-1/3 pointer-events-none select-none hidden md:block">
      <svg 
        className="w-24 sm:w-32 lg:w-44 h-auto" 
        viewBox="0 0 160 220" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M 5 45 C 5 25, 40 10, 60 20 C 75 28, 70 50, 45 58 C 25 65, 5 60, 5 45 Z" 
          fill="#FF4D12" 
        />
        <path 
          d="M 80 50 C 95 45, 115 55, 110 70 C 105 85, 80 85, 75 75 C 70 65, 70 55, 80 50 Z" 
          fill="#FF4D12" 
        />
        <path 
          d="M 15 90 C 2 80, 2 110, 20 120 C 35 128, 48 118, 45 105 C 42 92, 28 98, 15 90 Z" 
          fill="#FF4D12" 
        />
        <path 
          d="M 65 110 C 85 95, 120 115, 115 130 C 110 145, 85 145, 70 135 C 60 125, 55 120, 65 110 Z" 
          fill="#FF4D12" 
        />
        <path 
          d="M 25 140 C 15 130, 20 160, 38 170 C 55 178, 62 165, 58 152 C 52 140, 35 148, 25 140 Z" 
          fill="#FF4D12" 
        />
        <path 
          d="M 95 150 C 110 142, 128 155, 125 170 C 120 185, 100 185, 92 175 C 85 165, 85 155, 95 150 Z" 
          fill="#FF4D12" 
        />
        <path 
          d="M 45 195 C 45 180, 75 175, 90 190 C 98 200, 85 215, 68 215 C 50 215, 45 205, 45 195 Z" 
          fill="#FF4D12" 
        />
      </svg>
    </div>
  );
}

// Right Graphic: Hand-drawn Paper Airplane Doodle with Dashed Trail (matching DesignPro screenshot)
function PaperAirplaneDecoration() {
  return (
    <div className="absolute right-0 sm:right-2 lg:right-6 top-1/2 -translate-y-1/4 pointer-events-none select-none hidden md:block">
      <svg 
        className="w-28 sm:w-36 lg:w-52 h-auto" 
        viewBox="0 0 200 180" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M 180 165 C 195 140, 185 110, 155 115 C 125 120, 105 135, 115 155 C 125 175, 155 165, 160 140 C 165 115, 140 85, 95 65" 
          stroke="#111111" 
          strokeWidth="1.75" 
          strokeDasharray="4 4" 
          strokeLinecap="round" 
        />
        <g transform="translate(10, 10)">
          <polygon 
            points="5,35 130,5 65,95" 
            fill="#FAF4EC" 
            stroke="#111111" 
            strokeWidth="2.2" 
            strokeLinejoin="round" 
            strokeLinecap="round" 
          />
          <line 
            x1="5" y1="35" 
            x2="85" y2="55" 
            stroke="#111111" 
            strokeWidth="2" 
            strokeLinejoin="round" 
            strokeLinecap="round" 
          />
          <polygon 
            points="65,95 85,55 95,85" 
            fill="#FAF4EC" 
            stroke="#111111" 
            strokeWidth="2" 
            strokeLinejoin="round" 
            strokeLinecap="round" 
          />
          <line 
            x1="130" y1="5" 
            x2="85" y2="55" 
            stroke="#111111" 
            strokeWidth="2" 
            strokeLinecap="round" 
          />
        </g>
      </svg>
    </div>
  );
}

export default function LandingPage({ setCurrentView, setActiveRole }) {
  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? -1 : index);
  };

  const partnerHospitals = [
    "AIIMS New Delhi",
    "Apollo Hospitals",
    "Fortis Healthcare",
    "Medanta - The Medicity",
    "KEM Hospital Pune",
    "NOTTO Registry",
    "PGIMER Chandigarh",
    "Tata Memorial Centre"
  ];

  return (
    <div className="space-y-24 py-4 max-w-7xl mx-auto">
      
      {/* ── 1. HERO SECTION (MATCHING DESIGNPRO TEMPLATE EXACTLY) ── */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:py-24 px-4 sm:px-8 text-center flex flex-col items-center justify-center">
        
        {/* Left Decorative Orange Petals */}
        <PetalClusterDecoration />

        {/* Right Decorative Paper Airplane */}
        <PaperAirplaneDecoration />

        {/* Hero Content Container */}
        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-black/15 bg-white/70 backdrop-blur-xs text-xs sm:text-sm font-medium text-[#111111] shadow-xs hover:bg-white transition-all cursor-default select-none">
            <RefreshCw className="w-3.5 h-3.5 text-[#FF4D12] stroke-[2.5]" />
            <span>Real-Time Allocation. Pause or verify anytime</span>
          </div>

          {/* Hero Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-[68px] font-black tracking-[-0.03em] text-[#111111] leading-[1.08] max-w-4xl mx-auto">
            Transparent, Ethical Organ Matching <br className="hidden sm:inline" />
            Powered By Explainable ML.
          </h1>

          {/* Hero Subtitle */}
          <p className="text-neutral-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-normal">
            Pairing strict clinical eligibility rules with XGBoost ranking and SHAP explainability. Empowering transplant surgeons and hospital boards to allocate life-saving donor gifts with speed and clarity.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setActiveRole('hospital_admin');
                setCurrentView('admin_matching');
              }}
              className="bg-[#FF4D12] hover:bg-[#E03E05] text-white font-semibold text-sm sm:text-base px-8 py-3.5 rounded-full shadow-[0_8px_20px_rgba(255,77,18,0.28)] hover:shadow-[0_12px_24px_rgba(255,77,18,0.38)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              See Matching Engine
            </button>

            <button
              onClick={() => {
                setActiveRole('donor');
                setCurrentView('donor_dashboard');
              }}
              className="bg-[#111111] hover:bg-neutral-800 text-white font-semibold text-sm sm:text-base px-8 py-3.5 rounded-full shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              Register as Donor
            </button>
          </div>

        </div>
      </section>

      {/* ── 2. TRUSTED NETWORK LOGO / MARQUEE (DesignPro Signature) ── */}
      <section className="px-4">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">
            Engineered for Compliance with National & State Organ Networks
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 pt-2">
            {partnerHospitals.map((hospital, idx) => (
              <div 
                key={idx}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-black/8 text-xs font-semibold text-neutral-800 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-black/20 hover:scale-105 transition-all"
              >
                <Building2 className="w-3.5 h-3.5 text-[#FF4D12]" />
                <span>{hospital}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. HOW IT WORKS (DesignPro 3-Step Process Cards) ── */}
      <section className="px-4 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF2ED] border border-[#FF4D12]/20 text-[#FF4D12] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Decision Protocol
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            How The Matching Engine Operates
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500">
            Three rigorous stages ensure zero clinical rule violations and 100% auditable allocations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Step 01 */}
          <div className="bg-white rounded-3xl border border-black/8 p-8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <span className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center font-black text-sm">
                01
              </span>
              <h3 className="text-lg font-bold text-[#111111]">Hard Clinical Pre-Filter</h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Before running any machine-learning rankings, candidate pairs undergo rigid binary validation: strict ABO blood isotype compatibility, active legal donor pledge, and organ availability.
              </p>
            </div>
            <div className="pt-6 text-[11px] font-bold text-[#FF4D12] uppercase tracking-wider flex items-center gap-1">
              Zero Rule Violations
            </div>
          </div>

          {/* Step 02 */}
          <div className="bg-white rounded-3xl border border-black/8 p-8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <span className="w-10 h-10 rounded-full bg-[#FF4D12] text-white flex items-center justify-center font-black text-sm">
                02
              </span>
              <h3 className="text-lg font-bold text-[#111111]">XGBoost + SHAP Explainability</h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Permissible candidates are scored via our gradient-boosted ranker. Every single match score is dissected into transparent SHAP factor attributions: HLA typing, cold ischemia distance, and age delta.
              </p>
            </div>
            <div className="pt-6 text-[11px] font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1">
              Transparent Factors
            </div>
          </div>

          {/* Step 03 */}
          <div className="bg-white rounded-3xl border border-black/8 p-8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <span className="w-10 h-10 rounded-full bg-[#FAF4EC] border border-black/10 text-[#111111] flex items-center justify-center font-black text-sm">
                03
              </span>
              <h3 className="text-lg font-bold text-[#111111]">Physician Surgical Sign-Off</h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Algorithms advise; licensed transplant surgeons decide. Provisional crossmatches require clinician review, while every approval or decline is permanently logged in the hospital audit trail.
              </p>
            </div>
            <div className="pt-6 text-[11px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
              Immutable Audit Log
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. FEATURE HIGHLIGHTS (Clean Neo-Minimalist Cards) ── */}
      <section className="px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl border border-black/8 p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF2ED] flex items-center justify-center text-[#FF4D12] mb-4">
              <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">Hard Clinical Pre-Filter</h3>
            <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
              Strict ABO isotype compatibility & organ pledges run before inference to guarantee zero medical rule violations.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-black/8 p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#0e0e0e] flex items-center justify-center text-white mb-4">
              <BrainCircuit className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">Explainable SHAP Output</h3>
            <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
              Every score is dissected into biological, geographical, and urgency weights for complete physician transparency.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-black/8 p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF2ED] flex items-center justify-center text-[#FF4D12] mb-4">
              <Activity className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h3 className="text-base font-bold text-[#111111]">Audited Decision Support</h3>
            <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
              Physicians retain full governance; every approval is recorded in verifiable, immutable hospital logs.
            </p>
          </div>
        </div>
      </section>

      {/* ── 5. ROLE ACCESS CARDS (Interactive Navigation Hub) ── */}
      <section className="space-y-8 px-4">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">Explore Interactive Role Portals</h2>
          <p className="text-xs sm:text-sm text-neutral-500">
            Switch between clinical staff, prospective donors, and waitlisted candidates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Admin Card */}
          <div 
            onClick={() => {
              setActiveRole('hospital_admin');
              setCurrentView('admin_matching');
            }}
            className="group bg-white rounded-3xl border border-black/8 p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] hover:-translate-y-1 hover:border-black/20 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0e0e0e] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                <Activity className="w-6 h-6 text-[#FF4D12]" />
              </div>
              <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#FF4D12] transition-colors">
                Hospital Admin Matching
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Run cross-candidate ML rankings, inspect SHAP factor percentages, and approve or decline provisional transplant matches.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-[#FF4D12] flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
              Launch Matching Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Donor Card */}
          <div 
            onClick={() => {
              setActiveRole('donor');
              setCurrentView('donor_dashboard');
            }}
            className="group bg-white rounded-3xl border border-black/8 p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] hover:-translate-y-1 hover:border-black/20 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF2ED] text-[#FF4D12] flex items-center justify-center group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#FF4D12] transition-colors">
                Donor Pledge Portal
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Register organs willing to donate, input 0-6 locus HLA typing (A, B, DR), set hospital location, and confirm legal consent.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-[#FF4D12] flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
              Manage Donor Pledge <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Recipient Card */}
          <div 
            onClick={() => {
              setActiveRole('recipient');
              setCurrentView('recipient_dashboard');
            }}
            className="group bg-white rounded-3xl border border-black/8 p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] hover:-translate-y-1 hover:border-black/20 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FAF4EC] text-[#111111] border border-black/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#FF4D12] transition-colors">
                Recipient Waitlist Index
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Monitor waitlist progression, simulate medical urgency scores (0.6×Urgency + 0.4×WaitMonths), and view hospital linkage.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-[#FF4D12] flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
              View Recipient Waitlist <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. FAQ ACCORDION (DesignPro Signature FAQ Section) ── */}
      <section className="px-4 max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-black/10 text-neutral-800 text-xs font-bold uppercase tracking-wider">
            Clinical Guidelines & FAQ
          </div>
          <h2 className="text-3xl font-extrabold text-[#111111]">
            Frequently Asked Clinical Questions
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500">
            Official guidelines sourced from NOTTO, SOTTO, and the Indian Transplantation of Human Organs Act (THOTA 1994).
          </p>
        </div>

        <div className="space-y-3 pt-4">
          {CLINICAL_FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div 
                key={index}
                className="bg-white rounded-3xl border border-black/8 overflow-hidden shadow-[0_2px_15px_rgba(0,0,0,0.02)] transition-all"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#111111] hover:text-[#FF4D12] transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                    isOpen ? 'bg-[#111111] text-white rotate-180' : 'bg-[#FAF4EC] text-[#111111]'
                  }`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-black/5 animate-fadeIn">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 7. BOTTOM CALL-TO-ACTION (DesignPro Capsule Banner) ── */}
      <section className="px-4">
        <div className="max-w-5xl mx-auto bg-[#0e0e0e] text-white rounded-[32px] p-8 sm:p-14 shadow-2xl relative overflow-hidden text-center flex flex-col items-center">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF4D12]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FF4D12]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 text-[#FF4D12] text-xs font-bold uppercase tracking-wider">
              <Stethoscope className="w-3.5 h-3.5" />
              Prototype Evaluation
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              Ready to Evaluate Matches or Register a Donor Pledge?
            </h2>

            <p className="text-neutral-400 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
              Experience transparent, machine-learning-assisted organ allocation designed for multi-hospital networks and NOTTO regulatory standards.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <button
                onClick={() => {
                  setActiveRole('hospital_admin');
                  setCurrentView('admin_matching');
                }}
                className="bg-[#FF4D12] hover:bg-[#E03E05] text-white font-semibold text-xs sm:text-sm px-8 py-3.5 rounded-full shadow-[0_8px_20px_rgba(255,77,18,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                Launch Admin Workbench
              </button>

              <button
                onClick={() => {
                  setActiveRole('donor');
                  setCurrentView('donor_dashboard');
                }}
                className="bg-white text-[#111111] hover:bg-neutral-100 font-semibold text-xs sm:text-sm px-8 py-3.5 rounded-full shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                Pledge as Donor
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
