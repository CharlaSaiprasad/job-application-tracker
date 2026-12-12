import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api';

const EMPTY_FORM = {
  company: '',
  role: '',
  location: '',
  status: 'Applied',
  applied_date: new Date().toISOString().split('T')[0],
  notes: ''
};

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, applied: 0, interview: 0, offer: 0, rejected: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());

      const [appsRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/applications?${params.toString()}`),
        fetch(`${API_URL}/stats`)
      ]);
      const appsData = await appsRes.json();
      const statsData = await statsRes.json();
      setApplications(appsData);
      setStats(statsData);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingId ? `${API_URL}/applications/${editingId}` : `${API_URL}/applications`;
    const method = editingId ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    setFormData(EMPTY_FORM);
    setEditingId(null);
    fetchApplications();
  };

  const handleEdit = (item) => {
    setFormData({
      company: item.company,
      role: item.role,
      location: item.location,
      status: item.status,
      applied_date: item.applied_date,
      notes: item.notes || ''
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/applications/${id}`, { method: 'DELETE' });
    fetchApplications();
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Job Application & Interview Tracker</h1>
        <p>Full-Stack React + Node.js + SQLite Project</p>
      </header>

      <section className="stats-grid">
        <div className="stat-card"><span>Total</span><strong>{stats.total || 0}</strong></div>
        <div className="stat-card applied"><span>Applied</span><strong>{stats.applied || 0}</strong></div>
        <div className="stat-card interview"><span>Interview</span><strong>{stats.interview || 0}</strong></div>
        <div className="stat-card offer"><span>Offer</span><strong>{stats.offer || 0}</strong></div>
        <div className="stat-card rejected"><span>Rejected</span><strong>{stats.rejected || 0}</strong></div>
      </section>

      <section className="card form-card">
        <h2>{editingId ? 'Edit Application' : 'Add New Application'}</h2>
        <form onSubmit={handleSubmit} className="app-form">
          <input
            type="text"
            placeholder="Company Name (e.g. Infosys)"
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Job Role (e.g. Full Stack Developer)"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Location (e.g. Hyderabad)"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          />
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input
            type="date"
            value={formData.applied_date}
            onChange={(e) => setFormData({ ...formData, applied_date: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Notes (optional)"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Application' : 'Add Application'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => { setEditingId(null); setFormData(EMPTY_FORM); }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Search by company or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="filter-tabs">
            {['All', 'Applied', 'Interview', 'Offer', 'Rejected'].map((st) => (
              <button
                key={st}
                className={statusFilter === st ? 'tab active' : 'tab'}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="empty-text">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="empty-text">No applications found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.company}</strong></td>
                    <td>{item.role}</td>
                    <td>{item.location}</td>
                    <td><span className={`badge ${item.status.toLowerCase()}`}>{item.status}</span></td>
                    <td>{item.applied_date}</td>
                    <td>{item.notes || '-'}</td>
                    <td>
                      <button className="btn-sm" onClick={() => handleEdit(item)}>Edit</button>
                      <button className="btn-sm danger" onClick={() => handleDelete(item.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
