import { Navigate } from "react-router-dom";
import { useAuth } from "@hooks/useAuth";

const PrivateRoute = ({ children }) => {
  const auth = useAuth();

  return auth.isAuth ? children : <Navigate to="/" replace />;
};

export default PrivateRoute;
