import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Shield,
  Clock,
  Activity,
  MapPin,
  Stethoscope,
  Loader2,
  Search,
  RefreshCw,
  Eye,
  EyeOff,
  Award,
} from 'lucide-react';
import FactorBar from '../components/FactorBar';
import { apiRequest } from '../api/client';
import { useToast } from '../context/ToastContext';

const ORGAN_FILTERS = ['All', 'Kidney', 'Liver', 'Heart', 'Lungs', 'Pancreas', 'Cornea'];

function ScoreRing({ score, isTop }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="5"
        />
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke={isTop ? '#059669' : '#0D9488'}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-extrabold text-slate-900 tabular-nums leading-none">{clamped}</span>
        <span className="text-[9px] font-bold text-slate-400">/100</span>
      </div>
    </div>
  );
}

export default function AdminMatchingView({ initialRecipientId = '', onSelectRecipientId }) {
  const { showToast } = useToast();
  const [recipients, setRecipients] = useState([]);
  const [selectedRecipientId, setSelectedRecipientId] = useState(initialRecipientId);
  const [filterOrgan, setFilterOrgan] = useState('All');
  const [showIncompatible, setShowIncompatible] = useState(true);
  const [matchData, setMatchData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditSearch, setAuditSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [submittingId, setSubmittingId] = useState(null);
  const [pendingConfirm, setPendingConfirm] = useState(null);
  const [error, setError] = useState('');

  const loadAuditLogs = useCallback(async () => {
    const logs = await apiRequest('/api/audit-logs');
    setAuditLogs(logs);
  }, []);

  const loadMatches = useCallback(async (recipientId, organ) => {
    if (!recipientId) return;
    setMatchingLoading(true);
    try {
      const qs = organ && organ !== 'All' ? `?organ=${encodeURIComponent(organ)}` : '';
      const data = await apiRequest(`/api/matching/recipients/${encodeURIComponent(recipientId)}${qs}`);
      setMatchData(data);
    } catch (err) {
      setError(err.message || 'Failed to load match candidates.');
    } finally {
      setMatchingLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      setError('');
      try {
        const [recList, logs] = await Promise.all([
          apiRequest('/api/recipients'),
          apiRequest('/api/audit-logs'),
        ]);
        if (!active) return;
        setRecipients(recList);
        setAuditLogs(logs);
        if (recList.length > 0) {
          const validInitial =
            initialRecipientId && recList.some((r) => r.id === initialRecipientId)
              ? initialRecipientId
              : recList[0].id;
          setSelectedRecipientId(validInitial);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load clinical registry.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [initialRecipientId]);

  useEffect(() => {
    if (selectedRecipientId) {
      loadMatches(selectedRecipientId, filterOrgan);
      if (onSelectRecipientId) onSelectRecipientId(selectedRecipientId);
    }
  }, [selectedRecipientId, filterOrgan, loadMatches, onSelectRecipientId]);

  const handleDecision = async (donor, decision) => {
    if (!selectedRecipientId) return;
    setSubmittingId(donor.id);
    setError('');
    try {
      await apiRequest('/api/matching/decisions', {
        method: 'POST',
        body: {
          recipientId: selectedRecipientId,
          donorId: donor.id,
          decision,
        },
      });
      await Promise.all([
        loadMatches(selectedRecipientId, filterOrgan),
        loadAuditLogs(),
      ]);
      showToast(
        `${decision === 'approved' ? 'Provisional crossmatch approved' : 'Candidate declined'} for ${donor.name} (${donor.id}).`,
        { type: decision === 'approved' ? 'success' : 'info', title: 'Clinical Decision Logged' }
      );
    } catch (err) {
      const msg = err.message || 'Failed to record clinical decision.';
      setError(msg);
      showToast(msg, { type: 'error', title: 'Decision Blocked' });
    } finally {
      setSubmittingId(null);
      setPendingConfirm(null);
    }
  };

  const selectedRecipient =
    matchData?.recipient ||
    recipients.find((r) => r.id === selectedRecipientId) ||
    recipients[0];

  const allMatches = useMemo(() => matchData?.matches || [], [matchData]);
  const compatibleCount = useMemo(
    () => allMatches.filter((m) => m.analysis.compatible).length,
    [allMatches]
  );
  const incompatibleCount = allMatches.length - compatibleCount;
  const topScore = useMemo(() => {
    const top = allMatches.find((m) => m.analysis.compatible);
    return top ? top.analysis.score : null;
  }, [allMatches]);

  const displayedMatches = useMemo(
    () => (showIncompatible ? allMatches : allMatches.filter((m) => m.analysis.compatible)),
    [allMatches, showIncompatible]
  );

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-20 flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span>Loading clinical registry...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* Top Clinical Governance Banner */}
      <div className="clinical-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wide">
              Hospital Admin Matching Workbench
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Rankings and factor attributions are advisory. Final allocation requires surgical review and secondary crossmatching.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-3.5 py-1.5 rounded-xl shrink-0 w-fit">
          <Activity className="w-3.5 h-3.5 text-teal-600" />
          Clinical Engine Live
        </span>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="clinical-card rounded-2xl p-4">
          <span className="text-[11px] font-bold text-slate-500 uppercase block">Compatible Matches</span>
          <span className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1 block">{compatibleCount}</span>
        </div>
        <div className="clinical-card rounded-2xl p-4">
          <span className="text-[11px] font-bold text-slate-500 uppercase block">Rule Excluded</span>
          <span className="text-2xl font-extrabold text-rose-600 tabular-nums mt-1 block">{incompatibleCount}</span>
        </div>
        <div className="clinical-card rounded-2xl p-4">
          <span className="text-[11px] font-bold text-slate-500 uppercase block">Top Match Score</span>
          <span className="text-2xl font-extrabold text-teal-700 tabular-nums mt-1 block">
            {topScore !== null ? `${topScore} / 100` : '—'}
          </span>
        </div>
        <div className="clinical-card rounded-2xl p-4">
          <span className="text-[11px] font-bold text-slate-500 uppercase block">Audit Log Events</span>
          <span className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1 block">{auditLogs.length}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {selectedRecipient && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recipient Profile Card */}
          <div className="lg:col-span-4 clinical-card rounded-3xl p-6 space-y-5 h-fit lg:sticky lg:top-24">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Active Recipient</span>
                <h2 className="text-xl font-extrabold text-slate-900">{selectedRecipient.name}</h2>
              </div>
              <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                {selectedRecipient.id}
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Switch Recipient Candidate</label>
              <select
                value={selectedRecipientId}
                onChange={(e) => setSelectedRecipientId(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {recipients.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.name} — {rec.organNeeded} ({rec.bloodGroup})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Needed Organ</span>
                <span className="font-extrabold text-slate-900 text-sm">{selectedRecipient.organNeeded}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Blood Group</span>
                <span className="font-extrabold font-mono text-teal-700 text-sm">{selectedRecipient.bloodGroup}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Urgency Tier</span>
                <span className="font-extrabold text-rose-600 text-sm">{selectedRecipient.urgency} / 10</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Waitlist Time</span>
                <span className="font-extrabold text-slate-900 text-sm">{selectedRecipient.waitlistMonths} months</span>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-300">Priority Index</span>
                  <p className="text-[11px] text-slate-400">0.6×Urgency + 0.4×WaitMonths</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-teal-400 tabular-nums">{selectedRecipient.priorityScore}</span>
                  <span className="text-[11px] text-slate-400 font-semibold block">/ 100</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="text-slate-500 font-bold text-[11px] uppercase tracking-wider block">
                Recipient HLA Antigens
              </span>
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/70 font-mono text-[11px] space-y-1.5 text-slate-800">
                <div><strong className="text-teal-700">HLA-A:</strong> {selectedRecipient.hlaTyping.A}</div>
                <div><strong className="text-teal-700">HLA-B:</strong> {selectedRecipient.hlaTyping.B}</div>
                <div><strong className="text-teal-700">HLA-DR:</strong> {selectedRecipient.hlaTyping.DR}</div>
              </div>
            </div>

            <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>{selectedRecipient.hospital} ({selectedRecipient.location})</span>
              </p>
            </div>
          </div>

          {/* Candidate Matching Bench */}
          <div className="lg:col-span-8 space-y-4">
            <div className="clinical-card rounded-3xl p-6">
              <div className="flex flex-col gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-teal-600" />
                      Matched Donor Candidates (Ranked)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Screened server-side through Hard ABO, Consent &amp; Organ Rule Filters
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowIncompatible((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer w-fit"
                  >
                    {showIncompatible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showIncompatible ? 'Hide Excluded' : `Show Excluded (${incompatibleCount})`}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {ORGAN_FILTERS.map((organ) => (
                    <button
                      key={organ}
                      onClick={() => setFilterOrgan(organ)}
                      className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                        filterOrgan === organ
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                      }`}
                    >
                      {organ}
                    </button>
                  ))}
                </div>
              </div>

              {matchingLoading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                  Evaluating compatibility...
                </div>
              ) : (
                <div className="divide-y divide-slate-100 mt-2">
                  {displayedMatches.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500">
                      No donors match the current organ &amp; compatibility filters.
                    </div>
                  ) : (
                    displayedMatches.map(({ donor, analysis, decision }, idx) => (
                      <div key={donor.id} className="py-5 space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                                analysis.compatible
                                  ? idx === 0
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-900 text-white'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              #{idx + 1}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-extrabold text-slate-900 text-sm">{donor.name}</h4>
                                <span className="font-mono text-[11px] text-slate-400">({donor.id})</span>
                                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold font-mono bg-teal-50 text-teal-800 border border-teal-200/70">
                                  {donor.bloodGroup}
                                </span>
                                {idx === 0 && analysis.compatible && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <Award className="w-3 h-3" />
                                    Top Match
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                                <span>Age {donor.age} ({donor.gender})</span>
                                <span>•</span>
                                <span className="font-semibold text-slate-700">{donor.distanceKm} km away</span>
                                <span>•</span>
                                <span>{donor.location}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center">
                            {analysis.compatible ? (
                              <ScoreRing score={analysis.score} isTop={idx === 0} />
                            ) : (
                              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                Rule Incompatible
                              </span>
                            )}
                          </div>
                        </div>

                        {analysis.compatible ? (
                          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70 space-y-3">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 uppercase tracking-wider pb-1.5 border-b border-slate-200/70">
                              <span>Factor Attribution Breakdown</span>
                              <span className="text-teal-700 font-mono">{analysis.confidence}% Confidence</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                              {analysis.breakdown.map((item, bIdx) => (
                                <FactorBar
                                  key={bIdx}
                                  factor={item.factor}
                                  percentage={item.percentage}
                                  value={item.value}
                                  impact={item.impact}
                                />
                              ))}
                            </div>

                            <div className="pt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70">
                              <span className="text-[11px] text-slate-500 font-medium">
                                Procurement: <strong className="text-slate-700">{donor.procurementStatus}</strong>
                              </span>
                              <div className="flex items-center gap-2">
                                {decision ? (
                                  <span
                                    className={`text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 border ${
                                      decision === 'approved'
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                        : 'bg-rose-50 text-rose-800 border-rose-200'
                                    }`}
                                  >
                                    {decision === 'approved' ? (
                                      <CheckCircle2 className="w-4 h-4" />
                                    ) : (
                                      <XCircle className="w-4 h-4" />
                                    )}
                                    Decision: {decision.toUpperCase()}
                                  </span>
                                ) : (
                                  <>
                                    <button
                                      disabled={submittingId === donor.id}
                                      onClick={() =>
                                        setPendingConfirm({
                                          donor,
                                          decision: 'rejected',
                                          score: analysis.score,
                                        })
                                      }
                                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                                    >
                                      Decline
                                    </button>
                                    <button
                                      disabled={submittingId === donor.id}
                                      onClick={() =>
                                        setPendingConfirm({
                                          donor,
                                          decision: 'approved',
                                          score: analysis.score,
                                        })
                                      }
                                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Approve Provisional Crossmatch
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>
                              <strong>Pre-Model Clinical Filter Exclusion:</strong> {analysis.reason}
                            </span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hospital Audit & Governance Trail */}
      <div className="clinical-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-extrabold text-slate-900">Hospital Transplant Allocation Audit Trail</h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Filter logs..."
                className="text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              type="button"
              onClick={loadAuditLogs}
              title="Refresh Audit Logs"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredLogs.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">No audit records match your filter.</p>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-[11px] text-slate-400">{log.timestamp}</span>
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600">{log.details}</span>
                </div>
                <span className="text-[11px] text-slate-700 font-semibold bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 w-fit shrink-0">
                  {log.actor}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Clinical Decision Confirmation Modal */}
      {pendingConfirm && selectedRecipient && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="space-y-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
                  pendingConfirm.decision === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {pendingConfirm.decision === 'approved'
                  ? 'Confirm Provisional Crossmatch'
                  : 'Confirm Candidate Decline'}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Record Clinical Allocation Decision
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                This action is logged permanently to the immutable hospital audit trail under THOTA 1994 clinical governance.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Recipient:</span>
                <span className="font-bold text-slate-900">{selectedRecipient.name} ({selectedRecipient.id})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Donor Candidate:</span>
                <span className="font-bold text-slate-900">{pendingConfirm.donor.name} ({pendingConfirm.donor.id})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Match Score:</span>
                <span className="font-mono font-bold text-teal-700">{pendingConfirm.score} / 100</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={Boolean(submittingId)}
                onClick={() => setPendingConfirm(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(submittingId)}
                onClick={() => handleDecision(pendingConfirm.donor, pendingConfirm.decision)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer ${
                  pendingConfirm.decision === 'approved'
                    ? 'bg-teal-600 hover:bg-teal-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {submittingId ? 'Recording...' : 'Confirm & Log Decision'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
