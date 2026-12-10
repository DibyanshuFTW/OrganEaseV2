import React, { useEffect, useMemo, useState } from 'react';
import { Heart, CheckCircle2, MapPin, User, Loader2, AlertCircle, Droplets, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useToast } from '../context/ToastContext';

const ORGAN_CATALOG = [
  { name: 'Kidney', window: '24–36h CIT' },
  { name: 'Liver', window: '8–12h CIT' },
  { name: 'Heart', window: '4–6h CIT' },
  { name: 'Lungs', window: '4–8h CIT' },
  { name: 'Pancreas', window: '12–18h CIT' },
  { name: 'Cornea', window: '5–7 days' },
  { name: 'Bone Marrow', window: 'Stem Registry' },
];

const COMPATIBLE_RECIPIENTS = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

export default function DonorDashboard() {
  const { showToast } = useToast();
  const [donorId, setDonorId] = useState('');
  const [donorName, setDonorName] = useState('');
  const [pledgedOrgans, setPledgedOrgans] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [location, setLocation] = useState('');
  const [hlaA, setHlaA] = useState('');
  const [hlaB, setHlaB] = useState('');
  const [hlaDR, setHlaDR] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      setError('');
      try {
        const profile = await apiRequest('/api/donors/me');
        if (!active) return;
        setDonorId(profile.id);
        setDonorName(profile.name);
        setBloodGroup(profile.bloodGroup);
        setPledgedOrgans(profile.organsPledged || []);
        setLocation(profile.location || '');
        setHlaA(profile.hlaTyping?.A || '');
        setHlaB(profile.hlaTyping?.B || '');
        setHlaDR(profile.hlaTyping?.DR || '');
        setConsentGiven(Boolean(profile.donorConsentVerified));
      } catch (err) {
        if (active) setError(err.message || 'Unable to load donor profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const readinessPct = useMemo(() => {
    let checks = 0;
    if (bloodGroup) checks += 1;
    if (location.trim().length >= 2) checks += 1;
    if (pledgedOrgans.length > 0) checks += 1;
    if (hlaA.trim() && hlaB.trim() && hlaDR.trim()) checks += 1;
    if (consentGiven) checks += 1;
    return Math.round((checks / 5) * 100);
  }, [bloodGroup, location, pledgedOrgans, hlaA, hlaB, hlaDR, consentGiven]);

  const toggleOrgan = (organ) => {
    setPledgedOrgans((prev) =>
      prev.includes(organ) ? prev.filter((o) => o !== organ) : [...prev, organ]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (pledgedOrgans.length === 0) {
      setError('Please select at least one organ or tissue.');
      return;
    }
    setSaving(true);
    setError('');
    setSaveStatus(false);
    try {
      const updated = await apiRequest('/api/donors/me', {
        method: 'PUT',
        body: {
          bloodGroup,
          organsPledged: pledgedOrgans,
          hlaTyping: { A: hlaA, B: hlaB, DR: hlaDR },
          location,
          donorConsentVerified: consentGiven,
        },
      });
      setBloodGroup(updated.bloodGroup);
      setPledgedOrgans(updated.organsPledged);
      setLocation(updated.location);
      setConsentGiven(updated.donorConsentVerified);
      setSaveStatus(true);
      showToast('Donor pledge profile saved to clinical registry.', {
        type: 'success',
        title: 'Pledge Updated',
      });
      setTimeout(() => setSaveStatus(false), 3500);
    } catch (err) {
      const msg = err.message || 'Failed to save donor pledge.';
      setError(msg);
      showToast(msg, { type: 'error', title: 'Save Failed' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-20 flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span>Loading donor pledge profile...</span>
      </div>
    );
  }

  const compatibleRecipients = COMPATIBLE_RECIPIENTS[bloodGroup] || [];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      {/* Header Profile Summary */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0">
              <User className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-white">{donorName}</h1>
                <span className="bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-mono px-3 py-0.5 rounded-lg font-bold">
                  {donorId}
                </span>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 flex items-center gap-1.5">
                <ShieldCheck className={`w-4 h-4 ${consentGiven ? 'text-emerald-400' : 'text-amber-400'}`} />
                <span>
                  NOTTO Pledge Status:{' '}
                  <strong className={consentGiven ? 'text-emerald-300' : 'text-amber-300'}>
                    {consentGiven ? 'Legally Active & Verified' : 'Pending Informed Consent'}
                  </strong>
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 text-center min-w-24">
              <span className="text-[10px] uppercase font-bold text-slate-300 block">Blood Group</span>
              <span className="text-xl font-extrabold font-mono text-teal-300">{bloodGroup}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 text-center min-w-24">
              <span className="text-[10px] uppercase font-bold text-slate-300 block">Pledged</span>
              <span className="text-xl font-extrabold text-white tabular-nums">{pledgedOrgans.length}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 text-center min-w-24">
              <span className="text-[10px] uppercase font-bold text-slate-300 block">Readiness</span>
              <span className="text-xl font-extrabold text-emerald-300 tabular-nums">{readinessPct}%</span>
            </div>
          </div>
        </div>

        {/* Readiness Progress Bar */}
        <div className="mt-6 pt-4 border-t border-white/10 space-y-2 relative z-10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
            <span>Profile Completeness for Clinical Matching</span>
            <span className="font-mono text-teal-300">{readinessPct}% Complete</span>
          </div>
          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Registration & Consent Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 clinical-card rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Donor Medical Specifications &amp; Loci Typing</h2>
            <p className="text-xs text-slate-500 mt-1">
              Updates sync directly with the clinical registry and immediately inform hospital matching evaluations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">ABO Blood Group &amp; Rh Factor</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="O+">O Positive (O+)</option>
                <option value="O-">O Negative (O-)</option>
                <option value="A+">A Positive (A+)</option>
                <option value="A-">A Negative (A-)</option>
                <option value="B+">B Positive (B+)</option>
                <option value="B-">B Negative (B-)</option>
                <option value="AB+">AB Positive (AB+)</option>
                <option value="AB-">AB Negative (AB-)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Primary Residence / Hospital Linkage</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 block">
              Select Organs &amp; Tissues Authorized for Donation
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ORGAN_CATALOG.map((organ) => {
                const isSelected = pledgedOrgans.includes(organ.name);
                return (
                  <button
                    type="button"
                    key={organ.name}
                    onClick={() => toggleOrgan(organ.name)}
                    className={`p-3 rounded-2xl text-left transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 border-teal-600 text-white shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{organ.name}</span>
                      <Heart
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-white fill-white' : 'text-slate-400'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-mono block mt-1 ${
                        isSelected ? 'text-teal-100' : 'text-slate-400'
                      }`}
                    >
                      {organ.window}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/70 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                HLA Antigen Typing (Serological Loci)
              </span>
              <span className="text-[11px] text-slate-500 font-mono">0–6 Antigen Matching Inputs</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">HLA-A Alleles</label>
                <input
                  type="text"
                  value={hlaA}
                  onChange={(e) => setHlaA(e.target.value)}
                  placeholder="e.g. 02, 24"
                  className="w-full text-xs font-mono bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">HLA-B Alleles</label>
                <input
                  type="text"
                  value={hlaB}
                  onChange={(e) => setHlaB(e.target.value)}
                  placeholder="e.g. 07, 44"
                  className="w-full text-xs font-mono bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">HLA-DR Alleles</label>
                <input
                  type="text"
                  value={hlaDR}
                  onChange={(e) => setHlaDR(e.target.value)}
                  placeholder="e.g. 04, 15"
                  className="w-full text-xs font-mono bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-start gap-3">
            <input
              type="checkbox"
              id="donorConsent"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-1 w-4 h-4 rounded accent-teal-600 cursor-pointer"
            />
            <label htmlFor="donorConsent" className="text-xs text-slate-700 leading-relaxed cursor-pointer">
              <strong className="text-slate-900 block font-bold">
                Legally Binding Informed Anatomical Consent (THOTA 1994)
              </strong>
              I hereby reaffirm my voluntary pledge to donate the designated organs/tissues for clinical transplantation or life-saving therapy under the Transplantation of Human Organs and Tissues Act (THOTA).
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {saveStatus ? (
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Saved to clinical registry!
              </span>
            ) : (
              <span className="text-xs text-slate-400">Protected by encrypted role-based access &amp; audit logging.</span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
            >
              {saving ? 'Saving...' : 'Update Donor Pledge'}
            </button>
          </div>
        </form>

        {/* Right Column: Live Blood Group Compatibility Preview */}
        <div className="lg:col-span-4 space-y-5">
          <div className="clinical-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              <Droplets className="w-4 h-4 text-teal-600" />
              <span>Recipient Compatibility Reach</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              With blood group <strong className="font-mono text-teal-700">{bloodGroup}</strong>, your pledged organs pass the ABO pre-filter for recipients with:
            </p>
            <div className="flex flex-wrap gap-2">
              {compatibleRecipients.map((bg) => (
                <span
                  key={bg}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-xs font-extrabold"
                >
                  {bg}
                </span>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
              {compatibleRecipients.length === 8
                ? 'Universal donor group — compatible with all 8 ABO/Rh groups.'
                : `Compatible with ${compatibleRecipients.length} of 8 ABO/Rh groups.`}
            </div>
          </div>

          <div className="clinical-card rounded-3xl p-6 space-y-2.5 bg-slate-50/70">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Why HLA Typing Matters
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Providing HLA-A, HLA-B, and HLA-DR alleles allows the OrganSync matching engine to calculate 0–6 antigen concordance, improving graft survival predictions for waitlisted recipients.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
