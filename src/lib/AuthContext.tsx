import React, { createContext, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  user: any | null; // For admin session or student metadata
  studentData: any | null;
  role: 'admin' | 'student' | null;
  isLoading: boolean;
  logout: () => void;
  loginAsStudent: (nisn: string, data: any) => void;
  loginAsAdmin: (username: string) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  studentData: null,
  role: null,
  isLoading: true,
  logout: () => {},
  loginAsStudent: () => {},
  loginAsAdmin: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [studentData, setStudentData] = useState<any | null>(null);
  const [role, setRole] = useState<'admin' | 'student' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for sessions in localStorage
    const savedStudent = localStorage.getItem('student_session');
    const savedAdmin = localStorage.getItem('admin_session');

    if (savedAdmin) {
      setRole('admin');
      setUser({ username: savedAdmin });
    } else if (savedStudent) {
      try {
        const data = JSON.parse(savedStudent);
        setStudentData(data);
        setRole('student');
      } catch (e) {
        localStorage.removeItem('student_session');
      }
    }
    setIsLoading(false);
  }, []);

  const loginAsStudent = (nisn: string, data: any) => {
    const sessionData = { ...data, nisn };
    localStorage.setItem('student_session', JSON.stringify(sessionData));
    setStudentData(sessionData);
    setRole('student');
  };

  const loginAsAdmin = (username: string) => {
    localStorage.setItem('admin_session', username);
    setUser({ username });
    setRole('admin');
  };

  const logout = () => {
    localStorage.removeItem('student_session');
    localStorage.removeItem('admin_session');
    setUser(null);
    setStudentData(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, studentData, role, isLoading, logout, loginAsStudent, loginAsAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
