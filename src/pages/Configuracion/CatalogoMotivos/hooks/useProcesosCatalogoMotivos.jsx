import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  postMotivo,
  getMotivos,
  getMotivo,
  putMotivo,
  deleteMotivo,
} from "../slices/catalogoMotivosSlice";
import { toast } from "sonner";

export const useProcesosCatalogoMotivos = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [dataCatalogoMotivo, setDataCatalogoMotivo] = useState({
    motvos: [],
    paginacion: {
      total: 0,
      pagina: 1,
      limit: 10,
    },
  });
  const [infoCatalogoMotivo, setInfoCatalogoMotivo] = useState({}); // [id, setInfoCatalogoMotivo

  const handleObtenerListaCatalogoMotivos = async () => {
    setLoading(true);

    try {
      const response = await dispatch(getMotivos()).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, {
          duration: 2500,
        });

        return;
      }

      setDataCatalogoMotivo(data);
    } catch (error) {
      console.log(error);

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al obtener la lista de motivos, intente de nuevo o
            contacte a los administradores
          </p>
          <p className="text-tiny">{error.message}</p>
        </div>,
        {
          duration: 7000,
          closeButton: true,
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoadListaCatalogoMotivos = async (page = 1, needle) => {
    let params = {};

    if (needle && needle.split("").length <= 1) {
      return;
    }

    if (needle) {
      params.busqueda = needle;
    }

    params.pagina = page;

    try {
      const response = await dispatch(getMotivos(params)).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, {
          duration: 2500,
        });

        return;
      }

      setDataCatalogoMotivo(data);
    } catch (error) {
      console.log(error);

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al buscar el motivo, intente de nuevo o contacte a
            los administradores
          </p>
          <p className="text-tiny">{error.message}</p>
        </div>,
        {
          duration: 7000,
          closeButton: true,
        }
      );
    }
  };

  const handleGetCatalogoMotivo = async (id) => {
    try {
      const response = await dispatch(getMotivo(id)).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, {
          duration: 2500,
        });

        return;
      }

      setInfoCatalogoMotivo(data);
    } catch (error) {
      console.log(error);

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al obtener el motivo, intente de nuevo o contacte a
            los administradores
          </p>
          <p className="text-tiny">{error.message}</p>
        </div>,
        {
          duration: 7000,
          closeButton: true,
        }
      );
    }
  };

  const handleClearInfoCatalogoMotivo = () => setInfoCatalogoMotivo({});

  const handleAgregarCatalogoMotivo = async (data, callback) => {
    try {
      const response = await dispatch(postMotivo(data)).unwrap();
      const { error, message } = response;

      if (error) {
        toast.error(message, {
          duration: 3500,
        });

        return;
      }

      await handleLoadListaCatalogoMotivos(data.page, data.needle);

      toast.success("Se agregó el motivo correctamente", {
        duration: 2500,
      });

      setTimeout(() => {
        callback();
      }, 500);
    } catch (error) {
      console.log(error);

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al guardar el motivo, intente de nuevo o contacte a
            los administradores
          </p>
          <p className="text-tiny">{error.message}</p>
        </div>,
        {
          duration: 7000,
          closeButton: true,
        }
      );
    }
  };

  const handleEditarCatalogoMotivo = async (data, callback) => {
    try {
      const response = await dispatch(putMotivo(data)).unwrap();
      const { error, message } = response;

      if (error) {
        toast.error(message, {
          duration: 3500,
        });

        return;
      }

      await handleLoadListaCatalogoMotivos(data.page, data.needle);

      toast.success("Se editó el motivo correctamente", {
        duration: 2500,
      });

      setTimeout(() => {
        callback();
      }, 500);
    } catch (error) {
      console.log(error);

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al actualizar el motivo, intente de nuevo o
            contacte a los administradores
          </p>
          <p className="text-tiny">{error.message}</p>
        </div>,
        {
          duration: 7000,
          closeButton: true,
        }
      );
    }
  };

  const handleEliminarCatalogoMotivo = async (
    id,
    onClose,
    sendingHandler,
    filters
  ) => {
    sendingHandler();

    try {
      const response = await dispatch(deleteMotivo(id)).unwrap();
      const { error, message } = response;

      sendingHandler();

      if (error) {
        toast.error(message, {
          duration: 3500,
        });

        return;
      }

      await handleLoadListaCatalogoMotivos(filters.page, filters.needle);

      toast.success("Se eliminó el motivo correctamente", {
        duration: 2500,
      });

      setTimeout(() => {
        onClose();
      }, 500);
    } catch (error) {
      console.log(error);
      sendingHandler();

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al eliminar el motivo, intente de nuevo o contacte
            a los administradores
          </p>
          <p className="text-tiny">{error.message}</p>
        </div>,
        {
          duration: 7000,
          closeButton: true,
        }
      );
    }
  };

  return {
    loading,
    dataCatalogoMotivo,
    infoCatalogoMotivo,
    handleClearInfoCatalogoMotivo,
    handleAgregarCatalogoMotivo,
    handleObtenerListaCatalogoMotivos,
    handleLoadListaCatalogoMotivos,
    handleGetCatalogoMotivo,
    handleEditarCatalogoMotivo,
    handleEliminarCatalogoMotivo,
  };
};
