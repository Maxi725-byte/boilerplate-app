import { useDispatch } from "react-redux";
import { postNuevoTicket } from "@src/slices/helpdeskSlice";
import { useState } from "react";
import toast from "react-hot-toast";

export const useHelpdesk = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const handleGenerarTicket = async (data, onClose) => {
    let formData = new FormData();

    formData.append("categoriaId", 1);
    formData.append("menu", data.menu);
    formData.append("submenu", data.submenu);
    formData.append("cc", data.cc);
    formData.append("asunto", data.asunto);
    formData.append("descripcion", data.descripcion);

    if (data.files.length > 0) {
      data.files.forEach((_archivo) => formData.append("files", _archivo.file));
    }

    setLoading(true);

    try {
      const response = await dispatch(postNuevoTicket(formData)).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, {
          theme: "colored",
          autoClose: 2500,
        });
        return;
      }

      toast.success(
        <div>
          <div className="text-lg font-semibold">Folio #{data.folio}</div>
          <div>Se creó el ticket correctamente</div>
          <i className="text-[0.8rem]">
            En breve te daremos respuesta con tu solicitud
          </i>
        </div>,
        {
          duration: 8000,
        }
      );

      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.log(error);

      toast.error(error.message, {
        theme: "colored",
        autoClose: 2500,
      });
    }

    setLoading(false);
  };

  return { loading, setLoading, handleGenerarTicket };
};
