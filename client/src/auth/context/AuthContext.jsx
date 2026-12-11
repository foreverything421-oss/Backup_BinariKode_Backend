import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  loading: true,
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // On mount, try to restore session from cookie
  const fetchCurrentUser = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const { data } = await authService.me();
      dispatch({ type: 'SET_USER', payload: data.data });
    } catch {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (credentials) => {
    try {
      const { data } = await authService.login(credentials);
      if (data?.data?.token) {
        localStorage.setItem('token', data.data.token);
      }
      if (data?.data?.collegeCode) {
        localStorage.setItem('collegeCode', data.data.collegeCode);
      }
      if (data?.data?.role === 'super_admin') {
        localStorage.removeItem('collegeCode');
        sessionStorage.removeItem('collegeCode');
      }
      dispatch({ type: 'SET_USER', payload: data.data });
      return data.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout API notification failed (session locally invalidated):', err);
    } finally {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      localStorage.removeItem('collegeCode');
      sessionStorage.removeItem('collegeCode');
      dispatch({ type: 'LOGOUT' });
    }
  };

  const register = async (userData) => {
    const { data } = await authService.register(userData);
    return data;
  };

  const updateFirstTimePassword = async ({ newPassword, confirmPassword }) => {
    try {
      const { data } = await authService.setFirstTimePassword({ newPassword, confirmPassword });
      if (data?.data?.token) {
        localStorage.setItem('token', data.data.token);
      }
      if (data?.data?.collegeCode) {
        localStorage.setItem('collegeCode', data.data.collegeCode);
      }
      dispatch({ type: 'SET_USER', payload: data.data });
      return data.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        register,
        updateFirstTimePassword,
        refetch: fetchCurrentUser,
        setUser: (updatedUser) => dispatch({ type: 'SET_USER', payload: updatedUser }),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
};

export default AuthContext;
