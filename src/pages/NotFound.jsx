import { Link } from 'react-router-dom'

export default function NotFound(){
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      padding: '20px', fontFamily: "'Work Sans', sans-serif"
    }}>
      <div style={{ fontSize: '4rem', marginBottom: '8px' }}>{'\ud83e\udd37'}</div>
      <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '2rem', margin: '0 0 8px 0' }}>404 — Page not found</h1>
      <p style={{ color: '#5C6684', marginBottom: '24px' }}>
        This page doesn't exist. It might have been moved, or the link is off.
      </p>
      <Link to="/dashboard" className="btn">Back to Dashboard</Link>
    </div>
  )
}
