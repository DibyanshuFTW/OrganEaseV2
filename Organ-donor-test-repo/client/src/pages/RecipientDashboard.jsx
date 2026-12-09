import React, { useEffect, useState } from 'react';
import { Activity, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

function computePriority(urgency, waitMonths) {
  const urgencyWeight = 0.6 * (urgency / 10);
  const waitlistWeight = 0.4 * Math.min(waitMonths / 60, 1.0);
  return Number(((urgencyWeight + waitlistWeight) * 100).toFixed(1));
}

export default function RecipientDashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'hospital_admin';

  const [recipients, setRecipients] = useState([]);
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [urgency, setUrgency] = useState(5);
  const [waitlistMonths, setWaitlistMonths] = useState(12);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        if (isAdmin) {
          const list = await apiRequest('/api/recipients');
          if (!active) return;
          setRecipients(list);
          if (list.length > 0) {
            setSelectedRecipientId(list[0].id);
            setUrgency(list[0].urgency);
            setWaitlistMonths(list[0].waitlistMonths);
          }
        } else {
          const me = await apiRequest('/api/recipients/me');
          if (!active) return;
          setRecipients([me]);
          setSelectedRecipientId(me.id);
          setUrgency(me.urgency);
          setWaitlistMonths(me.waitlistMonths);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load recipient record.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const recipient = recipients.find((r) => r.id === selectedRecipientId) || recipients[0];

  const handleRecipientChange = (recId) => {
    setSelectedRecipientId(recId);
    setSavedMsg('');
    const target = recipients.find((r) => r.id === recId);
    if (target) {
      setUrgency(target.urgency);
      setWaitlistMonths(target.waitlistMonths);
    }
  };

  const handleSaveCalibration = async () => {
    if (!recipient || !isAdmin) return;
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      const updated = await apiRequest(`/api/recipients/${encodeURIComponent(recipient.id)}/priority`, {
        method: 'PATCH',
        body: { urgency, waitlistMonths },
      });
      setRecipients((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setSavedMsg('Clinical priority updated in PostgreSQL.');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update priority.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 flex items-center justify-center gap-2 text-sm text-neutral-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#FF4D12]" />
        Loading waitlist record...
      </div>
    );
  }

  if (!recipient) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center text-sm text-neutral-500">
        {error || 'No recipient waitlist record found.'}
      </div>
    );
  }

  const priorityScore = computePriority(urgency, waitlistMonths);
  const formattedDate = recipient.registeredAt
    ? new Date(recipient.registeredAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'N/A';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Recipient Header Card */}
      <div className="bg-[#0e0e0e] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#FF4D12] text-white">
                {recipient.id}
              </span>
              <span className="text-xs text-neutral-400">Waitlist Registered</span>
            </div>
            <h1 className="text-2xl font-black mt-2 text-white">{recipient.name}</h1>
            <p className="text-xs text-neutral-400 mt-1 flex items-center gap-2">
              <span>{recipient.hospital}</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{recipient.status}</span>
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-44">
            <span className="text-[11px] uppercase font-bold text-neutral-300 block">Current Priority Index</span>
            <div className="flex items-baseline justify-center gap-1 mt-1">
              <span className="text-3xl font-black text-[#FF4D12]">{priorityScore}</span>
              <span className="text-xs text-neutral-400 font-bold">/ 100</span>
            </div>
            <span className="text-[10px] text-neutral-400 block mt-1">Computed by Clinical Urgency Formula</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Recipient Details & Urgency Simulator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-black/5 pb-3">
            <h2 className="text-sm font-extrabold text-[#111111]">Medical Profile</h2>
            {isAdmin && recipients.length > 1 && (
              <select
                value={selectedRecipientId}
                onChange={(e) => handleRecipientChange(e.target.value)}
                className="text-xs bg-[#FAF4EC] border border-black/10 rounded-full px-2.5 py-1 font-bold text-[#111111] focus:outline-none"
              >
                {recipients.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-black/5">
              <span className="text-neutral-500 font-medium">Organ Needed:</span>
              <span className="font-extrabold text-[#111111]">{recipient.organNeeded}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-black/5">
              <span className="text-neutral-500 font-medium">Blood Group:</span>
              <span className="font-extrabold text-[#FF4D12]">{recipient.bloodGroup}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-black/5">
              <span className="text-neutral-500 font-medium">Candidate Age:</span>
              <span className="font-extrabold text-[#111111]">{recipient.age} yrs</span>
            </div>
            <div className="flex justify-between py-1 border-b border-black/5">
              <span className="text-neutral-500 font-medium">Registration Date:</span>
              <span className="font-mono text-neutral-700">{formattedDate}</span>
            </div>
          </div>

          <div className="bg-[#FAF4EC] p-3.5 rounded-2xl border border-black/5 space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-neutral-400 block">Recipient HLA Typing</span>
            <p className="text-xs font-mono text-neutral-800"><strong className="text-[#FF4D12]">HLA-A:</strong> {recipient.hlaTyping.A || 'Pending'}</p>
            <p className="text-xs font-mono text-neutral-800"><strong className="text-[#FF4D12]">HLA-B:</strong> {recipient.hlaTyping.B || 'Pending'}</p>
            <p className="text-xs font-mono text-neutral-800"><strong className="text-[#FF4D12]">HLA-DR:</strong> {recipient.hlaTyping.DR || 'Pending'}</p>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-[#111111]">
              {isAdmin ? 'National Priority Index Calibration' : 'Waitlist Priority Simulator'}
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Calculated via standard formula:{' '}
              <code className="bg-[#FAF4EC] px-1.5 py-0.5 rounded text-[#FF4D12] font-mono text-[11px]">
                0.6 × (Urgency / 10) + 0.4 × min(WaitMonths / 60, 1.0)
              </code>
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label className="text-neutral-700">Clinical Urgency Tier (1 - 10):</label>
              <span className="text-[#FF4D12] bg-[#FFF2ED] px-2.5 py-0.5 rounded-full border border-[#FF4D12]/20 font-bold">
                Tier {urgency} (Weight: {(0.6 * (urgency / 10) * 100).toFixed(0)} pts)
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={urgency}
              onChange={(e) => setUrgency(Number(e.target.value))}
              className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#FF4D12]"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 font-medium">
              <span>1 (Stable Maintenance)</span>
              <span>5 (Moderate Decline)</span>
              <span>10 (Immediate Critical Status)</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label className="text-neutral-700">Waitlist Accrual Duration (Months):</label>
              <span className="text-[#111111] bg-[#FAF4EC] px-2.5 py-0.5 rounded-full border border-black/10 font-bold">
                {waitlistMonths} months (Weight: {(0.4 * Math.min(waitlistMonths / 60, 1) * 100).toFixed(0)} pts)
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="72"
              value={waitlistMonths}
              onChange={(e) => setWaitlistMonths(Number(e.target.value))}
              className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#FF4D12]"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 font-medium">
              <span>0 months</span>
              <span>30 months</span>
              <span>60+ months (Max waitlist tier cap)</span>
            </div>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {savedMsg ? (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {savedMsg}
                </span>
              ) : (
                <span className="text-xs text-neutral-400">Hospital admins can persist calibrated priority to PostgreSQL.</span>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveCalibration}
                className="px-6 py-2.5 rounded-full bg-[#FF4D12] hover:bg-[#E03E05] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Priority to Registry'}
              </button>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#FAF4EC] border border-black/10 flex items-start gap-3 text-xs text-neutral-800">
            <Activity className="w-5 h-5 text-[#FF4D12] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#111111]">OrganEase Clinical Matching Notice:</p>
              <p className="text-neutral-600 mt-0.5 leading-relaxed">
                Whenever a donor is pledged with matching ABO and organ parameters, the FastAPI matching engine evaluates compatibility and alerts the supervising hospital transplant board.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
