
import { useState } from 'react'

const demoFindings = [
  {
    id: 'FND001',
    title: 'Unusual Email Activity',
    employee: 'Employee 001',
    category: 'Communication',
    priority: 'High',
    status: 'Under Review',
    evidence: 'An illustrative example of an employee showing unusual email activity compared with a normal communication pattern.',
  },
  {
    id: 'FND002',
    title: 'Frequent External Communication',
    employee: 'Employee 002',
    category: 'Email Analysis',
    priority: 'Medium',
    status: 'Pending',
    evidence: 'An illustrative example of frequent communication with external recipients. The communication context needs further examination.',
  },
  {
    id: 'FND003',
    title: 'Repeated Financial Keywords',
    employee: 'Employee 003',
    category: 'NLP Analysis',
    priority: 'Low',
    status: 'Reviewed',
    evidence: 'An illustrative example of repeated financial terms identified through text analysis. Keywords alone do not establish wrongdoing.',
  },
]

function InvestigationFindings() {
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('All')
  const [selectedFinding, setSelectedFinding] = useState(demoFindings[0])

  const filteredFindings = demoFindings.filter((finding) => {
    const matchesSearch =
      `${finding.id} ${finding.title} ${finding.employee} ${finding.category}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesPriority =
      priority === 'All' || finding.priority === priority

    return matchesSearch && matchesPriority
  })

  return (
    <>
      <section className="findings-welcome">
        <span className="eyebrow">INVESTIGATION MANAGEMENT</span>
        <h1>Investigation Findings</h1>
        <p>
          Review and organize findings from email, employee,
          anomaly and NLP analysis.
        </p>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Findings</span>
            <span className="stat-icon blue">▤</span>
          </div>
          <h2>{demoFindings.length}</h2>
          <p>Demonstration records</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>High Priority</span>
            <span className="stat-icon orange">!</span>
          </div>
          <h2>{demoFindings.filter((f) => f.priority === 'High').length}</h2>
          <p>Demo priority only</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Under Review</span>
            <span className="stat-icon purple">⌕</span>
          </div>
          <h2>{demoFindings.filter((f) => f.status === 'Under Review').length}</h2>
          <p>Demonstration status</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Reviewed</span>
            <span className="stat-icon green">✓</span>
          </div>
          <h2>{demoFindings.filter((f) => f.status === 'Reviewed').length}</h2>
          <p>Demonstration status</p>
        </div>
      </section>

      <section className="findings-layout">
        <div className="dashboard-panel findings-table-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Finding Records</h2>
              <p>Search and filter investigation records</p>
            </div>
            <span className="chart-period">Demo Data</span>
          </div>

          <input
            className="employee-search"
            placeholder="Search finding, employee or category..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="priority-filters">
            {['All', 'High', 'Medium', 'Low'].map((item) => (
              <button
                key={item}
                className={`priority-filter ${priority === item ? 'selected' : ''}`}
                onClick={() => setPriority(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Finding ID</th>
                  <th>Finding</th>
                  <th>Employee</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredFindings.map((finding) => (
                  <tr key={finding.id}>
                    <td>{finding.id}</td>
                    <td>{finding.title}</td>
                    <td>{finding.employee}</td>
                    <td>
                      <span className={`finding-priority ${finding.priority.toLowerCase()}`}>
                        {finding.priority}
                      </span>
                    </td>
                    <td>{finding.status}</td>
                    <td>
                      <button
                        className="view-finding-button"
                        onClick={() => setSelectedFinding(finding)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredFindings.length === 0 && (
              <p className="no-results">No matching findings found.</p>
            )}
          </div>

          <p className="chart-disclaimer">
            These are illustrative records, not verified investigation results.
          </p>
        </div>

        <div className="dashboard-panel finding-details">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Finding Details</h2>
              <p>Selected investigation record</p>
            </div>
          </div>

          {selectedFinding ? (
            <>
              <span className="finding-id">{selectedFinding.id}</span>

              <h3>{selectedFinding.title}</h3>

              <div className="finding-detail-row">
                <span>Employee</span>
                <strong>{selectedFinding.employee}</strong>
              </div>

              <div className="finding-detail-row">
                <span>Category</span>
                <strong>{selectedFinding.category}</strong>
              </div>

              <div className="finding-detail-row">
                <span>Priority</span>
                <strong>{selectedFinding.priority}</strong>
              </div>

              <div className="finding-detail-row">
                <span>Status</span>
                <strong>{selectedFinding.status}</strong>
              </div>

              <h4>Evidence Summary</h4>
              <p className="finding-evidence">
                {selectedFinding.evidence}
              </p>

              <div className="finding-caution">
                A flagged pattern is an investigative lead, not proof
                of fraud or individual wrongdoing. Human review and
                supporting evidence are required.
              </div>
            </>
          ) : (
            <p className="no-results">Select a finding to view its details.</p>
          )}
        </div>
      </section>
    </>
  )
}

export default InvestigationFindings
