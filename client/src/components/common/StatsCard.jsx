import React from 'react';

const StatsCard = ({ title, value, icon: Icon, description, trend, color = 'emerald' }) => {
  const colorMap = {
    emerald: 'bg-emerald-500 text-white shadow-emerald-500/20',
    blue: 'bg-blue-500 text-white shadow-blue-500/20',
    amber: 'bg-amber-500 text-white shadow-amber-500/20',
    purple: 'bg-purple-500 text-white shadow-purple-500/20'
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{value}</h3>
        {description && <p className="text-xs text-slate-500 mt-1 font-medium">{description}</p>}
      </div>

      {Icon && (
        <div className={`p-3.5 rounded-xl shadow-lg shrink-0 ${colorMap[color] || colorMap.emerald}`}>
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default StatsCard;
