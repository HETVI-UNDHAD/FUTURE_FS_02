import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getLeads, deleteLead } from '../services/crmService';
import toast from 'react-hot-toast';
import { MdAdd, MdSearch, MdEdit, MdDelete, MdVisibility, MdFilterList } from 'react-icons/md';
import './Leads.css';

const STATUS_COLORS = {
  New: '#3b82f6', Contacted: '#f59e0b', Qualified: '#8b5cf6', Converted: '#10b981', Lost: '#ef4444',
};

const STATUSES = ['', 'New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const SOURCES  = ['', 'Website', 'Referral', 'Social Media', 'Email Campaign', 'Cold Call', 'Event', 'Other'];

const Leads = () => {
  const navigate = useNavigate();
  const [leads, setLeads]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]     = useState(1);
  const [filters, setFilters] = useState({ search: '', status: '', source: '', sort: '-createdAt' });
  const [deleting, setDeleting] = useState(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getLeads({ ...filters, page, limit: 10 });
      setLeads(data.leads);
      setTotal(data.total);
    } catch {
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await deleteLead(id);
      toast.success('Lead deleted');
      fetchLeads();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  const totalPages = Math.ceil(total / 10);

  return (
    <div className="leads-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Leads</h2>
          <p className="page-subtitle">{total} total leads</p>
        </div>
        <Link to="/leads/new" className="btn-primary"><MdAdd /> Add Lead</Link>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <MdSearch className="search-icon" />
          <input
            placeholder="Search name, email, company..."
            value={filters.search}
            onChange={(e) => { setFilters({ ...filters, search: e.target.value }); setPage(1); }}
          />
        </div>
        <div className="filter-group">
          <MdFilterList />
          <select value={filters.status} onChange={(e) => { setFilters({ ...filters, status: e.target.value }); setPage(1); }}>
            {STATUSES.map((s) => <option key={s} value={s}>{s || 'All Status'}</option>)}
          </select>
          <select value={filters.source} onChange={(e) => { setFilters({ ...filters, source: e.target.value }); setPage(1); }}>
            {SOURCES.map((s) => <option key={s} value={s}>{s || 'All Sources'}</option>)}
          </select>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="-createdAt">Newest First</option>
            <option value="createdAt">Oldest First</option>
            <option value="name">Name A-Z</option>
            <option value="-name">Name Z-A</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card table-card">
        {loading ? (
          <div className="spinner-center"><div className="spinner" /></div>
        ) : leads.length === 0 ? (
          <div className="empty-state">
            <p>No leads found.</p>
            <Link to="/leads/new" className="btn-primary">Add your first lead</Link>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>Lead</th><th>Phone</th><th>Company</th><th>Source</th><th>Status</th><th>Date</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead._id}>
                      <td>
                        <span className="lead-name">{lead.name}</span>
                        <span className="lead-email-sm">{lead.email}</span>
                      </td>
                      <td>{lead.phone || '—'}</td>
                      <td>{lead.company || '—'}</td>
                      <td><span className="source-tag">{lead.source}</span></td>
                      <td>
                        <span className="badge" style={{ background: STATUS_COLORS[lead.status] + '20', color: STATUS_COLORS[lead.status] }}>
                          {lead.status}
                        </span>
                      </td>
                      <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-btns">
                          <button className="icon-btn view" onClick={() => navigate(`/leads/${lead._id}`)} title="View"><MdVisibility /></button>
                          <button className="icon-btn edit" onClick={() => navigate(`/leads/${lead._id}/edit`)} title="Edit"><MdEdit /></button>
                          <button className="icon-btn delete" onClick={() => handleDelete(lead._id)} disabled={deleting === lead._id} title="Delete"><MdDelete /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span>Page {page} of {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Leads;
