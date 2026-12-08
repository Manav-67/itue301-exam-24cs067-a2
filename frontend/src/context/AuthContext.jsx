import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    customer: null,
    token: null,
    role: null,
  });

  const login = ({ customer, token, role }) => {
    setAuth({
      customer: customer || null,
      token: token || null,
      role: role || customer?.role || 'customer',
    });
  };

  const logout = () => {
    setAuth({
      customer: null,
      token: null,
      role: null,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
