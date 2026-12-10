import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Users,
  ShieldCheck,
  Activity,
  ChevronDown,
  Sparkles,
  Building2,
  Stethoscope,
  Droplets,
  Clock,
  HeartPulse,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { apiRequest } from '../api/client';

const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const DONOR_TO_RECIPIENT_MAP = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

const RECIPIENT_TO_DONOR_MAP = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

const COLD_ISCHEMIA_WINDOWS = [
  { organ: 'Heart', window: '4 – 6 hrs', urgency: 'Critical', tone: 'bg-rose-50 text-rose-700 border-rose-200' },
  { organ: 'Lungs', window: '4 – 8 hrs', urgency: 'Critical', tone: 'bg-rose-50 text-rose-700 border-rose-200' },
  { organ: 'Liver', window: '8 – 12 hrs', urgency: 'High', tone: 'bg-amber-50 text-amber-700 border-amber-200' },
  { organ: 'Kidney', window: '24 – 36 hrs', urgency: 'Standard', tone: 'bg-teal-50 text-teal-700 border-teal-200' },
];

const CLINICAL_FAQS = [
  {
    q: 'Who is eligible to register as an organ donor on OrganSync in India?',
    a: 'Any citizen aged 18 or above with valid identification (Aadhaar/PAN) can register their pledge under NOTTO (National Organ and Tissue Transplant Organisation) guidelines. Clinical eligibility is confirmed by medical boards upon procurement.',
  },
  {
    q: 'How does the clinical matching decision support engine work?',
    a: 'OrganSync executes strict clinical pre-filters (ABO compatibility, active legal consent, and organ availability) first. Permissible pairs are then scored across HLA antigen locus agreement, age delta, Green Corridor distance, anatomical size concordance, and urgency, returning transparent factor breakdowns.',
  },
  {
    q: 'Can the algorithm automatically allocate or assign an organ?',
    a: 'No. In strict adherence to THOTA 1994 & NOTTO guidelines, OrganSync functions solely as a clinical decision-support tool. Final procurement, allocation authorization, and crossmatch verification rest exclusively with licensed transplant surgeons and allocation committees.',
  },
  {
    q: 'What is a Green Corridor in Indian organ transplantation?',
    a: 'A Green Corridor is a dedicated route managed by traffic police and healthcare authorities to transport harvested organs between hospitals or airports without traffic bottlenecks, minimizing Cold Ischemia Time.',
  },
];

const PARTNER_HOSPITALS = [
  'AIIMS New Delhi',
  'Apollo Hospitals',
  'Fortis Healthcare',
  'Medanta — The Medicity',
  'PGIMER Chandigarh',
  'KEM Hospital Pune',
  'Tata Memorial Centre',
  'NOTTO Registry',
];

