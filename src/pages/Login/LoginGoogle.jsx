import { useEffect } from "react";
import { useLoginGoogleContext } from "./contexts/LoginGoogleContext";
import Loading from "../../components/Loading";
import { Toaster } from "react-hot-toast";

const LoginGoogle = () => {
  const { handleLoginGoogle, loading } = useLoginGoogleContext();

  useEffect(() => {
    handleLoginGoogle();
  }, []);

  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <>
          <h4>Redirigiendo...</h4>
        </>
      )}

      <Toaster
        position="top-center"
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          className: "",
          style: {
            border: "1px solid rgba(255, 255, 255, 0.18)",
            boxShadow: "0 2px 8px 0 rgba(85, 143, 231, 0.267)",
            fontSize: "16px",
          },
        }}
      />
    </>
  );
};

export default LoginGoogle;
