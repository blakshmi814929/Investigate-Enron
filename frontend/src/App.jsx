
import { useState } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Employees from './pages/Employees'
import EmailInvestigation from './pages/EmailInvestigation'
import AnomalyDetection from './pages/AnomalyDetection'
import NLPInsights from './pages/NLPInsights'
import CommunicationNetwork from './pages/CommunicationNetwork'
import InvestigationFindings from './pages/InvestigationFindings'

function Dashboard({ onNavigate }) {
  const [recordSearch, setRecordSearch] = useState('')

  const records = [
    { id: 'REC001', subject: 'Quarterly Financial Report', category: 'Finance', date: '2001-02-12', status: 'Under Review' },
    { id: 'REC002', subject: 'Trading Strategy Discussion', category: 'Trading', date: '2001-03-18', status: 'Pending' },
    { id: 'REC003', subject: 'Business Meeting Schedule', category: 'Management', date: '2001-04-05', status: 'Reviewed' },
    { id: 'REC004', subject: 'Financial Data Review', category: 'Finance', date: '2001-05-21', status: 'Under Review' },
  ]

  const filteredRecords = records.filter((record) =>
    `${record.id} ${record.subject} ${record.category}`
      .toLowerCase()
      .includes(recordSearch.toLowerCase())
  )

  const activity = [
    { date: '15/2', emails: 3200, unusual: 1200 },
    { date: '18/2', emails: 3400, unusual: 2100 },
    { date: '21/2', emails: 4500, unusual: 2100 },
    { date: '24/2', emails: 4500, unusual: 2100 },
    { date: '27/2', emails: 2800, unusual: 1400 },
    { date: '12/3', emails: 2800, unusual: 3500 },
    { date: '16/3', emails: 1700, unusual: 3500 },
  ]

  const getX = (index) => 35 + index * (530 / 6)
  const getY = (value) => 210 - (value / 6000) * 190

  const emailPoints = activity
    .map((item, index) => `${getX(index)},${getY(item.emails)}`)
    .join(' ')

  const unusualPoints = activity
    .map((item, index) => `${getX(index)},${getY(item.unusual)}`)
    .join(' ')

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">CORPORATE INTELLIGENCE PLATFORM</span>
          <h1>Investigation Overview</h1>
          <p>Monitor email activity and explore investigation intelligence.</p>
        </div>
        <div className="dashboard-date">
          <span>PROJECT WORKSPACE</span>
          <strong>ENRON INVESTIGATION</strong>
        </div>
      </section>

      <section className="stats-grid dashboard-stats">
        {[
          ['Total Emails', '✉'],
          ['Total Employees', '♙'],
          ['Anomalous Emails', '⌕'],
          ['Investigation Findings', '▤'],
        ].map(([label, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <span className="stat-icon blue">{icon}</span>
            </div>
            <h2>—</h2>
            <p>Awaiting backend integration</p>
          </div>
        ))}
      </section>

      <section className="dashboard-chart-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Email Communication Activity</h2>
              <p>Illustrative activity trend</p>
            </div>
            <span className="chart-period">Sample View</span>
          </div>

          <div className="chart-legend">
            <span><i className="legend-blue"></i>Email Activity</span>
            <span><i className="legend-green"></i>Unusual Activity</span>
          </div>

          <div className="line-chart-container">
            <svg viewBox="0 0 620 270" className="activity-chart">
              {[0, 1500, 3000, 4500, 6000].map((value) => (
                <g key={value}>
                  <line x1="35" y1={getY(value)} x2="600" y2={getY(value)} stroke="#e9edf3" strokeDasharray="4 5" />
                  <text x="27" y={getY(value) + 4} textAnchor="end" fill="#8b95a5" fontSize="11">{value}</text>
                </g>
              ))}
              <polyline points={emailPoints} fill="none" stroke="#347fe5" strokeWidth="3" />
              <polyline points={unusualPoints} fill="none" stroke="#60ae69" strokeWidth="3" />
              {activity.map((item, index) => (
                <g key={item.date}>
                  <circle cx={getX(index)} cy={getY(item.emails)} r="4" fill="#347fe5" />
                  <circle cx={getX(index)} cy={getY(item.unusual)} r="4" fill="#60ae69" />
                  <text x={getX(index)} y="255" textAnchor="middle" fill="#8b95a5" fontSize="11">{item.date}</text>
                </g>
              ))}
            </svg>
          </div>
          <p className="chart-disclaimer">Illustrative values only, not actual Enron data.</p>
        </div>

        <div className="dashboard-panel distribution-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Anomaly Distribution</h2>
              <p>Awaiting machine learning results</p>
            </div>
          </div>
          <div className="donut-area">
            <div className="donut-chart">
              <div className="donut-center">
                <span>ML RESULTS</span>
                <strong>—</strong>
                <small>Awaiting data</small>
              </div>
            </div>
          </div>
          <div className="donut-legend">
            <div><span><i className="legend-red"></i>High Priority</span><strong>—</strong></div>
            <div><span><i className="legend-orange"></i>Medium Priority</span><strong>—</strong></div>
            <div><span><i className="legend-green"></i>Low Priority</span><strong>—</strong></div>
          </div>
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>AI Investigation Insights</h2>
          </div>
          <div className="insight-content">
            <span className="insight-label">INTELLIGENCE ASSISTANT</span>
            <h3>Understand communication patterns</h3>
            <p>Use machine learning and natural language processing to examine unusual activity and extract important information.</p>
            <ul>
              <li>Examine unusual communication patterns</li>
              <li>Explore important email keywords</li>
              <li>Review employee communication relationships</li>
            </ul>
            <button className="primary-dashboard-button" onClick={() => onNavigate('nlp')}>
              Explore NLP Insights
            </button>
          </div>
        </div>

        <div className="dashboard-panel records-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Recent Investigation Records</h2>
              <p>Illustrative demonstration records</p>
            </div>
          </div>
          <input
            className="employee-search dashboard-record-search"
            placeholder="Search records..."
            value={recordSearch}
            onChange={(event) => setRecordSearch(event.target.value)}
          />
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr><th>ID</th><th>Subject</th><th>Category</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.id}</td>
                    <td>{record.subject}</td>
                    <td>{record.category}</td>
                    <td>{record.date}</td>
                    <td><span className={`record-status ${record.status.toLowerCase().replace(' ', '-')}`}>{record.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredRecords.length === 0 && <p className="no-results">No matching records found.</p>}
          </div>
          <p className="chart-disclaimer">Demo records only, not verified findings.</p>
        </div>
      </section>
    </>
  )
}

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  const pageDetails = {
    dashboard: ['Dashboard', 'Overview of Enron investigation intelligence'],
    employees: ['Employee Investigation', 'Examine employee communication activity'],
    emails: ['Email Investigation', 'Search and examine email communications'],
    anomalies: ['Anomaly Detection', 'Identify unusual communication patterns'],
    nlp: ['NLP Email Intelligence', 'Explore keywords, entities and email topics'],
    network: ['Communication Network', 'Explore employee communication relationships'],
    findings: ['Investigation Findings', 'Review combined investigation evidence'],
  }

  const [title, description] = pageDetails[activePage] || pageDetails.dashboard

  return (
    <div className="app-container">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">
        <Header title={title} description={description} />

        <div className="page-content">
          {activePage === 'dashboard' && <Dashboard onNavigate={setActivePage} />}
          {activePage === 'employees' && <Employees />}
          {activePage === 'emails' && <EmailInvestigation />}
          {activePage === 'anomalies' && <AnomalyDetection />}
          {activePage === 'nlp' && <NLPInsights />}
          {activePage === 'network' && <CommunicationNetwork />}
          {activePage === 'findings' && <InvestigationFindings />}
        </div>

        <footer className="app-footer">
          <p>INVESTIGATE ENRON | CORPORATE INTELLIGENCE PLATFORM</p>
          <span>Frontend Development</span>
        </footer>
      </main>
    </div>
  )
}

export default App
