import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary">
                    <div className="error-content">
                        <AlertTriangle size={64} className="error-icon" />
                        <h1>Oops! Something went wrong</h1>
                        <p className="error-message">
                            We're sorry, but something unexpected happened.
                        </p>

                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="error-details">
                                <summary>Error Details (Development Only)</summary>
                                <pre>{this.state.error.toString()}</pre>
                                <pre>{this.state.errorInfo?.componentStack}</pre>
                            </details>
                        )}

                        <button onClick={this.handleReset} className="reset-button">
                            <RefreshCw size={20} />
                            Reload Application
                        </button>
                    </div>

                    <style jsx>{`
            .error-boundary {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
              padding: 20px;
            }

            .error-content {
              text-align: center;
              max-width: 600px;
              background: rgba(255, 255, 255, 0.05);
              backdrop-filter: blur(20px);
              border-radius: 16px;
              padding: 48px;
              border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .error-icon {
              color: #ef4444;
              margin-bottom: 24px;
            }

            h1 {
              color: white;
              font-size: 32px;
              margin-bottom: 16px;
            }

            .error-message {
              color: rgba(255, 255, 255, 0.7);
              font-size: 16px;
              margin-bottom: 32px;
            }

            .error-details {
              text-align: left;
              background: rgba(0, 0, 0, 0.3);
              padding: 16px;
              border-radius: 8px;
              margin-bottom: 24px;
              max-height: 300px;
              overflow-y: auto;
            }

            .error-details summary {
              cursor: pointer;
              color: #fca5a5;
              margin-bottom: 12px;
            }

            .error-details pre {
              color: rgba(255, 255, 255, 0.8);
              font-size: 12px;
              white-space: pre-wrap;
              word-break: break-word;
            }

            .reset-button {
              background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
              color: white;
              border: none;
              padding: 14px 28px;
              border-radius: 8px;
              font-size: 16px;
              font-weight: 600;
              cursor: pointer;
              display: inline-flex;
              align-items: center;
              gap: 8px;
              transition: transform 0.2s;
            }

            .reset-button:hover {
              transform: scale(1.05);
            }
          `}</style>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
