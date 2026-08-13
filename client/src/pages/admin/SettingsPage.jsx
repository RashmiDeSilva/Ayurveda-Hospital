import React from 'react';
import { Settings as SettingsIcon, Sliders, Shield, Database } from 'lucide-react';

const SettingsPage = () => {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-slate-800">System Settings</h2>
        <p className="text-xs text-slate-500">Configure clinic information and application defaults</p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 pb-2 border-b border-slate-100">
          Clinic Profile Information
        </h3>
        <div className="space-y-3 text-xs">
          <div>
            <span className="font-semibold text-slate-700">Clinic Name:</span> MUTHUMUNI AYURVEDA SUWA MADURA
          </div>
          <div>
            <span className="font-semibold text-slate-700">Address:</span> Sri Lanka
          </div>
          <div>
            <span className="font-semibold text-slate-700">Contact Number:</span> 0771234567
          </div>
          <div>
            <span className="font-semibold text-slate-700">Patient ID Prefix:</span> PT- (Auto Incrementing)
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
