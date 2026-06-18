import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createLead, getLeadById, updateLead } from '../services/crmService';
import toast from 'react-hot-toast';
import { MdArrowBack, MdSave } from 'react-icons/md';
import './LeadForm.css';

const STATUSES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const SOURCES  = ['Website', 'Referral', 'Social Media', 'Email Campaign', 'Cold Call', 'Event', 'Other'];

const empty = { name: '', email: '', phone: '', company: '', source: 'Website', status: 'New', notes: '' };

const LeadForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    getLeadById(id)
      .then(({ data }) => {
        const { name, email, phone, company, source, status, notes } = data.lead;
        setForm({ name, email, phone: phone || '', company: company || '', source, status, notes: notes || '' });
      })
      .catch(() => toast.error('Failed to load lead'))
      .finally(() => setFetching(false));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateLead(id, form);
        toast.success('Lead updated successfully!');
        navigate(`/leads/${id}`);
      } else {
        const { data } = await createLead(form);
        toast.success('Lead created successfully!');
        navigate(`/leads/${data.lead._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="spinner-center"><div className="spinner" /></div>;

  return (
    <div className="lead-form-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate(-1)}><MdArrowBack /> Back</button>
        <div>
          <h2 className="page-title">{isEdit ? 'Edit Lead' : 'Add New Lead'}</h2>
          <p className="page-subtitle">{isEdit ? 'Update lead information' : 'Fill in the details below'}</p>
        </div>
      </div>

      <div className="card form-card">
        <form onSubmit={handleSubmit} className="lead-form">
          <div className="form-section">
            <h3 className="section-title">Personal Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name <span className="required">*</span></label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
              </div>
              <div className="form-group">
                <label>Email Address <span className="required">*</span></label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@example.com" required />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" />
              </div>
              <div className="form-group">
                <label>Company Name</label>
                <input name="company" value={form.company} onChange={handleChange} placeholder="Acme Corp" />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">Lead Details</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Lead Source</label>
                <select name="source" value={form.source} onChange={handleChange}>
                  {SOURCES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group full-width">
              <label>Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Additional notes about this lead..." rows={4} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              <MdSave /> {loading ? 'Saving...' : isEdit ? 'Update Lead' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadForm;
