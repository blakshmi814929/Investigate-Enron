
import { useEffect, useMemo, useState } from 'react'
import { getInvestigations } from '../services/api'
import '../App.css'

function InvestigationFindings() {
  const [anomalies, setAnomalies] = useState([])
  const [nlpInsights, setNlpInsights] = useState([])
  const [network, setNetwork] = useState({})
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadFindings() {
      try {
        setLoading(true)
        setError('')

        const result = await getInvestigations()

        if (result.status !== 'success') {
          throw new Error(result.message || 'Unable to load investigation data.')
        }

        const data = result.data || {}

        if (
          !Array.isArray(data.anomalies) ||
          !Array.isArray(data.nlp_insights)
        ) {
          throw new Error('Investigation data has an unexpected format.')
        }

        if (active) {
          setAnomalies(data.anomalies)
          setNlpInsights(data.nlp_insights)
          setNetwork(data.network_analysis || {})
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to fetch investigation data.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadFindings()

    return () => {
      active = false
    }
  }, [])

  const records = useMemo(() => {
    const mlRecords = anomalies.map((item, index) => ({
      id: `ML-${index + 1}`,
      type: 'ML Anomaly',
      title: item.employee || 'Employee unavailable',
      source: 'Machine Learning',
      classification: item.anomaly_status || 'Not classified',
      summary: `The machine learning model analysed ${item.total_emails ?? 'unavailable'} emails for this employee.`,
      details: item,
    }))

    const nlpRecords = nlpInsights.map((item, index) => ({
      id: `NLP-${index + 1}`,
      type: 'NLP Intelligence',
      title: item.subject || 'Subject unavailable',
      source: item.sender || 'Sender unavailable',
      classification: item.risk_level || 'Not classified',
      summary: item.summary || item.investigation_reason || 'No summary provided.',
      details: item,
    }))

    return [...mlRecords, ...nlpRecords]
  }, [anomalies, nlpInsights])

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase()

    return records.filter((record) => {
      const searchable = [
        record.id,
        record.type,
        record.title,
        record.source,
        record.classification,
        record.summary,
      ].join(' ').toLowerCase()

      const matchesSearch = searchable.includes(query)
      const matchesCategory =
        category === 'All' || record.type === category

      return matchesSearch && matchesCategory
    })
  }, [records, search, category])

  const selectedRecord =
    records.find((record) => record.id === selectedId) || null

  const anomalyCount = anomalies.filter(
    (item) => item.anomaly_status === 'Anomaly'
  ).length

  const normalCount = anomalies.filter(
    (item) => item.anomaly_status === 'Normal'
  ).length

  function formatNumber(value) {
    return Number(value || 0).toLocaleString()
  }

  return (
    <div className="findings-page">
      <section className="findings-welcome">
        <span className="eyebrow">INVESTIGATION MANAGEMENT</span>
        <h1>Investigation Findings</h1>
        <p>
          Review evidence from machine learning, NLP and
          communication analysis.
        </p>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Evidence Records</span>
            <span className="stat-icon blue">▤</span>
          </div>
          <h2>{loading ? '—' : formatNumber(records.length)}</h2>
          <p>Actual ML and NLP records</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>ML Anomalies</span>
            <span className="stat-icon orange">!</span>
          </div>
          <h2>{loading ? '—' : formatNumber(anomalyCount)}</h2>
          <p>Classified as anomalies</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Normal ML Results</span>
            <span className="stat-icon green">✓</span>
          </div>
          <h2>{loading ? '—' : formatNumber(normalCount)}</h2>
          <p>Classified as normal</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>NLP Records</span>
            <span className="stat-icon purple">⌕</span>
          </div>
          <h2>{loading ? '—' : formatNumber(nlpInsights.length)}</h2>
          <p>Actual NLP intelligence records</p>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Network Nodes</span>
          </div>
          <h2>{loading ? '—' : formatNumber(network.total_nodes)}</h2>
          <p>From network analysis</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Network Connections</span>
          </div>
          <h2>{loading ? '—' : formatNumber(network.total_edges)}</h2>
          <p>From network analysis</p>
        </div>
      </section>

      {loading && (
        <div className="dashboard-panel">
          <h3>Loading investigation evidence...</h3>
        </div>
      )}

      {!loading && error && (
        <div className="dashboard-panel">
          <h3>Unable to load investigation evidence</h3>
          <p>{error}</p>
          <p>Check backend connectivity to view actual results.</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <section className="findings-layout">
            <div className="dashboard-panel findings-table-panel">
              <div className="dashboard-panel-heading">
                <div>
                  <h2>Investigation Evidence</h2>
                  <p>Search and examine actual model results.</p>
                </div>
                <span className="chart-period">Live API Data</span>
              </div>

              <input
                className="employee-search"
                placeholder="Search employee, email, subject or classification..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <div className="priority-filters">
                {['All', 'ML Anomaly', 'NLP Intelligence'].map((item) => (
                  <button
                    key={item}
                    className={`priority-filter ${
                      category === item ? 'selected' : ''
                    }`}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="employee-table-wrapper">
                <table className="employee-table">
                  <thead>
                    <tr>
                      <th>Record ID</th>
                      <th>Evidence</th>
                      <th>Source</th>
                      <th>Type</th>
                      <th>Classification</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.title}</td>
                        <td>{record.source}</td>
                        <td>{record.type}</td>
                        <td>{record.classification}</td>
                        <td>
                          <button
                            className="view-finding-button"
                            onClick={() => setSelectedId(record.id)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredRecords.length === 0 && (
                  <p className="no-results">
                    No matching evidence records found.
                  </p>
                )}
              </div>
            </div>

            <div className="dashboard-panel finding-details">
              <div className="dashboard-panel-heading">
                <div>
                  <h2>Evidence Details</h2>
                  <p>Selected model result</p>
                </div>
              </div>

              {selectedRecord ? (
                <>
                  <span className="finding-id">{selectedRecord.id}</span>

                  <h3>{selectedRecord.title}</h3>

                  <div className="finding-detail-row">
                    <span>Evidence Type</span>
                    <strong>{selectedRecord.type}</strong>
                  </div>

                  <div className="finding-detail-row">
                    <span>Source</span>
                    <strong>{selectedRecord.source}</strong>
                  </div>

                  <div className="finding-detail-row">
                    <span>Classification</span>
                    <strong>{selectedRecord.classification}</strong>
                  </div>

                  <h4>Evidence Summary</h4>
                  <p className="finding-evidence">
                    {selectedRecord.summary}
                  </p>

                  {selectedRecord.type === 'ML Anomaly' && (
                    <>
                      <div className="finding-detail-row">
                        <span>Total Emails</span>
                        <strong>
                          {formatNumber(selectedRecord.details.total_emails)}
                        </strong>
                      </div>

                      <div className="finding-detail-row">
                        <span>After-hours Emails</span>
                        <strong>
                          {formatNumber(selectedRecord.details.after_hours_emails)}
                        </strong>
                      </div>

                      <div className="finding-detail-row">
                        <span>Weekend Emails</span>
                        <strong>
                          {formatNumber(selectedRecord.details.weekend_emails)}
                        </strong>
                      </div>

                      <div className="finding-detail-row">
                        <span>Anomaly Score</span>
                        <strong>
                          {selectedRecord.details.anomaly_score ?? 'Not available'}
                        </strong>
                      </div>

                      <div className="finding-detail-row">
                        <span>External Email Percentage</span>
                        <strong>
                          {selectedRecord.details.external_email_percentage ?? 'Not available'}
                        </strong>
                      </div>
                    </>
                  )}

                  {selectedRecord.type === 'NLP Intelligence' && (
                    <>
                      <div className="finding-detail-row">
                        <span>Risk Level</span>
                        <strong>
                          {selectedRecord.details.risk_level || 'Not available'}
                        </strong>
                      </div>

                      <div className="finding-detail-row">
                        <span>Detected Topic</span>
                        <strong>
                          {selectedRecord.details.detected_topic || 'Not available'}
                        </strong>
                      </div>

                      <div className="finding-detail-row">
                        <span>Relevance Score</span>
                        <strong>
                          {selectedRecord.details.relevance_score ?? 'Not available'}
                        </strong>
                      </div>

                      <h4>Investigation Reason</h4>
                      <p className="finding-evidence">
                        {selectedRecord.details.investigation_reason ||
                          'No investigation reason available.'}
                      </p>

                      <h4>Relevant Email Excerpt</h4>
                      <p className="finding-evidence">
                        {selectedRecord.details.relevant_excerpt ||
                          'No excerpt available.'}
                      </p>
                    </>
                  )}

                  <div className="finding-caution">
                    A model classification is an investigative lead,
                    not proof of fraud or individual wrongdoing.
                    Human review and supporting evidence are required.
                  </div>
                </>
              ) : (
                <p className="no-results">
                  Select an evidence record to view its details.
                </p>
              )}
            </div>
          </section>
        </>
      )}

      <p className="chart-disclaimer">
        Evidence shown here comes from backend ML and NLP outputs.
        No investigation priority or review status is invented.
      </p>
    </div>
  )
}

export default InvestigationFindings
