import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";

export default function LogOut() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    logout(); // ✅ called after render
    navigate("/login"); // redirect safely
  }, [logout, navigate]);

  return <div>Logging out...</div>; // optional placeholder
}
