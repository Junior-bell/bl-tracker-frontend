import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../api/axiosInstance'
import { clearAuth, getUsername } from '../utils/auth'

const STATUS_COLORS = {
  DRAFT: '#718096',
  SUBMITTED: '#3182ce',
  UNDER_CUSTOMS_REVIEW: '#d69e2e',
  CUSTOMS_CLEARED: '#38a169',
  ON_HOLD: '#e53e3e',
  RELEASED_FROM_HOLD: '#805ad5',
  IN_TRANSIT: '#dd6b20',
  DELIVERED: '#2f855a',
  REJECTED: '#c53030'
}

export default function BLListPage() {
  const [bls, setBls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    blNumber: '',
    shipperName: '',
    consigneeName: '',
    portOfLoading: '',
    portOfDischarge: ''
  })
  const navigate = useNavigate()

  useEffect(() => {
    fetchBLs()
  }, [])

  const fetchBLs = async () => {
    try {
      setLoading(true)
      const res = await axiosInstance.get('/bl')
      setBls(res.data)
    } catch (err) {
      setError('Failed to load BL records.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await axiosInstance.post('/bl', form)
      setForm({
        blNumber: '',
        shipperName: '',
        consigneeName: '',
        portOfLoading: '',
        portOfDischarge: ''
      })
      setShowForm(false)
      fetchBLs()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create BL.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  return (
    <div style={styles.page}>

      <div style={styles.navbar}>
        <h2 style={styles.navTitle}>BL Tracker</h2>
        <div style={styles.navRight}>
          <span style={styles.navUser}>Logged in as <strong>{getUsername()}</strong></span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Shipment Records</h1>
          <button style={styles.createBtn} onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New BL'}
          </button>
        </div>

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Create New BL</h3>
            <form onSubmit={handleCreate} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>BL Number</label>
                  <input
                    style={styles.input}
                    value={form.blNumber}
                    onChange={(e) => setForm({ ...form, blNumber: e.target.value })}
                    placeholder="e.g. BL-2025-001"
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Shipper Name</label>
                  <input
                    style={styles.input}
                    value={form.shipperName}
                    onChange={(e) => setForm({ ...form, shipperName: e.target.value })}
                    placeholder="e.g. Tata Steel Ltd"
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Consignee Name</label>
                  <input
                    style={styles.input}
                    value={form.consigneeName}
                    onChange={(e) => setForm({ ...form, consigneeName: e.target.value })}
                    placeholder="e.g. ABC Imports GmbH"
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Port of Loading</label>
                  <input
                    style={styles.input}
                    value={form.portOfLoading}
                    onChange={(e) => setForm({ ...form, portOfLoading: e.target.value })}
                    placeholder="e.g. INNSA"
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Port of Discharge</label>
                  <input
                    style={styles.input}
                    value={form.portOfDischarge}
                    onChange={(e) => setForm({ ...form, portOfDischarge: e.target.value })}
                    placeholder="e.g. DEHAM"
                    required
                  />
                </div>
              </div>
              <button style={styles.submitBtn} type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create BL'}
              </button>
            </form>
          </div>
        )}

        {error && <p style={styles.error}>{error}</p>}

        {loading ? (
          <p style={styles.loading}>Loading records...</p>
        ) : bls.length === 0 ? (
          <div style={styles.empty}>
            <p>No BL records found.</p>
            <p style={{ fontSize: '14px', color: '#888', marginTop: '8px' }}>
              Click "+ New BL" to create your first record.
            </p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>BL Number</th>
                  <th style={styles.th}>Shipper</th>
                  <th style={styles.th}>Consignee</th>
                  <th style={styles.th}>Route</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {bls.map((bl) => (
                  <tr key={bl.id} style={styles.tr}>
                    <td style={styles.td}><strong>{bl.blNumber}</strong></td>
                    <td style={styles.td}>{bl.shipperName}</td>
                    <td style={styles.td}>{bl.consigneeName}</td>
                    <td style={styles.td}>{bl.portOfLoading} → {bl.portOfDischarge}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: STATUS_COLORS[bl.currentStatus] + '20',
                        color: STATUS_COLORS[bl.currentStatus],
                        border: `1px solid ${STATUS_COLORS[bl.currentStatus]}40`
                      }}>
                        {bl.currentStatus.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button
                        style={styles.viewBtn}
                        onClick={() => navigate(`/bl/${bl.id}`)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
  navbar: {
    backgroundColor: '#1a365d',
    padding: '14px 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  navTitle: { color: '#fff', fontSize: '20px', fontWeight: '700' },
  navRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  navUser: { color: '#bee3f8', fontSize: '14px' },
  logoutBtn: {
    padding: '6px 14px',
    backgroundColor: 'transparent',
    color: '#bee3f8',
    border: '1px solid #4a90d9',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px'
  },
  container: { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  title: { fontSize: '24px', fontWeight: '700', color: '#1a1a2e' },
  createBtn: {
    padding: '10px 20px',
    backgroundColor: '#2b6cb0',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: '10px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 1px 8px rgba(0,0,0,0.08)'
  },
  formTitle: { fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1a1a2e' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px'
  },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: '#444' },
  input: {
    padding: '9px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none'
  },
  submitBtn: {
    alignSelf: 'flex-start',
    padding: '10px 24px',
    backgroundColor: '#276749',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  },
  error: {
    color: '#e53e3e',
    backgroundColor: '#fff5f5',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px'
  },
  loading: { textAlign: 'center', color: '#666', padding: '40px' },
  empty: {
    textAlign: 'center',
    padding: '60px',
    backgroundColor: '#fff',
    borderRadius: '10px',
    color: '#444'
  },
  tableWrapper: {
    backgroundColor: '#fff',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 1px 8px rgba(0,0,0,0.08)'
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#ebf4ff' },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: '13px',
    fontWeight: '600',
    color: '#2c5282',
    borderBottom: '1px solid #e2e8f0'
  },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#2d3748' },
  badge: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600'
  },
  viewBtn: {
    padding: '6px 14px',
    backgroundColor: '#ebf4ff',
    color: '#2b6cb0',
    border: '1px solid #bee3f8',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500'
  }
}