
import { useState } from 'react'
import '../App.css'

function Employees() {
  const [employeeEmail, setEmployeeEmail] = useState('')
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const searchEmployee = async (event) => {
    event.preventDefault()

    if (!employeeEmail.trim()) {
      setError('Please enter an employee email address.')
      return
    }

    setLoading(true)
    setError('')
    setEmployee(null)

    try {
      const encodedEmail = encodeURIComponent(employeeEmail.trim())

      const response = await fetch(
        `http://127.0.0.1:5000/api/employees/${encodedEmail}`
      )

      if (!response.ok) {
        throw new Error('Unable to retrieve employee information.')
      }

      const result = await response.json()

      if (result.status !== 'success') {
        throw new Error(result.message || 'Employee search failed.')
      }

      if (!result.data || !result.data.employee) {
        setError('No employee information was returned.')
      } else {
        setEmployee(result.data)
      }
    } catch (err) {
      setError(
        'Backend connection unavailable. Please check whether the backend server is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">EMPLOYEE INTELLIGENCE</span>
          <h1>Employee Investigation</h1>
          <p>
            Examine employee email activity using actual
            communication statistics from the Enron dataset.
          </p>
        </div>
      </section>

      <section className="section employee-section">
        <div className="section-heading">
          <div>
            <h2>Employee Lookup</h2>
            <p>Search using an employee email address.</p>
          </div>
        </div>

        <form onSubmit={searchEmployee}>
          <input
            className="employee-search"
            type="email"
            placeholder="Enter employee email address..."
            value={employeeEmail}
            onChange={(event) => setEmployeeEmail(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search Employee'}
          </button>
        </form>

        {error && (
          <p className="no-results" role="alert">
            {error}
          </p>
        )}
      </section>

      {employee && (
        <section className="section employee-section">
          <div className="section-heading">
            <div>
              <h2>Employee Communication Details</h2>
              <p>{employee.employee}</p>
            </div>
          </div>

          <section className="stats-grid employee-stats">
            <div className="stat-card">
              <div className="stat-top">
                <span>Emails Sent</span>
                <span className="stat-icon blue">↗</span>
              </div>
              <h2>{employee.emails_sent}</h2>
              <p>Emails sent by employee</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Emails Received</span>
                <span className="stat-icon purple">↙</span>
              </div>
              <h2>{employee.emails_received}</h2>
              <p>Emails received by employee</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Emails</span>
                <span className="stat-icon orange">✉</span>
              </div>
              <h2>{employee.total_emails}</h2>
              <p>Total communication activity</p>
            </div>
          </section>
        </section>
      )}
    </>
  )
}

export default Employees
