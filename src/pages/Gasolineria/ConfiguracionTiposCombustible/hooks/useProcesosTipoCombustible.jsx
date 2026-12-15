import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  deleteTipoCombustible,
  getTiposCombustible,
  postTipoCombustible,
  putTipoCombustible,
} from "../slices/tiposCombustibleSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 3000 };

export const useProcesosTipoCombustible = () => {
  const dispatch = useDispatch();
  const [listaTiposCombustible, setListaTiposCombustible] = useState([]);
  const [loadingLista, setLoadingLista] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const handleCargarListaTiposCombustible = async () => {
    setLoadingLista(true);
    try {
      const respuesta = await dispatch(getTiposCombustible({})).unwrap();
      const { error, message, data } = respuesta;
      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      // Extrae la lista limpia de entidad si viene paginada o data si es un arreglo
      const arregloLimpio = Array.isArray(data?.entidad)
        ? data.entidad
        : Array.isArray(data)
        ? data
        : [];

      setListaTiposCombustible(arregloLimpio);
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingLista(false);
    }
  };

  const handleAgregarTipoCombustible = async (
    datosTipoCombustible,
    cerrarModal,
  ) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        postTipoCombustible(datosTipoCombustible),
      ).unwrap();
      const { error, message } = respuesta;
      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      toast.success(message || "Tipo de combustible agregado correctamente", OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaTiposCombustible();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEditarTipoCombustible = async (
    idMaqintCatTipoCombustible,
    datosTipoCombustible,
    cerrarModal,
  ) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        putTipoCombustible({
          idMaqintCatTipoCombustible,
          ...datosTipoCombustible,
        }),
      ).unwrap();
      const { error, message, hasChanged } = respuesta;
      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      if (hasChanged === false) {
        toast(message, OPCIONES_TOAST);
      } else {
        toast.success(message || "Tipo de combustible actualizado correctamente", OPCIONES_TOAST);
      }
      cerrarModal();
      await handleCargarListaTiposCombustible();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEliminarTipoCombustible = async (
    idMaqintCatTipoCombustible,
    cerrarModal,
  ) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        deleteTipoCombustible(idMaqintCatTipoCombustible),
      ).unwrap();
      const { error, message } = respuesta;
      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      toast.success(message || "Tipo de combustible eliminado correctamente", OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaTiposCombustible();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  return {
    listaTiposCombustible,
    loadingLista,
    loadingAccion,
    handleCargarListaTiposCombustible,
    handleAgregarTipoCombustible,
    handleEditarTipoCombustible,
    handleEliminarTipoCombustible,
  };
};