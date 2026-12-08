import React from 'react';

export default function FactorBar({ factor, percentage, value, impact, color = 'bg-[#FF4D12]' }) {
  const barColor = color === 'bg-teal-500' ? 'bg-[#FF4D12]' : color;

  return (
    <div className="space-y-1.5 py-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-[#111111]">{factor}</span>
          <span className="text-neutral-400 font-mono text-[11px]">({value})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            impact.includes('+') 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : impact.includes('-')
              ? 'bg-[#FFF2ED] text-[#FF4D12] border border-[#FF4D12]/20'
              : 'bg-neutral-100 text-neutral-600'
          }`}>
            {impact}
          </span>
          <span className="font-mono font-bold text-[#111111] text-xs w-9 text-right">
            {percentage}%
          </span>
        </div>
      </div>
      
      {/* Progress track */}
      <div className="h-2 w-full bg-black/5 rounded-full overflow-hidden p-0.5 border border-black/5">
        <div 
          className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${Math.min(100, Math.max(8, percentage))}%` }}
        />
      </div>
    </div>
  );
}
