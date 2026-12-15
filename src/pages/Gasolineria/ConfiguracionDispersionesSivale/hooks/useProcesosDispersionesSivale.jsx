import { useState, useCallback, useMemo } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  getDispersionesSivale,
  postCrearDispersionSivale,
  putActualizarDispersionSivale,
  deleteEliminarDispersionSivale,
  getTarjetasSivale,
  postCrearTarjetaSivale,
  putActualizarTarjetaSivale,
} from "../slices/dispersionesSivaleSlice";
import { getSaldos } from "../../ConfiguracionSaldos/slices/saldosCiudadSlice";
import { getPeriodos, getPeriodoActivo } from "../../ConfiguracionPeriodos/slices/periodosSlice";
import { getCatDesarrollos } from "../../ConfiguracionSolicitudesSemanales/slices/solicitudesSemanalesSlice";
import { getCatTiposCombustible } from "../../ConfiguracionPreciosCombustible/slices/preciosCombustibleSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 4000 };

const extraerMensajeError = (error, fallback) =>
  error?.response?.data?.message ||
  error?.data?.message ||
  error?.message ||
  fallback;

const extraerArreglo = (res, claves = []) => {
  const data = res?.data;
  if (Array.isArray(data?.entidad)) return data.entidad;
  for (const clave of claves) {
    if (Array.isArray(data?.[clave])) return data[clave];
  }
  if (Array.isArray(data)) return data;
  return [];
};

const normalizarFechaParaSql = (fechaRaw) => {
  if (!fechaRaw) {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day} 12:00:00`;
  }
  const str = String(fechaRaw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return `${str.slice(0, 10)} 12:00:00`;
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${y}-${m}-${day} 12:00:00`;
  }
  return str.replace("T", " ");
};

