import React, { useEffect, useState } from 'react';
import { Heart, CheckCircle2, MapPin, User, Loader2, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function DonorDashboard() {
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

  const availableOrgans = ['Kidney', 'Liver', 'Heart', 'Lungs', 'Pancreas', 'Cornea', 'Bone Marrow'];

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
      setTimeout(() => setSaveStatus(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save donor pledge.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 flex items-center justify-center gap-2 text-sm text-neutral-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#FF4D12]" />
        Loading donor pledge profile...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Profile Summary */}
      <div className="bg-[#0e0e0e] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-[#FF4D12]">
              <User className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-white">{donorName}</h1>
                <span className="bg-[#FF4D12] text-white text-xs px-3 py-0.5 rounded-full font-bold">
                  Donor ID: {donorId}
                </span>
              </div>
              <p className="text-neutral-400 text-xs sm:text-sm mt-1">
                NOTTO Pledge Status: {consentGiven ? 'Legally Active & Verified' : 'Pending Informed Consent'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 text-center min-w-24">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Blood Group</span>
              <span className="text-xl font-black text-[#FF4D12]">{bloodGroup}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 text-center min-w-24">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Pledged Organs</span>
              <span className="text-xl font-black text-white">{pledgedOrgans.length}</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Registration & Consent Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="text-xl font-extrabold text-[#111111]">Donor Medical Specifications & Loci Typing</h2>
          <p className="text-xs text-neutral-500 mt-1">
            Updates persist directly to PostgreSQL and immediately inform hospital matching evaluations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1.5">ABO Blood Group & Rh Factor</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full text-xs sm:text-sm bg-[#FAF4EC] border border-black/10 rounded-2xl px-3.5 py-2.5 font-bold text-[#111111] focus:ring-2 focus:ring-[#FF4D12] focus:outline-none"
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
            <label className="text-xs font-bold text-neutral-700 block mb-1.5">Primary Residence / Hospital Linkage</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs sm:text-sm bg-[#FAF4EC] border border-black/10 rounded-2xl pl-9 pr-3.5 py-2.5 font-medium text-[#111111] focus:ring-2 focus:ring-[#FF4D12] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <label className="text-xs font-bold text-neutral-700 block">
            Select Organs & Tissues Authorized for Donation
          </label>
          <div className="flex flex-wrap gap-2.5">
            {availableOrgans.map((organ) => {
              const isSelected = pledgedOrgans.includes(organ);
              return (
                <button
                  type="button"
                  key={organ}
                  onClick={() => toggleOrgan(organ)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#111111] border-[#111111] text-white shadow-sm'
                      : 'bg-[#FAF4EC] border-black/10 text-neutral-700 hover:border-black/20'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isSelected ? 'text-[#FF4D12] fill-[#FF4D12]' : 'text-neutral-400'
                    }`}
                  />
                  {organ}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#FAF4EC] rounded-2xl p-5 border border-black/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#111111] uppercase tracking-wider">
              HLA Antigen Typing (Serological Loci)
            </span>
            <span className="text-[11px] text-neutral-400 font-mono">0-6 Antigen Matching Inputs</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-neutral-600 block mb-1">HLA-A Alleles</label>
              <input
                type="text"
                value={hlaA}
                onChange={(e) => setHlaA(e.target.value)}
                placeholder="e.g. 02, 24"
                className="w-full text-xs font-mono bg-white border border-black/10 rounded-xl px-3 py-2 text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-600 block mb-1">HLA-B Alleles</label>
              <input
                type="text"
                value={hlaB}
                onChange={(e) => setHlaB(e.target.value)}
                placeholder="e.g. 07, 44"
                className="w-full text-xs font-mono bg-white border border-black/10 rounded-xl px-3 py-2 text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-600 block mb-1">HLA-DR Alleles</label>
              <input
                type="text"
                value={hlaDR}
                onChange={(e) => setHlaDR(e.target.value)}
                placeholder="e.g. 04, 15"
                className="w-full text-xs font-mono bg-white border border-black/10 rounded-xl px-3 py-2 text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
              />
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-black/10 bg-[#FAF4EC] flex items-start gap-3">
          <input
            type="checkbox"
            id="donorConsent"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-1 w-4 h-4 text-[#FF4D12] rounded accent-[#FF4D12] cursor-pointer"
          />
          <label htmlFor="donorConsent" className="text-xs text-neutral-700 leading-relaxed cursor-pointer">
            <strong className="text-[#111111] block font-bold">
              Legally Binding Informed Anatomical Consent (THOTA 1994)
            </strong>
            I hereby reaffirm my voluntary pledge to donate the designated organs/tissues for clinical transplantation or life-saving therapy under the Transplantation of Human Organs and Tissues Act (THOTA).
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {saveStatus ? (
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Donor profile saved to PostgreSQL registry!
            </span>
          ) : (
            <span className="text-xs text-neutral-400">Protected by JWT authentication & audit logging.</span>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-full bg-[#FF4D12] hover:bg-[#E03E05] disabled:opacity-60 text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            {saving ? 'Saving...' : 'Update Donor Pledge'}
          </button>
        </div>
      </form>
    </div>
  );
}
