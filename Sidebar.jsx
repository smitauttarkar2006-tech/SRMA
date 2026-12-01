import Icon from './Icon.jsx'

const navigationItems = [
  { id: 'dashboard', label: 'Overview', icon: 'grid' },
  { id: 'students', label: 'Students', icon: 'users' },
  { id: 'attendance', label: 'Attendance', icon: 'calendar' },
  { id: 'academics', label: 'Academics', icon: 'grades' },
  { id: 'id-cards', label: 'ID cards', icon: 'id' },
  { id: 'fees', label: 'Fees', icon: 'wallet' },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'documents', label: 'Documents', icon: 'file' },
]

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#dashboard" onClick={(event) => { event.preventDefault(); onNavigate('dashboard') }}>
        <span className="brand-mark"><Icon name="cap" size={22} /></span>
        <span>campus<span className="brand-light">flow</span></span>
      </a>
      <div className="workspace-switcher">
        <div className="workspace-avatar">N</div>
        <div className="workspace-copy"><strong>Northstar College</strong><span>Administration</span></div>
        <Icon name="chevron" size={16} className="workspace-chevron" />
      </div>
      <span className="nav-label">MENU</span>
      <nav className="primary-nav" aria-label="Main navigation">
        {navigationItems.map((item) => (
          <button type="button" key={item.id} aria-label={item.label} title={item.label} className={`nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => onNavigate(item.id)}>
            <Icon name={item.icon} size={19} /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon">?</div><strong>Need a hand?</strong><p>Visit our help center for tips and answers.</p><button type="button" onClick={() => window.alert('Contact your campus administrator for support.')}>Get support <Icon name="chevron" size={14} /></button></div>
        <div className="profile-row"><div className="profile-avatar">JD</div><div className="profile-copy"><strong>Jordan Davis</strong><span>Campus admin</span></div><span className="profile-menu-dot" aria-hidden="true">···</span></div>
      </div>
    </aside>
  )
}

export default Sidebar
