import { useState, useCallback, useMemo } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  getSaldos,
  postCrearSaldo,
  putActualizarSaldo,
  deleteEliminarSaldo,
} from "../slices/saldosCiudadSlice";
import { getCatDesarrollos } from "../../ConfiguracionSolicitudesSemanales/slices/solicitudesSemanalesSlice";
import { getCatTiposCombustible } from "../../ConfiguracionPreciosCombustible/slices/preciosCombustibleSlice";
import {
  getPeriodos,
  getPeriodoActivo,
} from "../../ConfiguracionPeriodos/slices/periodosSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 3000 };
export const TECHO_PRESUPUESTAL_SEMANAL = 160000;

const calcularEstatusBolsa = (disponible, totalBolsa, bloqueadoFlag) => {
  if (Number(bloqueadoFlag) === 1 || bloqueadoFlag === true || disponible <= 0) {
    return "BLOQUEADO";
  }
  const porcentaje = totalBolsa > 0 ? (disponible / totalBolsa) * 100 : 0;
  if (porcentaje <= 15) return "SALDO BAJO";
  return "DISPONIBLE";
};

const normalizarBolsa = (item) => {
  const asignado = Number(item.montoAsignado ?? 0);
  const ampliado = Number(item.montoAmpliado ?? 0);
  const consumido = Number(item.montoConsumido ?? 0);
  const totalBolsa = asignado + ampliado;
  const disponible =
    item.saldoDisponible !== undefined && item.saldoDisponible !== null
      ? Number(item.saldoDisponible)
      : item.montoDisponible !== undefined && item.montoDisponible !== null
      ? Number(item.montoDisponible)
      : Math.max(0, totalBolsa - consumido);

  return {
    ...item,
    asignado,
    ampliado,
    consumido,
    totalBolsa,
    disponible,
    estatusBolsa: calcularEstatusBolsa(
      disponible,
      totalBolsa,
      item.bloqueado
    ),
  };
};

