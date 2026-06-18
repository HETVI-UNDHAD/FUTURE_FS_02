import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getLeadById, deleteLead, createNote, updateNote, deleteNote } from '../services/crmService';
import toast from 'react-hot-toast';
import { MdArrowBack, MdEdit, MdDelete, MdAdd, MdSave, MdClose, MdBusiness, MdEmail, MdPhone, MdSource } from 'react-icons/md';
import './LeadDetail.css';

const STATUS_COLORS = {
  New: '#3b82f6', Contacted: '#f59e0b', Qualified: '#8b5cf6', Converted: '#10b981', Lost: '#ef4444',
};

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead]   = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [editNote, setEditNote] = useState(null); // { id, text }
  const [saving, setSaving] = useState(false);

  const fetchLead = async () => {
    try {
      const { data } = await getLeadById(id);
      setLead(data.lead);
      setNotes(data.notes);
    } catch {
      toast.error('Failed to load lead');
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLead(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this lead permanently?')) return;
    await deleteLead(id);
    toast.success('Lead deleted');
    navigate('/leads');
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSaving(true);
    try {
      const { data } = await createNote({ leadId: id, note: newNote });
      setNotes([data.note, ...notes]);
      setNewNote('');
      toast.success('Note added');
    } catch { toast.error('Failed to add note'); }
    finally { setSaving(false); }
  };

  const handleUpdateNote = async (noteId) => {
    if (!editNote.text.trim()) return;
    try {
      const { data } = await updateNote(noteId, { note: editNote.text });
      setNotes(notes.map((n) => (n._id === noteId ? data.note : n)));
      setEditNote(null);
      toast.success('Note updated');
    } catch { toast.error('Failed to update note'); }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await deleteNote(noteId);
      setNotes(notes.filter((n) => n._id !== noteId));
      toast.success('Note deleted');
    } catch { toast.error('Failed to delete note'); }
  };

  if (loading) return <div className="spinner-center"><div className="spinner" /></div>;
  if (!lead)   return null;

  return (
    <div className="lead-detail-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/leads')}><MdArrowBack /> Leads</button>
        <div className="header-actions">
          <Link to={`/leads/${id}/edit`} className="btn-secondary"><MdEdit /> Edit</Link>
          <button className="btn-danger" onClick={handleDelete}><MdDelete /> Delete</button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Lead Info */}
        <div className="card lead-info-card">
          <div className="lead-hero">
            <div className="lead-avatar">{lead.name[0].toUpperCase()}</div>
            <div>
              <h2 className="lead-full-name">{lead.name}</h2>
              <span className="badge" style={{ background: STATUS_COLORS[lead.status] + '20', color: STATUS_COLORS[lead.status] }}>
                {lead.status}
              </span>
            </div>
          </div>

          <div className="info-rows">
            <div className="info-row"><MdEmail /><span>{lead.email}</span></div>
            {lead.phone   && <div className="info-row"><MdPhone /><span>{lead.phone}</span></div>}
            {lead.company && <div className="info-row"><MdBusiness /><span>{lead.company}</span></div>}
            <div className="info-row"><MdSource /><span>{lead.source}</span></div>
          </div>

          {lead.notes && (
            <div className="lead-notes-box">
              <p className="notes-label">Lead Notes</p>
              <p className="notes-text">{lead.notes}</p>
            </div>
          )}

          <div className="lead-meta">
            <span>Created: {new Date(lead.createdAt).toLocaleDateString()}</span>
            <span>Updated: {new Date(lead.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="detail-right">
          {/* Status Timeline */}
          {lead.statusHistory?.length > 0 && (
            <div className="card timeline-card">
              <h3 className="card-title">Status Timeline</h3>
              <div className="timeline">
                {lead.statusHistory.map((h, i) => (
                  <div className="timeline-item" key={i}>
                    <div className="timeline-dot" style={{ background: STATUS_COLORS[h.status] }} />
                    <div className="timeline-content">
                      <span className="tl-status" style={{ color: STATUS_COLORS[h.status] }}>{h.status}</span>
                      <span className="tl-date">{new Date(h.changedAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="card notes-card">
            <h3 className="card-title">Follow-up Notes ({notes.length})</h3>

            <form onSubmit={handleAddNote} className="add-note-form">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a follow-up note..."
                rows={3}
              />
              <button type="submit" className="btn-primary" disabled={saving || !newNote.trim()}>
                <MdAdd /> {saving ? 'Adding...' : 'Add Note'}
              </button>
            </form>

            <div className="notes-list">
              {notes.length === 0 && <p className="empty-msg">No notes yet. Add your first follow-up note above.</p>}
              {notes.map((n) => (
                <div className="note-item" key={n._id}>
                  {editNote?.id === n._id ? (
                    <div className="note-edit">
                      <textarea value={editNote.text} onChange={(e) => setEditNote({ ...editNote, text: e.target.value })} rows={3} />
                      <div className="note-edit-actions">
                        <button className="btn-primary btn-sm" onClick={() => handleUpdateNote(n._id)}><MdSave /> Save</button>
                        <button className="btn-secondary btn-sm" onClick={() => setEditNote(null)}><MdClose /> Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="note-text">{n.note}</p>
                      <div className="note-footer">
                        <span className="note-date">{new Date(n.createdAt).toLocaleString()}</span>
                        <div className="note-actions">
                          <button className="icon-btn edit" onClick={() => setEditNote({ id: n._id, text: n.note })}><MdEdit /></button>
                          <button className="icon-btn delete" onClick={() => handleDeleteNote(n._id)}><MdDelete /></button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetail;
