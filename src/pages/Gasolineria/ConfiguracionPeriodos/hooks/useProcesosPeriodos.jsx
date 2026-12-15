import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  deletePeriodo,
  getPeriodos,
  postPeriodo,
  putCerrarPeriodo,
  putPeriodo,
} from "../slices/periodosSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 3500 };
const STORAGE_ESTATUS_KEY = "maqint_periodos_estatus";

const obtenerEstatusLocales = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_ESTATUS_KEY)) || {};
  } catch {
    return {};
  }
};

const guardarEstatusLocal = (id, estatus) => {
  const actuales = obtenerEstatusLocales();
  actuales[String(id)] = estatus;
  localStorage.setItem(STORAGE_ESTATUS_KEY, JSON.stringify(actuales));
};

const eliminarEstatusLocal = (id) => {
  const actuales = obtenerEstatusLocales();
  delete actuales[String(id)];
  localStorage.setItem(STORAGE_ESTATUS_KEY, JSON.stringify(actuales));
};

export const useProcesosPeriodos = () => {
  const dispatch = useDispatch();
  const [listaPeriodos, setListaPeriodos] = useState([]);
  const [loadingLista, setLoadingLista] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const validarPeriodoAbiertoUnico = (estatusDestino, idExcluir = null) => {
    if (estatusDestino !== "ABIERTO") return true;
    const abierto = listaPeriodos.find(
      (p) =>
        p.estatus === "ABIERTO" &&
        String(p.idMaqintPeriodo) !== String(idExcluir)
    );
    if (abierto) {
      toast.error(
        `Ya existe un periodo abierto (Semana ${abierto.semana}, ${abierto.anio}). Ciérralo antes de abrir otro.`,
        OPCIONES_TOAST
      );
      return false;
    }
    return true;
  };

  const handleCargarListaPeriodos = async () => {
    setLoadingLista(true);
    try {
      const respuesta = await dispatch(getPeriodos({})).unwrap();
      const { error, message, data } = respuesta;
      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      const estatusGuardados = obtenerEstatusLocales();
      const listaConEstatus = (data ?? []).map((p) => {
        const override = estatusGuardados[String(p.idMaqintPeriodo)];
        return override ? { ...p, estatus: override } : p;
      });
      setListaPeriodos(listaConEstatus);
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingLista(false);
    }
  };

  const handleAgregarPeriodo = async (datosPeriodo, cerrarModal) => {
    if (!validarPeriodoAbiertoUnico(datosPeriodo.estatus)) return;

    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(postPeriodo(datosPeriodo)).unwrap();
      const { error, message, hasData, data: resData } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }

      const idNuevo = resData?.idMaqintPeriodo || resData?.id;
      if (idNuevo && datosPeriodo.estatus) {
        if (datosPeriodo.estatus === "CERRADO") {
          await dispatch(putCerrarPeriodo(idNuevo)).unwrap();
        }
        guardarEstatusLocal(idNuevo, datosPeriodo.estatus);
      }

      toast.success(message, OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaPeriodos();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEditarPeriodo = async (
    idMaqintPeriodo,
    datosPeriodo,
    cerrarModal,
  ) => {
    if (!validarPeriodoAbiertoUnico(datosPeriodo.estatus, idMaqintPeriodo)) return;

    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        putPeriodo({ idMaqintPeriodo, datosPeriodo }),
      ).unwrap();
      const { error, message, hasData } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }

      if (datosPeriodo.estatus === "CERRADO") {
        await dispatch(putCerrarPeriodo(idMaqintPeriodo)).unwrap();
      }

      guardarEstatusLocal(idMaqintPeriodo, datosPeriodo.estatus);

      toast.success("Periodo actualizado correctamente", OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaPeriodos();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleCambiarEstatusPeriodo = async (periodo, nuevoEstatus) => {
    if (!validarPeriodoAbiertoUnico(nuevoEstatus, periodo.idMaqintPeriodo)) return;

    setLoadingAccion(true);
    try {
      if (nuevoEstatus === "CERRADO") {
        const respuesta = await dispatch(
          putCerrarPeriodo(periodo.idMaqintPeriodo),
        ).unwrap();
        if (respuesta?.error) {
          toast.error(respuesta.message, OPCIONES_TOAST);
          return;
        }
      } else {
        const datosPeriodo = {
          anio: periodo.anio,
          semana: periodo.semana,
          fechaInicio: periodo.fechaInicio?.split("T")[0] || periodo.fechaInicio,
          fechaFin: periodo.fechaFin?.split("T")[0] || periodo.fechaFin,
          estatus: nuevoEstatus,
        };
        await dispatch(
          putPeriodo({
            idMaqintPeriodo: periodo.idMaqintPeriodo,
            datosPeriodo,
          }),
        ).unwrap();
      }

      guardarEstatusLocal(periodo.idMaqintPeriodo, nuevoEstatus);
      toast.success(`Estatus cambiado a ${nuevoEstatus}`, OPCIONES_TOAST);
      await handleCargarListaPeriodos();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleCerrarPeriodo = async (idMaqintPeriodo, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        putCerrarPeriodo(idMaqintPeriodo),
      ).unwrap();
      const { error, message, hasData } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      guardarEstatusLocal(idMaqintPeriodo, "CERRADO");
      toast.success(message, OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaPeriodos();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEliminarPeriodo = async (idMaqintPeriodo, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(deletePeriodo(idMaqintPeriodo)).unwrap();
      const { error, message, hasData } = respuesta;
      if (error || !hasData) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }
      eliminarEstatusLocal(idMaqintPeriodo);
      toast.success(message, OPCIONES_TOAST);
      cerrarModal();
      await handleCargarListaPeriodos();
    } catch (error) {
      console.log(error);
      toast.error(error?.message, OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  return {
    listaPeriodos,
    loadingLista,
    loadingAccion,
    handleCargarListaPeriodos,
    handleAgregarPeriodo,
    handleEditarPeriodo,
    handleCambiarEstatusPeriodo,
    handleCerrarPeriodo,
    handleEliminarPeriodo,
  };
};