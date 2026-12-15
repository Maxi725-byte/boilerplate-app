import { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  getSolicitudesSemanales,
  putRevisarSolicitudSemanal,
  getCatDesarrollos,
} from "../../ConfiguracionSolicitudesSemanales/slices/solicitudesSemanalesSlice";
import { getPeriodos } from "../../ConfiguracionPeriodos/slices/periodosSlice";
import { getPreciosCombustible } from "../../ConfiguracionPreciosCombustible/slices/preciosCombustibleSlice";

export const useProcesosRevisionSolicitudes = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const [dataRevision, setDataRevision] = useState({
    solicitudesSemanales: [],
    paginacion: { total: 0, pagina: 1, limit: 1000 },
  });

  const [catPeriodos, setCatPeriodos] = useState([]);
  const [catPreciosCombustible, setCatPreciosCombustible] = useState([]);
  const [catDesarrollos, setCatDesarrollos] = useState([]);

  // Cargar todas las solicitudes para el tablero Kanban
  const handleObtenerSolicitudesRevision = useCallback(
    async (params = {}) => {
      setLoading(true);
      try {
        const response = await dispatch(
          getSolicitudesSemanales({ pagina: 1, limit: 1000, ...params })
        ).unwrap();

        const items = Array.isArray(response?.data)
          ? response.data
          : response?.data?.solicitudesSemanales || response?.entidad || [];

        setDataRevision({
          solicitudesSemanales: items,
          paginacion: response?.data?.paginacion || {
            total: items.length,
            pagina: 1,
            limit: 1000,
          },
        });
      } catch (error) {
        console.error(error);
        toast.error("Ocurrió un error al obtener las solicitudes.");
      } finally {
        setLoading(false);
      }
    },
    [dispatch]
  );

  // Cargar catálogos complementarios (Periodos, Precios y Desarrollos)
  const handleObtenerCatalogosRevision = useCallback(async () => {
    try {
      const [respPeriodos, respPrecios, respDesarrollos] = await Promise.all([
        dispatch(getPeriodos({})).unwrap(),
        dispatch(getPreciosCombustible({})).unwrap(),
        dispatch(getCatDesarrollos({})).unwrap(),
      ]);

      const datosPeriodos =
        respPeriodos?.data?.entidad ||
        (Array.isArray(respPeriodos?.data) ? respPeriodos.data : []);
      setCatPeriodos(datosPeriodos);

      const datosPrecios =
        respPrecios?.data?.preciosCombustible ||
        respPrecios?.data?.preciosCombustibles ||
        respPrecios?.data?.entidad ||
        (Array.isArray(respPrecios?.data) ? respPrecios.data : []);
      setCatPreciosCombustible(datosPrecios);

      const datosDesarrollos =
        respDesarrollos?.data?.entidad ||
        (Array.isArray(respDesarrollos?.data) ? respDesarrollos.data : []);
      setCatDesarrollos(datosDesarrollos);
    } catch (error) {
      console.error(error);
    }
  }, [dispatch]);

  // Ejecutar Acción de Revisión
  const handleRevisarSolicitudSemanal = async (payload, callback) => {
    setLoadingAccion(true);
    try {
      const response = await dispatch(
        putRevisarSolicitudSemanal(payload)
      ).unwrap();

      if (response?.error) {
        toast.error(response?.message || "No se pudo registrar la revisión");
        return;
      }

      toast.success("Revisión registrada correctamente");
      await handleObtenerSolicitudesRevision();
      if (typeof callback === "function") callback();
    } catch (error) {
      console.error(error);
      toast.error(
        error?.message || "Ocurrió un error al procesar la revisión."
      );
    } finally {
      setLoadingAccion(false);
    }
  };

  return {
    loading,
    loadingAccion,
    dataRevision,
    catPeriodos,
    catPreciosCombustible,
    catDesarrollos,
    handleObtenerSolicitudesRevision,
    handleObtenerCatalogosRevision,
    handleRevisarSolicitudSemanal,
  };
};