export const useProcesosSaldosCiudad = () => {
  const dispatch = useDispatch();
  const [listaSaldos, setListaSaldos] = useState([]);
  const [saldosModal, setSaldosModal] = useState([]);
  const [loadingLista, setLoadingLista] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const [catDesarrollos, setCatDesarrollos] = useState([]);
  const [catTiposCombustible, setCatTiposCombustible] = useState([]);
  const [catPeriodos, setCatPeriodos] = useState([]);

  // Cargar catálogos (Desarrollos, Tipos de Combustible y Ciclo de Periodos)
  const handleCargarCatalogosSaldos = useCallback(async () => {
    try {
      const [respDesarrollos, respTipos, respPeriodos, respActivo] =
        await Promise.all([
          dispatch(getCatDesarrollos({})).unwrap(),
          dispatch(getCatTiposCombustible({})).unwrap(),
          dispatch(getPeriodos({})).unwrap(),
          dispatch(getPeriodoActivo({})).catch(() => null),
        ]);

      const desarrollos =
        respDesarrollos?.data?.entidad ||
        (Array.isArray(respDesarrollos?.data) ? respDesarrollos.data : []);
      setCatDesarrollos(desarrollos);

      const tipos =
        respTipos?.data?.entidad ||
        (Array.isArray(respTipos?.data) ? respTipos.data : []);
      setCatTiposCombustible(tipos);

      // Sincronizar periodos con localStorage
      const rawPeriodos =
        respPeriodos?.data?.entidad ||
        (Array.isArray(respPeriodos?.data) ? respPeriodos.data : []);

      const rawActivo =
        respActivo?.data?.entidad || respActivo?.data || null;

      const combinados = [...rawPeriodos];
      if (rawActivo) {
        const activos = Array.isArray(rawActivo) ? rawActivo : [rawActivo];
        activos.forEach((act) => {
          const idAct = String(act?.idMaqintPeriodo || act?.id || "");
          if (
            idAct &&
            !combinados.some(
              (p) => String(p.idMaqintPeriodo || p.id) === idAct
            )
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

      const periodosSincronizados = combinados.map((p) => {
        const override =
          estatusGuardados[String(p.idMaqintPeriodo || p.id)];
        return override ? { ...p, estatus: override } : p;
      });

      setCatPeriodos(periodosSincronizados);
    } catch (error) {
      console.log(error);
    }
  }, [dispatch]);

  // Obtener lista de saldos activos del período
  const handleCargarListaSaldosCiudad = useCallback(
    async (parametrosConsulta = {}) => {
      if (!parametrosConsulta?.fkIdMaqintPeriodo) {
        setListaSaldos([]);
        return;
      }

      setLoadingLista(true);
      try {
        const paramsLimpios = {
          fkIdMaqintPeriodo: parametrosConsulta.fkIdMaqintPeriodo,
        };
        if (parametrosConsulta?.fkCatDesarrollo) {
          paramsLimpios.fkCatDesarrollo = parametrosConsulta.fkCatDesarrollo;
        }
        if (parametrosConsulta?.fkCatTipoCombustible) {
          paramsLimpios.fkCatTipoCombustible =
            parametrosConsulta.fkCatTipoCombustible;
        }

        const respuesta = await dispatch(getSaldos(paramsLimpios)).unwrap();
        const { error, message, data } = respuesta;

        if (error) {
          toast.error(message, OPCIONES_TOAST);
          return;
        }

        const arregloLimpio = Array.isArray(data?.entidad)
          ? data.entidad
          : Array.isArray(data?.saldos)
          ? data.saldos
          : Array.isArray(data)
          ? data
          : [];

        const bolsasValidas = arregloLimpio
          .map(normalizarBolsa)
          .filter((bolsa) => bolsa.totalBolsa > 0 || bolsa.consumido > 0);

        setListaSaldos(bolsasValidas);
      } catch (error) {
        console.log(error);
        toast.error(
          error?.message || "Ocurrió un error al cargar los saldos",
          OPCIONES_TOAST
        );
      } finally {
        setLoadingLista(false);
      }
    },
    [dispatch]
  );

  // Consultar bolsas del período seleccionado dentro del modal
  const handleCargarSaldosModal = useCallback(
    async (fkIdMaqintPeriodo) => {
      if (!fkIdMaqintPeriodo) {
        setSaldosModal([]);
        return;
      }
      try {
        const respuesta = await dispatch(
          getSaldos({ fkIdMaqintPeriodo: Number(fkIdMaqintPeriodo) })
        ).unwrap();
        const arregloLimpio = Array.isArray(respuesta?.data?.entidad)
          ? respuesta.data.entidad
          : Array.isArray(respuesta?.data?.saldos)
          ? respuesta.data.saldos
          : Array.isArray(respuesta?.data)
          ? respuesta.data
          : [];

        setSaldosModal(
          arregloLimpio
            .map(normalizarBolsa)
            .filter((b) => b.totalBolsa > 0 || b.consumido > 0)
        );
      } catch {
        setSaldosModal([]);
      }
    },
    [dispatch]
  );

  // Crear o ampliar saldo respetando postCrearSaldo y putActualizarSaldo
  const handleAmpliarSaldoCiudad = async (
    { fkIdMaqintPeriodo, fkCatDesarrollo, fkCatTipoCombustible, montoAmpliar },
    cerrarModal,
    parametrosRecarga = {}
  ) => {
    setLoadingAccion(true);
    try {
      const bolsaExistente = [...saldosModal, ...listaSaldos].find(
        (b) =>
          String(b.fkIdMaqintPeriodo) === String(fkIdMaqintPeriodo) &&
          String(b.fkCatDesarrollo) === String(fkCatDesarrollo) &&
          String(b.fkCatTipoCombustible) === String(fkCatTipoCombustible)
      );

      if (bolsaExistente) {
        const idTarget =
          bolsaExistente.idMaqintSaldo ||
          bolsaExistente.id_maqint_saldo ||
          bolsaExistente.id;

        const payloadPut = {
          id: idTarget,
          fkIdMaqintPeriodo: Number(fkIdMaqintPeriodo),
          fkCatDesarrollo: Number(fkCatDesarrollo),
          fkCatTipoCombustible: Number(fkCatTipoCombustible),
          fkIdMaqintSolicitud: bolsaExistente.fkIdMaqintSolicitud ?? null,
          montoAsignado: Number(bolsaExistente.asignado),
          montoAmpliado:
            Number(bolsaExistente.ampliado) + Number(montoAmpliar),
          montoConsumido: Number(bolsaExistente.consumido),
          bloqueado: bolsaExistente.bloqueado ?? 0,
        };

        const respuesta = await dispatch(
          putActualizarSaldo(payloadPut)
        ).unwrap();
        if (respuesta?.error) {
          toast.error(respuesta.message, OPCIONES_TOAST);
          return;
        }
        toast.success(
          respuesta?.message || "Saldo ampliado correctamente",
          OPCIONES_TOAST
        );
      } else {
        const payloadPost = {
          fkIdMaqintPeriodo: Number(fkIdMaqintPeriodo),
          fkCatDesarrollo: Number(fkCatDesarrollo),
          fkCatTipoCombustible: Number(fkCatTipoCombustible),
          fkIdMaqintSolicitud: null,
          montoAsignado: Number(montoAmpliar),
          montoAmpliado: 0,
          montoConsumido: 0,
          bloqueado: 0,
        };

        const respuesta = await dispatch(
          postCrearSaldo(payloadPost)
        ).unwrap();
        if (respuesta?.error) {
          toast.error(respuesta.message, OPCIONES_TOAST);
          return;
        }
        toast.success(
          respuesta?.message || "Bolsa de saldo creada correctamente",
          OPCIONES_TOAST
        );
      }

      if (typeof cerrarModal === "function") cerrarModal();
      await handleCargarListaSaldosCiudad(parametrosRecarga);
    } catch (error) {
      console.log(error);
      toast.error(
        error?.message || "Ocurrió un error al guardar el saldo",
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  // Actualizar saldo directamente (PUT /I/saldos/:id)
  const handleActualizarSaldoCiudad = async (
    idSaldo,
    datosSaldo,
    cerrarModal,
    parametrosRecarga = {}
  ) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        putActualizarSaldo({
          id: idSaldo,
          ...datosSaldo,
        })
      ).unwrap();

      if (respuesta?.error) {
        toast.error(respuesta.message, OPCIONES_TOAST);
        return;
      }

      toast.success(
        respuesta?.message || "Saldo actualizado correctamente",
        OPCIONES_TOAST
      );
      if (typeof cerrarModal === "function") cerrarModal();
      await handleCargarListaSaldosCiudad(parametrosRecarga);
    } catch (error) {
      console.log(error);
      toast.error(
        error?.message || "No se pudo actualizar el saldo",
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  // Eliminar saldo (DELETE /I/saldos/:id)
  const handleEliminarSaldoCiudad = async (
    idSaldo,
    cerrarModal,
    parametrosRecarga = {}
  ) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(
        deleteEliminarSaldo(idSaldo)
      ).unwrap();

      if (respuesta?.error) {
        toast.error(respuesta.message, OPCIONES_TOAST);
        return;
      }

      toast.success(
        respuesta?.message || "Saldo eliminado correctamente",
        OPCIONES_TOAST
      );
      if (typeof cerrarModal === "function") cerrarModal();
      await handleCargarListaSaldosCiudad(parametrosRecarga);
    } catch (error) {
      console.log(error);
      toast.error(
        error?.message || "No se pudo eliminar el saldo",
        OPCIONES_TOAST
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  // Métricas globales para el banner azul + techo presupuestal de $160,000
  const metricasGlobales = useMemo(() => {
    const asignado = listaSaldos.reduce((acc, b) => acc + b.asignado, 0);
    const ampliado = listaSaldos.reduce((acc, b) => acc + b.ampliado, 0);
    const consumido = listaSaldos.reduce((acc, b) => acc + b.consumido, 0);
    const disponible = listaSaldos.reduce((acc, b) => acc + b.disponible, 0);
    const bolsaTotal = asignado + ampliado;
    const techoSemanal = TECHO_PRESUPUESTAL_SEMANAL;
    const porAsignar = Math.max(0, techoSemanal - asignado);

    const porcentajeConsumido =
      bolsaTotal > 0
        ? Math.min(100, Math.round((consumido / bolsaTotal) * 100))
        : 0;

    const bolsasBloqueadas = listaSaldos.filter(
      (b) => b.estatusBolsa === "BLOQUEADO"
    ).length;
    const bolsasSaldoBajo = listaSaldos.filter(
      (b) => b.estatusBolsa === "SALDO BAJO"
    ).length;

    return {
      asignado,
      ampliado,
      consumido,
      disponible,
      bolsaTotal,
      techoSemanal,
      porAsignar,
      porcentajeConsumido,
      bolsasBloqueadas,
      bolsasSaldoBajo,
    };
  }, [listaSaldos]);

  return {
    listaSaldos,
    saldosModal,
    loadingLista,
    loadingAccion,
    catDesarrollos,
    catTiposCombustible,
    catPeriodos,
    metricasGlobales,
    handleCargarCatalogosSaldos,
    handleCargarListaSaldosCiudad,
    handleCargarSaldosModal,
    handleAmpliarSaldoCiudad,
    handleActualizarSaldoCiudad,
    handleEliminarSaldoCiudad,
  };
};