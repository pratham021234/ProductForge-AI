'use client';

import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import { TeamRoleItem } from '@/features/costs/types';
import { Users, Briefcase, DollarSign, Clock, CheckCircle2 } from 'lucide-react';

interface TeamSizePlanningProps {
  roles: TeamRoleItem[];
}

export const TeamSizePlanning: React.FC<TeamSizePlanningProps> = ({ roles }) => {
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const chartData = roles.map((r) => ({
    name: r.role.split('/')[0].trim(),
    cost: r.cost,
  }));

  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Engineering Squad Planning & Capacity</h3>
          <p className="text-xs text-slate-500">
            Headcount allocations, monthly compensation rates, and cross-functional role commitments.
          </p>
        </div>
      </div>

      {/* Main Grid: Roles Table (8 cols) + Recharts Composition (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Roles Table (8 Cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
            Recommended Team Composition
          </h4>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Role Title</th>
                  <th className="px-4 py-3">Headcount</th>
                  <th className="px-4 py-3">Commitment</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3 text-right">Total Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {roles.map((role, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900 flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{role.role}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold">{role.count}</td>
                    <td className="px-4 py-3 font-medium text-slate-600">{role.allocation}</td>
                    <td className="px-4 py-3 text-slate-500">{role.duration}</td>
                    <td className="px-4 py-3 font-black text-emerald-600 text-right font-mono">
                      {formatMoney(role.cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Composition Chart (4 Cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
              Talent Cost Allocation
            </h4>
            <p className="text-xs text-slate-500 mt-1">Resource allocation by discipline</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="cost"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  label={(e) => `${e.name}`}
                >
                  {chartData.map((_, i) => (
                    <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => formatMoney(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