export const useProcesosDispersionesSivale = () => {
  const dispatch = useDispatch();

  const [loadingLista, setLoadingLista] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const [catPeriodos, setCatPeriodos] = useState([]);
  const [catDesarrollos, setCatDesarrollos] = useState([]);
  const [catTiposCombustible, setCatTiposCombustible] = useState([]);
  const [listaTarjetas, setListaTarjetas] = useState([]);
  const [listaBolsas, setListaBolsas] = useState([]);
  const [listaDispersiones, setListaDispersiones] = useState([]);

  /* ---------------------------- Catálogos y Tarjetas ---------------------------- */
  const handleCargarCatalogosBase = useCallback(async () => {
    try {
      const [respPeriodos, respActivo, respDesarrollos, respTipos, respTarjetas] =
        await Promise.all([
          dispatch(getPeriodos({})).unwrap(),
          dispatch(getPeriodoActivo({})).catch(() => null),
          dispatch(getCatDesarrollos({})).unwrap(),
          dispatch(getCatTiposCombustible({})).unwrap(),
          dispatch(getTarjetasSivale({})).unwrap(),
        ]);

      const rawPeriodos = extraerArreglo(respPeriodos, ["periodos"]);
      const rawActivo = respActivo?.data?.entidad || respActivo?.data || null;

      const combinados = [...rawPeriodos];
      if (rawActivo) {
        const activos = Array.isArray(rawActivo) ? rawActivo : [rawActivo];
        activos.forEach((act) => {
          const idAct = String(act?.idMaqintPeriodo || act?.id || "");
          if (
            idAct &&
            !combinados.some((p) => String(p.idMaqintPeriodo || p.id) === idAct)
          ) {
            combinados.unshift({ ...act, estatus: act.estatus || "ABIERTO" });
          }
        });
      }

      let estatusGuardados = {};
      try {
        estatusGuardados =
          JSON.parse(localStorage.getItem("maqint_periodos_estatus")) || {};
      } catch {
        estatusGuardados = {};
      }

      setCatPeriodos(
        combinados.map((p) => {
          const override = estatusGuardados[String(p.idMaqintPeriodo || p.id)];
          return override ? { ...p, estatus: override } : p;
        })
      );

      setCatDesarrollos(extraerArreglo(respDesarrollos, ["desarrollos"]));
      setCatTiposCombustible(extraerArreglo(respTipos, ["tiposCombustible"]));
      setListaTarjetas(extraerArreglo(respTarjetas, ["tarjetas"]));
    } catch (error) {
      console.error(error);
      toast.error("Error al cargar catálogos de Sí Vale", OPCIONES_TOAST);
    }
  }, [dispatch]);

  /* ---------------------------- Datos por Período ---------------------------- */
  const handleCargarDatosPeriodo = useCallback(
    async (idPeriodo) => {
      if (!idPeriodo) return;
      setLoadingLista(true);
      try {
        const idNum = Number(idPeriodo);
        const [respDispersiones, respSaldos, respTarjetas] = await Promise.all([
          dispatch(
            getDispersionesSivale({
              idPeriodo: idNum,
              fkIdMaqintPeriodo: idNum,
            })
          ).unwrap(),
          dispatch(getSaldos({ fkIdMaqintPeriodo: idNum })).unwrap(),
          dispatch(getTarjetasSivale({})).unwrap(),
        ]);

        const todasDispersiones = extraerArreglo(respDispersiones, [
          "dispersiones",
          "dispersionesSivale",
        ]);

        const filtradasPorPeriodo = todasDispersiones.filter((d) => {
          const pId = d.idPeriodo ?? d.fkIdMaqintPeriodo ?? d.id_periodo;
          return pId === undefined || pId === null || Number(pId) === idNum;
        });

        setListaDispersiones(filtradasPorPeriodo);
        setListaBolsas(extraerArreglo(respSaldos, ["saldos"]));
        setListaTarjetas(extraerArreglo(respTarjetas, ["tarjetas"]));
      } catch (error) {
        console.error(error);
        toast.error(
          extraerMensajeError(error, "Ocurrió un error al consultar las dispersiones"),
          OPCIONES_TOAST
        );
      } finally {
        setLoadingLista(false);
      }
    },
    [dispatch]
  );

  /* ---------------------------- Tarjetas Sí Vale ---------------------------- */
  const handleAgregarTarjeta = async ({ ultimos4Digitos, activa = 1 }, onSuccess) => {
    const limpio = String(ultimos4Digitos || "").replace(/\D/g, "").slice(-4);
    if (limpio.length !== 4) {
      toast.error("Ingresa exactamente los últimos 4 dígitos numéricos.", OPCIONES_TOAST);
      return;
    }

    setLoadingAccion(true);
    try {
      const numeroEnmascarado = `XXXX-${limpio}`;
      const res = await dispatch(
        postCrearTarjetaSivale({
          numeroEnmascarado,
          activa: activa ? 1 : 0,
        })
      ).unwrap();

      if (res?.error) {
        toast.error(res.message, OPCIONES_TOAST);
        return;
      }

      toast.success("Tarjeta Sí Vale registrada correctamente", OPCIONES_TOAST);
      const respTarjetas = await dispatch(getTarjetasSivale({})).unwrap();
      setListaTarjetas(extraerArreglo(respTarjetas, ["tarjetas"]));
      if (typeof onSuccess === "function") onSuccess();
    } catch (error) {
      console.error(error);
      toast.error(
        extraerMensajeError(error, "No se pudo registrar la tarjeta"),
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleToggleTarjetaActiva = async (tarjeta) => {
    const idTarget = tarjeta.idMaqintTarjeta || tarjeta.id_maqint_tarjeta || tarjeta.id;
    const nuevoEstado = Number(tarjeta.activa) === 1 ? 0 : 1;

    setLoadingAccion(true);
    try {
      const res = await dispatch(
        putActualizarTarjetaSivale({
          id: idTarget,
          numeroEnmascarado: tarjeta.numeroEnmascarado,
          idUsuarioResponsable: tarjeta.idUsuarioResponsable ?? null,
          activa: nuevoEstado,
        })
      ).unwrap();

      if (res?.error) {
        toast.error(res.message, OPCIONES_TOAST);
        return;
      }

      setListaTarjetas((prev) =>
        prev.map((t) =>
          String(t.idMaqintTarjeta || t.id) === String(idTarget)
            ? { ...t, activa: nuevoEstado }
            : t
        )
      );
      toast.success(
        nuevoEstado === 1 ? "Tarjeta activada" : "Tarjeta desactivada",
        OPCIONES_TOAST
      );
    } catch (error) {
      console.error(error);
      toast.error(
        extraerMensajeError(error, "No se pudo actualizar el estado de la tarjeta"),
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  /* ---------------------------- Dispersiones Sí Vale ---------------------------- */
  const handleRegistrarDispersion = async (payload, idPeriodoActual, onSuccess) => {
    setLoadingAccion(true);
    try {
      const payloadLimpio = {
        ...payload,
        fechaDispersion: normalizarFechaParaSql(payload.fechaDispersion),
      };
      const res = await dispatch(postCrearDispersionSivale(payloadLimpio)).unwrap();
      if (res?.error) {
        toast.error(res.message, { ...OPCIONES_TOAST, duration: 5000 });
        return res.message;
      }

      const idCreado =
        res?.data?.idDispersion ||
        res?.data?.id_dispersion ||
        res?.data?.id ||
        null;

      if (payload.estatus === "APLICADA" && idCreado) {
        const resUpdate = await dispatch(
          putActualizarDispersionSivale({
            id: idCreado,
            monto: Number(payload.monto),
            fechaDispersion: payloadLimpio.fechaDispersion,
            referenciaSivale: payload.referenciaSivale ?? null,
            estatus: "APLICADA",
          })
        ).unwrap();

        if (resUpdate?.error) {
          toast.error(resUpdate.message, { ...OPCIONES_TOAST, duration: 5000 });
          return resUpdate.message;
        }
      }

      toast.success(
        payload.estatus === "APLICADA"
          ? "Dispersión autorizada y aplicada correctamente"
          : "Dispersión programada correctamente",
        OPCIONES_TOAST
      );

      await handleCargarDatosPeriodo(idPeriodoActual);
      if (typeof onSuccess === "function") onSuccess();
      return null;
    } catch (error) {
      console.error(error);
      const mensaje = extraerMensajeError(error, "Error al registrar la dispersión");
      toast.error(mensaje, { ...OPCIONES_TOAST, duration: 5000 });
      return mensaje;
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleCambiarEstatusDispersion = async (
    dispersion,
    nuevoEstatus,
    referenciaSivale,
    idPeriodoActual
  ) => {
    const idTarget = dispersion.idDispersion || dispersion.id_dispersion || dispersion.id;
    const estabaAplicada =
      String(dispersion.estatus || "").toUpperCase() === "APLICADA";

    setLoadingAccion(true);
    try {
      const fechaIso = normalizarFechaParaSql(dispersion.fechaDispersion);

      const res = await dispatch(
        putActualizarDispersionSivale({
          id: idTarget,
          monto: Number(dispersion.monto),
          fechaDispersion: fechaIso,
          referenciaSivale: referenciaSivale ?? dispersion.referenciaSivale ?? null,
          estatus: nuevoEstatus,
        })
      ).unwrap();

      if (res?.error) {
        toast.error(res.message, { ...OPCIONES_TOAST, duration: 5000 });
        return;
      }

      toast.success(
        nuevoEstatus === "APLICADA"
          ? "Dispersión autorizada y aplicada correctamente"
          : estabaAplicada
          ? "Dispersión cancelada y saldo revertido"
          : "Dispersión cancelada",
        OPCIONES_TOAST
      );
      await handleCargarDatosPeriodo(idPeriodoActual);
    } catch (error) {
      console.error(error);
      toast.error(
        extraerMensajeError(error, "No se pudo actualizar la dispersión"),
        { ...OPCIONES_TOAST, duration: 5000 }
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  const handleEliminarDispersion = async (idDispersion, idPeriodoActual) => {
    setLoadingAccion(true);
    try {
      const res = await dispatch(deleteEliminarDispersionSivale(idDispersion)).unwrap();
      if (res?.error) {
        toast.error(res.message, { ...OPCIONES_TOAST, duration: 5000 });
        return;
      }
      toast.success("Dispersión eliminada correctamente", OPCIONES_TOAST);
      await handleCargarDatosPeriodo(idPeriodoActual);
    } catch (error) {
      console.error(error);
      toast.error(
        extraerMensajeError(error, "Error al eliminar la dispersión"),
        { ...OPCIONES_TOAST, duration: 5000 }
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  /* ---------------------------- Métricas del Período ---------------------------- */
  const resumenPeriodo = useMemo(() => {
    let totalAplicado = 0;
    let conteoAplicadas = 0;
    let conteoProgramadas = 0;
    let conteoCanceladas = 0;

    listaDispersiones.forEach((d) => {
      const est = String(d.estatus || "").toUpperCase();
      if (est === "APLICADA") {
        totalAplicado += Number(d.monto || 0);
        conteoAplicadas += 1;
      } else if (est === "PROGRAMADA") {
        conteoProgramadas += 1;
      } else if (est === "CANCELADA") {
        conteoCanceladas += 1;
      }
    });

    return {
      totalAplicado,
      conteoAplicadas,
      conteoProgramadas,
      conteoCanceladas,
    };
  }, [listaDispersiones]);

  return {
    loadingLista,
    loadingAccion,
    catPeriodos,
    catDesarrollos,
    catTiposCombustible,
    listaTarjetas,
    listaBolsas,
    listaDispersiones,
    resumenPeriodo,
    handleCargarCatalogosBase,
    handleCargarDatosPeriodo,
    handleAgregarTarjeta,
    handleToggleTarjetaActiva,
    handleRegistrarDispersion,
    handleCambiarEstatusDispersion,
    handleEliminarDispersion,
  };
};

