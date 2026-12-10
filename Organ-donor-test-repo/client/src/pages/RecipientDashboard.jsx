import React, { useEffect, useState } from 'react';
import { Activity, Loader2, AlertCircle, CheckCircle2, RotateCcw, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function computePriorityBreakdown(urgency, waitMonths) {
  const urgencyPts = Number((0.6 * (urgency / 10) * 100).toFixed(1));
  const waitPts = Number((0.4 * Math.min(waitMonths / 60, 1.0) * 100).toFixed(1));
  const total = Number((urgencyPts + waitPts).toFixed(1));
  return { urgencyPts, waitPts, total };
}

export default function RecipientDashboard({ onOpenMatching }) {
  const { user } = useAuth();
  const { showToast } = useToast();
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

  const handleResetSimulation = () => {
    if (!recipient) return;
    setUrgency(recipient.urgency);
    setWaitlistMonths(recipient.waitlistMonths);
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
      setSavedMsg('Clinical priority updated in registry.');
      showToast(`Updated priority index for ${updated.name} to ${updated.priorityScore}.`, {
        type: 'success',
        title: 'Priority Saved',
      });
      setTimeout(() => setSavedMsg(''), 3500);
    } catch (err) {
      const msg = err.message || 'Failed to update priority.';
      setError(msg);
      showToast(msg, { type: 'error', title: 'Update Failed' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-20 flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span>Loading waitlist record...</span>
      </div>
    );
  }

  if (!recipient) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center text-sm text-slate-500">
        {error || 'No recipient waitlist record found.'}
      </div>
    );
  }

  const simulated = computePriorityBreakdown(urgency, waitlistMonths);
  const savedBreakdown = computePriorityBreakdown(recipient.urgency, recipient.waitlistMonths);
  const isModified = urgency !== recipient.urgency || waitlistMonths !== recipient.waitlistMonths;

  const formattedDate = recipient.registeredAt
    ? new Date(recipient.registeredAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'N/A';

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      {/* Recipient Header Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-0.5 rounded-lg text-xs font-mono font-bold bg-teal-500/20 text-teal-300 border border-teal-400/30">
                {recipient.id}
              </span>
              <span className="text-xs text-slate-300">Waitlist Registered</span>
            </div>
            <h1 className="text-2xl font-extrabold mt-2 text-white">{recipient.name}</h1>
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
              <span>{recipient.hospital}</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{recipient.status}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isModified && (
              <div className="bg-white/5 rounded-2xl p-3.5 border border-white/10 text-center min-w-32">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Saved Registry</span>
                <span className="text-2xl font-extrabold text-slate-300 tabular-nums">{savedBreakdown.total}</span>
              </div>
            )}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-center min-w-44">
              <span className="text-[11px] uppercase font-bold text-slate-300 block">
                {isModified ? 'Simulated Priority Index' : 'Current Priority Index'}
              </span>
              <div className="flex items-baseline justify-center gap-1 mt-1">
                <span className="text-3xl font-extrabold text-teal-300 tabular-nums">{simulated.total}</span>
                <span className="text-xs text-slate-400 font-bold">/ 100</span>
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">
                {isModified ? 'Live simulation (unsaved)' : 'Computed by Clinical Urgency Formula'}
              </span>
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

      {/* Admin Queue Overview Table */}
      {isAdmin && recipients.length > 1 && (
        <div className="clinical-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Active Waitlist Queue ({recipients.length})</h2>
              <p className="text-xs text-slate-500">Click any candidate to calibrate urgency or open directly in Matching Workbench.</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                  <th className="pb-2.5 font-bold">Candidate</th>
                  <th className="pb-2.5 font-bold">Organ</th>
                  <th className="pb-2.5 font-bold">Blood</th>
                  <th className="pb-2.5 font-bold">Urgency</th>
                  <th className="pb-2.5 font-bold">Priority</th>
                  <th className="pb-2.5 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recipients.map((rec) => {
                  const active = rec.id === recipient.id;
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => handleRecipientChange(rec.id)}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 font-bold text-slate-900">
                        {rec.name}{' '}
                        <span className="font-mono text-[11px] font-normal text-slate-400">({rec.id})</span>
                      </td>
                      <td className="py-3 text-slate-700 font-semibold">{rec.organNeeded}</td>
                      <td className="py-3 font-mono font-bold text-teal-700">{rec.bloodGroup}</td>
                      <td className="py-3 font-semibold text-rose-600">{rec.urgency}/10</td>
                      <td className="py-3 font-mono font-bold text-slate-900">{rec.priorityScore}</td>
                      <td className="py-3 text-right">
                        {onOpenMatching && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenMatching(rec.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer"
                          >
                            <span>Run Match</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recipient Details & Urgency Simulator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 clinical-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-extrabold text-slate-900">Medical Profile</h2>
            {isAdmin && recipients.length > 1 && (
              <select
                value={selectedRecipientId}
                onChange={(e) => handleRecipientChange(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 font-bold text-slate-900 focus:outline-none"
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
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Organ Needed</span>
              <span className="font-extrabold text-slate-900">{recipient.organNeeded}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Blood Group</span>
              <span className="font-extrabold font-mono text-teal-700">{recipient.bloodGroup}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Candidate Age</span>
              <span className="font-extrabold text-slate-900">{recipient.age} yrs</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Registration Date</span>
              <span className="font-mono text-slate-700">{formattedDate}</span>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Recipient HLA Typing</span>
            <p className="text-xs font-mono text-slate-800"><strong className="text-teal-700">HLA-A:</strong> {recipient.hlaTyping.A || 'Pending'}</p>
            <p className="text-xs font-mono text-slate-800"><strong className="text-teal-700">HLA-B:</strong> {recipient.hlaTyping.B || 'Pending'}</p>
            <p className="text-xs font-mono text-slate-800"><strong className="text-teal-700">HLA-DR:</strong> {recipient.hlaTyping.DR || 'Pending'}</p>
          </div>
        </div>

        <div className="md:col-span-2 clinical-card rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {isAdmin ? 'National Priority Index Calibration' : 'Waitlist Priority Simulator'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Standard formula:{' '}
                <code className="bg-slate-100 px-1.5 py-0.5 rounded text-teal-700 font-mono text-[11px]">
                  0.6 × (Urgency / 10) + 0.4 × min(WaitMonths / 60, 1.0)
                </code>
              </p>
            </div>
            {isModified && (
              <button
                type="button"
                onClick={handleResetSimulation}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {/* Stacked Formula Attribution Bar */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>Score Breakdown: {simulated.urgencyPts} urgency + {simulated.waitPts} wait time</span>
              <span className="font-mono text-teal-700">{simulated.total} / 100</span>
            </div>
            <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-teal-600 transition-all duration-300"
                style={{ width: `${simulated.urgencyPts}%` }}
                title={`Urgency contribution: ${simulated.urgencyPts} pts`}
              />
              <div
                className="h-full bg-sky-500 transition-all duration-300"
                style={{ width: `${simulated.waitPts}%` }}
                title={`Waitlist contribution: ${simulated.waitPts} pts`}
              />
            </div>
            <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
                Clinical Urgency (max 60 pts)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                Waitlist Accrual (max 40 pts)
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label className="text-slate-700">Clinical Urgency Tier (1 - 10):</label>
              <span className="text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200 font-bold">
                Tier {urgency} ({simulated.urgencyPts} pts)
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={urgency}
              onChange={(e) => setUrgency(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>1 (Stable Maintenance)</span>
              <span>5 (Moderate Decline)</span>
              <span>10 (Immediate Critical Status)</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label className="text-slate-700">Waitlist Accrual Duration (Months):</label>
              <span className="text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-lg border border-sky-200 font-bold">
                {waitlistMonths} months ({simulated.waitPts} pts)
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="72"
              value={waitlistMonths}
              onChange={(e) => setWaitlistMonths(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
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
                <span className="text-xs text-slate-400">Hospital admins can save calibrated priority directly to the waitlist registry.</span>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveCalibration}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Priority to Registry'}
              </button>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3 text-xs text-slate-700">
            <Activity className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">OrganSync Clinical Matching Notice:</p>
              <p className="text-slate-600 mt-0.5 leading-relaxed">
                Whenever a donor is pledged with matching ABO and organ parameters, the OrganSync matching engine evaluates compatibility and notifies the supervising hospital transplant board.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
