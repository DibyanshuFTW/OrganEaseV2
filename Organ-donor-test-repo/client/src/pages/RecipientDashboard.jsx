import React, { useState } from 'react';
import { Activity, User } from 'lucide-react';
import { INITIAL_RECIPIENTS, calculateRecipientPriority } from '../data/medicalData';

export default function RecipientDashboard() {
  const [selectedRecipientId, setSelectedRecipientId] = useState(INITIAL_RECIPIENTS[0].id);
  const [urgency, setUrgency] = useState(INITIAL_RECIPIENTS[0].urgency);
  const [waitlistMonths, setWaitlistMonths] = useState(INITIAL_RECIPIENTS[0].waitlistMonths);

  const recipient = INITIAL_RECIPIENTS.find(r => r.id === selectedRecipientId) || INITIAL_RECIPIENTS[0];

  const handleRecipientChange = (recId) => {
    setSelectedRecipientId(recId);
    const target = INITIAL_RECIPIENTS.find(r => r.id === recId);
    if (target) {
      setUrgency(target.urgency);
      setWaitlistMonths(target.waitlistMonths);
    }
  };

  const priorityScore = calculateRecipientPriority(urgency, waitlistMonths);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Recipient Header Card (Deep Black Capsule Card) */}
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
              <span className="text-emerald-400 font-semibold">Active Waitlist Candidate</span>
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

      {/* Recipient Details & Urgency Simulator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Clinical Summary */}
        <div className="md:col-span-1 bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-black/5 pb-3">
            <h2 className="text-sm font-extrabold text-[#111111]">Medical Profile</h2>
            <select
              value={selectedRecipientId}
              onChange={(e) => handleRecipientChange(e.target.value)}
              className="text-xs bg-[#FAF4EC] border border-black/10 rounded-full px-2.5 py-1 font-bold text-[#111111] focus:outline-none"
            >
              {INITIAL_RECIPIENTS.map(rec => (
                <option key={rec.id} value={rec.id}>
                  {rec.name}
                </option>
              ))}
            </select>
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
              <span className="font-mono text-neutral-700">Nov 14, 2023</span>
            </div>
          </div>

          <div className="bg-[#FAF4EC] p-3.5 rounded-2xl border border-black/5 space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-neutral-400 block">Recipient HLA Typing</span>
            <p className="text-xs font-mono text-neutral-800"><strong className="text-[#FF4D12]">HLA-A:</strong> {recipient.hlaTyping.A}</p>
            <p className="text-xs font-mono text-neutral-800"><strong className="text-[#FF4D12]">HLA-B:</strong> {recipient.hlaTyping.B}</p>
            <p className="text-xs font-mono text-neutral-800"><strong className="text-[#FF4D12]">HLA-DR:</strong> {recipient.hlaTyping.DR}</p>
          </div>
        </div>

        {/* Priority Computation & Interactive Simulation */}
        <div className="md:col-span-2 bg-white rounded-3xl border border-black/8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-[#111111]">National Priority Index Calibration</h2>
            <p className="text-xs text-neutral-500 mt-1">
              Calculated dynamically via standard UNOS formula: <code className="bg-[#FAF4EC] px-1.5 py-0.5 rounded text-[#FF4D12] font-mono text-[11px]">0.6 × (Urgency / 10) + 0.4 × min(WaitMonths / 60, 1.0)</code>
            </p>
          </div>

          {/* Urgency Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label className="text-neutral-700">Clinical Urgency Tier (1 - 10):</label>
              <span className="text-[#FF4D12] bg-[#FFF2ED] px-2.5 py-0.5 rounded-full border border-[#FF4D12]/20 font-bold">
                Tier {urgency} (Weight: {((0.6 * (urgency / 10)) * 100).toFixed(0)} pts)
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

          {/* Waitlist Months Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label className="text-neutral-700">Waitlist Accrual Duration (Months):</label>
              <span className="text-[#111111] bg-[#FAF4EC] px-2.5 py-0.5 rounded-full border border-black/10 font-bold">
                {waitlistMonths} months (Weight: {((0.4 * Math.min(waitlistMonths / 60, 1)) * 100).toFixed(0)} pts)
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

          {/* Clinical Status Note */}
          <div className="p-4 rounded-2xl bg-[#FAF4EC] border border-black/10 flex items-start gap-3 text-xs text-neutral-800">
            <Activity className="w-5 h-5 text-[#FF4D12] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#111111]">OrganEase Clinical Matching Notice:</p>
              <p className="text-neutral-600 mt-0.5 leading-relaxed">
                Whenever a donor is pledged with matching ABO and organ parameters, the system triggers the ML ranking pipeline and alerts the supervising hospital transplant board.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
