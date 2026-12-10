import React from 'react';

export default function FactorBar({ factor, percentage, value, impact, color }) {
  const isPositive = impact.includes('+');
  const isNegative = impact.includes('-');
  const barColor =
    color || (isNegative ? 'bg-amber-500' : isPositive ? 'bg-teal-600' : 'bg-slate-400');

  return (
    <div className="space-y-1.5 py-1.5">
      <div className="flex items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-bold text-slate-900 truncate">{factor}</span>
          <span className="text-slate-400 font-mono text-[11px] shrink-0">({value})</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
              isPositive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : isNegative
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            {impact}
          </span>
          <span className="font-mono font-bold text-slate-900 text-xs w-9 text-right tabular-nums">
            {percentage}%
          </span>
        </div>
      </div>

      {/* Progress track */}
      <div className="h-2 w-full bg-slate-200/70 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${Math.min(100, Math.max(6, percentage))}%` }}
        />
      </div>
    </div>
  );
}
