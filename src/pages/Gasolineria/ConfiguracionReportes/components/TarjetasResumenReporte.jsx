import { Card, CardBody } from "@heroui/react";

const formatCurrency = (val) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(val || 0);

const formatNumber = (val, decimals = 2) =>
  new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val || 0);

const promedioCombustible = (data, clave) => {
  const rows = data.filter((r) =>
    String(r.claveCombustible || r.tipoCombustible || "")
      .toUpperCase()
      .includes(clave)
  );
  if (!rows.length) {
    return { promedio: 0, subtexto: "Sin registros en la vista actual" };
  }
  const total = rows.reduce((acc, r) => acc + Number(r.precioLitro || 0), 0);
  return {
    promedio: total / rows.length,
    subtexto: `Último registro · Plaza ${rows[0]?.ciudad || "—"}`,
  };
};

const TarjetasResumenReporte = ({ activeTab, data = [], totalRegistros = 0 }) => {
  if (activeTab === "saldos") {
    const totales = data.reduce(
      (acc, row) => {
        acc.asignado += Number(row.montoAsignado || 0);
        acc.ampliado += Number(row.montoAmpliado || 0);
        acc.consumido += Number(row.montoConsumido || 0);
        acc.disponible += Number(row.saldoDisponible || 0);
        return acc;
      },
      { asignado: 0, ampliado: 0, consumido: 0, disponible: 0 }
    );

    const presupuestoTotal = totales.asignado + totales.ampliado;
    const pctConsumido =
      presupuestoTotal > 0 ? ((totales.consumido / presupuestoTotal) * 100).toFixed(1) : "0.0";
    const pctDisponible =
      presupuestoTotal > 0 ? ((totales.disponible / presupuestoTotal) * 100).toFixed(1) : "0.0";

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Presupuesto Total</span>
              <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-xs">
                <i className="fas fa-wallet" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(presupuestoTotal)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Asignado: {formatCurrency(totales.asignado)} · Ampliado:{" "}
                {formatCurrency(totales.ampliado)}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Monto Consumido</span>
              <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-xs">
                <i className="fas fa-arrow-trend-up" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(totales.consumido)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-amber-600 font-medium mt-1">
                {pctConsumido}% del presupuesto utilizado
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Saldo Disponible</span>
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs">
                <i className="fas fa-piggy-bank" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(totales.disponible)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-emerald-600 font-medium mt-1">
                {pctDisponible}% disponible · Bolsas activas
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (activeTab === "surtidos") {
    const stats = data.reduce(
      (acc, row) => {
        const litros = Number(row.litros || 0);
        const importe = Number(row.importe || 0);
        const clave = String(row.claveCombustible || row.tipoCombustible || "").toUpperCase();

        acc.litrosTotal += litros;
        acc.importeTotal += importe;

        if (clave.includes("MAGNA")) acc.litrosMagna += litros;
        else if (clave.includes("PREMIUM")) acc.litrosPremium += litros;
        else if (clave.includes("DIESEL") || clave.includes("DIÉSEL")) acc.litrosDiesel += litros;

        if (row.canal === "OBRA") acc.cargasObra += 1;
        else if (row.canal === "SIVALE") acc.cargasSivale += 1;

        return acc;
      },
      {
        litrosTotal: 0,
        importeTotal: 0,
        litrosMagna: 0,
        litrosPremium: 0,
        litrosDiesel: 0,
        cargasObra: 0,
        cargasSivale: 0,
      }
    );

    const costoPromedio = stats.litrosTotal > 0 ? stats.importeTotal / stats.litrosTotal : 0;

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Total Surtido (Litros)</span>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                {formatNumber(stats.litrosTotal, 2)} L
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Magna: {formatNumber(stats.litrosMagna, 1)} L · Premium:{" "}
                {formatNumber(stats.litrosPremium, 1)} L · Diésel:{" "}
                {formatNumber(stats.litrosDiesel, 1)} L
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Importe Total Surtido</span>
              <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-xs">
                <i className="fas fa-arrow-trend-up" />
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(stats.importeTotal)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Costo promedio por litro: {formatCurrency(costoPromedio)}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Surtidos Registrados</span>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                {totalRegistros || data.length} Cargas
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {stats.cargasObra} Obra (Tanque) · {stats.cargasSivale} Sí Vale (Estación)
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (activeTab === "solicitudes") {
    const stats = data.reduce(
      (acc, row) => {
        const solicitado = Number(row.montoSolicitado || 0);
        const autorizado = Number(row.montoAutorizado || 0);
        const estado = String(row.estatus || "").toUpperCase();

        acc.totalSolicitado += solicitado;
        acc.totalAutorizado += autorizado;

        if (estado === "APROBADA") acc.aprobadas += 1;
        else if (estado === "APROBADA_PARCIAL" || estado === "APROBADA PARCIAL")
          acc.parciales += 1;
        else if (estado === "RECHAZADA") acc.rechazadas += 1;
        else acc.pendientes += 1;

        return acc;
      },
      {
        totalSolicitado: 0,
        totalAutorizado: 0,
        aprobadas: 0,
        parciales: 0,
        pendientes: 0,
        rechazadas: 0,
      }
    );

    const pctAprobacion =
      stats.totalSolicitado > 0
        ? ((stats.totalAutorizado / stats.totalSolicitado) * 100).toFixed(1)
        : "0.0";
    const totalSolicitudes = totalRegistros || data.length;

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Total Solicitado</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(stats.totalSolicitado)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {totalSolicitudes} solicitudes de presupuesto
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Monto Autorizado</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(stats.totalAutorizado)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-emerald-600 font-medium mt-1">
                {pctAprobacion}% de aprobación · {stats.aprobadas}{" "}
                {stats.aprobadas === 1 ? "solicitud aprobada" : "solicitudes aprobadas"}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">Estatus de Solicitudes</span>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {stats.aprobadas} Aprobadas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {stats.parciales} Parciales
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                {stats.pendientes} Pendientes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {stats.rechazadas} {stats.rechazadas === 1 ? "Rechazada" : "Rechazadas"}
              </span>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (activeTab === "dispersiones") {
    const stats = data.reduce(
      (acc, row) => {
        const monto = Number(row.monto || 0);
        const estatus = String(row.estatus || "").toUpperCase();

        if (estatus !== "CANCELADA") {
          acc.totalDispersado += monto;
        }
        if (estatus === "APLICADA") acc.aplicadas += 1;
        else if (estatus === "PROGRAMADA") acc.programadas += 1;
        else if (estatus === "CANCELADA") acc.canceladas += 1;

        if (row.numeroTarjeta) acc.tarjetasSet.add(row.numeroTarjeta);
        else if (row.idTarjeta) acc.tarjetasSet.add(String(row.idTarjeta));

        return acc;
      },
      {
        totalDispersado: 0,
        aplicadas: 0,
        programadas: 0,
        canceladas: 0,
        tarjetasSet: new Set(),
      }
    );

    const numTarjetas = stats.tarjetasSet.size;
    const montoPromedioTarjeta = numTarjetas > 0 ? stats.totalDispersado / numTarjetas : 0;

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Total Dispersado</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(stats.totalDispersado)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {stats.aplicadas} dispersiones aplicadas en este periodo
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Tarjetas con Dispersión</span>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                {numTarjetas} {numTarjetas === 1 ? "Tarjeta Activa" : "Tarjetas Activas"}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Monto promedio por tarjeta: {formatCurrency(montoPromedioTarjeta)}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">Estado de Dispersión</span>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {stats.aplicadas} Aplicadas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {stats.programadas} Programadas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {stats.canceladas} {stats.canceladas === 1 ? "Cancelada" : "Canceladas"}
              </span>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (activeTab === "precios") {
    const magna = promedioCombustible(data, "MAGNA");
    const premium = promedioCombustible(data, "PREMIUM");
    const diesel = promedioCombustible(data, "DIESEL");

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Precio Promedio Magna</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(magna.promedio)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{magna.subtexto}</p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Precio Promedio Premium</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(premium.promedio)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{premium.subtexto}</p>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="bg-white border border-slate-200/90 rounded-2xl">
          <CardBody className="p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Precio Promedio Diésel</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {formatCurrency(diesel.promedio)}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">MXN</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{diesel.subtexto}</p>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  return null;
};

export default TarjetasResumenReporte;