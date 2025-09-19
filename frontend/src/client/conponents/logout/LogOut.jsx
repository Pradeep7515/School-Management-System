import React, { useContext, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";

export default function LogOut() {
  const { logout } = useContext(AuthContext);
  logout();
  return <Navigate to="/login" replace />;
}
