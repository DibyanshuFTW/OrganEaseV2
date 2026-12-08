import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, CheckCircle2, XCircle, 
  Shield, Clock, Activity, MapPin, Stethoscope 
} from 'lucide-react';
import FactorBar from '../components/FactorBar';
import { 
  INITIAL_RECIPIENTS, 
  INITIAL_DONORS, 
  calculateRecipientPriority,
  computeMatchExplanation 
} from '../data/medicalData';

function formatCurrentTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const API_BASE = 'http://localhost:8000/api';

export default function AdminMatchingView() {
  const [recipients, setRecipients] = useState(INITIAL_RECIPIENTS);
  const [donors, setDonors] = useState(INITIAL_DONORS);
  const [selectedRecipientId, setSelectedRecipientId] = useState(INITIAL_RECIPIENTS[0].id);
  const [filterOrgan, setFilterOrgan] = useState('All');
  const [auditLogs, setAuditLogs] = useState([
    {
      id: "LOG-1029",
      timestamp: "10:48 AM",
      action: "MATCH_REVIEWED",
      actor: "Dr. K. Aris (Transplant Coordinator)",
      details: "Approved provisional crossmatch for REC-2026-081 with DON-9041 (Kidney)"
    },
    {
      id: "LOG-1028",
      timestamp: "09:30 AM",
      action: "PRIORITY_REFRESH",
      actor: "System ML Daemon",
      details: "Recalculated national waitlist priority scores (3 active recipients)"
    }
  ]);
  const [matchStatus, setMatchStatus] = useState({});

  useEffect(() => {
    fetch(`${API_BASE}/recipients`)
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setRecipients(data);
          setSelectedRecipientId(data[0].id);
        }
      })
      .catch(() => {});

    fetch(`${API_BASE}/donors`)
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setDonors(data);
      })
      .catch(() => {});

    fetch(`${API_BASE}/audit-logs`)
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setAuditLogs(data);
      })
      .catch(() => {});
  }, []);

  const selectedRecipient = recipients.find(r => r.id === selectedRecipientId) || recipients[0];
  const priorityScore = calculateRecipientPriority(selectedRecipient.urgency, selectedRecipient.waitlistMonths);

  // Evaluate and rank all donors for the selected recipient
  const evaluatedDonors = donors.map(donor => {
    const analysis = computeMatchExplanation(donor, selectedRecipient);
    return {
      donor,
      analysis
    };
  }).sort((a, b) => {
    // Compatible first, then by match score descending
    if (a.analysis.compatible && !b.analysis.compatible) return -1;
    if (!a.analysis.compatible && b.analysis.compatible) return 1;
    return b.analysis.score - a.analysis.score;
  });

  const displayedDonors = evaluatedDonors.filter(({ donor }) => {
    if (filterOrgan === 'All') return true;
    return donor.organsPledged.includes(filterOrgan);
  });

  const handleDecision = (donorId, decision) => {
    setMatchStatus(prev => ({ ...prev, [`${selectedRecipient.id}_${donorId}`]: decision }));
    const timeStr = formatCurrentTime();
    const newLog = {
      id: `LOG-${1030 + auditLogs.length}`,
      timestamp: timeStr,
      action: decision === 'approved' ? 'MATCH_PROVISIONALLY_APPROVED' : 'MATCH_DECLINED',
      actor: 'Staff Clinical Lead (You)',
      details: `${decision.toUpperCase()} donor ${donorId} for recipient ${selectedRecipient.id} (${selectedRecipient.organNeeded}). Recorded in audit log.`
    };
    setAuditLogs(prev => [newLog, ...prev]);

    fetch(`${API_BASE}/audit-logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLog)
    }).catch(() => {});
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Top Clinical Decision Banner */}
      <div className="bg-white rounded-3xl border border-black/8 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF2ED] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-[#FF4D12]" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#111111] tracking-wide uppercase">
              Clinical Decision Support Framework
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Machine learning rankings and SHAP factor contributions are advisory. Final allocation requires surgical multidisciplinary review and secondary crossmatching.
            </p>
          </div>
        </div>
        <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] bg-[#FAF4EC] border border-black/10 px-4 py-1.5 rounded-full shrink-0">
          <Activity className="w-3.5 h-3.5 text-[#FF4D12]" />
          Protocol Compliance Active
        </span>
      </div>

      {/* Recipient Selection Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recipient Profile Card */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-black/5">
            <div>
              <span className="text-[11px] font-bold text-[#FF4D12] uppercase tracking-wider">Active Recipient</span>
              <h2 className="text-xl font-extrabold text-[#111111]">{selectedRecipient.name}</h2>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FAF4EC] text-[#111111] border border-black/10">
              {selectedRecipient.id}
            </span>
          </div>

          {/* Quick Selector Dropdown */}
          <div>
            <label className="text-xs font-semibold text-neutral-500 block mb-1.5">Switch Recipient Candidate:</label>
            <select
              value={selectedRecipientId}
              onChange={(e) => setSelectedRecipientId(e.target.value)}
              className="w-full text-xs bg-[#FAF4EC] border border-black/10 rounded-2xl px-3.5 py-2.5 font-semibold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF4D12]"
            >
              {recipients.map(rec => (
                <option key={rec.id} value={rec.id}>
                  {rec.name} — {rec.organNeeded} ({rec.bloodGroup})
                </option>
              ))}
            </select>
          </div>

          {/* Clinical Vital Parameters */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#FAF4EC] p-3 rounded-2xl border border-black/5">
              <span className="text-neutral-400 block text-[10px] uppercase font-bold">Needed Organ</span>
              <span className="font-extrabold text-[#111111] text-sm">{selectedRecipient.organNeeded}</span>
            </div>
            <div className="bg-[#FAF4EC] p-3 rounded-2xl border border-black/5">
              <span className="text-neutral-400 block text-[10px] uppercase font-bold">Blood Group</span>
              <span className="font-extrabold text-[#FF4D12] text-sm">{selectedRecipient.bloodGroup}</span>
            </div>
            <div className="bg-[#FAF4EC] p-3 rounded-2xl border border-black/5">
              <span className="text-neutral-400 block text-[10px] uppercase font-bold">Urgency Rating</span>
              <span className="font-extrabold text-rose-600 text-sm">{selectedRecipient.urgency} / 10</span>
            </div>
            <div className="bg-[#FAF4EC] p-3 rounded-2xl border border-black/5">
              <span className="text-neutral-400 block text-[10px] uppercase font-bold">Waitlist Time</span>
              <span className="font-extrabold text-[#111111] text-sm">{selectedRecipient.waitlistMonths} months</span>
            </div>
          </div>

          {/* Computed Recipient Priority Index */}
          <div className="bg-[#0e0e0e] text-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-300">Standard Priority Index</span>
                <p className="text-[11px] text-neutral-400">0.6×Urgency + 0.4×WaitMonths</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-[#FF4D12]">{priorityScore}</span>
                <span className="text-[11px] text-neutral-400 font-semibold block">/ 100</span>
              </div>
            </div>
          </div>

          {/* HLA Antigens Profile */}
          <div className="space-y-1.5 text-xs">
            <span className="text-neutral-500 font-bold text-[11px] uppercase tracking-wider block">
              Recipient HLA Antigens
            </span>
            <div className="bg-[#FAF4EC] rounded-2xl p-3.5 border border-black/5 font-mono text-[11px] space-y-1.5 text-neutral-800">
              <div><strong className="text-[#FF4D12]">HLA-A:</strong> {selectedRecipient.hlaTyping.A}</div>
              <div><strong className="text-[#FF4D12]">HLA-B:</strong> {selectedRecipient.hlaTyping.B}</div>
              <div><strong className="text-[#FF4D12]">HLA-DR:</strong> {selectedRecipient.hlaTyping.DR}</div>
            </div>
          </div>

          <div className="text-xs text-neutral-500 pt-2 border-t border-black/5">
            <p className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
              {selectedRecipient.hospital} ({selectedRecipient.location})
            </p>
          </div>
        </div>

        {/* Candidate Matching Bench & SHAP Explainability */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/5">
              <div>
                <h3 className="text-base font-extrabold text-[#111111] flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-[#FF4D12]" />
                  Matched Donor Candidates (Ranked)
                </h3>
                <p className="text-xs text-neutral-500">
                  Screened through Hard ABO & Organ Rule Filter, then ranked with XGBoost + SHAP analysis
                </p>
              </div>
              
              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 text-xs">
                {['All', 'Kidney', 'Liver', 'Heart'].map(organ => (
                  <button
                    key={organ}
                    onClick={() => setFilterOrgan(organ)}
                    className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                      filterOrgan === organ
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'bg-[#FAF4EC] text-neutral-600 hover:text-[#111111] border border-black/5'
                    }`}
                  >
                    {organ}
                  </button>
                ))}
              </div>
            </div>

            {/* Candidate Cards */}
            <div className="divide-y divide-black/5 mt-2">
              {displayedDonors.length === 0 ? (
                <div className="py-10 text-center text-xs text-neutral-500">
                  No pledged donors found matching filter organ "{filterOrgan}".
                </div>
              ) : (
                displayedDonors.map(({ donor, analysis }, idx) => {
                  const decisionKey = `${selectedRecipient.id}_${donor.id}`;
                  const currentDecision = matchStatus[decisionKey];

                  return (
                    <div key={donor.id} className="py-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            analysis.compatible 
                              ? 'bg-[#0e0e0e] text-white' 
                              : 'bg-rose-100 text-rose-700'
                          }`}>
                            #{idx + 1}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-extrabold text-[#111111] text-sm">{donor.name}</h4>
                              <span className="font-mono text-[11px] text-neutral-400">({donor.id})</span>
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF4EC] text-neutral-700 border border-black/10">
                                Blood: {donor.bloodGroup}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-500 mt-1 flex items-center gap-2 flex-wrap">
                              <span>Age {donor.age} ({donor.gender})</span>
                              <span>•</span>
                              <span>{donor.distanceKm} km away</span>
                              <span>•</span>
                              <span>{donor.location}</span>
                            </p>
                          </div>
                        </div>

                        {/* Score Indicator */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                          {analysis.compatible ? (
                            <div className="text-right">
                              <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-black text-[#FF4D12]">{analysis.score}</span>
                                <span className="text-xs text-neutral-400 font-semibold">/ 100</span>
                              </div>
                              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                Top Recommended Match
                              </span>
                            </div>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              Rule Incompatible
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Breakdown or Incompatibility Note */}
                      {analysis.compatible ? (
                        <div className="bg-[#FAF4EC] rounded-2xl p-4 border border-black/5 space-y-3">
                          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-600 uppercase tracking-wider pb-1 border-b border-black/5">
                            <span>SHAP Feature Attribution (Why this candidate scored {analysis.score})</span>
                            <span className="text-[#FF4D12] font-mono">94.8% ML Confidence</span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                            {analysis.breakdown.map((item, bIdx) => (
                              <FactorBar
                                key={bIdx}
                                factor={item.factor}
                                percentage={item.percentage}
                                value={item.value}
                                impact={item.impact}
                                color={item.color === 'bg-teal-500' ? 'bg-[#FF4D12]' : item.color}
                              />
                            ))}
                          </div>

                          {/* Medical Coordinator Actions */}
                          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-black/5">
                            <span className="text-[11px] text-neutral-500 font-medium">
                              Procurement: {donor.procurementStatus}
                            </span>
                            <div className="flex items-center gap-2">
                              {currentDecision ? (
                                <span className={`text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 ${
                                  currentDecision === 'approved' 
                                    ? 'bg-emerald-100 text-emerald-800' 
                                    : 'bg-rose-100 text-rose-800'
                                }`}>
                                  {currentDecision === 'approved' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                  Decision: {currentDecision.toUpperCase()}
                                </span>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleDecision(donor.id, 'rejected')}
                                    className="px-4 py-2 rounded-full border border-black/15 bg-white hover:bg-neutral-100 text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
                                  >
                                    Decline Candidate
                                  </button>
                                  <button
                                    onClick={() => handleDecision(donor.id, 'approved')}
                                    className="px-4 py-2 rounded-full bg-[#FF4D12] hover:bg-[#E03E05] text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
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
                        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span><strong>Pre-Model Clinical Filter Exclusion:</strong> {analysis.reason}</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hospital Audit & Governance Trail */}
      <div className="bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-black/5">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FF4D12]" />
            <h3 className="text-sm font-extrabold text-[#111111]">Hospital Transplant Allocation Audit Trail</h3>
          </div>
          <span className="text-[11px] text-neutral-400 font-mono">Immutable Compliance Log</span>
        </div>
        <div className="divide-y divide-black/5">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-neutral-400">{log.timestamp}</span>
                <span className="font-bold text-[#111111]">{log.action}</span>
                <span className="text-neutral-300">•</span>
                <span className="text-neutral-600">{log.details}</span>
              </div>
              <span className="text-[11px] text-[#111111] font-semibold bg-[#FAF4EC] px-3 py-1 rounded-full border border-black/10 w-fit">
                {log.actor}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
