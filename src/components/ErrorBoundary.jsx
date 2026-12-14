import React from 'react'

/**
 * Production Error Boundary to catch unexpected render errors gracefully.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' })
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="content">
          <div className="card async-error-card" role="alert">
            <div className="error-icon" aria-hidden="true">🛠️</div>
            <h2>Something went wrong</h2>
            <p>{this.state.message}</p>
            <button type="button" className="btn" style={{ marginTop: 14 }} onClick={this.handleReset}>
              Try Again
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
