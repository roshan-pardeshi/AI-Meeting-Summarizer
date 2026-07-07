import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { 
  auth as firebaseAuth, 
  googleProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup
} from '../services/firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Synchronize authentication state on component mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Validate token with profile fetch
          const res = await api.get('/auth/profile');
          setUser(res.data.data);
          localStorage.setItem('user', JSON.stringify(res.data.data));
        } catch (error) {
          console.error("Session token validation failed:", error.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  /**
   * Register a user with email/password (Traditional backend registration)
   */
  const register = async (name, email, password) => {
    setLoading(true);
    try {
      // 1. If Firebase is active, we can register inside Firebase and then sync
      if (firebaseAuth) {
        const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
        const fbUser = userCredential.user;
        const fbToken = await fbUser.getIdToken();
        
        // Sync Firebase user details with our backend
        localStorage.setItem('token', fbToken);
        const res = await api.get('/auth/profile'); // Protected route auto-registers inside backend protecting middleware
        setUser(res.data.data);
        localStorage.setItem('user', JSON.stringify(res.data.data));
        setLoading(false);
        return { success: true };
      } else {
        // Fallback to custom backend auth
        const res = await api.post('/auth/register', { name, email, password });
        const { token, ...userData } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setLoading(false);
        return { success: true };
      }
    } catch (error) {
      setLoading(false);
      const msg = error.response?.data?.message || error.message || 'Registration failed';
      throw new Error(msg);
    }
  };

  /**
   * Login a user with email/password
   */
  const login = async (email, password) => {
    setLoading(true);
    try {
      if (firebaseAuth) {
        const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
        const fbUser = userCredential.user;
        const fbToken = await fbUser.getIdToken();
        
        localStorage.setItem('token', fbToken);
        const res = await api.get('/auth/profile'); // Sync with mysql
        setUser(res.data.data);
        localStorage.setItem('user', JSON.stringify(res.data.data));
        setLoading(false);
        return { success: true };
      } else {
        // Fallback to custom backend auth
        const res = await api.post('/auth/login', { email, password });
        const { token, ...userData } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setLoading(false);
        return { success: true };
      }
    } catch (error) {
      setLoading(false);
      const msg = error.response?.data?.message || error.message || 'Login failed';
      throw new Error(msg);
    }
  };

  /**
   * Google Social Login via Firebase popup
   */
  const loginWithGoogle = async () => {
    if (!firebaseAuth || !googleProvider) {
      throw new Error("Firebase Authentication is not fully configured yet.");
    }
    
    setLoading(true);
    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const fbToken = await result.user.getIdToken();
      
      localStorage.setItem('token', fbToken);
      const res = await api.get('/auth/profile'); // Sync or fetch profile on MySQL
      setUser(res.data.data);
      localStorage.setItem('user', JSON.stringify(res.data.data));
      setLoading(false);
      return { success: true };
    } catch (error) {
      setLoading(false);
      const msg = error.response?.data?.message || error.message || 'Google Auth failed';
      throw new Error(msg);
    }
  };

  /**
   * Logout user
   */
  const logout = async () => {
    setLoading(true);
    try {
      if (firebaseAuth) {
        await signOut(firebaseAuth);
      }
    } catch (err) {
      console.warn("Firebase signout warning:", err.message);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated: !!user,
      register,
      login,
      loginWithGoogle,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
