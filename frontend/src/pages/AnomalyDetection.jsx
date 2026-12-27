
import { useState } from 'react'
import '../App.css'

function AnomalyDetection() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedEmail, setSelectedEmail] = useState(null)

  // Temporary demonstration records.
  // These scores are illustrative, not actual ML predictions.
  const anomalies = [
    {
      id: 1,
      sender: 'employee001@enron.com',
      recipient: 'employee002@enron.com',
      subject: 'Unusual Trading Activity',
      date: '2001-02-12',
      score: 0.94,
      status: 'High',
      reason: 'Illustrative example of unusual communication activity.',
    },
    {
      id: 2,
      sender: 'employee003@enron.com',
      recipient: 'employee004@enron.com',
      subject: 'Financial Data Discussion',
      date: '2001-03-18',
      score: 0.78,
      status: 'Medium',
      reason: 'Illustrative example requiring further examination.',
    },
    {
      id: 3,
      sender: 'employee005@enron.com',
      recipient: 'employee001@enron.com',
      subject: 'Business Meeting',
      date: '2001-04-05',
      score: 0.22,
      status: 'Low',
      reason: 'Illustrative example with a lower anomaly score.',
    },
    {
      id: 4,
      sender: 'employee002@enron.com',
      recipient: 'employee003@enron.com',
      subject: 'Confidential Report',
      date: '2001-05-21',
      score: 0.87,
      status: 'High',
      reason: 'Illustrative example of a communication requiring review.',
    },
    {
      id: 5,
      sender: 'employee004@enron.com',
      recipient: 'employee005@enron.com',
      subject: 'Monthly Report',
      date: '2001-06-10',
      score: 0.45,
      status: 'Medium',
      reason: 'Illustrative example requiring additional context.',
    },
  ]

  // Search and filter records
  const filteredAnomalies = anomalies.filter((email) => {
    const matchesSearch =
      `${email.sender} ${email.recipient} ${email.subject}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || email.status === filter

    return matchesSearch && matchesFilter
  })

  const highCount = anomalies.filter(
    (email) => email.status === 'High'
  ).length

  const mediumCount = anomalies.filter(
    (email) => email.status === 'Medium'
  ).length

  const lowCount = anomalies.filter(
    (email) => email.status === 'Low'
  ).length

  return (
    <>
      {/* Page introduction */}
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">MACHINE LEARNING INTELLIGENCE</span>

          <h1>Anomaly Detection</h1>

          <p>
            Identify unusual email communication patterns
            and examine records that may require further investigation.
          </p>
        </div>
      </section>

      {/* Summary cards */}
      <section className="stats-grid anomaly-stats">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Records</span>
            <span className="stat-icon blue">✉</span>
          </div>
          <h2>{anomalies.length}</h2>
          <p>Demonstration records</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>High Priority</span>
            <span className="stat-icon orange">!</span>
          </div>
          <h2>{highCount}</h2>
          <p>Demo classification</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Medium Priority</span>
            <span className="stat-icon purple">⌕</span>
          </div>
          <h2>{mediumCount}</h2>
          <p>Demo classification</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Low Priority</span>
            <span className="stat-icon green">✓</span>
          </div>
          <h2>{lowCount}</h2>
          <p>Demo classification</p>
        </div>

      </section>

      {/* Anomaly distribution */}
      <section className="section anomaly-section">

        <div className="section-heading">
          <div>
            <h2>Anomaly Distribution</h2>
            <p>Distribution of demonstration anomaly scores.</p>
          </div>
        </div>

        <div className="anomaly-distribution">

          <div className="distribution-item">
            <div className="distribution-label">
              <span>High Priority</span>
              <strong>{highCount}</strong>
            </div>
            <div className="distribution-track">
              <div
                className="distribution-fill high-fill"
                style={{
                  width: `${(highCount / anomalies.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="distribution-item">
            <div className="distribution-label">
              <span>Medium Priority</span>
              <strong>{mediumCount}</strong>
            </div>
            <div className="distribution-track">
              <div
                className="distribution-fill medium-fill"
                style={{
                  width: `${(mediumCount / anomalies.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="distribution-item">
            <div className="distribution-label">
              <span>Low Priority</span>
              <strong>{lowCount}</strong>
            </div>
            <div className="distribution-track">
              <div
                className="distribution-fill low-fill"
                style={{
                  width: `${(lowCount / anomalies.length) * 100}%`,
                }}
              />
            </div>
          </div>

        </div>
      </section>

      {/* Anomaly records */}
      <section className="section anomaly-section">

        <div className="section-heading">
          <div>
            <h2>Flagged Email Records</h2>
            <p>
              Search and examine records based on their
              demonstration priority classification.
            </p>
          </div>
        </div>

        <div className="anomaly-controls">

          <input
            className="employee-search"
            type="text"
            placeholder="Search sender, recipient or subject..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            className="anomaly-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

        </div>

        <div className="employee-table-wrapper">

          <table className="employee-table">

            <thead>
              <tr>
                <th>Sender</th>
                <th>Recipient</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Anomaly Score</th>
                <th>Priority</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredAnomalies.map((email) => (
                <tr key={email.id}>

                  <td>{email.sender}</td>

                  <td>{email.recipient}</td>

                  <td>{email.subject}</td>

                  <td>{email.date}</td>

                  <td>{email.score.toFixed(2)}</td>

                  <td>
                    <span className={`anomaly-badge ${email.status.toLowerCase()}`}>
                      {email.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="email-view-button"
                      onClick={() => setSelectedEmail(email)}
                    >
                      Examine
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredAnomalies.length === 0 && (
            <p className="no-results">
              No matching records found.
            </p>
          )}

        </div>

        <p className="demo-note">
          Demonstration data only. Actual anomaly scores and classifications
          must come from the trained machine learning model.
        </p>

      </section>

      {/* Selected record details */}
      {selectedEmail && (
        <section className="section anomaly-section">

          <div className="section-heading">
            <div>
              <h2>Investigation Details</h2>
              <p>Selected email examination.</p>
            </div>

            <button
              className="email-close-button"
              onClick={() => setSelectedEmail(null)}
            >
              Close
            </button>
          </div>

          <div className="email-detail-content">

            <h3>{selectedEmail.subject}</h3>

            <p>
              <strong>Sender:</strong> {selectedEmail.sender}
            </p>

            <p>
              <strong>Recipient:</strong> {selectedEmail.recipient}
            </p>

            <p>
              <strong>Date:</strong> {selectedEmail.date}
            </p>

            <p>
              <strong>Anomaly Score:</strong> {selectedEmail.score.toFixed(2)}
            </p>

            <p>
              <strong>Priority:</strong> {selectedEmail.status}
            </p>

            <div className="email-message">
              <h4>Reason for Review</h4>
              <p>{selectedEmail.reason}</p>
            </div>

            <p className="demo-note">
              An anomaly score indicates unusualness according to a model.
              It does not establish fraud or employee wrongdoing.
            </p>

          </div>

        </section>
      )}

    </>
  )
}

export default AnomalyDetection
