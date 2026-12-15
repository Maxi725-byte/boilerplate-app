import { Navigate } from "react-router-dom";
import { useAuth } from "@hooks/useAuth";

const PublicRoute = ({ children }) => {
  const auth = useAuth();

  return !auth.isAuth ? children : <Navigate to="/inicio" />;
};

export default PublicRoute;
