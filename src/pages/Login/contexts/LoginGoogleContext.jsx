import { createContext, useContext } from "react";
import { useLoginGoogle } from "../hooks/useLoginGoogle";

const loginGoogleContext = createContext();

export function LoginGoogleProvider({ children }) {
  const google = useLoginGoogle();
  return (
    <loginGoogleContext.Provider value={{ ...google }}>
      {children}
    </loginGoogleContext.Provider>
  );
}

export const useLoginGoogleContext = () => {
  return useContext(loginGoogleContext);
};
