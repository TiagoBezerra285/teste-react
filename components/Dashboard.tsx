
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Occurrence, OccurrenceStatus } from '../types';

interface DashboardProps {
  occurrences: Occurrence[];
}

const Dashboard: React.FC<DashboardProps> = ({ occurrences }) => {
  const statusData = [
    { name: 'Abertos', value: occurrences.filter(o => o.status === OccurrenceStatus.OPEN).length },
    { name: 'Em Curso', value: occurrences.filter(o => o.status === OccurrenceStatus.IN_PROGRESS).length },
    { name: 'Resolvidos', value: occurrences.filter(o => o.status === OccurrenceStatus.RESOLVED).length },
  ];

  const categoryData = occurrences.reduce((acc: any[], curr) => {
    const existing = acc.find(a => a.name === curr.category);
    if (existing) existing.value++;
    else acc.push({ name: curr.category, value: 1 });
    return acc;
  }, []);

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

  const slaPerformance = occurrences.length > 0 ? Math.round((occurrences.filter(o => o.status === OccurrenceStatus.RESOLVED && Date.now() < o.slaDeadline).length / occurrences.length) * 100) : 0;

  return (
    <div className="p-4 space-y-6 pb-24 overflow-y-auto h-full">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total</p>
          <p className="text-2xl font-bold text-slate-800">{occurrences.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">SLA Cumprido</p>
          <p className="text-2xl font-bold text-emerald-600">{slaPerformance}%</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Ocorrências por Status</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Volume por Categoria</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={100} fontSize={12} />
              <Tooltip cursor={{fill: 'transparent'}} />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
