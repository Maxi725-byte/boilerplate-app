import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import {
  getSolicitudesSemanales,
  getSolicitudesPorPeriodo,
  postSolicitudSemanal,
  putSolicitudSemanal,
  putRevisarSolicitudSemanal,
  deleteSolicitudSemanal,
  getCatDesarrollos,
  getSaldosDisponibles,
} from "../slices/solicitudesSemanalesSlice";

import { getPeriodos, getPeriodoActivo } from "../../ConfiguracionPeriodos/slices/periodosSlice";
import { 
  getCatTiposCombustible,
  getPreciosCombustible 
} from "../../ConfiguracionPreciosCombustible/slices/preciosCombustibleSlice";

export const useProcesosSolicitudesSemanales = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [dataSolicitudesSemanales, setDataSolicitudesSemanales] = useState({
    solicitudesSemanales: [],
    paginacion: {
      total: 0,
      pagina: 1,
      limit: 10,
    },
  });

  const [infoSolicitudSemanal, setInfoSolicitudSemanal] = useState({});
  const [catDesarrollos, setCatDesarrollos] = useState([]);
  const [catTiposCombustible, setCatTiposCombustible] = useState([]);
  const [catPeriodos, setCatPeriodos] = useState([]);
  const [catPreciosCombustible, setCatPreciosCombustible] = useState([]);
  const [catSaldos, setCatSaldos] = useState([]);

  /* ---------------------------- Cargar Catálogos ---------------------------- */
  const handleObtenerCatalogosSolicitudSemanal = async () => {
    try {

     const [
        respuestaTipos,
        respuestaPeriodos,
        respuestaPeriodoActivo,
        respuestaDesarrollos,
        respuestaPrecios,
        respuestaSaldos,
      ] = await Promise.all([
        dispatch(getCatTiposCombustible({})).unwrap(),
        dispatch(getPeriodos({})).unwrap(),
        dispatch(getPeriodoActivo({})).catch(() => null),
        dispatch(getCatDesarrollos({})).unwrap(),
        dispatch(getPreciosCombustible({})).unwrap(),
        dispatch(getSaldosDisponibles({})).unwrap().catch(() => null),
      ]);
      const datosTipos =
        respuestaTipos?.data?.entidad ||
        (Array.isArray(respuestaTipos?.data) ? respuestaTipos.data : []);
      setCatTiposCombustible(datosTipos);

      const rawPeriodos =
        respuestaPeriodos?.data?.entidad ||
        (Array.isArray(respuestaPeriodos?.data) ? respuestaPeriodos.data : []);

      const rawActivo =
        respuestaPeriodoActivo?.data?.entidad ||
        respuestaPeriodoActivo?.data ||
        null;

      const listaCombinada = [...rawPeriodos];
      if (rawActivo) {
        const itemsActivos = Array.isArray(rawActivo) ? rawActivo : [rawActivo];
        itemsActivos.forEach((act) => {
          const idAct = String(act?.idMaqintPeriodo || act?.id || "");
          if (
            idAct &&
            !listaCombinada.some(
              (p) => String(p.idMaqintPeriodo || p.id) === idAct
            )
          ) {
            listaCombinada.unshift({ ...act, estatus: act.estatus || "ABIERTO" });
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

      const datosPeriodos = listaCombinada.map((p) => {
        const override =
          estatusGuardados[String(p.idMaqintPeriodo || p.id)];
        return override ? { ...p, estatus: override } : p;
      });
      setCatPeriodos(datosPeriodos);

      const datosDesarrollos =
        respuestaDesarrollos?.data?.entidad ||
        (Array.isArray(respuestaDesarrollos?.data) ? respuestaDesarrollos.data : []);
      setCatDesarrollos(datosDesarrollos);

      const datosPrecios =
        respuestaPrecios?.data?.entidad ||
        respuestaPrecios?.data?.preciosCombustibles ||
        (Array.isArray(respuestaPrecios?.data) ? respuestaPrecios.data : []);
      setCatPreciosCombustible(datosPrecios);

   const datosSaldos =
        respuestaSaldos?.data?.entidad ||
        respuestaSaldos?.data?.saldos ||
        respuestaSaldos?.data?.saldosPorCiudad ||
        (Array.isArray(respuestaSaldos?.data) ? respuestaSaldos.data : []);
      setCatSaldos(datosSaldos);

    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al obtener los catálogos del formulario
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  /* ---------------------------- Cargar Lista Inicial ---------------------------- */
  const handleObtenerListaSolicitudesSemanales = async () => {
    setLoading(true);

    try {
      const response = await dispatch(getSolicitudesSemanales()).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, { duration: 2500 });
        return;
      }

      const items = Array.isArray(data) ? data : data?.solicitudesSemanales || [];
      const paginacionData = data?.paginacion || {
        total: items.length,
        pagina: 1,
        limit: 10,
      };

      setDataSolicitudesSemanales({
        solicitudesSemanales: items,
        paginacion: paginacionData,
      });
    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al obtener la lista de solicitudes, intente de nuevo o contacte a los administradores
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------- Búsqueda / Paginación ---------------------------- */
  const handleLoadListaSolicitudesSemanales = async (page = 1, needle) => {
    let params = {};

    if (needle && needle.split("").length <= 1) {
      return;
    }

    if (needle) {
      params.needle = needle;
    }

    params.pagina = page;

    try {
      const response = await dispatch(getSolicitudesSemanales(params)).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, { duration: 2500 });
        return;
      }

      const items = Array.isArray(data) ? data : data?.solicitudesSemanales || [];
      const paginacionData = data?.paginacion || {
        total: items.length,
        pagina: page,
        limit: 10,
      };

      setDataSolicitudesSemanales({
        solicitudesSemanales: items,
        paginacion: paginacionData,
      });
    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al buscar la solicitud, intente de nuevo o contacte a los administradores
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  /* ------------------- Cargar Solicitud por ID (Local Síncrono) ------------------- */
  const handleGetSolicitudSemanal = (id) => {
    if (!id) return;

    const solicitudEncontrada = dataSolicitudesSemanales.solicitudesSemanales.find(
      (item) => (item.idMaqintSolicitud || item.id) === Number(id)
    );

    if (solicitudEncontrada) {
      setInfoSolicitudSemanal(solicitudEncontrada);
    } else {
      const porIdString = dataSolicitudesSemanales.solicitudesSemanales.find(
        (item) => String(item.idMaqintSolicitud || item.id) === String(id)
      );
      setInfoSolicitudSemanal(porIdString || {});
    }
  };

  /* ------------------- Filtrar por Período ------------------- */
  const handleLoadSolicitudesPorPeriodo = async (idPeriodo) => {
    if (!idPeriodo) return;
    try {
      const response = await dispatch(getSolicitudesPorPeriodo(idPeriodo)).unwrap();
      const { error, message, data } = response;

      if (error) {
        toast.error(message, { duration: 2500 });
        return;
      }

      const items = Array.isArray(data) ? data : data?.solicitudesSemanales || [];
      setDataSolicitudesSemanales({
        solicitudesSemanales: items,
        paginacion: data?.paginacion || { total: items.length, pagina: 1, limit: 10 },
      });
    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al filtrar por período, intente de nuevo
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  const handleClearInfoSolicitudSemanal = () => setInfoSolicitudSemanal({});

  /* ---------------------------- Agregar ---------------------------- */
  const handleAgregarSolicitudSemanal = async (data, callback) => {
    try {
      const response = await dispatch(postSolicitudSemanal(data)).unwrap();
      const { error, message, data: resData } = response;

      if (error) {
        toast.error(message, { duration: 3500 });
        return;
      }

      if (data.estatus === "ENVIADA") {
        let idNuevo =
          resData?.idMaqintSolicitud ||
          resData?.id ||
          resData?.entidad?.idMaqintSolicitud ||
          resData?.entidad?.id ||
          response?.idMaqintSolicitud ||
          response?.id;

        if (!idNuevo) {
          const listaRes = await dispatch(
            getSolicitudesSemanales({ pagina: 1, needle: data.needle })
          ).unwrap();
          const items = Array.isArray(listaRes?.data)
            ? listaRes.data
            : listaRes?.data?.solicitudesSemanales || [];

          if (items.length > 0) {
            idNuevo = items[0].idMaqintSolicitud || items[0].id;
          }
        }

        if (idNuevo) {
          await dispatch(
            putRevisarSolicitudSemanal({
              idMaqintSolicitud: Number(idNuevo),
              estatus: "ENVIADA",
              montoAutorizado: 0,
              comentarioRevision: null,
            })
          ).unwrap();
        }
      }

      await handleLoadListaSolicitudesSemanales(data.page, data.needle);

      toast.success(
        data.estatus === "ENVIADA"
          ? "Solicitud enviada a revisión correctamente"
          : "Se guardó el borrador correctamente",
        { duration: 2500 }
      );

      setTimeout(() => {
        if (typeof callback === "function") callback();
      }, 500);
    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al guardar la solicitud, intente de nuevo o contacte a los administradores
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  /* ---------------------------- Editar ---------------------------- */
  const handleEditarSolicitudSemanal = async (data, callback) => {
    try {
      const response = await dispatch(putSolicitudSemanal(data)).unwrap();
      const { error, message } = response;

      if (error) {
        toast.error(message, { duration: 3500 });
        return;
      }

      if (data.estatus === "ENVIADA") {
        await dispatch(
          putRevisarSolicitudSemanal({
            idMaqintSolicitud: Number(data.idMaqintSolicitud),
            estatus: "ENVIADA",
            montoAutorizado: 0,
            comentarioRevision: null,
          })
        ).unwrap();
      }

      await handleLoadListaSolicitudesSemanales(data.page, data.needle);

      toast.success(
        data.estatus === "ENVIADA"
          ? "Solicitud enviada a revisión correctamente"
          : "Se actualizó el borrador correctamente",
        { duration: 2500 }
      );

      setTimeout(() => {
        if (typeof callback === "function") callback();
      }, 500);
    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al actualizar la solicitud, intente de nuevo o contacte a los administradores
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  /* ---------------------------- Revisar ---------------------------- */
  const handleRevisarSolicitudSemanal = async (data, callback) => {
    try {
      const response = await dispatch(putRevisarSolicitudSemanal(data)).unwrap();
      const { error, message } = response;

      if (error) {
        toast.error(message, { duration: 3500 });
        return;
      }

      await handleLoadListaSolicitudesSemanales(data.page, data.needle);

      toast.success("Se registró la revisión de la solicitud correctamente", { duration: 2500 });

      setTimeout(() => {
        if (typeof callback === "function") callback();
      }, 500);
    } catch (error) {
      console.log(error);
      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al revisar la solicitud, intente de nuevo o contacte a los administradores
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  /* ---------------------------- Eliminar ---------------------------- */
  const handleEliminarSolicitudSemanal = async (
    id,
    onClose,
    sendingHandler,
    filters
  ) => {
    if (typeof sendingHandler === "function") sendingHandler();

    try {
      const response = await dispatch(deleteSolicitudSemanal(id)).unwrap();
      const { error, message } = response;

      if (typeof sendingHandler === "function") sendingHandler();

      if (error) {
        toast.error(message, { duration: 3500 });
        return;
      }

      await handleLoadListaSolicitudesSemanales(filters.page, filters.needle);

      toast.success("Se eliminó la solicitud correctamente", { duration: 2500 });

      setTimeout(() => {
        if (typeof onClose === "function") onClose();
      }, 500);
    } catch (error) {
      console.log(error);
      if (typeof sendingHandler === "function") sendingHandler();

      toast.error(
        <div>
          <p className="font-semibold">
            Ocurrió un error al eliminar la solicitud, intente de nuevo o contacte a los administradores
          </p>
          <p className="text-tiny">{error?.message}</p>
        </div>,
        { duration: 7000, closeButton: true }
      );
    }
  };

  return {
    loading,
    dataSolicitudesSemanales,
    infoSolicitudSemanal,
    catDesarrollos,
    catTiposCombustible,
    catPeriodos,
    catPreciosCombustible,
    catSaldos,
    handleClearInfoSolicitudSemanal,
    handleObtenerCatalogosSolicitudSemanal,
    handleObtenerListaSolicitudesSemanales,
    handleLoadListaSolicitudesSemanales,
    handleGetSolicitudSemanal,
    handleLoadSolicitudesPorPeriodo,
    handleAgregarSolicitudSemanal,
    handleEditarSolicitudSemanal,
    handleRevisarSolicitudSemanal,
    handleEliminarSolicitudSemanal,
  };
};
