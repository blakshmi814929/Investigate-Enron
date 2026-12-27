
import { useState } from 'react'

function Header({ title, description }) {
  const [search, setSearch] = useState('')

  return (
    <header className="topbar">
      <div className="header-title">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button className="header-icon" title="Notifications">
          ♧
        </button>

        <div className="header-profile">
          <span>ME</span>
        </div>
      </div>
    </header>
  )
}

export default Header
