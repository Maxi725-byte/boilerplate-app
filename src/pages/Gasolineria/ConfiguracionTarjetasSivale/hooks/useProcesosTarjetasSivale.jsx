import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  deleteTarjetaSivale,
  getTarjetasSivale,
  postTarjetaSivale,
  putTarjetaSivale,
} from "../slices/tarjetasSivaleSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 3000 };

export const useProcesosTarjetasSivale = () => {
  const dispatch = useDispatch();
  const [listaTarjetas, setListaTarjetas] = useState([]);
  const [loadingLista, setLoadingLista] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const handleCargarListaTarjetas = async () => {
    setLoadingLista(true);
    try {
      const respuesta = await dispatch(getTarjetasSivale({})).unwrap();
      const { error, message, data } = respuesta;
      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      setListaTarjetas(data ?? []);
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingLista(false);
    }
  };

  const handleAgregarTarjeta = async (datosTarjeta, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(postTarjetaSivale(datosTarjeta)).unwrap();
      const { error, message, hasData } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      toast.success(message, OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaTarjetas();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEditarTarjeta = async (
    idMaqintTarjeta,
    datosTarjeta,
    cerrarModal,
  ) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        putTarjetaSivale({ idMaqintTarjeta, datosTarjeta }),
      ).unwrap();
      const { error, message, hasData, hasChanged } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      if (hasChanged) {
        toast.success(message, OPCIONES_TOAST);
      } else {
        toast(message, OPCIONES_TOAST);
      }
      cerrarModal();
      await handleCargarListaTarjetas();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEliminarTarjeta = async (idMaqintTarjeta, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        deleteTarjetaSivale(idMaqintTarjeta),
      ).unwrap();
      const { error, message, hasData } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      toast.success(message, OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaTarjetas();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  return {
    listaTarjetas,
    loadingLista,
    loadingAccion,
    handleCargarListaTarjetas,
    handleAgregarTarjeta,
    handleEditarTarjeta,
    handleEliminarTarjeta,
  };
};