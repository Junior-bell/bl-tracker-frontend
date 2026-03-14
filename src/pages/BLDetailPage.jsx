import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axiosInstance from '../api/axiosInstance'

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

const VALID_TRANSITIONS = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['UNDER_CUSTOMS_REVIEW', 'REJECTED'],
  UNDER_CUSTOMS_REVIEW: ['CUSTOMS_CLEARED', 'ON_HOLD', 'REJECTED'],
  ON_HOLD: ['RELEASED_FROM_HOLD', 'REJECTED'],
  RELEASED_FROM_HOLD: ['UNDER_CUSTOMS_REVIEW', 'CUSTOMS_CLEARED'],
  CUSTOMS_CLEARED: ['IN_TRANSIT'],
  IN_TRANSIT: ['DELIVERED'],
  DELIVERED: [],
  REJECTED: []
}

export default function BLDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [bl, setBl] = useState(null)
  const [audit, setAudit] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updateError, setUpdateError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState('')
  const [remarks, setRemarks] = useState('')

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [blRes, auditRes] = await Promise.all([
        axiosInstance.get(`/bl/${id}`),
        axiosInstance.get(`/bl/${id}/audit`)
      ])
      setBl(blRes.data)
      setAudit(auditRes.data)
      setSelectedStatus('')
      setRemarks('')
    } catch (err) {
      setError('Failed to load BL record.')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault()
    if (!selectedStatus) return
    setUpdateError('')
    setUpdating(true)

    try {
      await axiosInstance.patch(`/bl/${id}/status`, {
        status: selectedStatus,
        changedBy: 'admin',
        remarks: remarks
      })
      fetchData()
    } catch (err) {
      setUpdateError(err.response?.data?.message || 'Failed to update status.')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) return <div style={styles.center}>Loading...</div>
  if (error) return <div style={styles.center}>{error}</div>
  if (!bl) return null

  const allowedTransitions = VALID_TRANSITIONS[bl.currentStatus] || []
  const isTerminal = allowedTransitions.length === 0

  return (
    <div style={styles.page}>

      <div style={styles.navbar}>
        <div style={styles.navLeft}>
          <button style={styles.backBtn} onClick={() => navigate('/bl')}>
            ← Back
          </button>
          <h2 style={styles.navTitle}>BL Tracker</h2>
        </div>
      </div>

      <div style={styles.container}>

        <div style={styles.topRow}>
          <div>
            <h1 style={styles.blNumber}>{bl.blNumber}</h1>
            <span style={{
              ...styles.badge,
              backgroundColor: STATUS_COLORS[bl.currentStatus] + '20',
              color: STATUS_COLORS[bl.currentStatus],
              border: `1px solid ${STATUS_COLORS[bl.currentStatus]}40`
            }}>
              {bl.currentStatus.replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        <div style={styles.grid}>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Shipment Details</h3>
            <div style={styles.detailGrid}>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Shipper</span>
                <span style={styles.detailValue}>{bl.shipperName}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Consignee</span>
                <span style={styles.detailValue}>{bl.consigneeName}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Port of Loading</span>
                <span style={styles.detailValue}>{bl.portOfLoading}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Port of Discharge</span>
                <span style={styles.detailValue}>{bl.portOfDischarge}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Created At</span>
                <span style={styles.detailValue}>
                  {new Date(bl.createdAt).toLocaleString()}
                </span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Last Updated</span>
                <span style={styles.detailValue}>
                  {new Date(bl.updatedAt).toLocaleString()}
                </span>
              </div>
              {bl.holdReason && (
                <div style={{ ...styles.detailItem, gridColumn: '1 / -1' }}>
                  <span style={styles.detailLabel}>Hold Reason</span>
                  <span style={{ ...styles.detailValue, color: '#e53e3e' }}>
                    {bl.holdReason}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Update Status</h3>
            {isTerminal ? (
              <div style={styles.terminalMsg}>
                <p>This BL has reached a terminal state:</p>
                <strong style={{ color: STATUS_COLORS[bl.currentStatus] }}>
                  {bl.currentStatus.replace(/_/g, ' ')}
                </strong>
                <p style={{ fontSize: '13px', color: '#888', marginTop: '8px' }}>
                  No further status changes are allowed.
                </p>
              </div>
            ) : (
              <form onSubmit={handleStatusUpdate} style={styles.updateForm}>
                <div style={styles.field}>
                  <label style={styles.label}>New Status</label>
                  <select
                    style={styles.select}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    required
                  >
                    <option value="">-- Select next status --</option>
                    {allowedTransitions.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    Remarks {selectedStatus === 'ON_HOLD' && (
                      <span style={{ color: '#e53e3e' }}>* required for hold</span>
                    )}
                  </label>
                  <textarea
                    style={styles.textarea}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add remarks or reason..."
                    rows={3}
                  />
                </div>

                {updateError && <p style={styles.error}>{updateError}</p>}

                <button
                  style={styles.updateBtn}
                  type="submit"
                  disabled={updating || !selectedStatus}
                >
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Status History</h3>
          {audit.length === 0 ? (
            <p style={{ color: '#888', fontSize: '14px' }}>No status changes yet.</p>
          ) : (
            <div style={styles.timeline}>
              {audit.map((entry, index) => (
                <div key={entry.id} style={styles.timelineItem}>
                  <div style={styles.timelineDot} />
                  {index < audit.length - 1 && <div style={styles.timelineLine} />}
                  <div style={styles.timelineContent}>
                    <div style={styles.timelineHeader}>
                      <span style={styles.timelineTransition}>
                        {entry.fromStatus
                          ? entry.fromStatus.replace(/_/g, ' ') + ' → '
                          : 'Created → '}
                        <strong>{entry.toStatus.replace(/_/g, ' ')}</strong>
                      </span>
                      <span style={styles.timelineTime}>
                        {new Date(entry.changedAt).toLocaleString()}
                      </span>
                    </div>
                    <div style={styles.timelineMeta}>
                      {entry.changedBy && (
                        <span style={styles.timelineBy}>by {entry.changedBy}</span>
                      )}
                      {entry.remarks && (
                        <span style={styles.timelineRemarks}>"{entry.remarks}"</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
  center: { textAlign: 'center', padding: '60px', fontSize: '16px', color: '#666' },
  navbar: {
    backgroundColor: '#1a365d',
    padding: '14px 32px',
    display: 'flex',
    alignItems: 'center'
  },
  navLeft: { display: 'flex', alignItems: 'center', gap: '16px' },
  navTitle: { color: '#fff', fontSize: '20px', fontWeight: '700' },
  backBtn: {
    padding: '6px 14px',
    backgroundColor: 'transparent',
    color: '#bee3f8',
    border: '1px solid #4a90d9',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px'
  },
  container: { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' },
  topRow: { marginBottom: '24px' },
  blNumber: { fontSize: '28px', fontWeight: '700', color: '#1a1a2e', marginBottom: '8px' },
  badge: {
    display: 'inline-block',
    padding: '5px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '20px'
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '10px',
    padding: '24px',
    boxShadow: '0 1px 8px rgba(0,0,0,0.08)'
  },
  cardTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '16px',
    paddingBottom: '10px',
    borderBottom: '1px solid #f0f0f0'
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px'
  },
  detailItem: { display: 'flex', flexDirection: 'column', gap: '4px' },
  detailLabel: { fontSize: '12px', color: '#888', fontWeight: '500', textTransform: 'uppercase' },
  detailValue: { fontSize: '15px', color: '#2d3748', fontWeight: '500' },
  updateForm: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: '#444' },
  select: {
    padding: '9px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#fff'
  },
  textarea: {
    padding: '9px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical'
  },
  error: {
    color: '#e53e3e',
    backgroundColor: '#fff5f5',
    padding: '10px',
    borderRadius: '6px',
    fontSize: '14px'
  },
  updateBtn: {
    padding: '10px 24px',
    backgroundColor: '#2b6cb0',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    alignSelf: 'flex-start'
  },
  terminalMsg: {
    padding: '20px',
    backgroundColor: '#f7fafc',
    borderRadius: '8px',
    textAlign: 'center',
    color: '#444',
    fontSize: '14px',
    lineHeight: '1.8'
  },
  timeline: { display: 'flex', flexDirection: 'column', gap: '0' },
  timelineItem: { display: 'flex', gap: '16px', position: 'relative', paddingBottom: '20px' },
  timelineDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#2b6cb0',
    marginTop: '4px',
    flexShrink: 0
  },
  timelineLine: {
    position: 'absolute',
    left: '5px',
    top: '16px',
    bottom: '0',
    width: '2px',
    backgroundColor: '#e2e8f0'
  },
  timelineContent: { flex: 1 },
  timelineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px'
  },
  timelineTransition: { fontSize: '14px', color: '#2d3748' },
  timelineTime: { fontSize: '12px', color: '#888', whiteSpace: 'nowrap' },
  timelineMeta: { display: 'flex', gap: '12px', marginTop: '4px', flexWrap: 'wrap' },
  timelineBy: { fontSize: '12px', color: '#666' },
  timelineRemarks: { fontSize: '12px', color: '#888', fontStyle: 'italic' }
}