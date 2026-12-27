
function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { id: 'dashboard', icon: '▦', label: 'Dashboard' },
    { id: 'employees', icon: '♙', label: 'Employee Investigation' },
    { id: 'emails', icon: '✉', label: 'Email Investigation' },
    { id: 'anomalies', icon: '⌕', label: 'Anomaly Detection' },
    { id: 'nlp', icon: '✧', label: 'NLP Insights' },
    { id: 'network', icon: '◎', label: 'Communication Network' },
    { id: 'findings', icon: '▤', label: 'Investigation Findings' },
  ]

  return (
    <aside className="sidebar">
      <div className="logo">
        <span className="logo-icon">E</span>
        <div>
          <h2>INVESTIGATE</h2>
          <span>ENRON INTELLIGENCE</span>
        </div>
      </div>

      <p className="menu-heading">WORKSPACE</p>

      <nav className="navigation">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-link ${
              activePage === item.id ? 'active' : ''
            }`}
            onClick={() => setActivePage(item.id)}
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="online-dot"></div>
        AI INVESTIGATION SYSTEM
        <p>Corporate Intelligence Platform</p>
      </div>
    </aside>
  )
}

export default Sidebar
