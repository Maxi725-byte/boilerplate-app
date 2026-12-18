import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  getReporteSaldos,
  getReporteSurtidos,
  getReporteSolicitudes,
  getReporteDispersiones,
  getReportePrecios,
  getCatalogoPeriodos,
  getCatalogoDesarrollos,
} from "../slices/reportesSlice";

const THUNKS_POR_REPORTE = {
  saldos: getReporteSaldos,
  surtidos: getReporteSurtidos,
  solicitudes: getReporteSolicitudes,
  dispersiones: getReporteDispersiones,
  precios: getReportePrecios,
};

const FILTROS_INICIALES = {
  idPeriodo: "",
  fkCatDesarrollo: "",
  fkCatTipoCombustible: "",
};

const extraerLista = (res) => {
  const payload = res?.data ?? res;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.entidad)) return payload.entidad;
  if (Array.isArray(payload?.rows)) return payload.rows;
  return [];
};

const toDateOnly = (isoOrDate) => {
  if (!isoOrDate) return undefined;
  return String(isoOrDate).split("T")[0];
};

export const useProcesosReportes = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("saldos");

  const [catalogos, setCatalogos] = useState({
    periodos: [],
    desarrollos: [],
  });

  const [reporteData, setReporteData] = useState({
    entidad: [],
    paginacion: {
      total: 0,
      pagina: 1,
      limit: 10,
    },
  });

  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  const fetchCatalogos = async () => {
    const [resPeriodos, resDesarrollos] = await Promise.allSettled([
      dispatch(getCatalogoPeriodos()).unwrap(),
      dispatch(getCatalogoDesarrollos()).unwrap(),
    ]);

    setCatalogos({
      periodos:
        resPeriodos.status === "fulfilled" && !resPeriodos.value?.error
          ? extraerLista(resPeriodos.value)
          : [],
      desarrollos:
        resDesarrollos.status === "fulfilled" && !resDesarrollos.value?.error
          ? extraerLista(resDesarrollos.value)
          : [],
    });
  };

  const construirParamsPorTab = (tab, page, needle, filtersObj, catalogosActuales) => {
    const hayFiltros = Object.values(filtersObj || {}).some(
      (val) => val !== undefined && val !== null && val !== ""
    );
    const hayBusqueda = Boolean(needle && needle.trim().length > 0);

    const params = {
      pagina: page,
      limit: !hayFiltros && !hayBusqueda ? 100 : 10,
    };

    if (hayBusqueda) {
      params.busqueda = needle.trim();
    }

    const periodoObj = filtersObj?.idPeriodo
      ? catalogosActuales.periodos.find(
          (p) => String(p.idMaqintPeriodo) === String(filtersObj.idPeriodo)
        )
      : null;

    const desarrolloObj = filtersObj?.fkCatDesarrollo
      ? catalogosActuales.desarrollos.find(
          (d) => String(d.idCatDesarrollo) === String(filtersObj.fkCatDesarrollo)
        )
      : null;

    if (tab === "saldos") {
      if (filtersObj.idPeriodo) params.fkIdMaqintPeriodo = Number(filtersObj.idPeriodo);
      if (filtersObj.fkCatDesarrollo) params.fkCatDesarrollo = Number(filtersObj.fkCatDesarrollo);
      if (filtersObj.fkCatTipoCombustible) {
        params.fkCatTipoCombustible = Number(filtersObj.fkCatTipoCombustible);
      }
      return params;
    }

    if (tab === "surtidos") {
      if (filtersObj.idPeriodo) params.idPeriodo = Number(filtersObj.idPeriodo);
      if (filtersObj.fkCatDesarrollo) params.fkCatDesarrollo = Number(filtersObj.fkCatDesarrollo);
      if (filtersObj.fkCatTipoCombustible) {
        params.fkCatTipoCombustible = Number(filtersObj.fkCatTipoCombustible);
      }
      return params;
    }

    if (tab === "solicitudes") {
      if (filtersObj.idPeriodo) params.fkIdMaqintPeriodo = Number(filtersObj.idPeriodo);
      if (filtersObj.fkCatDesarrollo) params.fkCatDesarrollo = Number(filtersObj.fkCatDesarrollo);
      if (filtersObj.fkCatTipoCombustible) {
        params.fkCatTipoCombustible = Number(filtersObj.fkCatTipoCombustible);
      }
      return params;
    }

    if (tab === "dispersiones") {
      if (filtersObj.idPeriodo) params.idPeriodo = Number(filtersObj.idPeriodo);
      if (periodoObj?.fechaInicio) params.fechaInicio = toDateOnly(periodoObj.fechaInicio);
      if (periodoObj?.fechaFin) params.fechaFin = toDateOnly(periodoObj.fechaFin);
      return params;
    }

    if (tab === "precios") {
      if (filtersObj.fkCatTipoCombustible) {
        params.fkCatTipoCombustible = Number(filtersObj.fkCatTipoCombustible);
      }
      if (desarrolloObj?.fkIdCiudad) {
        params.fkIdCiudad = Number(desarrolloObj.fkIdCiudad);
      }
      if (periodoObj?.fechaInicio) params.fechaInicio = toDateOnly(periodoObj.fechaInicio);
      if (periodoObj?.fechaFin) params.fechaFin = toDateOnly(periodoObj.fechaFin);
      return params;
    }

    return params;
  };

  const fetchReporte = async (tab = activeTab, page = 1, needle = "", filtersObj = filtros) => {
    setLoading(true);

    const cleanParams = construirParamsPorTab(tab, page, needle, filtersObj, catalogos);
    const actionThunk = THUNKS_POR_REPORTE[tab] || getReporteSaldos;

    try {
      const response = await dispatch(actionThunk(cleanParams)).unwrap();
      const body = response?.data && !response?.entidad ? response.data : response;

      if (response?.error) {
        toast.error(response?.message || "No se pudo cargar el reporte", { duration: 2500 });
        return;
      }

      setReporteData({
        entidad: body?.entidad || [],
        paginacion: body?.paginacion || {
          total: 0,
          pagina: page,
          limit: cleanParams.limit,
        },
      });
    } catch (error) {
      console.error(error);
      toast.error(
        <div>
          <p className="font-semibold">Ocurrió un error al obtener el reporte</p>
          <p className="text-tiny">{error?.message || "Error de conexión"}</p>
        </div>,
        { duration: 5000, closeButton: true }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportarExcel = () => {
    if (!reporteData.entidad.length) {
      toast.error("No hay datos disponibles para exportar");
      return;
    }

    try {
      const headers = Object.keys(reporteData.entidad[0]);
      const csvRows = [
        headers.join(","),
        ...reporteData.entidad.map((row) =>
          headers
            .map((fieldName) => `"${String(row[fieldName] ?? "").replace(/"/g, '""')}"`)
            .join(",")
        ),
      ];

      const blob = new Blob(["\ufeff" + csvRows.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Reporte_${activeTab}_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Reporte exportado correctamente");
    } catch (error) {
      console.error(error);
      toast.error("Error al exportar los datos");
    }
  };

  const handleCambiarTab = (newTab, needle = "") => {
    setActiveTab(newTab);
    setReporteData({
      entidad: [],
      paginacion: { total: 0, pagina: 1, limit: 10 },
    });
    fetchReporte(newTab, 1, needle, filtros);
  };

  const handleActualizarFiltros = (nuevosFiltros, needle = "") => {
    const updated = { ...filtros, ...nuevosFiltros };
    setFiltros(updated);
    fetchReporte(activeTab, 1, needle, updated);
  };

  const handleReiniciarVista = async (onResetBusqueda) => {
    setFiltros(FILTROS_INICIALES);
    if (typeof onResetBusqueda === "function") {
      onResetBusqueda();
    }
    await fetchCatalogos();
    await fetchReporte(activeTab, 1, "", FILTROS_INICIALES);
  };

  return {
    loading,
    activeTab,
    reporteData,
    filtros,
    catalogos,
    fetchCatalogos,
    handleCambiarTab,
    handleActualizarFiltros,
    handleReiniciarVista,
    fetchReporte,
    handleExportarExcel,
  };
};