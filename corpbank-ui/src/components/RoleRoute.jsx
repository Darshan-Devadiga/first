// RoleRoute.jsx
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { store } from "../store";

export default function RoleRoute({ roles, children }) {
  const user = useSelector((state) => state.auth.user);

  if (!user) return <Navigate to="/login" />;
  
  // Normalize user role for comparison
  const userRole = user.role?.replace('ROLE_', '') || '';
  const normalizedRoles = roles.map(role => role.toUpperCase());
  
  if (!normalizedRoles.includes(userRole.toUpperCase())) {
    return <Navigate to="/login" />;
  }

  return children;
}
