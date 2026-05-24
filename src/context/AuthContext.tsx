import React, { createContext, useContext, useState, useEffect } from 'react';

// API Base URL (Point to backend server)
const API_BASE_URL = 'http://localhost:5000/api/auth';

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  contactNumber: string;
  gender: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  student: StudentProfile | null;
  token: string | null;
  loading: boolean;
  isOffline: boolean;
  registerStudent: (studentData: any) => Promise<{ success: boolean; message: string }>;
  loginStudent: (credentials: any) => Promise<{ success: boolean; message: string }>;
  logoutStudent: () => void;
  triggerSessionCheck: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // Monitor network online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Restore authenticated session from localStorage on startup
  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem('jwt_token');
      const storedStudent = localStorage.getItem('student_profile');

      if (storedToken && storedStudent) {
        try {
          setToken(storedToken);
          setStudent(JSON.parse(storedStudent));
          setIsAuthenticated(true);
          
          // Verify token against server if online
          if (navigator.onLine) {
            const response = await fetch(`${API_BASE_URL}/profile`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${storedToken}`
              }
            });
            const data = await response.json();
            
            if (data.success && data.student) {
              setStudent(data.student);
              localStorage.setItem('student_profile', JSON.stringify(data.student));
            } else {
              // Token expired or invalid
              console.warn('[Session] Security Token is invalid or expired. Terminating session.');
              logoutStudent();
            }
          }
        } catch (error) {
          console.error('[Session] Session restoration encountered an error:', error);
          // Keep local session if we are offline
          if (!navigator.onLine) {
            console.log('[Session] Preserving offline session.');
          } else {
            logoutStudent();
          }
        }
      }
      setLoading(false);
    };

    restoreSession();
  }, []);

  // 1. Register API Call
  const registerStudent = async (studentData: any): Promise<{ success: boolean; message: string }> => {
    if (isOffline) {
      return { success: false, message: 'You are currently offline. Registration requires an internet connection!' };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(studentData)
      });

      const data = await response.json();
      return { success: data.success, message: data.message };
    } catch (error) {
      console.error('Registration API Error:', error);
      return { success: false, message: 'Could not connect to registration server. Please try again later.' };
    }
  };

  // 2. Login API Call with JWT Token Save
  const loginStudent = async (credentials: any): Promise<{ success: boolean; message: string }> => {
    if (isOffline) {
      return { success: false, message: 'You are currently offline. Login requires an internet connection!' };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (data.success && data.token && data.student) {
        setToken(data.token);
        setStudent(data.student);
        setIsAuthenticated(true);
        localStorage.setItem('jwt_token', data.token);
        localStorage.setItem('student_profile', JSON.stringify(data.student));
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Invalid mail address or password!' };
      }
    } catch (error) {
      console.error('Login API Error:', error);
      return { success: false, message: 'Could not connect to authentication server. Please try again later.' };
    }
  };

  // 3. Logout handler
  const logoutStudent = () => {
    setToken(null);
    setStudent(null);
    setIsAuthenticated(false);
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('student_profile');
  };

  // 4. Force check session validity
  const triggerSessionCheck = async (): Promise<void> => {
    if (!token || isOffline) return;
    try {
      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!data.success) {
        logoutStudent();
      }
    } catch (e) {
      console.error('Session validation error:', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        student,
        token,
        loading,
        isOffline,
        registerStudent,
        loginStudent,
        logoutStudent,
        triggerSessionCheck
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be utilized inside an AuthProvider wrapper.');
  }
  return context;
};
