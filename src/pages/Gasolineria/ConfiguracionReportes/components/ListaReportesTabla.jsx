import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Spinner,
  Chip,
  Pagination,
  Button,
} from "@heroui/react";
import { useMemo } from "react";

const formatCurrency = (val) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(val || 0);

const formatNumber = (val, decimals = 1) =>
  new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val || 0);

const formatFechaCorta = (isoString) => {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatFechaHoraCorta = (isoString) => {
  if (!isoString) return "—";
  const date = new Date(isoString);
  const fecha = date.toLocaleDateString("es-MX", { day: "2-digit", month: "short" });
  const hora = date.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${fecha} ${hora}`;
};

const TITULO_TABLA_POR_TAB = {
  saldos: "Detalle de Saldos por Desarrollo",
  surtidos: "Detalle de Surtidos y Consumo de Combustible",
  solicitudes: "Reporte de Solicitudes Semanales por Desarrollo",
  dispersiones: "Bitácora de Dispersiones Sí Vale por Periodo",
  precios: "Historial y Evolución de Precios de Combustible por Plaza",
};

const COLUMNS_POR_TAB = {
  saldos: [
    { key: "periodo", label: "PERIODO" },
    { key: "ciudad", label: "CIUDAD" },
    { key: "desarrollo", label: "DESARROLLO" },
    { key: "combustible", label: "COMBUSTIBLE" },
    { key: "presupuesto", label: "PRESUPUESTO" },
    { key: "consumido", label: "CONSUMIDO" },
    { key: "disponible", label: "DISPONIBLE" },
    { key: "estado", label: "ESTADO" },
  ],
  surtidos: [
    { key: "fecha", label: "FECHA" },
    { key: "canal", label: "CANAL" },
    { key: "folio", label: "FOLIO" },
    { key: "desarrollo", label: "DESARROLLO" },
    { key: "activo", label: "ACTIVO / MÁQUINA" },
    { key: "combustible", label: "COMBUSTIBLE" },
    { key: "litros", label: "LITROS" },
    { key: "precio", label: "PRECIO/L" },
    { key: "importe", label: "IMPORTE" },
    { key: "operador", label: "OPERADOR RECIBE" },
    { key: "estatus", label: "ESTATUS" },
  ],
  solicitudes: [
    { key: "periodo", label: "PERIODO" },
    { key: "ciudad", label: "CIUDAD" },
    { key: "desarrollo", label: "DESARROLLO" },
    { key: "combustible", label: "COMBUSTIBLE" },
    { key: "solicitado", label: "MONTO SOLICITADO" },
    { key: "autorizado", label: "MONTO AUTORIZADO" },
    { key: "fechaSolicitud", label: "FECHA SOLICITUD" },
    { key: "fechaRevision", label: "FECHA REVISIÓN" },
    { key: "justificacion", label: "JUSTIFICACIÓN" },
    { key: "estatus", label: "ESTATUS" },
  ],
  dispersiones: [
    { key: "fecha", label: "FECHA DISPERSIÓN" },
    { key: "periodo", label: "PERIODO" },
    { key: "tarjeta", label: "TARJETA" },
    { key: "titular", label: "TITULAR / BOLSA QUE DESCUENTA" },
    { key: "referencia", label: "REFERENCIA SÍ VALE" },
    { key: "monto", label: "MONTO DISPERSADO" },
    { key: "autorizo", label: "AUTORIZÓ" },
    { key: "estatus", label: "ESTATUS" },
  ],
  precios: [
    { key: "periodo", label: "PERIODO" },
    { key: "vigencia", label: "FECHA VIGENCIA" },
    { key: "ciudad", label: "CIUDAD / PLAZA" },
    { key: "desarrollo", label: "DESARROLLO / OBRA" },
    { key: "combustible", label: "COMBUSTIBLE" },
    { key: "precio", label: "PRECIO POR LITRO ($/L)" },
    { key: "variacion", label: "VARIACIÓN VS PREVIO" },
    { key: "estatus", label: "ESTATUS" },
  ],
};

const getRowKey = (item, activeTab, index) => {
  switch (activeTab) {
    case "saldos":
      return item.idMaqintSaldo ?? `saldo-${index}`;
    case "surtidos":
      return item.idSurtido ?? `surtido-${index}`;
    case "solicitudes":
      return item.idMaqintSolicitud ?? `solicitud-${index}`;
    case "dispersiones":
      return item.idDispersion ?? `dispersion-${index}`;
    case "precios":
      return item.idPrecioCombustible ?? `precio-${index}`;
    default:
      return `row-${index}`;
  }
};

const calcularVariacionPrecios = (entidad = []) => {
  const mapa = {};
  const ultimoPorCombustible = {};

  for (let i = entidad.length - 1; i >= 0; i -= 1) {
    const row = entidad[i];
    const id = row.idPrecioCombustible ?? i;
    const fuel = String(row.fkCatTipoCombustible ?? row.tipoCombustible ?? "");
    const actual = Number(row.precioLitro || 0);

    if (fuel && Object.prototype.hasOwnProperty.call(ultimoPorCombustible, fuel)) {
      const previo = ultimoPorCombustible[fuel];
      const diff = actual - previo;
      const pct = previo > 0 ? ((diff / previo) * 100).toFixed(1) : "0.0";
      const signo = diff > 0 ? "+" : "";
      mapa[id] = { texto: `${signo}${formatCurrency(diff)} (${signo}${pct}%)`, diff };
    } else {
      mapa[id] = { texto: "—", diff: 0 };
    }

    if (fuel) ultimoPorCombustible[fuel] = actual;
  }

  return mapa;
};

const renderSaldoChip = (item) => {
  if (item.bloqueado) {
    return (
      <Chip size="sm" color="danger" variant="flat" className="font-semibold text-[11px]">
        BLOQUEADO
      </Chip>
    );
  }
  const disponible = Number(item.saldoDisponible || 0);
  const total = Number(item.presupuestoTotal || 0);
  const pctRestante = total > 0 ? (disponible / total) * 100 : 100;

  if (pctRestante <= 20) {
    return (
      <Chip size="sm" color="warning" variant="flat" className="font-semibold text-[11px]">
        SALDO BAJO
      </Chip>
    );
  }
  return (
    <Chip size="sm" color="success" variant="flat" className="font-semibold text-[11px]">
      DISPONIBLE
    </Chip>
  );
};

const renderSolicitudChip = (estatus) => {
  const estado = String(estatus || "").toUpperCase();
  if (estado === "APROBADA") {
    return (
      <Chip size="sm" color="success" variant="flat" className="font-semibold text-[11px]">
        APROBADA
      </Chip>
    );
  }
  if (estado === "APROBADA_PARCIAL" || estado === "APROBADA PARCIAL") {
    return (
      <Chip size="sm" color="warning" variant="flat" className="font-semibold text-[11px]">
        APROBADA PARCIAL
      </Chip>
    );
  }
  if (estado === "RECHAZADA") {
    return (
      <Chip size="sm" color="danger" variant="flat" className="font-semibold text-[11px]">
        RECHAZADA
      </Chip>
    );
  }
  return (
    <Chip size="sm" color="primary" variant="flat" className="font-semibold text-[11px]">
      {estado || "ENVIADA"}
    </Chip>
  );
};

const renderDispersionChip = (estatus) => {
  const estado = String(estatus || "").toUpperCase();
  if (estado === "APLICADA") {
    return (
      <Chip size="sm" color="success" variant="flat" className="font-semibold text-[11px]">
        APLICADA
      </Chip>
    );
  }
  if (estado === "CANCELADA") {
    return (
      <Chip size="sm" color="danger" variant="flat" className="font-semibold text-[11px]">
        CANCELADA
      </Chip>
    );
  }
  return (
    <Chip size="sm" color="warning" variant="flat" className="font-semibold text-[11px]">
      {estado || "PROGRAMADA"}
    </Chip>
  );
};

const renderCellContent = (item, columnKey, activeTab, variacionMapa = {}) => {
  if (activeTab === "saldos") {
    switch (columnKey) {
      case "periodo":
        return (
          <span className="text-slate-600">
            Sem {item.semana}, {item.anio}
          </span>
        );
      case "ciudad":
        return <span className="text-slate-600">{item.ciudad || "-"}</span>;
      case "desarrollo":
        return <span className="font-medium text-slate-800">{item.desarrollo || "-"}</span>;
      case "combustible":
        return <span className="text-slate-600">{item.tipoCombustible || "-"}</span>;
      case "presupuesto":
        return (
          <span className="font-medium text-slate-800">
            {formatCurrency(item.presupuestoTotal)}
          </span>
        );
      case "consumido":
        return (
          <span className="font-medium text-slate-700">
            {formatCurrency(item.montoConsumido)}
          </span>
        );
      case "disponible":
        return (
          <span className="font-semibold text-slate-900">
            {formatCurrency(item.saldoDisponible)}
          </span>
        );
      case "estado":
        return renderSaldoChip(item);
      default:
        return "-";
    }
  }

  if (activeTab === "surtidos") {
    switch (columnKey) {
      case "fecha":
        return <span className="text-slate-600">{formatFechaHoraCorta(item.fechaCarga)}</span>;
      case "canal":
        return (
          <Chip
            size="sm"
            color={item.canal === "OBRA" ? "secondary" : "primary"}
            variant="flat"
            className="font-semibold text-[11px]"
          >
            {item.canal === "SIVALE" ? "SÍ VALE" : item.canal || "-"}
          </Chip>
        );
      case "folio":
        return <span className="text-slate-600">{item.folioVale || "—"}</span>;
      case "desarrollo":
        return <span className="font-medium text-slate-800">{item.desarrollo || "-"}</span>;
      case "activo":
        return (
          <span className="text-slate-700">
            {item.activo || "-"}
            {item.codigoFracttal ? ` (${item.codigoFracttal})` : ""}
          </span>
        );
      case "combustible":
        return <span className="text-slate-600">{item.tipoCombustible || "-"}</span>;
      case "litros":
        return <span className="font-medium text-slate-800">{formatNumber(item.litros, 1)} L</span>;
      case "precio":
        return <span className="text-slate-600">{formatCurrency(item.precioLitro)}</span>;
      case "importe":
        return <span className="font-semibold text-slate-900">{formatCurrency(item.importe)}</span>;
      case "operador":
        return <span className="text-slate-600">{item.operadorNombre || "-"}</span>;
      case "estatus":
        return (
          <Chip
            size="sm"
            color={item.estatus === "APLICADO" ? "success" : "danger"}
            variant="flat"
            className="font-semibold text-[11px]"
          >
            {item.estatus || "-"}
          </Chip>
        );
      default:
        return "-";
    }
  }

  if (activeTab === "solicitudes") {
    switch (columnKey) {
      case "periodo":
        return (
          <span className="text-slate-600">
            Sem {item.semana}, {item.anio}
          </span>
        );
      case "ciudad":
        return <span className="text-slate-600">{item.ciudad || "—"}</span>;
      case "desarrollo":
        return <span className="font-medium text-slate-800">{item.desarrollo || "-"}</span>;
      case "combustible":
        return <span className="text-slate-600">{item.tipoCombustible || "-"}</span>;
      case "solicitado":
        return (
          <span className="font-medium text-slate-800">
            {formatCurrency(item.montoSolicitado)}
          </span>
        );
      case "autorizado":
        return (
          <span className="font-semibold text-slate-900">
            {formatCurrency(item.montoAutorizado)}
          </span>
        );
      case "fechaSolicitud":
        return (
          <span className="text-slate-600">
            {formatFechaHoraCorta(item.fechaSolicitud || item.creadoEn)}
          </span>
        );
      case "fechaRevision":
        return (
          <span className="text-slate-600">
            {item.fechaRevision ? formatFechaHoraCorta(item.fechaRevision) : "—"}
          </span>
        );
      case "justificacion":
        return <span className="text-slate-600">{item.justificacion || "—"}</span>;
      case "estatus":
        return renderSolicitudChip(item.estatus);
      default:
        return "-";
    }
  }

  if (activeTab === "dispersiones") {
    const titularBolsa = [item.desarrollo, item.tipoCombustible].filter(Boolean).join(" · ");
    switch (columnKey) {
      case "fecha":
        return (
          <span className="text-slate-600">
            {item.fechaDispersion ? formatFechaHoraCorta(item.fechaDispersion) : "—"}
          </span>
        );
      case "periodo":
        return (
          <span className="text-slate-600">
            {item.semana && item.anio ? `Sem ${item.semana}, ${item.anio}` : "—"}
          </span>
        );
      case "tarjeta":
        return <span className="text-slate-700">{item.numeroTarjeta || "-"}</span>;
      case "titular":
        return <span className="font-medium text-slate-800">{titularBolsa || "-"}</span>;
      case "referencia":
        return <span className="text-slate-600">{item.referenciaSivale || "—"}</span>;
      case "monto":
        return <span className="font-semibold text-slate-900">{formatCurrency(item.monto)}</span>;
      case "autorizo":
        return (
          <span className="text-slate-600">
            {item.autorizo || (item.idUsuarioAutorizo ? `Usuario #${item.idUsuarioAutorizo}` : "—")}
          </span>
        );
      case "estatus":
        return renderDispersionChip(item.estatus);
      default:
        return "-";
    }
  }

  if (activeTab === "precios") {
    const varData = variacionMapa[item.idPrecioCombustible] || { texto: "—", diff: 0 };
    const isVigente = item.vigente === 1 || item.vigente === true;

    switch (columnKey) {
      case "periodo":
        return (
          <span className="text-slate-600">
            {item.semana && item.anio ? `Semana ${item.semana}, ${item.anio}` : "—"}
          </span>
        );
      case "vigencia":
        return <span className="text-slate-600">{formatFechaCorta(item.vigenteDesde)}</span>;
      case "ciudad":
        return <span className="text-slate-700">{item.ciudad || "-"}</span>;
      case "desarrollo":
        return <span className="text-slate-600">{item.desarrollo || "—"}</span>;
      case "combustible":
        return <span className="font-medium text-slate-800">{item.tipoCombustible || "-"}</span>;
      case "precio":
        return (
          <span className="font-semibold text-slate-900">{formatCurrency(item.precioLitro)}</span>
        );
      case "variacion":
        return (
          <span
            className={
              varData.diff > 0
                ? "text-amber-600 font-medium"
                : varData.diff < 0
                ? "text-emerald-600 font-medium"
                : "text-slate-500"
            }
          >
            {varData.texto}
          </span>
        );
      case "estatus":
        return (
          <Chip
            size="sm"
            color={isVigente ? "success" : "default"}
            variant="flat"
            className="font-semibold text-[11px]"
          >
            {isVigente ? "VIGENTE" : "HISTÓRICO"}
          </Chip>
        );
      default:
        return "-";
    }
  }

  return "-";
};

