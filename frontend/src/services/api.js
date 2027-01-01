
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://investigate-enron.onrender.com'
// Common function for communicating with Flask
async function apiRequest(endpoint) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`)

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || `HTTP error: ${response.status}`)
    }

    return result
  } catch (error) {
    console.error('Backend API Error:', error.message)
    throw error
  }
}

// 1. Check backend health
export function getHealth() {
  return apiRequest('/api/health')
}

// 2. Search emails
export function getEmails({
  sender = '',
  recipient = '',
  keyword = '',
  page = 1,
  per_page = 20,
} = {}) {
  const params = new URLSearchParams()

  if (sender) params.append('sender', sender)
  if (recipient) params.append('recipient', recipient)
  if (keyword) params.append('keyword', keyword)

  params.append('page', page)
  params.append('per_page', per_page)

  return apiRequest(`/api/emails?${params.toString()}`)
}

// 3. Get employee statistics
export function getEmployee(employeeEmail) {
  return apiRequest(
    `/api/employees/${encodeURIComponent(employeeEmail)}`
  )
}

// 4. Get communication network
export function getNetwork({ page = 1, per_page = 100 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(per_page),
  })

  return apiRequest(`/api/network?${params.toString()}`)
}

// 5. Get anomaly results
export function getAnomalies() {
  return apiRequest('/api/anomalies')
}

// 6. Get combined investigation results
export function getInvestigations() {
  return apiRequest('/api/investigations')
}
