import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const MDAgregarSolicitud = ({
  setChangeView,
  infoSolicitudSemanal,
  listaSolicitudes = [],
  catDesarrollos,
  catTiposCombustible,
  catPeriodos,
  catPreciosCombustible,
  loadingAccion,
  handleClearInfoSolicitudSemanal,
  handleAgregarSolicitudSemanal,
  handleEditarSolicitudSemanal,
  filters,
}) => {
  const [form, setForm] = useState({
    fkIdMaqintPeriodo: "",
    fkCatDesarrollo: "",
    fkCatTipoCombustible: "",
    litrosSolicitados: "",
    justificacion: "",
  });

  const isEdit = Boolean(
    infoSolicitudSemanal?.idMaqintSolicitud || infoSolicitudSemanal?.id
  );

  const listaDesarrollos = Array.isArray(catDesarrollos?.entidad)
    ? catDesarrollos.entidad
    : Array.isArray(catDesarrollos)
    ? catDesarrollos
    : [];

  const listaTiposCombustible = Array.isArray(catTiposCombustible?.entidad)
    ? catTiposCombustible.entidad
    : Array.isArray(catTiposCombustible)
    ? catTiposCombustible
    : [];

  const listaPeriodos = Array.isArray(catPeriodos?.entidad)
    ? catPeriodos.entidad
    : Array.isArray(catPeriodos)
    ? catPeriodos
    : [];

  const periodosDisponibles = listaPeriodos.filter((p) => {
    const estatusNormalizado = String(p.estatus || p.estado || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .trim();

    return !estatusNormalizado.startsWith("CERRAD");
  });

  const listaPrecios = Array.isArray(catPreciosCombustible?.preciosCombustible)
    ? catPreciosCombustible.preciosCombustible
    : Array.isArray(catPreciosCombustible?.entidad)
    ? catPreciosCombustible.entidad
    : Array.isArray(catPreciosCombustible)
    ? catPreciosCombustible
    : [];

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return "";
    const str = String(fechaStr).trim();
    const isoClean = str.split("T")[0];
    const partes = isoClean.split("-");

    if (partes.length === 3) {
      const anio = partes[0];
      const mesNum = parseInt(partes[1], 10) - 1;
      const dia = parseInt(partes[2], 10);
      const meses = [
        "ene", "feb", "mar", "abr", "may", "jun",
        "jul", "ago", "sep", "oct", "nov", "dic"
      ];
      if (meses[mesNum]) {
        return `${dia} ${meses[mesNum]} ${anio}`;
      }
    }
    return str;
  };

  const obtenerRangoFechas = (p) => {
    if (!p) return "";
    const fInicio = p.fechaInicio || p.fecha_inicio || p.inicio;
    const fFin = p.fechaFin || p.fecha_fin || p.fin;

    if (fInicio && fFin) {
      return `${formatearFecha(fInicio)} a ${formatearFecha(fFin)}`;
    }

    const rawRango = p.rangoFechas || p.rango || p.fechas || "";
    if (rawRango) {
      const partes = rawRango.split(/\s+a\s+|\s+—\s+|\s+-\s+/);
      if (partes.length === 2) {
        return `${formatearFecha(partes[0])} a ${formatearFecha(partes[1])}`;
      }
    }
    return rawRango;
  };

  useEffect(() => {
    if (isEdit) {
      setForm({
        fkIdMaqintPeriodo: String(infoSolicitudSemanal.fkIdMaqintPeriodo || ""),
        fkCatDesarrollo: String(infoSolicitudSemanal.fkCatDesarrollo || ""),
        fkCatTipoCombustible: String(
          infoSolicitudSemanal.fkCatTipoCombustible ||
          infoSolicitudSemanal.fkMaqintCatTipoCombustible ||
          ""
        ),
        litrosSolicitados: String(
          infoSolicitudSemanal.litrosSolicitados ||
          infoSolicitudSemanal.montoSolicitado ||
          ""
        ),
        justificacion: infoSolicitudSemanal.justificacion || "",
      });
    }
  }, [isEdit, infoSolicitudSemanal]);

  const periodoSeleccionado = listaPeriodos.find(
    (p) => String(p.idMaqintPeriodo || p.id) === String(form.fkIdMaqintPeriodo)
  );

  const desarrolloSeleccionado = listaDesarrollos.find(
    (d) => String(d.idCatDesarrollo || d.id) === String(form.fkCatDesarrollo)
  );

  const combustibleSeleccionado = listaTiposCombustible.find(
    (c) =>
      String(
        c.idMaqintCatTipoCombustible ||
        c.fkMaqintCatTipoCombustible ||
        c.id_tipo_combustible ||
        c.idCatTipoCombustible ||
        c.id
      ) === String(form.fkCatTipoCombustible)
  );

  // Validaciones del panel lateral
  const valLitros = Number(form.litrosSolicitados) > 0;
  const valPeriodo = form.fkIdMaqintPeriodo !== "";
  const valCombustible = form.fkCatTipoCombustible !== "";
  const valJustificacion = form.justificacion.trim().length > 3;

  const valSinDuplicado = useMemo(() => {
    if (!form.fkIdMaqintPeriodo || !form.fkCatDesarrollo || !form.fkCatTipoCombustible) {
      return true;
    }
    const idActual = String(
      infoSolicitudSemanal?.idMaqintSolicitud || infoSolicitudSemanal?.id || ""
    );

    return !listaSolicitudes.some((s) => {
      const idSol = String(s.idMaqintSolicitud || s.id || "");
      if (isEdit && idActual && idSol === idActual) return false;

      const est = String(s.estatus || "").toUpperCase();
      if (est === "RECHAZADA" || est === "CANCELADA" || Number(s.eliminado) === 1) {
        return false;
      }

      const mismoPeriodo = String(s.fkIdMaqintPeriodo) === String(form.fkIdMaqintPeriodo);
      const mismaObra = String(s.fkCatDesarrollo) === String(form.fkCatDesarrollo);
      const mismoCombustible =
        String(s.fkCatTipoCombustible || s.fkMaqintCatTipoCombustible) ===
        String(form.fkCatTipoCombustible);

      return mismoPeriodo && mismaObra && mismoCombustible;
    });
  }, [
    listaSolicitudes,
    form.fkIdMaqintPeriodo,
    form.fkCatDesarrollo,
    form.fkCatTipoCombustible,
    isEdit,
    infoSolicitudSemanal,
  ]);

  const valPeriodoProgramacion = useMemo(() => {
    if (!periodoSeleccionado) return false;
    const est = String(periodoSeleccionado.estatus || periodoSeleccionado.estado || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .trim();
    return est === "PROGRAMACION" || est === "ABIERTO";
  }, [periodoSeleccionado]);

 const obtenerPrecioVigenteCalculado = () => {
    const idCombustible = String(form.fkCatTipoCombustible || "");
    const idCiudadObra = String(
      desarrolloSeleccionado?.fkIdCiudad ||
      desarrolloSeleccionado?.id_ciudad ||
      desarrolloSeleccionado?.idCiudad ||
      ""
    );

    const nombreCiudadObra = (
      desarrolloSeleccionado?.ciudad ||
      desarrolloSeleccionado?.desc_ciudad ||
      desarrolloSeleccionado?.plaza ||
      ""
    ).toLowerCase().trim();

    let precioEncontrado = listaPrecios.find((p) => {
      const pIdCombustible = String(
        p.fkMaqintCatTipoCombustible || p.id_tipo_combustible || p.idCatTipoCombustible
      );
      const pIdCiudad = String(p.fkIdCiudad || p.id_ciudad);
      const pCiudadNombre = (p.ciudad || p.desc_ciudad || "").toLowerCase().trim();

      const esCombustible = pIdCombustible === idCombustible;
      const esCiudad =
        (idCiudadObra && pIdCiudad === idCiudadObra) ||
        (nombreCiudadObra && pCiudadNombre && pCiudadNombre.includes(nombreCiudadObra));

      return esCombustible && esCiudad;
    });

    if (!precioEncontrado) {
      precioEncontrado = listaPrecios.find((p) => {
        const pIdCombustible = String(
          p.fkMaqintCatTipoCombustible || p.id_tipo_combustible || p.idCatTipoCombustible
        );
        return pIdCombustible === idCombustible;
      });
    }

    // Respaldo: toma el primer precio disponible en la lista ($24.50)
    if (!precioEncontrado) {
      precioEncontrado = listaPrecios.find((p) => Number(p?.precioLitro ?? p?.precio ?? 0) > 0);
    }

    if (precioEncontrado) {
      const val = precioEncontrado.precioLitro ?? precioEncontrado.precio;
      if (val !== undefined && val !== null && !isNaN(Number(val))) {
        return Number(val);
      }
    }

    if (combustibleSeleccionado?.precioLitro) {
      return Number(combustibleSeleccionado.precioLitro);
    }
if (combustibleSeleccionado?.precioLitro) {
      return Number(combustibleSeleccionado.precioLitro);
    }

    const precioPredeterminado = listaPrecios.find(
      (p) => Number(p?.precioLitro ?? p?.precio ?? 0) > 0
    );

    if (precioPredeterminado) {
      return Number(precioPredeterminado.precioLitro ?? precioPredeterminado.precio);
    }

    return 0;
    
  };

  // Cálculo interno conservado dentro de Solicitudes Semanales sin mostrarse al solicitante
  const precioVigente = obtenerPrecioVigenteCalculado();
  const litrosNum = Number(form.litrosSolicitados) || 0;
  const costoEstimado = Number((litrosNum * precioVigente).toFixed(2));

  const handleBack = () => {
    handleClearInfoSolicitudSemanal();
    setChangeView(false);
  };

  const handleProcessSolicitud = (estatusDestino) => {
    if (!valPeriodo && !isEdit) return toast.error("Selecciona un período semanal.");
    if (!valPeriodoProgramacion && !isEdit) {
      return toast.error("El período seleccionado debe estar en estatus PROGRAMACION o ABIERTO.");
    }
    if (!form.fkCatDesarrollo) return toast.error("Selecciona un desarrollo / obra.");
    if (!valCombustible) return toast.error("Selecciona un tipo de combustible.");
    if (!valSinDuplicado) {
      return toast.error("Ya existe una solicitud activa para esta obra, combustible y período.");
    }
    if (!valLitros) return toast.error("Captura una cantidad válida mayor a 0 Lts.");
    if (!valJustificacion) return toast.error("La justificación debe tener al menos 4 caracteres.");

    const montoSolicitadoNum = Number(form.litrosSolicitados);

    if (isEdit) {
      const payloadEdit = {
        idMaqintSolicitud: infoSolicitudSemanal.idMaqintSolicitud || infoSolicitudSemanal.id,
        fkCatDesarrollo: Number(form.fkCatDesarrollo),
        fkCatTipoCombustible: Number(form.fkCatTipoCombustible),
        montoSolicitado: montoSolicitadoNum,
        montoEstimado: costoEstimado,
        justificacion: form.justificacion.trim(),
        estatus: estatusDestino,
        page: filters.page,
        needle: filters.needle,
      };
      handleEditarSolicitudSemanal(payloadEdit, handleBack);
      return;
    }

    const payloadCreate = {
      fkIdMaqintPeriodo: Number(form.fkIdMaqintPeriodo),
      fkCatDesarrollo: Number(form.fkCatDesarrollo),
      fkCatTipoCombustible: Number(form.fkCatTipoCombustible),
      montoSolicitado: montoSolicitadoNum,
      montoEstimado: costoEstimado,
      justificacion: form.justificacion.trim(),
      estatus: estatusDestino,
      page: filters.page,
      needle: filters.needle,
    };

    handleAgregarSolicitudSemanal(payloadCreate, handleBack);
  };

  return (
    <div className="flex flex-col min-[720px]:flex-row gap-4 w-full mx-auto pb-8 items-stretch">
      <div className="flex-1 flex flex-col justify-between h-full rounded-xl bg-white p-6 shadow-sm border border-[#e2e8f0]">
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[15px] font-bold text-[#1e293b]">
            <i className="fas fa-wallet text-[#3b82f6]"></i>
            Litros y justificación
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Combustible
            </label>
            <div className="grid grid-cols-1 min-[720px]:grid-cols-3 gap-3">
              {listaTiposCombustible.map((t) => {
                const id = String(
                  t.idMaqintCatTipoCombustible ||
                  t.fkMaqintCatTipoCombustible ||
                  t.id_tipo_combustible ||
                  t.idCatTipoCombustible ||
                  t.id
                );
                const isSelected = form.fkCatTipoCombustible === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setForm({ ...form, fkCatTipoCombustible: id })}
                    className={`flex items-center justify-center py-2 px-4 rounded-lg border text-sm font-medium transition-colors ${
                      isSelected
                        ? "border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]"
                        : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-[#f8fafc]"
                    }`}
                  >
                    <i className="fas fa-tint mr-2 opacity-70"></i>
                    {t.nombre || t.tipoCombustible}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 min-[720px]:grid-cols-2 gap-4">
            {!isEdit && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  Período Semanal
                </label>
                <select
                  value={form.fkIdMaqintPeriodo}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      fkIdMaqintPeriodo: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-[14px] text-[#1e293b] outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6]"
                >
                  <option value="">Seleccione un período</option>
                  {periodosDisponibles.map((p) => {
                    const rangoFechas = obtenerRangoFechas(p);
                    return (
                      <option key={p.idMaqintPeriodo || p.id} value={p.idMaqintPeriodo || p.id}>
                        Semana {p.semana}, {p.anio} {rangoFechas ? `— ${rangoFechas}` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                Obra / Desarrollo
              </label>
              <select
                value={form.fkCatDesarrollo}
                onChange={(e) => setForm({ ...form, fkCatDesarrollo: e.target.value })}
                className="w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-[14px] text-[#1e293b] outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6]"
              >
                <option value="">Seleccione una obra</option>
                {listaDesarrollos.map((d) => (
                  <option key={d.idCatDesarrollo || d.id} value={d.idCatDesarrollo || d.id}>
                    {d.desarrollo || d.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 min-[720px]:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                Litros Solicitados (L)
              </label>
              <div className="relative flex items-center h-[52px] rounded-lg border border-[#e2e8f0] bg-white px-3.5 focus-within:border-[#3b82f6] focus-within:ring-1 focus-within:ring-[#3b82f6]">
                <span className="text-lg font-bold text-[#94a3b8] mr-2">L</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={form.litrosSolicitados}
                  onChange={(e) => setForm({ ...form, litrosSolicitados: e.target.value })}
                  className="w-full bg-transparent text-2xl font-bold text-[#1e293b] outline-none placeholder:text-[#cbd5e1]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                Justificación Técnica
              </label>
              <textarea
                placeholder="Describa el motivo del gasto y los trabajos proyectados..."
                value={form.justificacion}
                onChange={(e) => setForm({ ...form, justificacion: e.target.value })}
                className="w-full h-full min-h-[110px] resize-none rounded-lg border border-[#e2e8f0] bg-white p-3 text-[13px] outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6]"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1f5f9] pt-4">
          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={loadingAccion}
            type="button"
            onClick={handleBack}
            className="flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-4 py-2 text-[13px] font-semibold text-[#475569] transition-colors hover:bg-[#f8fafc]"
          >
            <i className="fas fa-arrow-left text-[11px]"></i> Atrás
          </motion.button>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              type="button"
              onClick={() => handleProcessSolicitud("BORRADOR")}
              className="flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-60"
            >
              <i className="fas fa-save text-[11px] text-slate-500"></i>
              Guardar como borrador
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              type="button"
              onClick={() => handleProcessSolicitud("ENVIADA")}
              className="flex items-center gap-2 rounded-lg bg-[#2563eb] px-5 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {loadingAccion ? "Procesando..." : "Enviar a revisión"}
              <i className="fas fa-paper-plane text-[11px]"></i>
            </motion.button>
          </div>
        </div>
      </div>

      <div className="flex w-full min-[720px]:w-[300px] flex-col gap-3">
        <div className="rounded-xl bg-[#f8fafc] p-4 border border-[#e2e8f0]">
          <div className="mb-3 flex items-center gap-2 text-[13px] font-bold text-[#1e293b]">
            <i className="fas fa-list-ul text-[#3b82f6]"></i>
            Resumen
          </div>
          <div className="flex flex-col gap-2.5 text-[12px]">
            <div className="flex justify-between border-b border-[#e2e8f0] pb-1.5">
              <span className="text-[#64748b]">Periodo</span>
              <div className="text-right">
                <div className="font-semibold text-[#1e293b]">
                  {periodoSeleccionado ? `Semana ${periodoSeleccionado.semana}, ${periodoSeleccionado.anio}` : "—"}
                </div>
                {periodoSeleccionado && obtenerRangoFechas(periodoSeleccionado) && (
                  <div className="text-[11px] font-medium text-[#2563eb]">
                    {obtenerRangoFechas(periodoSeleccionado)}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-between border-b border-[#e2e8f0] pb-1.5">
              <span className="text-[#64748b]">Desarrollo</span>
              <span className="font-semibold text-[#1e293b]">
                {desarrolloSeleccionado?.desarrollo || desarrolloSeleccionado?.nombre || "—"}
              </span>
            </div>
            <div className="flex justify-between border-b border-[#e2e8f0] pb-1.5">
              <span className="text-[#64748b]">Combustible</span>
              <span className="font-semibold text-[#1e293b]">
                {combustibleSeleccionado?.nombre || combustibleSeleccionado?.tipoCombustible || "—"}
              </span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-[#64748b]">Litros</span>
              <span className="font-bold text-[#1e293b]">
                {form.litrosSolicitados ? `${Number(form.litrosSolicitados).toLocaleString()} L` : "0 L"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#f8fafc] p-4 border border-[#e2e8f0]">
          <div className="mb-3 flex items-center gap-2 text-[13px] font-bold text-[#1e293b]">
            <i className="fas fa-check-shield text-[#3b82f6]"></i>
            Validaciones
          </div>
          <div className="flex flex-col divide-y divide-slate-200/70 text-[12px] font-medium">
            <div className="flex items-center gap-2.5 py-2 first:pt-0">
              <div className={`flex size-4 items-center justify-center rounded-full ${valLitros ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#e2e8f0] text-[#94a3b8]"}`}>
                <i className="fas fa-check text-[8px]"></i>
              </div>
              <span className={valLitros ? "text-[#1e293b]" : "text-[#64748b]"}>
                Litros mayor a cero
              </span>
            </div>

            <div className="flex items-center gap-2.5 py-2">
              <div className={`flex size-4 items-center justify-center rounded-full ${valJustificacion ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#e2e8f0] text-[#94a3b8]"}`}>
                <i className="fas fa-check text-[8px]"></i>
              </div>
              <span className={valJustificacion ? "text-[#1e293b]" : "text-[#64748b]"}>
                Justificación capturada
              </span>
            </div>

            <div className="flex items-center gap-2.5 py-2">
              <div className={`flex size-4 items-center justify-center rounded-full ${valSinDuplicado ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#fee2e2] text-[#dc2626]"}`}>
                <i className={`fas ${valSinDuplicado ? "fa-check" : "fa-times"} text-[8px]`}></i>
              </div>
              <span className={valSinDuplicado ? "text-[#1e293b]" : "text-[#dc2626]"}>
                Sin duplicado en el período
              </span>
            </div>

            <div className="flex items-center gap-2.5 py-2 last:pb-0">
              <div className={`flex size-4 items-center justify-center rounded-full ${valPeriodoProgramacion ? "bg-[#dcfce7] text-[#16a34a]" : "bg-[#e2e8f0] text-[#94a3b8]"}`}>
                <i className="fas fa-check text-[8px]"></i>
              </div>
              <span className={valPeriodoProgramacion ? "text-[#1e293b]" : "text-[#64748b]"}>
                Período activo (Programación / Abierto)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MDAgregarSolicitud;