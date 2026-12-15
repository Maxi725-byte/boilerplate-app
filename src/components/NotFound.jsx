import { Link } from "react-router-dom";
import Lottie from "lottie-react";
import LottieNotFound from "@assets/animations/not-found.json";

const stylesSVG = {
  maxWidth: "18rem",
};

const NotFound = () => {
  return (
    <section className="w-full flex justify-center items-center">
      <div className="text-center">
        <div className="flex justify-center">
          <Lottie animationData={LottieNotFound} style={stylesSVG} />
        </div>
        <div className="text-xl mb-4">
          <p className="mb-1">
            <strong>Oops!</strong> Parece que no encontraste nada.
          </p>
          <p className="text-sm">
            Intenta de nuevo o contacta a los administradores
          </p>
          <p className="text-sm">para la asignación de esta sección</p>
        </div>
        <Link
          className="py-2 rounded-3xl px-4 bg-gray-200 text-gray-700 hover:bg-gray-300 transition duration-300"
          style={{ textDecoration: "none" }}
          to="/"
        >
          <i className="fas fa-arrow-left me-2"></i>
          Regresar
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
