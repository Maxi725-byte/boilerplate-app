import { useState, useCallback, useMemo } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  getCatActivos,
  getSurtidos,
  postCrearSurtido,
  putCancelarSurtido,
} from "../slices/surtidosSlice";
import { getSaldos } from "../../ConfiguracionSaldos/slices/saldosCiudadSlice";
import {
  getPeriodos,
  getPeriodoActivo,
} from "../../ConfiguracionPeriodos/slices/periodosSlice";
import { getCatDesarrollos } from "../../ConfiguracionSolicitudesSemanales/slices/solicitudesSemanalesSlice";
import {
  getCatTiposCombustible,
  getPreciosCombustible,
  postPrecioCombustible,
} from "../../ConfiguracionPreciosCombustible/slices/preciosCombustibleSlice";
import {
  getTarjetasSivale,
  getDispersionesSivale,
} from "../../ConfiguracionDispersionesSivale/slices/dispersionesSivaleSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 4000 };
const STORAGE_ESTATUS_PERIODOS_KEY = "maqint_periodos_estatus";

const obtenerEstatusLocalesPeriodos = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_ESTATUS_PERIODOS_KEY)) || {};
  } catch {
    return {};
  }
};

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

export const useProcesosSurtidos = () => {
  const dispatch = useDispatch();

  const [loadingLista, setLoadingLista] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const [catPeriodos, setCatPeriodos] = useState([]);
  const [catDesarrollos, setCatDesarrollos] = useState([]);
  const [catTiposCombustible, setCatTiposCombustible] = useState([]);
  const [catPrecios, setCatPrecios] = useState([]);
  const [catActivos, setCatActivos] = useState([]);
  const [listaTarjetas, setListaTarjetas] = useState([]);
  const [listaDispersiones, setListaDispersiones] = useState([]);
  const [listaBolsas, setListaBolsas] = useState([]);
  const [listaSurtidos, setListaSurtidos] = useState([]);

  /* ---------------------------- Catálogos Base ---------------------------- */
  const handleCargarCatalogosBase = useCallback(async () => {
    try {
      const [
        respPeriodos,
        respActivo,
        respDesarrollos,
        respTipos,
        respPrecios,
        respActivos,
        respTarjetas,
      ] = await Promise.all([
        dispatch(getPeriodos({})).unwrap(),
        dispatch(getPeriodoActivo({})).catch(() => null),
        dispatch(getCatDesarrollos({})).unwrap(),
        dispatch(getCatTiposCombustible({})).unwrap(),
        dispatch(getPreciosCombustible({})).catch(() => null),
        dispatch(getCatActivos({})).unwrap(),
        dispatch(getTarjetasSivale({})).unwrap(),
      ]);

      const rawPeriodos = extraerArreglo(respPeriodos, ["periodos"]);
      const rawActivo = respActivo?.data?.entidad || respActivo?.data || null;
      const estatusLocales = obtenerEstatusLocalesPeriodos();

      const combinados = rawPeriodos.map((p) => {
        const idP = String(p.idMaqintPeriodo || p.id || "");
        const override = estatusLocales[idP];
        return override ? { ...p, estatus: override } : p;
      });

      if (rawActivo) {
        const activos = Array.isArray(rawActivo) ? rawActivo : [rawActivo];
        activos.forEach((act) => {
          const idAct = String(act?.idMaqintPeriodo || act?.id || "");
          if (
            idAct &&
            !combinados.some((p) => String(p.idMaqintPeriodo || p.id) === idAct)
          ) {
            combinados.unshift({
              ...act,
              estatus: estatusLocales[idAct] || act.estatus || "ABIERTO",
            });
          }
        });
      }

      setCatPeriodos(combinados);
      setCatDesarrollos(extraerArreglo(respDesarrollos, ["desarrollos"]));
      setCatTiposCombustible(extraerArreglo(respTipos, ["tiposCombustible"]));
      setCatPrecios(extraerArreglo(respPrecios, ["precios", "preciosCombustible"]));
      setCatActivos(extraerArreglo(respActivos, ["activos"]));
      setListaTarjetas(extraerArreglo(respTarjetas, ["tarjetas"]));
    } catch (error) {
      console.error(error);
      toast.error("Error al cargar catálogos de surtidos", OPCIONES_TOAST);
    }
  }, [dispatch]);

  /* ---------------------------- Datos por Período ---------------------------- */
  const handleCargarDatosPeriodo = useCallback(
    async (idPeriodo) => {
      if (!idPeriodo) return;
      setLoadingLista(true);
      try {
        const idNum = Number(idPeriodo);
        const [respSurtidos, respSaldos, respDispersiones] = await Promise.all([
          dispatch(getSurtidos({ idPeriodo: idNum })).unwrap(),
          dispatch(getSaldos({ fkIdMaqintPeriodo: idNum })).unwrap(),
          dispatch(getDispersionesSivale({ idPeriodo: idNum })).unwrap(),
        ]);

        setListaSurtidos(extraerArreglo(respSurtidos, ["surtidos"]));
        setListaBolsas(extraerArreglo(respSaldos, ["saldos"]));
        setListaDispersiones(
          extraerArreglo(respDispersiones, ["dispersiones", "dispersionesSivale"])
        );
      } catch (error) {
        console.error(error);
        toast.error(
          extraerMensajeError(error, "Error al consultar la bitácora de surtidos"),
          OPCIONES_TOAST
        );
      } finally {
        setLoadingLista(false);
      }
    },
    [dispatch]
  );

  /* ---------------------------- Registrar Surtido ---------------------------- */
  const handleRegistrarSurtido = async (
    payload,
    idPeriodoActual,
    onSuccess,
    fkIdCiudad
  ) => {
    setLoadingAccion(true);
    try {
      const res = await dispatch(postCrearSurtido(payload)).unwrap();
      if (res?.error) {
        toast.error(res.message, OPCIONES_TOAST);
        return;
      }

      const precioLitroNum = Number(payload?.precioLitro || 0);
      const idCiudadNum = Number(fkIdCiudad || 0);
      const idCombustibleNum = Number(payload?.fkCatTipoCombustible || 0);

      if (idCiudadNum > 0 && idCombustibleNum > 0 && precioLitroNum > 0) {
        const fechaVigente = String(payload?.fechaCarga || "").split(" ")[0] || undefined;
        await dispatch(
          postPrecioCombustible({
            fkIdCiudad: idCiudadNum,
            fkMaqintCatTipoCombustible: idCombustibleNum,
            precioLitro: precioLitroNum,
            ...(fechaVigente ? { vigenteDesde: fechaVigente } : {}),
          })
        )
          .unwrap()
          .catch((err) => console.error(err));

        const respPrecios = await dispatch(getPreciosCombustible({})).catch(
          () => null
        );
        if (respPrecios) {
          setCatPrecios(
            extraerArreglo(respPrecios, ["precios", "preciosCombustible"])
          );
        }
      }

      toast.success("Surtido registrado correctamente", OPCIONES_TOAST);
      await handleCargarDatosPeriodo(idPeriodoActual);
      if (typeof onSuccess === "function") onSuccess();
    } catch (error) {
      console.error(error);
      toast.error(
        extraerMensajeError(error, "No se pudo registrar el surtido"),
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  /* ---------------------------- Cancelar Surtido ---------------------------- */
  const handleCancelarSurtido = async (
    idSurtido,
    motivoCancelacion,
    idPeriodoActual,
    onSuccess
  ) => {
    const motivoLimpio = String(motivoCancelacion || "").trim();
    if (!motivoLimpio) {
      toast.error("El motivo de cancelación es obligatorio", OPCIONES_TOAST);
      return;
    }

    setLoadingAccion(true);
    try {
      const res = await dispatch(
        putCancelarSurtido({
          id: idSurtido,
          motivoCancelacion: motivoLimpio,
        })
      ).unwrap();

      if (res?.error) {
        toast.error(res.message, OPCIONES_TOAST);
        return;
      }

      toast.success("Surtido cancelado y saldo revertido", OPCIONES_TOAST);
      await handleCargarDatosPeriodo(idPeriodoActual);
      if (typeof onSuccess === "function") onSuccess();
    } catch (error) {
      console.error(error);
      toast.error(
        extraerMensajeError(error, "No se pudo cancelar el surtido"),
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  /* ---------------------------- Tarjetas con saldo disponible ---------------------------- */
  const tarjetasConDisponible = useMemo(() => {
    return listaTarjetas.map((t) => {
      const idT = String(t.idMaqintTarjeta || t.id_maqint_tarjeta || t.id);

      const dispersado = listaDispersiones
        .filter(
          (d) =>
            String(d.idTarjeta) === idT &&
            String(d.estatus || "").toUpperCase() === "APLICADA"
        )
        .reduce((acc, d) => acc + Number(d.monto || 0), 0);

      const consumido = listaSurtidos
        .filter(
          (s) =>
            String(s.fkIdTarjetaSivale) === idT &&
            String(s.canal || "").toUpperCase() === "SIVALE" &&
            String(s.estatus || "").toUpperCase() === "APLICADO"
        )
        .reduce((acc, s) => acc + Number(s.importe || 0), 0);

      return {
        ...t,
        idTarjeta: idT,
        disponiblePeriodo: Math.max(0, dispersado - consumido),
      };
    });
  }, [listaTarjetas, listaDispersiones, listaSurtidos]);

  /* ---------------------------- Validación de saldo ---------------------------- */
  const validarSaldoSurtido = useCallback(
    ({ canal, importe, tarjetaSeleccionada, saldoBolsaDisponible, bolsaActiva }) => {
      const monto = Number(importe || 0);
      if (monto <= 0) return "";

      if (String(canal || "").toUpperCase() === "SIVALE" && tarjetaSeleccionada) {
        const disponible = Number(tarjetaSeleccionada.disponiblePeriodo || 0);
        if (disponible <= 0) {
          return "La tarjeta seleccionada no tiene saldo disponible.";
        }
        if (disponible < monto) {
          return "El saldo de la tarjeta no alcanza para este surtido.";
        }
      }

      if (String(canal || "").toUpperCase() === "OBRA" && bolsaActiva) {
        const disponible = Number(saldoBolsaDisponible || 0);
        if (disponible <= 0) {
          return "La bolsa no tiene saldo disponible.";
        }
        if (disponible < monto) {
          return "El saldo de la bolsa no alcanza para este surtido.";
        }
      }

      return "";
    },
    []
  );

  return {
    loadingLista,
    loadingAccion,
    catPeriodos,
    catDesarrollos,
    catTiposCombustible,
    catPrecios,
    catActivos,
    listaBolsas,
    listaSurtidos,
    tarjetasConDisponible,
    handleCargarCatalogosBase,
    handleCargarDatosPeriodo,
    handleRegistrarSurtido,
    handleCancelarSurtido,
    validarSaldoSurtido,
  };
};