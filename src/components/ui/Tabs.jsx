export default function Tabs({
  tabs,
  activeTab,
  onChange,
  className = ''
}){
  return (
    <div className={`tab-switcher ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            className={`tab-switch-btn ${isActive ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.icon && <span className="tab-switch-icon">{tab.icon}</span>}
            <span className="tab-switch-label">{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && (
              <span className={`tab-switch-badge ${isActive ? 'active' : ''}`}>
                {tab.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
