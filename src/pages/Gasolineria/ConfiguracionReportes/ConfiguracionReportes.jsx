import { useEffect, useRef } from "react";
import { Button, Input, Select, SelectItem } from "@heroui/react";
import { useProcesosReportes } from "./hooks/useProcesosReportes";
import ListaReportesTabla from "./components/ListaReportesTabla";
import TarjetasResumenReporte from "./components/TarjetasResumenReporte";

const TABS_REPORTE = [
  { key: "saldos", label: "Saldos y Presupuesto", icon: "fas fa-wallet" },
  { key: "surtidos", label: "Surtidos y Consumo", icon: "fas fa-gas-pump" },
  { key: "solicitudes", label: "Solicitudes Semanales", icon: "fas fa-clipboard-list" },
  { key: "dispersiones", label: "Dispersiones Sí Vale", icon: "fas fa-credit-card" },
  { key: "precios", label: "Historial de Precios", icon: "fas fa-chart-line" },
];

const ConfiguracionReportes = () => {
  const needle = useRef("");
  const inputBusquedaRef = useRef(null);

  const {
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
  } = useProcesosReportes();

  const { paginacion, entidad } = reporteData;

  useEffect(() => {
    fetchCatalogos();
    fetchReporte(activeTab, 1, "", filtros);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const limpiarBusqueda = () => {
    needle.current = "";
    if (inputBusquedaRef.current) {
      inputBusquedaRef.current.value = "";
    }
  };

  const hayFiltros = Object.values(filtros).some(
    (val) => val !== undefined && val !== null && val !== ""
  );

  const extraeKeySelect = (keys) => {
    if (keys === "all") return "";
    return Array.from(keys)[0] ? String(Array.from(keys)[0]) : "";
  };

  return (
    <div className="flex flex-col gap-4 p-4 w-full min-h-[calc(100vh-80px)] bg-slate-50/70">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Reportes de Operación
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Consulta consolidada, análisis de consumo y exportación por periodos y desarrollos
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="bordered"
            className="bg-white border-slate-200 text-slate-700 font-medium"
            startContent={<i className="fas fa-rotate-right text-xs" />}
            onPress={() => handleReiniciarVista(limpiarBusqueda)}
            isDisabled={loading}
          >
            Actualizar
          </Button>
          <Button
            size="sm"
            color="primary"
            className="font-semibold"
            startContent={<i className="fas fa-file-export text-xs" />}
            onPress={handleExportarExcel}
            isDisabled={loading || !entidad.length}
          >
            Exportar tabla
          </Button>
        </div>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <Select
          label="Periodo"
          labelPlacement="outside"
          placeholder="Todos los periodos"
          size="sm"
          variant="bordered"
          selectedKeys={filtros.fkIdMaqintPeriodo ? [String(filtros.fkIdMaqintPeriodo)] : []}
          onSelectionChange={(keys) => {
            const val = extraeKeySelect(keys);
            handleActualizarFiltros({ fkIdMaqintPeriodo: val }, needle.current);
          }}
        >
          {(catalogos.periodos || []).map((periodo, idx) => {
            const idVal = String(periodo.idMaqintPeriodo ?? periodo.id ?? idx);
            return (
              <SelectItem key={idVal}>
                {`Semana ${periodo.semana}, ${periodo.anio}${
                  periodo.estatus ? ` (${periodo.estatus})` : ""
                }`}
              </SelectItem>
            );
          })}
        </Select>

        <Select
          label="Desarrollo / Obra"
          labelPlacement="outside"
          placeholder="Todos los desarrollos"
          size="sm"
          variant="bordered"
          selectedKeys={filtros.fkCatDesarrollo ? [String(filtros.fkCatDesarrollo)] : []}
          onSelectionChange={(keys) => {
            const val = extraeKeySelect(keys);
            handleActualizarFiltros({ fkCatDesarrollo: val }, needle.current);
          }}
        >
          {(catalogos.desarrollos || []).map((desarrollo, idx) => {
            const idVal = String(desarrollo.idCatDesarrollo ?? desarrollo.id ?? idx);
            return (
              <SelectItem key={idVal}>
                {desarrollo.desarrollo || desarrollo.nombre}
              </SelectItem>
            );
          })}
        </Select>

        <Select
          label="Combustible"
          labelPlacement="outside"
          placeholder="Todos los combustibles"
          size="sm"
          variant="bordered"
          selectedKeys={
            filtros.fkCatTipoCombustible ? [String(filtros.fkCatTipoCombustible)] : []
          }
          onSelectionChange={(keys) => {
            const val = extraeKeySelect(keys);
            handleActualizarFiltros({ fkCatTipoCombustible: val }, needle.current);
          }}
        >
          <SelectItem key="13">Magna</SelectItem>
          <SelectItem key="29">Premium</SelectItem>
          <SelectItem key="25">Diesel</SelectItem>
        </Select>

        <Input
          ref={inputBusquedaRef}
          label="Buscar en tabla"
          labelPlacement="outside"
          placeholder="Buscar por activo, folio, ciudad..."
          size="sm"
          variant="bordered"
          startContent={<i className="fas fa-magnifying-glass text-slate-400 text-xs" />}
          onChange={(e) => {
            needle.current = e.target.value;
            fetchReporte(activeTab, 1, e.target.value, filtros);
          }}
        />

        <div className="flex items-end">
          <Button
            size="sm"
            variant="flat"
            className="w-full font-medium text-slate-700"
            startContent={<i className="fas fa-filter-circle-xmark text-xs" />}
            onPress={() => handleReiniciarVista(limpiarBusqueda)}
            isDisabled={loading || (!hayFiltros && !needle.current)}
          >
            Limpiar filtros
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TABS_REPORTE.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Button
              key={tab.key}
              size="sm"
              variant={isActive ? "solid" : "bordered"}
              color={isActive ? "primary" : "default"}
              className={
                isActive
                  ? "font-semibold shadow-sm"
                  : "bg-white border-slate-200/90 text-slate-600 font-medium"
              }
              startContent={<i className={`${tab.icon} text-xs`} />}
              onPress={() => handleCambiarTab(tab.key, needle.current)}
            >
              {tab.label}
            </Button>
          );
        })}
      </div>

      <TarjetasResumenReporte
        activeTab={activeTab}
        data={entidad}
        totalRegistros={paginacion?.total || 0}
      />

      <ListaReportesTabla
        loading={loading}
        activeTab={activeTab}
        reporteData={reporteData}
        periodos={catalogos.periodos || []}
        handleLoadPage={(page) => fetchReporte(activeTab, page, needle.current, filtros)}
        handleRefresh={() => handleReiniciarVista(limpiarBusqueda)}
        needle={needle.current}
      />
    </div>
  );
};

export default ConfiguracionReportes;