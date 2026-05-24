import React from 'react';
import { useAuth } from '../context/AuthContext.js';

interface DashboardProps {
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const { student, logoutStudent } = useAuth();

  const handleLogout = () => {
    logoutStudent();
    onLogout();
  };

  if (!student) return null;

  return (
    <div className="auth-wrapper glass-container" style={{ maxWidth: '500px', padding: '30px' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '6px' }}>
          Welcome, {student.name}!
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          You have successfully logged in using JWT Authentication.
        </p>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '16px 0', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>
          Your Registration Details
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="profile-field" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            <span className="field-label" style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Student Name:</span>
            <span className="field-value" style={{ fontWeight: 600 }}>{student.name}</span>
          </div>

          <div className="profile-field" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            <span className="field-label" style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Mail Address:</span>
            <span className="field-value" style={{ fontWeight: 600 }}>{student.email}</span>
          </div>

          <div className="profile-field" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            <span className="field-label" style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Contact Number:</span>
            <span className="field-value" style={{ fontWeight: 600 }}>{student.contactNumber}</span>
          </div>

          <div className="profile-field" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            <span className="field-label" style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Gender:</span>
            <span className="field-value" style={{ fontWeight: 600 }}>{student.gender}</span>
          </div>

          <div className="profile-field" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            <span className="field-label" style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Session Security:</span>
            <span className="field-value" style={{ color: 'var(--success)', fontWeight: 700 }}>JWT Token Active</span>
          </div>
        </div>
      </div>

      <button 
        className="btn btn-secondary" 
        onClick={handleLogout} 
        style={{ width: '100%', padding: '10px', fontSize: '0.95rem' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Log Out
      </button>
    </div>
  );
};