const renderResumenCell = (columnKey, activeTab, resumen) => {
  if (!resumen) return null;

  if (activeTab === "saldos") {
    if (columnKey === "periodo") return <span>Total general</span>;
    if (columnKey === "presupuesto") return <span>{formatCurrency(resumen.presupuesto)}</span>;
    if (columnKey === "consumido") return <span>{formatCurrency(resumen.consumido)}</span>;
    if (columnKey === "disponible") return <span>{formatCurrency(resumen.disponible)}</span>;
    return null;
  }

  if (activeTab === "surtidos") {
    if (columnKey === "fecha") return <span>Total general (sin cancelados)</span>;
    if (columnKey === "litros") return <span>{formatNumber(resumen.litros, 1)} L</span>;
    if (columnKey === "importe") return <span>{formatCurrency(resumen.importe)}</span>;
    return null;
  }

  if (activeTab === "solicitudes") {
    if (columnKey === "periodo") return <span>Total general</span>;
    if (columnKey === "solicitado") return <span>{formatCurrency(resumen.solicitado)}</span>;
    if (columnKey === "autorizado") return <span>{formatCurrency(resumen.autorizado)}</span>;
    return null;
  }

  if (activeTab === "dispersiones") {
    if (columnKey === "fecha") return <span>Total general (sin canceladas)</span>;
    if (columnKey === "monto") return <span>{formatCurrency(resumen.monto)}</span>;
    return null;
  }

  if (activeTab === "precios") {
    if (columnKey === "periodo") return <span>Promedio general periodo</span>;
    if (columnKey === "precio") return <span>{formatCurrency(resumen.promedio)}</span>;
    return null;
  }

  return null;
};

