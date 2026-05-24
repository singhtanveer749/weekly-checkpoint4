import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { Register } from './components/Register.js';
import { Login } from './components/Login.js';
import { Dashboard } from './components/Dashboard.js';

const AppContent: React.FC = () => {
  const { isAuthenticated, loading, isOffline } = useAuth();
  const [currentPage, setCurrentPage] = useState<'login' | 'register' | 'dashboard'>('login');

  // Handle routing state sync based on auth status
  useEffect(() => {
    if (isAuthenticated) {
      setCurrentPage('dashboard');
    } else if (currentPage === 'dashboard') {
      setCurrentPage('login');
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '20px' }}>
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)', fontWeight: 500, letterSpacing: '0.05em' }}>RESTORYING SESSION...</p>
        <style>{`
          .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid rgba(59, 130, 246, 0.1);
            border-top: 4px solid var(--primary);
            border-radius: 50%;
            animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      {/* 1. Offline Notification Bar (PWA Feature) */}
      {isOffline && (
        <div className="offline-banner">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="1" y1="1" x2="23" y2="23" />
            <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.5" />
            <path d="M5 12.5a10.94 10.94 0 0 1 5.17-2.39" />
            <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
            <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
            <line x1="12" y1="20" x2="12.01" y2="20" />
          </svg>
          Running in Offline PWA Mode (Some features may be limited)
        </div>
      )}

      {/* 2. Main Page Content */}
      <div className="app-container">
        {currentPage === 'register' && (
          <Register onNavigateToLogin={() => setCurrentPage('login')} />
        )}
        
        {currentPage === 'login' && (
          <Login
            onNavigateToRegister={() => setCurrentPage('register')}
            onLoginSuccess={() => setCurrentPage('dashboard')}
          />
        )}

        {currentPage === 'dashboard' && (
          <Dashboard onLogout={() => setCurrentPage('login')} />
        )}
      </div>

      {/* 3. Global Footer */}
      <footer style={{ textAlign: 'center', padding: '30px 20px', color: 'var(--text-muted)', fontSize: '0.85rem', width: '100%', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
        <p>&copy; 2026 Advanced Application Development. All Rights Reserved.</p>
        <p style={{ marginTop: '6px' }}>Student Registration System &bull; Secure JWT Security &bull; PWA Cache Active</p>
      </footer>
    </>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
