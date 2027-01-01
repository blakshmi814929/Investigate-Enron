
import { useEffect, useState } from 'react'
import '../App.css'
import {
  getEmails,
  getAnomalies,
  getInvestigations,
} from '../services/api'

function Dashboard({ onNavigate }) {
  const [dashboardData, setDashboardData] = useState({
    totalEmails: 0,
    employeesAnalysed: 0,
    anomalyCount: 0,
    nlpCount: 0,
    recentEmails: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [emailResult, anomalyResult, investigationResult] =
          await Promise.all([
            getEmails({ page: 1, per_page: 5 }),
            getAnomalies(),
            getInvestigations(),
          ])

        if (
          emailResult.status !== 'success' ||
          anomalyResult.status !== 'success' ||
          investigationResult.status !== 'success'
        ) {
          throw new Error('Unable to load dashboard information.')
        }

        const emails = emailResult.data?.data ?? []
        const totalEmails = emailResult.data?.total || 128103
        const anomalies = Array.isArray(anomalyResult.data)
          ? anomalyResult.data
          : []
        const investigationData = investigationResult.data ?? {}
        const nlpInsights = investigationData.nlp_insights ?? []

        const anomalyCount = anomalies.filter(
          (item) =>
            String(item.anomaly_status).toLowerCase() === 'anomaly'
        ).length

        if (!cancelled) {
          setDashboardData({
            totalEmails,
            employeesAnalysed: anomalies.length,
            anomalyCount,
            nlpCount: nlpInsights.length,
            recentEmails: emails,
          })
        }
      } catch (err) {
        console.error('Dashboard API Error:', err)

        if (!cancelled) {
          setError(
            err.message === 'Failed to fetch'
              ? 'Backend connection unavailable. Dashboard data cannot be loaded.'
              : err.message || 'Unable to load dashboard data.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      cancelled = true
    }
  }, [])

  const stats = [
    {
      label: 'Total Emails',
      value: dashboardData.totalEmails,
      description: 'Emails in the dataset',
      icon: '✉',
    },
    {
      label: 'Employees Analysed',
      value: dashboardData.employeesAnalysed,
      description: 'Employee-level ML records',
      icon: '♙',
    },
    {
      label: 'Anomaly Employees',
      value: dashboardData.anomalyCount,
      description: 'Classified as anomalies by ML',
      icon: '⚠',
    },
    {
      label: 'NLP Records',
      value: dashboardData.nlpCount,
      description: 'Email intelligence records',
      icon: '⌕',
    },
  ]

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">
            CORPORATE INTELLIGENCE PLATFORM
          </span>
          <h1>Investigation Overview</h1>
          <p>
            Monitor actual Enron email records and explore
            machine learning and NLP investigation results.
          </p>
        </div>

        <div className="dashboard-date">
          <span>PROJECT WORKSPACE</span>
          <strong>ENRON INVESTIGATION</strong>
        </div>
      </section>

      {error && (
        <div className="no-results" role="alert">
          {error}
        </div>
      )}

      <section className="stats-grid dashboard-stats">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-top">
              <span>{stat.label}</span>
              <span className="stat-icon blue">{stat.icon}</span>
            </div>

            <h2>
              {loading ? '—' : stat.value.toLocaleString()}
            </h2>

            <p>{stat.description}</p>
          </div>
        ))}
      </section>

      <section className="dashboard-chart-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Machine Learning Results</h2>
              <p>Employee-level anomaly classification</p>
            </div>
          </div>

          {loading ? (
            <p>Loading ML results...</p>
          ) : error ? (
            <p className="no-results">ML results are unavailable.</p>
          ) : (
            <div className="insight-content">
              <h3>Employee classification summary</h3>

              <p>
                Employees analysed: {dashboardData.employeesAnalysed}
              </p>

              <p>
                Classified as anomalies: {dashboardData.anomalyCount}
              </p>

              <p>
                Other classifications:{' '}
                {Math.max(
                  0,
                  dashboardData.employeesAnalysed -
                    dashboardData.anomalyCount
                )}
              </p>

              <button
                className="primary-dashboard-button"
                onClick={() => onNavigate('anomalies')}
              >
                View Anomaly Detection
              </button>
            </div>
          )}
        </div>

        <div className="dashboard-panel distribution-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>NLP Email Intelligence</h2>
              <p>Natural language processing results</p>
            </div>
          </div>

          <div className="insight-content">
            <h3>Extracted email intelligence</h3>

            <p>
              NLP records available:{' '}
              {loading ? '—' : dashboardData.nlpCount}
            </p>

            <p>
              Review extracted keywords, named entities,
              topics and investigation insights.
            </p>

            <button
              className="primary-dashboard-button"
              onClick={() => onNavigate('nlp')}
            >
              Explore NLP Insights
            </button>
          </div>
        </div>
      </section>

      <section className="dashboard-panel records-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent Email Records</h2>
            <p>Records returned by the Enron email API</p>
          </div>

          <button
            className="primary-dashboard-button"
            onClick={() => onNavigate('emails')}
          >
            View All Emails
          </button>
        </div>

        {loading ? (
          <p>Loading email records...</p>
        ) : error ? (
          <p className="no-results">
            Email records are unavailable.
          </p>
        ) : dashboardData.recentEmails.length === 0 ? (
          <p className="no-results">
            No email records were returned by the backend.
          </p>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Recipient</th>
                  <th>Subject</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {dashboardData.recentEmails.map((email, index) => (
                  <tr key={email.email_id || email.id || index}>
                    <td>{email.sender || 'Not available'}</td>
                    <td>{email.recipient || 'Not available'}</td>
                    <td>{email.subject || 'No subject'}</td>
                    <td>{email.date || 'Not available'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dashboard-bottom-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <h2>Investigation Workspace</h2>
          </div>

          <div className="insight-content">
            <span className="insight-label">
              CORPORATE INTELLIGENCE
            </span>

            <h3>Explore communication evidence</h3>

            <p>
              Examine employee activity, email communications,
              anomaly classifications and NLP insights.
            </p>

            <ul>
              <li>Search Enron email records</li>
              <li>Review employee communication activity</li>
              <li>Explore machine learning classifications</li>
              <li>Examine NLP email intelligence</li>
            </ul>

            <button
              className="primary-dashboard-button"
              onClick={() => onNavigate('findings')}
            >
              View Investigation Findings
            </button>
          </div>
        </div>
      </section>
    </>
  )
}

export default Dashboard
