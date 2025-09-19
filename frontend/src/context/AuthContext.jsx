import { createContext, useEffect, useState } from "react";
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const mode = localStorage.getItem("mode");
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (token) {
      setAuthenticated(true);
    }
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
    if (mode) {
      setDark(JSON.parse(mode));
    }
  }, []);

  const login = (creadetials) => {
    setAuthenticated(true);
    setUser(creadetials);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthenticated(false);
    setUser(null);
  };

  const modeChange = () => {
    localStorage.setItem("mode", `${!dark}`);
    setDark(!dark);
  };
  return (
    <AuthContext.Provider
      value={{ authenticated, user, dark, login, logout, modeChange }}
    >
      {children}
    </AuthContext.Provider>
  );
};
