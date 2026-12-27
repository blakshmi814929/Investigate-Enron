
import { useEffect, useState } from 'react'
import { getNetwork } from '../services/api'
import '../App.css'

const PER_PAGE = 100
const GRAPH_LIMIT = 40

function CommunicationNetwork() {
  const [network, setNetwork] = useState(null)
  const [page, setPage] = useState(1)
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchNetwork() {
      setLoading(true)
      setError('')

      try {
        const result = await getNetwork({
          page,
          per_page: PER_PAGE,
        })

        if (result.status !== 'success') {
          throw new Error(
            result.message || 'Network request failed.'
          )
        }

        const data = result.data?.data ?? result.data ?? {}

        if (!cancelled) {
          setNetwork(data)

          const returnedNodes = (data.nodes || []).map((node) =>
            typeof node === 'string'
              ? node
              : node.email || node.id || ''
          )

          if (
            selectedEmployee &&
            !returnedNodes.includes(selectedEmployee)
          ) {
            setSelectedEmployee('')
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load network data.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchNetwork()

    return () => {
      cancelled = true
    }
  }, [page])

  const nodes = (network?.nodes || []).map((node) =>
    typeof node === 'string'
      ? node
      : node.email || node.id || ''
  ).filter(Boolean)

  const edges = network?.edges || []

  // Support both nested and direct backend response structures.
  const metrics = network?.metrics || network || {}

  const pagination = network?.pagination || {}

  const degreeScores = Object.entries(
    metrics.degree_centrality || {}
  )

  const betweennessScores = Object.entries(
    metrics.betweenness_centrality || {}
  )

  const selectedEdges = edges.filter(
    (edge) =>
      edge.source === selectedEmployee ||
      edge.target === selectedEmployee
  )

  // Positions are only for displaying the network graph.
  // Email addresses and connections come from the backend.
  const graphNodes = nodes.slice(0, GRAPH_LIMIT)

  const graphPositions = graphNodes.map((email, index) => {
    const angle =
      (2 * Math.PI * index) /
      Math.max(graphNodes.length, 1)

    const radius = graphNodes.length > 12 ? 245 : 180

    return {
      email,
      x: 350 + radius * Math.cos(angle),
      y: 300 + radius * Math.sin(angle),
    }
  })

  const positionMap = Object.fromEntries(
    graphPositions.map((node) => [
      node.email,
      { x: node.x, y: node.y },
    ])
  )

  const visibleEdges = edges.filter(
    (edge) =>
      positionMap[edge.source] &&
      positionMap[edge.target]
  )

  return (
    <>
      <section className="network-welcome">
        <span className="eyebrow">
          EMPLOYEE RELATIONSHIP ANALYSIS
        </span>

        <h1>Communication Network</h1>

        <p>
          Explore actual communication connections between
          email addresses in the Enron dataset.
        </p>
      </section>

      {error && (
        <section className="section">
          <p className="no-results" role="alert">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setPage((previous) => previous)}
          >
            Retry Connection
          </button>
        </section>
      )}

      {loading && (
        <section className="section">
          <p>Loading communication network...</p>
        </section>
      )}

      {!loading && network && !error && (
        <>
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Email Addresses</span>
                <span className="stat-icon blue">◉</span>
              </div>

              <h2>
                {metrics.total_email_addresses ?? nodes.length}
              </h2>
              <p>Total network nodes</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Connections</span>
                <span className="stat-icon purple">↔</span>
              </div>

              <h2>
                {metrics.total_connections ??
                  pagination.total_edges ??
                  edges.length}
              </h2>
              <p>Total network connections</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Degree Centrality</span>
                <span className="stat-icon green">⌘</span>
              </div>

              <h2>{degreeScores.length}</h2>
              <p>Scores returned by backend</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Betweenness Centrality</span>
                <span className="stat-icon orange">◇</span>
              </div>

              <h2>{betweennessScores.length}</h2>
              <p>Scores returned by backend</p>
            </div>
          </section>

          <section className="dashboard-panel network-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h2>Communication Network Map</h2>
                <p>
                  Connections between actual email addresses
                </p>
              </div>

              <span className="chart-period">
                Live API Data
              </span>
            </div>

            {nodes.length === 0 ? (
              <p className="no-results">
                No network nodes are available.
              </p>
            ) : (
              <>
                <div className="network-legend">
                  <span>
                    <i className="legend-blue"></i>
                    Email address
                  </span>

                  <span>
                    <i className="legend-green"></i>
                    Selected address
                  </span>
                </div>

                <div
                  className="network-canvas"
                  style={{ overflowX: 'auto' }}
                >
                  <svg
                    viewBox="0 0 700 620"
                    role="img"
                    aria-label="Email communication network from backend data"
                    style={{
                      width: '100%',
                      minWidth: '500px',
                      height: 'auto',
                    }}
                  >
                    {visibleEdges.map((edge, index) => {
                      const from = positionMap[edge.source]
                      const to = positionMap[edge.target]

                      const highlighted =
                        selectedEmployee === edge.source ||
                        selectedEmployee === edge.target

                      return (
                        <line
                          key={`${edge.source}-${edge.target}-${index}`}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          stroke={
                            highlighted ? '#2878e5' : '#9caec2'
                          }
                          strokeWidth={highlighted ? 2.5 : 1}
                          opacity={highlighted ? 1 : 0.4}
                        />
                      )
                    })}

                    {graphPositions.map((node) => {
                      const isSelected =
                        selectedEmployee === node.email

                      return (
                        <g
                          key={node.email}
                          onClick={() =>
                            setSelectedEmployee(node.email)
                          }
                          style={{ cursor: 'pointer' }}
                        >
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isSelected ? 9 : 6}
                            fill={
                              isSelected ? '#16a36a' : '#2878e5'
                            }
                            stroke="#ffffff"
                            strokeWidth="2"
                          />

                          <title>{node.email}</title>
                        </g>
                      )
                    })}
                  </svg>
                </div>

                <p className="chart-disclaimer">
                  Showing up to {GRAPH_LIMIT} actual email addresses
                  from the API response. Connections shown are
                  limited to the loaded API page and displayed graph
                  nodes. Node positions are visual layout positions,
                  not actual organizational locations.
                </p>
              </>
            )}
          </section>

          {selectedEmployee && (
            <section className="dashboard-panel network-details">
              <div className="dashboard-panel-heading">
                <h2>Selected Email Address</h2>
              </div>

              <p style={{ overflowWrap: 'anywhere' }}>
                <strong>{selectedEmployee}</strong>
              </p>

              <h4>Connected Addresses</h4>

              {selectedEdges.length === 0 ? (
                <p>No connections found on the current page.</p>
              ) : (
                selectedEdges.map((edge, index) => (
                  <div
                    className="network-detail-item"
                    key={`${edge.source}-${edge.target}-${index}`}
                  >
                    <span>
                      {edge.source === selectedEmployee
                        ? `To: ${edge.target}`
                        : `From: ${edge.source}`}
                    </span>

                    <strong>{edge.weight} emails</strong>
                  </div>
                ))
              )}

              <button
                type="button"
                onClick={() => setSelectedEmployee('')}
              >
                Clear Selection
              </button>
            </section>
          )}

          <section className="network-layout">
            <div className="dashboard-panel network-panel">
              <div className="dashboard-panel-heading">
                <div>
                  <h2>Degree Centrality</h2>
                  <p>Top scores calculated by backend</p>
                </div>
              </div>

              {degreeScores.length === 0 ? (
                <p>No degree centrality data available.</p>
              ) : (
                degreeScores.map(([email, score]) => (
                  <div
                    className="network-detail-item"
                    key={email}
                  >
                    <span style={{ overflowWrap: 'anywhere' }}>
                      {email}
                    </span>

                    <strong>{Number(score).toFixed(5)}</strong>
                  </div>
                ))
              )}
            </div>

            <div className="dashboard-panel network-details">
              <div className="dashboard-panel-heading">
                <div>
                  <h2>Betweenness Centrality</h2>
                  <p>Top scores calculated by backend</p>
                </div>
              </div>

              {betweennessScores.length === 0 ? (
                <p>No betweenness centrality data available.</p>
              ) : (
                betweennessScores.map(([email, score]) => (
                  <div
                    className="network-detail-item"
                    key={email}
                  >
                    <span style={{ overflowWrap: 'anywhere' }}>
                      {email}
                    </span>

                    <strong>{Number(score).toFixed(5)}</strong>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="dashboard-panel network-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h2>Communication Connections</h2>
                <p>
                  Actual sender, recipient and communication weight
                </p>
              </div>
            </div>

            {edges.length === 0 ? (
              <p className="no-results">
                No connections available.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="employee-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Recipient</th>
                      <th>Communication Weight</th>
                    </tr>
                  </thead>

                  <tbody>
                    {edges.map((edge, index) => (
                      <tr
                        key={`${edge.source}-${edge.target}-${index}`}
                      >
                        <td>{edge.source}</td>
                        <td>{edge.target}</td>
                        <td>{edge.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginTop: '20px',
                flexWrap: 'wrap',
              }}
            >
              <span>
                Page {pagination.page ?? page} of{' '}
                {pagination.total_pages ?? 0}
                {' '} | Total connections:{' '}
                {pagination.total_edges ?? edges.length}
              </span>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    setPage((previous) => previous - 1)
                  }
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    page >= (pagination.total_pages ?? 0) ||
                    loading
                  }
                  onClick={() =>
                    setPage((previous) => previous + 1)
                  }
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  )
}

export default CommunicationNetwork
