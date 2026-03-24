import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("pa_token");
    const username = localStorage.getItem("pa_username");
    const user_id = localStorage.getItem("pa_user_id");
    if (token && username) setUser({ token, username, user_id });
  }, []);

  const loginUser = (data) => {
    localStorage.setItem("pa_token", data.token);
    localStorage.setItem("pa_username", data.username);
    localStorage.setItem("pa_user_id", data.user_id);
    setUser(data);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
