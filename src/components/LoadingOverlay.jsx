import ReactDOM from "react-dom";
// import { Spinner } from "@heroui/react"; // O cualquier otra librería de spinners

const LoadingOverlay = ({ isLoading }) => {
  if (!isLoading) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[99] flex items-center justify-center bg-black bg-opacity-30">
      <span className="loader"></span>
    </div>,
    document.getElementById("loading-root")
  );
};

export default LoadingOverlay;
