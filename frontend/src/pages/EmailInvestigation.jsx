
import { useEffect, useState } from 'react'

const API_URL = 'http://127.0.0.1:5000/api/emails'
const EMAILS_PER_PAGE = 20

function EmailInvestigation() {
  const [emails, setEmails] = useState([])
  const [selectedEmail, setSelectedEmail] = useState(null)

  const [sender, setSender] = useState('')
  const [recipient, setRecipient] = useState('')
  const [keyword, setKeyword] = useState('')

  const [appliedFilters, setAppliedFilters] = useState({
    sender: '',
    recipient: '',
    keyword: ''
  })

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchEmails = async () => {
      setLoading(true)
      setError('')

      try {
        const params = new URLSearchParams({
          page: String(page),
          per_page: String(EMAILS_PER_PAGE)
        })

        if (appliedFilters.sender.trim()) {
          params.append('sender', appliedFilters.sender.trim())
        }

        if (appliedFilters.recipient.trim()) {
          params.append('recipient', appliedFilters.recipient.trim())
        }

        if (appliedFilters.keyword.trim()) {
          params.append('keyword', appliedFilters.keyword.trim())
        }

        const response = await fetch(`${API_URL}?${params.toString()}`)

        if (!response.ok) {
          throw new Error(`Backend returned HTTP ${response.status}`)
        }

        const result = await response.json()

        if (result.status !== 'success') {
          throw new Error(result.message || 'Unable to load emails.')
        }

        const emailData = result.data?.data || []

        setEmails(emailData)
        setTotal(result.data?.total || 0)

        setSelectedEmail((previousSelected) => {
          if (!emailData.length) return null

          const matchingEmail = emailData.find(
            (email) =>
              email.message_id &&
              email.message_id === previousSelected?.message_id
          )

          return matchingEmail || emailData[0]
        })
      } catch (err) {
        console.error('Email API error:', err)
        setEmails([])
        setTotal(0)
        setSelectedEmail(null)
        setError(
          'Could not connect to the email API. Make sure the Flask backend is running and the Enron dataset is available.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEmails()
  }, [page, appliedFilters])

  const handleSearch = (event) => {
    event.preventDefault()

    setPage(1)
    setAppliedFilters({
      sender,
      recipient,
      keyword
    })
  }

  const handleReset = () => {
    setSender('')
    setRecipient('')
    setKeyword('')
    setPage(1)

    setAppliedFilters({
      sender: '',
      recipient: '',
      keyword: ''
    })
  }

  const totalPages = Math.max(1, Math.ceil(total / EMAILS_PER_PAGE))

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date not available'

    return dateValue
  }

  return (
    <div className="email-investigation-page">

      {/* PAGE HEADER */}
      <div className="email-welcome">
        <div>
          <h2>Email Investigation</h2>
          <p>
            Search, review and examine communications from the Enron email dataset.
          </p>
        </div>

        <span className="demo-label">LIVE API</span>
      </div>

      {/* SUMMARY */}
      <div className="email-summary">

        <div className="email-summary-card">
          <span>Total Matching Emails</span>
          <h2>{loading ? '...' : total.toLocaleString()}</h2>
        </div>

        <div className="email-summary-card">
          <span>Current Page</span>
          <h2>{page}</h2>
        </div>

        <div className="email-summary-card">
          <span>Emails Displayed</span>
          <h2>{emails.length}</h2>
        </div>

      </div>

      {/* SEARCH FILTERS */}
      <form className="email-search-box" onSubmit={handleSearch}>

        <input
          type="text"
          placeholder="Search sender..."
          value={sender}
          onChange={(event) => setSender(event.target.value)}
        />

        <input
          type="text"
          placeholder="Search recipient..."
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
        />

        <input
          type="text"
          placeholder="Search subject or message content..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />

        <button type="submit" className="email-filter active">
          Search Emails
        </button>

        <button
          type="button"
          className="email-filter"
          onClick={handleReset}
        >
          Reset
        </button>

      </form>

      {/* EMAIL WORKSPACE */}
      <div className="email-workspace">

        {/* EMAIL LIST */}
        <section className="email-list-panel">

          <div className="email-list-heading">
            <div>
              <h3>Email Records</h3>
              <p>Select an email to examine its details.</p>
            </div>
          </div>

          <div className="email-record-list">

            {loading ? (
              <div className="email-empty">
                <h4>Loading emails...</h4>
                <p>Fetching records from the backend.</p>
              </div>
            ) : error ? (
              <div className="email-empty">
                <h4>Backend connection unavailable</h4>
                <p>{error}</p>
              </div>
            ) : emails.length > 0 ? (

              emails.map((email, index) => (
                <button
                  key={email.message_id || `${page}-${index}`}
                  className={`email-record ${
                    selectedEmail?.message_id === email.message_id
                      ? 'selected'
                      : ''
                  }`}
                  onClick={() => setSelectedEmail(email)}
                >

                  <div className="email-record-top">
                    <strong>{email.sender || 'Unknown sender'}</strong>
                    <span className="email-status">
                      Email Record
                    </span>
                  </div>

                  <h4>{email.subject || '(No subject)'}</h4>

                  <p>To: {email.recipient || 'Not available'}</p>

                  <span className="email-record-date">
                    {formatDate(email.date)}
                  </span>

                </button>
              ))

            ) : (
              <div className="email-empty">
                <span>⌕</span>
                <h4>No emails found</h4>
                <p>Try changing your search filters.</p>
              </div>
            )}

          </div>

          {/* PAGINATION */}
          <div className="email-pagination">

            <button
              className="email-filter"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              className="email-filter"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>

          </div>

        </section>

        {/* EMAIL DETAILS */}
        <section className="email-detail-panel">

          {selectedEmail ? (

            <>

              <div className="email-detail-heading">

                <div>
                  <span className="detail-overline">
                    EMAIL DETAILS
                  </span>

                  <h3>
                    {selectedEmail.subject || '(No subject)'}
                  </h3>
                </div>

                <span className="email-status">
                  Dataset Record
                </span>

              </div>

              {/* EMAIL METADATA */}
              <div className="email-metadata">

                <div>
                  <span>FROM</span>
                  <strong>
                    {selectedEmail.sender || 'Not available'}
                  </strong>
                </div>

                <div>
                  <span>TO</span>
                  <strong>
                    {selectedEmail.recipient || 'Not available'}
                  </strong>
                </div>

                <div>
                  <span>DATE</span>
                  <strong>
                    {formatDate(selectedEmail.date)}
                  </strong>
                </div>

                <div>
                  <span>MESSAGE ID</span>
                  <strong>
                    {selectedEmail.message_id || 'Not available'}
                  </strong>
                </div>

              </div>

              {/* MESSAGE CONTENT */}
              <div className="email-body-section">

                <h4>Message Content</h4>

                <div className="email-message">
                  {selectedEmail.body_preview ||
                    'No message preview available.'}
                </div>

              </div>

              {/* INVESTIGATION INFORMATION */}
              <div className="email-analysis-section">

                <div className="analysis-heading">
                  <span>✧</span>
                  <h4>Investigation Information</h4>
                </div>

                <p>
                  This record was retrieved from the Enron email dataset
                  through the backend email API. Review the sender,
                  recipient, subject and message content as part of
                  the investigation.
                </p>

              </div>

              <div className="email-detail-footer">
                <span>Record Source</span>
                <strong>Enron Email Dataset API</strong>
              </div>

            </>

          ) : (

            <div className="email-empty">
              <h4>
                {loading ? 'Loading email details...' : 'Select an email'}
              </h4>

              <p>
                Choose an email record from the list to view its details.
              </p>
            </div>

          )}

        </section>

      </div>

      <p className="email-disclaimer">
        Email records are investigation data, not proof of fraud or
        misconduct. Anomaly detection results will be displayed separately
        when the machine learning module is integrated.
      </p>

    </div>
  )
}

export default EmailInvestigation
