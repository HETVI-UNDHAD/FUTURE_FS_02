import { useEffect, useState } from 'react';
import { getDashboardStats } from '../services/crmService';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, LineChart, Line,
} from 'recharts';
import './Analytics.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const STATUS_COLORS = { New:'#3b82f6', Contacted:'#f59e0b', Qualified:'#8b5cf6', Converted:'#10b981', Lost:'#ef4444' };
const SOURCE_COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316'];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-center"><div className="spinner" /></div>;

  const { stats, sourceStats, monthlyGrowth } = data;

  const statusData = [
    { name: 'New',       value: stats.newLeads  },
    { name: 'Contacted', value: stats.contacted },
    { name: 'Qualified', value: stats.qualified },
    { name: 'Converted', value: stats.converted },
    { name: 'Lost',      value: stats.lost      },
  ].filter((d) => d.value > 0);

  const sourceData = sourceStats.map((s) => ({ name: s._id || 'Other', value: s.count }));

  const monthData = monthlyGrowth.map((m) => ({
    name: `${MONTHS[m._id.month - 1]} ${m._id.year}`,
    leads: m.count,
  }));

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Analytics</h2>
          <p className="page-subtitle">Visual insights into your lead pipeline</p>
        </div>
      </div>

      <div className="analytics-summary">
        {[
          { label: 'Total Leads',    value: stats.total,     color: '#3b82f6' },
          { label: 'Converted',      value: stats.converted, color: '#10b981' },
          { label: 'Conversion Rate',value: stats.total ? `${((stats.converted / stats.total) * 100).toFixed(1)}%` : '0%', color: '#8b5cf6' },
          { label: 'Active Leads',   value: stats.newLeads + stats.contacted + stats.qualified, color: '#f59e0b' },
        ].map((s) => (
          <div className="summary-card" key={s.label} style={{ borderTopColor: s.color }}>
            <p className="summary-label">{s.label}</p>
            <h3 className="summary-value" style={{ color: s.color }}>{s.value}</h3>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        {/* Lead Status Pie */}
        <div className="card chart-card">
          <h3 className="chart-title">Lead Status Distribution</h3>
          {statusData.length === 0 ? (
            <p className="empty-msg">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Lead Sources Bar */}
        <div className="card chart-card">
          <h3 className="chart-title">Lead Sources</h3>
          {sourceData.length === 0 ? (
            <p className="empty-msg">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={sourceData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" name="Leads" radius={[6, 6, 0, 0]}>
                  {sourceData.map((_, i) => <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly Growth Line */}
        <div className="card chart-card chart-full">
          <h3 className="chart-title">Monthly Lead Growth</h3>
          {monthData.length === 0 ? (
            <p className="empty-msg">No data yet. Start adding leads to see growth trends.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthData} margin={{ top: 0, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} activeDot={{ r: 7 }} name="Leads" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status Breakdown Bar */}
        <div className="card chart-card chart-full">
          <h3 className="chart-title">Status Breakdown</h3>
          {statusData.length === 0 ? (
            <p className="empty-msg">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={statusData} margin={{ top: 0, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" name="Count" radius={[8, 8, 0, 0]}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
