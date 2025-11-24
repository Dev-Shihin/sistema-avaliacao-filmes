import { useState, useEffect } from "react";
import axios from "../config/axios";
import { useNavigate } from "react-router-dom";

export default function useAuth() {
  const [isLogged, setIsLogged] = useState(false);
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const savedId = localStorage.getItem("userId");
    const savedUsername = localStorage.getItem("username");

    if (savedId && savedUsername) {
      setIsLogged(true);
      setUserId(savedId);
      setUsername(savedUsername);
    } else {
      setIsLogged(false);
      setUserId(null);
      setUsername("");
    }
    setLoading(false);
  }, []);

  const logout = async () => {
    try {
      await axios.post("/api/users/logout");
    } catch (err) {
      console.error("Erro no logout:", err);
    } finally {
      localStorage.removeItem("userId");
      localStorage.removeItem("username");
      setIsLogged(false);
      setUserId(null);
      setUsername("");
      navigate("/");
    }
  };

  return { isLogged, username, userId, loading, logout };
}