const ListaReportesTabla = ({
  loading,
  activeTab,
  reporteData,
  handleLoadPage,
  handleRefresh,
  needle,
}) => {
  const { entidad = [], paginacion } = reporteData || {};
  const columns = COLUMNS_POR_TAB[activeTab] || COLUMNS_POR_TAB.saldos;

  const total = paginacion?.total || 0;
  const pagina = paginacion?.pagina || 1;
  const limit = paginacion?.limit || 10;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  const inicioRango = total === 0 ? 0 : (pagina - 1) * limit + 1;
  const finRango = Math.min(total, pagina * limit);

  const resumenTabla = useMemo(() => {
    if (!entidad.length) return null;

    if (activeTab === "saldos") {
      return entidad.reduce(
        (acc, row) => {
          acc.presupuesto += Number(row.presupuestoTotal || 0);
          acc.consumido += Number(row.montoConsumido || 0);
          acc.disponible += Number(row.saldoDisponible || 0);
          return acc;
        },
        { presupuesto: 0, consumido: 0, disponible: 0 }
      );
    }

    if (activeTab === "surtidos") {
      return entidad.reduce(
        (acc, row) => {
          if (row.estatus === "CANCELADO") return acc;
          acc.litros += Number(row.litros || 0);
          acc.importe += Number(row.importe || 0);
          return acc;
        },
        { litros: 0, importe: 0 }
      );
    }

    if (activeTab === "solicitudes") {
      return entidad.reduce(
        (acc, row) => {
          acc.solicitado += Number(row.montoSolicitado || 0);
          acc.autorizado += Number(row.montoAutorizado || 0);
          return acc;
        },
        { solicitado: 0, autorizado: 0 }
      );
    }

    if (activeTab === "dispersiones") {
      const monto = entidad.reduce((acc, row) => {
        if (String(row.estatus || "").toUpperCase() === "CANCELADA") return acc;
        return acc + Number(row.monto || 0);
      }, 0);
      return { monto };
    }

    if (activeTab === "precios") {
      const suma = entidad.reduce((acc, row) => acc + Number(row.precioLitro || 0), 0);
      return { promedio: suma / entidad.length };
    }

    return null;
  }, [entidad, activeTab]);

  const variacionMapa = useMemo(() => {
    if (activeTab !== "precios") return {};
    return calcularVariacionPrecios(entidad);
  }, [entidad, activeTab]);

  const filasConTotal = useMemo(() => {
    if (!entidad.length || !resumenTabla) return entidad;
    return [...entidad, { __isTotalRow: true }];
  }, [entidad, resumenTabla]);

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="text-sm font-bold text-slate-800">
          {TITULO_TABLA_POR_TAB[activeTab] || "Detalle del Reporte"}
        </h2>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <Button
            size="sm"
            variant="light"
            className="text-slate-600 font-medium h-7 px-2"
            startContent={<i className="fas fa-rotate-right text-[11px]" />}
            onPress={() => handleRefresh(pagina, needle)}
          >
            Actualizar
          </Button>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline font-medium text-slate-600">
            Página {pagina} de {totalPages}
          </span>
        </div>
      </div>

      <Table
        key={activeTab}
        aria-label={`Tabla Reporte ${activeTab}`}
        removeWrapper
        classNames={{
          th: "bg-slate-50 text-slate-500 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-200/80",
          td: "py-3 text-xs border-b border-slate-100",
        }}
      >
        <TableHeader columns={columns}>
          {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
        </TableHeader>

        <TableBody
          items={filasConTotal}
          isLoading={loading}
          loadingContent={<Spinner color="primary" size="lg" />}
          emptyContent="No se encontraron registros para este reporte"
        >
          {(item) => {
            if (item.__isTotalRow) {
              return (
                <TableRow
                  key={`total-row-${activeTab}`}
                  className="bg-slate-50/90 font-bold text-slate-900 border-t border-slate-200"
                >
                  {(columnKey) => (
                    <TableCell className="py-3 text-xs font-bold text-slate-900">
                      {renderResumenCell(columnKey, activeTab, resumenTabla)}
                    </TableCell>
                  )}
                </TableRow>
              );
            }

            const rowIndex = entidad.indexOf(item);
            return (
              <TableRow key={getRowKey(item, activeTab, rowIndex)}>
                {(columnKey) => (
                  <TableCell>
                    {renderCellContent(item, columnKey, activeTab, variacionMapa)}
                  </TableCell>
                )}
              </TableRow>
            );
          }}
        </TableBody>
      </Table>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 px-1">
        <span className="text-xs text-slate-500">
          Mostrando {inicioRango}-{finRango} de {total} resultados
        </span>

        {total > limit && (
          <Pagination
            size="sm"
            showControls
            total={totalPages}
            page={pagina}
            onChange={(page) => handleLoadPage(page, needle)}
          />
        )}
      </div>
    </div>
  );
};

export default ListaReportesTabla;