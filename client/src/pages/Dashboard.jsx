import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/crmService';
import { MdPeople, MdFiberNew, MdPhone, MdCheckCircle, MdTrendingUp, MdAdd } from 'react-icons/md';
import './Dashboard.css';

const StatCard = ({ icon, label, value, color }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <p className="stat-label">{label}</p>
      <h3 className="stat-value">{value}</h3>
    </div>
  </div>
);

const statusColors = {
  New: '#3b82f6',
  Contacted: '#f59e0b',
  Qualified: '#8b5cf6',
  Converted: '#10b981',
  Lost: '#ef4444',
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-center"><div className="spinner" /></div>;

  const { stats, recentLeads } = data;

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">Overview of your lead pipeline</p>
        </div>
        <Link to="/leads/new" className="btn-primary">
          <MdAdd /> Add Lead
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard icon={<MdPeople />} label="Total Leads" value={stats.total} color="blue" />
        <StatCard icon={<MdFiberNew />} label="New Leads" value={stats.newLeads} color="indigo" />
        <StatCard icon={<MdPhone />} label="Contacted" value={stats.contacted} color="amber" />
        <StatCard icon={<MdCheckCircle />} label="Converted" value={stats.converted} color="green" />
        <StatCard icon={<MdTrendingUp />} label="Qualified" value={stats.qualified} color="purple" />
      </div>

      <div className="dashboard-bottom">
        <div className="card recent-card">
          <div className="card-header">
            <h3>Recent Leads</h3>
            <Link to="/leads" className="view-all">View All</Link>
          </div>
          {recentLeads.length === 0 ? (
            <p className="empty-msg">No leads yet. <Link to="/leads/new">Add your first lead</Link></p>
          ) : (
            <table className="mini-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Source</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLeads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <Link to={`/leads/${lead._id}`} className="lead-link">{lead.name}</Link>
                      <span className="lead-email">{lead.email}</span>
                    </td>
                    <td>{lead.company || '—'}</td>
                    <td>{lead.source}</td>
                    <td>
                      <span className="badge" style={{ background: statusColors[lead.status] + '20', color: statusColors[lead.status] }}>
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card pipeline-card">
          <div className="card-header"><h3>Pipeline Overview</h3></div>
          <div className="pipeline-bars">
            {[
              { label: 'New', value: stats.newLeads, color: '#3b82f6' },
              { label: 'Contacted', value: stats.contacted, color: '#f59e0b' },
              { label: 'Qualified', value: stats.qualified, color: '#8b5cf6' },
              { label: 'Converted', value: stats.converted, color: '#10b981' },
              { label: 'Lost', value: stats.lost, color: '#ef4444' },
            ].map((item) => (
              <div className="pipeline-row" key={item.label}>
                <span className="pipeline-label">{item.label}</span>
                <div className="pipeline-track">
                  <div
                    className="pipeline-fill"
                    style={{
                      width: stats.total ? `${(item.value / stats.total) * 100}%` : '0%',
                      background: item.color,
                    }}
                  />
                </div>
                <span className="pipeline-count">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
