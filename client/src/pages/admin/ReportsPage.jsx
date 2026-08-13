import React from 'react';
import { FileText, BarChart3, TrendingUp, Users } from 'lucide-react';

const ReportsPage = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-slate-800">System Reports & Analytics</h2>
        <p className="text-xs text-slate-500">Summary reports for clinic operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-ayurveda-100 text-ayurveda-700 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Monthly Patient Registrations</h3>
              <p className="text-xs text-slate-500">Growth rate of new patient admissions</p>
            </div>
          </div>
          <div className="h-32 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center text-xs text-slate-400 font-medium">
            [ Patient Registration Chart ]
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Visits by Ayurvedic Doctor</h3>
              <p className="text-xs text-slate-500">Consultation volume breakdown</p>
            </div>
          </div>
          <div className="h-32 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center text-xs text-slate-400 font-medium">
            [ Consultation Volume Chart ]
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