export default function LandingPage({ setCurrentView, setActiveRole }) {
  const [openFaq, setOpenFaq] = useState(0);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [selectedBlood, setSelectedBlood] = useState('O-');
  const [compatibilityMode, setCompatibilityMode] = useState('donor');

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const data = await apiRequest('/api/stats');
        if (active) setStats(data);
      } catch {
        if (active) setStats(null);
      } finally {
        if (active) setStatsLoading(false);
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? -1 : index);
  };

  const compatibleList =
    compatibilityMode === 'donor'
      ? DONOR_TO_RECIPIENT_MAP[selectedBlood]
      : RECIPIENT_TO_DONOR_MAP[selectedBlood];

  const organCategories = Array.from(
    new Set([
      ...Object.keys(stats?.organSupply || {}),
      ...Object.keys(stats?.organDemand || {}),
      'Kidney',
      'Liver',
      'Heart',
    ])
  ).slice(0, 5);

  return (
    <div className="space-y-20 py-2 sm:py-4 max-w-7xl mx-auto">
      {/* ── 1. CLINICAL HERO & LIVE TELEMETRY PANEL ── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-4 pb-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-bold">
            <HeartPulse className="w-3.5 h-3.5 text-teal-600" />
            <span>Real-Time Organ Matching &amp; Transplant Network</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.08]">
            Precision Organ Allocation,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-sky-600">
              Verified in Real Time.
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
            OrganSync unites strict ABO &amp; legal consent rules with explainable multi-factor ranking so transplant boards can evaluate compatible donor-recipient pairs with speed, equity, and full auditability.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              onClick={() => {
                setActiveRole('hospital_admin');
                setCurrentView('admin_matching');
              }}
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-md shadow-teal-700/20 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>Open Matching Workbench</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setActiveRole('donor');
                setCurrentView('donor_dashboard');
              }}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>Register Donor Pledge</span>
            </button>

            <button
              onClick={() => {
                setActiveRole('recipient');
                setCurrentView('recipient_dashboard');
              }}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm px-5 py-3.5 rounded-xl transition-all cursor-pointer"
            >
              <span>Waitlist Portal</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Hard ABO &amp; Consent Pre-Filter
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              0–6 HLA Locus Scoring
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified Clinical Audit Trail
            </span>
          </div>
        </div>

        {/* Right Column: Live PostgreSQL Telemetry Card */}
        <div className="lg:col-span-5">
          <div className="clinical-card rounded-3xl p-6 space-y-5 relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  Live Network Snapshot
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Synced Real-Time</span>
            </div>

            {statsLoading ? (
              <div className="grid grid-cols-2 gap-3 animate-pulse">
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} className="h-20 rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">Verified Donors</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {stats ? stats.verifiedDonors : '—'}
                    </span>
                    {stats && (
                      <span className="text-[11px] text-slate-400 font-medium">
                        / {stats.totalDonors} total
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">Active Waitlist</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-extrabold text-teal-700 tabular-nums">
                      {stats ? stats.activeRecipients : '—'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">candidates</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">Organs Pledged</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {stats ? stats.organsPledgedTotal : '—'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">authorized</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase block">Audit Events</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {stats ? stats.auditEvents : '—'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">logged</span>
                  </div>
                </div>
              </div>
            )}

            {/* Organ Supply vs Demand Mini Breakdown */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Registry Supply vs. Waitlist Demand</span>
                <span className="font-mono text-teal-700">Live Counts</span>
              </div>
              <div className="space-y-2">
                {organCategories.map((organ) => {
                  const supply = stats?.organSupply?.[organ] || 0;
                  const demand = stats?.organDemand?.[organ] || 0;
                  const maxVal = Math.max(supply, demand, 1);
                  return (
                    <div key={organ} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{organ}</span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {supply} pledged • {demand} waiting
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 h-1.5">
                        <div className="bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-600 rounded-full transition-all duration-500"
                            style={{ width: `${(supply / maxVal) * 100}%` }}
                          />
                        </div>
                        <div className="bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-500 rounded-full transition-all duration-500"
                            style={{ width: `${(demand / maxVal) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cold Ischemia Reference */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                <span>Green Corridor Viability Windows</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {COLD_ISCHEMIA_WINDOWS.map((item) => (
                  <div key={item.organ} className={`rounded-xl border px-2.5 py-1.5 text-center ${item.tone}`}>
                    <span className="text-[11px] font-bold block">{item.organ}</span>
                    <span className="text-[10px] font-mono">{item.window}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. HOSPITAL NETWORK STRIP ── */}
      <section className="space-y-4">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400">
          Aligned with National &amp; State Organ Procurement Networks
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {PARTNER_HOSPITALS.map((hospital) => (
            <div
              key={hospital}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs"
            >
              <Building2 className="w-3.5 h-3.5 text-teal-600" />
              <span>{hospital}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── 3. INTERACTIVE ABO COMPATIBILITY EXPLORER ── */}
      <section className="clinical-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
              <Droplets className="w-4 h-4 text-teal-600" />
              Interactive Clinical Pre-Filter
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              ABO Blood Group Compatibility Explorer
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Click any blood group below to preview the exact hard clinical filter applied before ML ranking.
            </p>
          </div>

          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-bold self-start">
            <button
              type="button"
              onClick={() => setCompatibilityMode('donor')}
              className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
                compatibilityMode === 'donor' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Donor Can Give To
            </button>
            <button
              type="button"
              onClick={() => setCompatibilityMode('recipient')}
              className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
                compatibilityMode === 'recipient' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Recipient Can Receive From
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 grid grid-cols-4 gap-2.5">
            {BLOOD_GROUPS.map((bg) => {
              const active = selectedBlood === bg;
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setSelectedBlood(bg)}
                  className={`py-3 rounded-2xl font-mono text-sm font-extrabold border transition-all cursor-pointer ${
                    active
                      ? 'bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-700/20 scale-[1.02]'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-teal-300 hover:bg-teal-50/50'
                  }`}
                >
                  {bg}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-700">
                {compatibilityMode === 'donor' ? (
                  <>
                    Donor Blood Group <span className="font-mono text-teal-700">{selectedBlood}</span> can safely match recipients with:
                  </>
                ) : (
                  <>
                    Recipient Blood Group <span className="font-mono text-teal-700">{selectedBlood}</span> can safely receive from donors with:
                  </>
                )}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                {compatibleList.length} of 8 compatible
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((bg) => {
                const ok = compatibleList.includes(bg);
                return (
                  <div
                    key={bg}
                    className={`py-2.5 rounded-xl text-center font-mono text-xs font-extrabold border transition-all ${
                      ok
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-300 line-through'
                    }`}
                  >
                    {bg}
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>
                In the Admin Matching Workbench, incompatible pairs are immediately gated out before HLA and distance scoring runs.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ── 4. THREE-STAGE DECISION PROTOCOL ── */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Decision Protocol
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Three Stages From Pledge to Surgical Sign-Off
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Zero clinical rule violations, explainable scoring factors, and verifiable hospital audit logs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="clinical-card rounded-3xl p-7 flex flex-col justify-between hover:-translate-y-1 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-700 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-bold text-slate-400">STAGE 01</span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Hard Clinical Pre-Filter</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every candidate pair undergoes deterministic validation first: ABO compatibility, active legal THOTA consent, and matching organ availability.
              </p>
            </div>
            <div className="pt-5 text-[11px] font-bold text-teal-700 uppercase tracking-wider">
              Zero Rule Violations
            </div>
          </div>

          <div className="clinical-card rounded-3xl p-7 flex flex-col justify-between hover:-translate-y-1 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-slate-900 text-teal-400 flex items-center justify-center">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-bold text-slate-400">STAGE 02</span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Explainable Factor Ranking</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Permissible donors are ranked across 0–6 HLA locus matches, Green Corridor distance, age delta, organ size concordance, and recipient urgency.
              </p>
            </div>
            <div className="pt-5 text-[11px] font-bold text-slate-800 uppercase tracking-wider">
              Transparent Attribution
            </div>
          </div>

          <div className="clinical-card rounded-3xl p-7 flex flex-col justify-between hover:-translate-y-1 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-bold text-slate-400">STAGE 03</span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Surgeon Review &amp; Audit</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Algorithms advise; licensed transplant surgeons decide. Every provisional approval or decline is permanently recorded in the immutable hospital audit trail.
              </p>
            </div>
            <div className="pt-5 text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Immutable Audit Trail
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. INTERACTIVE ROLE PORTALS ── */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Role-Specific Portals</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Select a portal to sign in or test with seeded demo credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            onClick={() => {
              setActiveRole('hospital_admin');
              setCurrentView('admin_matching');
            }}
            className="group clinical-card rounded-3xl p-7 hover:border-teal-300 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors">
                Hospital Admin Matching
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Evaluate ranked donor candidates, inspect factor attribution bars, and approve or decline provisional crossmatches.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-teal-700 flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
              Launch Matching Workbench <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div
            onClick={() => {
              setActiveRole('donor');
              setCurrentView('donor_dashboard');
            }}
            className="group clinical-card rounded-3xl p-7 hover:border-teal-300 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 border border-teal-200/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors">
                Donor Pledge Portal
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Authorize organs/tissues, record 0–6 locus HLA typing (A, B, DR), update location, and confirm legal THOTA consent.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-teal-700 flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
              Manage Donor Pledge <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div
            onClick={() => {
              setActiveRole('recipient');
              setCurrentView('recipient_dashboard');
            }}
            className="group clinical-card rounded-3xl p-7 hover:border-teal-300 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200/80 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors">
                Recipient Waitlist Index
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track waitlist priority, simulate urgency tiers (0.6×Urgency + 0.4×WaitMonths), and view hospital linkage.
              </p>
            </div>
            <div className="pt-6 text-xs font-bold text-teal-700 flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
              View Recipient Waitlist <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. FAQ ACCORDION ── */}
      <section className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider">
            Clinical Guidelines &amp; FAQ
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">
            Frequently Asked Clinical Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Grounded in NOTTO, SOTTO, and the Transplantation of Human Organs Act (THOTA 1994).
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {CLINICAL_FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="clinical-card rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 hover:text-teal-700 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                      isOpen ? 'bg-teal-600 text-white rotate-180' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-fadeIn">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 7. BOTTOM CALL-TO-ACTION ── */}
      <section>
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-14 shadow-2xl relative overflow-hidden text-center flex flex-col items-center">
          <div className="absolute -top-20 right-0 w-80 h-80 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 left-0 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-bold uppercase tracking-wider">
              <Stethoscope className="w-3.5 h-3.5" />
              Clinical Evaluation Ready
            </span>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Ready to Evaluate Matches or Manage a Donor Pledge?
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
              Experience transparent, audited organ allocation decision support built for Indian hospital networks.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <button
                onClick={() => {
                  setActiveRole('hospital_admin');
                  setCurrentView('admin_matching');
                }}
                className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs sm:text-sm px-7 py-3.5 rounded-xl shadow-lg transition-all cursor-pointer"
              >
                Launch Admin Workbench
              </button>

              <button
                onClick={() => {
                  setActiveRole('donor');
                  setCurrentView('donor_dashboard');
                }}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/15 font-bold text-xs sm:text-sm px-7 py-3.5 rounded-xl transition-all cursor-pointer"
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
