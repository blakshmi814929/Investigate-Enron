import { useEffect, useMemo, useState } from 'react'
import { getAnomalies } from '../services/api'
import '../App.css'

function AnomalyDetection() {
  const [anomalies, setAnomalies] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadAnomalies() {
      try {
        setLoading(true)
        setError('')

        const result = await getAnomalies()

        if (result.status !== 'success') {
          throw new Error(result.message || 'Unable to load anomaly results.')
        }

        if (active) {
          setAnomalies(Array.isArray(result.data) ? result.data : [])
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load anomaly data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAnomalies()

    return () => {
      active = false
    }
  }, [])

  const filteredAnomalies = useMemo(() => {
    return anomalies.filter((employee) => {
      const matchesSearch = String(employee.employee || '')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || employee.anomaly_status === filter

      return matchesSearch && matchesFilter
    })
  }, [anomalies, search, filter])

  const anomalyCount = anomalies.filter(
    (employee) => employee.anomaly_status === 'Anomaly'
  ).length

  const normalCount = anomalies.filter(
    (employee) => employee.anomaly_status === 'Normal'
  ).length

  const otherCount = anomalies.length - anomalyCount - normalCount

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })

  const formatPercentage = (value) =>
    `${Number(value || 0).toFixed(2)}%`

  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">MACHINE LEARNING INTELLIGENCE</span>
          <h1>Anomaly Detection</h1>
          <p>
            Examine employee-level email activity and identify unusual
            communication patterns using actual machine learning results.
          </p>
        </div>
      </section>

      <section className="stats-grid anomaly-stats">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Employees</span>
            <span className="stat-icon blue">ML</span>
          </div>
          <h2>{loading ? '...' : formatNumber(anomalies.length)}</h2>
          <p>Employee records analysed</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Anomalies</span>
            <span className="stat-icon orange">!</span>
          </div>
          <h2>{loading ? '...' : formatNumber(anomalyCount)}</h2>
          <p>Classified as anomalies</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Normal</span>
            <span className="stat-icon green">✓</span>
          </div>
          <h2>{loading ? '...' : formatNumber(normalCount)}</h2>
          <p>Classified as normal</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Other Classifications</span>
            <span className="stat-icon purple">i</span>
          </div>
          <h2>{loading ? '...' : formatNumber(otherCount)}</h2>
          <p>Other or unclassified results</p>
        </div>
      </section>

      <section className="section anomaly-section">
        <div className="section-heading">
          <div>
            <h2>Anomaly Distribution</h2>
            <p>Distribution based on the actual ML classification.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading anomaly distribution...</p>
        ) : error ? (
          <p className="no-results">{error}</p>
        ) : anomalies.length === 0 ? (
          <p className="no-results">No anomaly records are available.</p>
        ) : (
          <div className="anomaly-distribution">
            {[
              { label: 'Anomaly', count: anomalyCount, className: 'high-fill' },
              { label: 'Normal', count: normalCount, className: 'low-fill' },
              { label: 'Other', count: otherCount, className: 'medium-fill' },
            ].map((item) => (
              <div className="distribution-item" key={item.label}>
                <div className="distribution-label">
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="distribution-track">
                  <div
                    className={`distribution-fill ${item.className}`}
                    style={{
                      width: `${(item.count / anomalies.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section anomaly-section">
        <div className="section-heading">
          <div>
            <h2>Employee Anomaly Records</h2>
            <p>
              Search employee-level results generated by the machine learning
              model.
            </p>
          </div>
        </div>

        <div className="anomaly-controls">
          <input
            className="employee-search"
            type="text"
            placeholder="Search employee..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            className="anomaly-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Classifications</option>
            <option value="Anomaly">Anomaly</option>
            <option value="Normal">Normal</option>
          </select>
        </div>

        <div className="employee-table-wrapper">
          {loading ? (
            <p className="no-results">Loading actual ML results...</p>
          ) : error ? (
            <p className="no-results">{error}</p>
          ) : (
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Total Emails</th>
                  <th>Suspicious Keywords</th>
                  <th>After-hours Emails</th>
                  <th>Anomaly Score</th>
                  <th>Classification</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAnomalies.map((employee) => (
                  <tr key={employee.employee}>
                    <td>{employee.employee}</td>
                    <td>{formatNumber(employee.total_emails)}</td>
                    <td>{formatNumber(employee.suspicious_keyword_count)}</td>
                    <td>{formatNumber(employee.after_hours_emails)}</td>
                    <td>{Number(employee.anomaly_score || 0).toFixed(4)}</td>
                    <td>
                      <span
                        className={`anomaly-badge ${
                          employee.anomaly_status === 'Anomaly'
                            ? 'high'
                            : employee.anomaly_status === 'Normal'
                              ? 'low'
                              : 'medium'
                        }`}
                      >
                        {employee.anomaly_status || 'Unclassified'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="email-view-button"
                        onClick={() => setSelectedEmployee(employee)}
                      >
                        Examine
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && !error && filteredAnomalies.length === 0 && (
            <p className="no-results">No matching employee records found.</p>
          )}
        </div>

        {!loading && !error && (
          <p className="demo-note">
            Displaying actual employee-level ML output. An anomaly
            classification indicates unusual patterns and does not establish
            fraud or employee wrongdoing.
          </p>
        )}
      </section>

      {selectedEmployee && (
        <section className="section anomaly-section">
          <div className="section-heading">
            <div>
              <h2>Employee Investigation Details</h2>
              <p>Actual machine learning output for the selected employee.</p>
            </div>

            <button
              className="email-close-button"
              onClick={() => setSelectedEmployee(null)}
            >
              Close
            </button>
          </div>

          <div className="email-detail-content">
            <h3>{selectedEmployee.employee}</h3>

            <p><strong>Total Emails:</strong> {formatNumber(selectedEmployee.total_emails)}</p>
            <p><strong>Anomaly Score:</strong> {Number(selectedEmployee.anomaly_score || 0).toFixed(4)}</p>
            <p><strong>Classification:</strong> {selectedEmployee.anomaly_status}</p>
            <p><strong>After-hours Emails:</strong> {formatNumber(selectedEmployee.after_hours_emails)}</p>
            <p><strong>After-hours Percentage:</strong> {formatPercentage(selectedEmployee.after_hours_percentage)}</p>
            <p><strong>Weekend Emails:</strong> {formatNumber(selectedEmployee.weekend_emails)}</p>
            <p><strong>Weekend Percentage:</strong> {formatPercentage(selectedEmployee.weekend_percentage)}</p>
            <p><strong>External Emails:</strong> {formatNumber(selectedEmployee.external_emails)}</p>
            <p><strong>External Email Percentage:</strong> {formatPercentage(selectedEmployee.external_email_percentage)}</p>
            <p><strong>Average Body Length:</strong> {formatNumber(selectedEmployee.average_body_length)}</p>
            <p><strong>Average Recipients:</strong> {formatNumber(selectedEmployee.average_recipients)}</p>
            <p><strong>Suspicious Keyword Count:</strong> {formatNumber(selectedEmployee.suspicious_keyword_count)}</p>

            <p className="demo-note">
              These are model-generated indicators for further human review,
              not proof of misconduct.
            </p>
          </div>
        </section>
      )}
    </>
  )
}

export default AnomalyDetection