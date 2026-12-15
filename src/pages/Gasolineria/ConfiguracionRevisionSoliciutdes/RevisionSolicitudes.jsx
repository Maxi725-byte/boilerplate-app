import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import LoadingCadu from "../../../components/LoadingCadu";
import { useProcesosRevisionSolicitudes } from "./hooks/useProcesosRevisionSolicitudes";

const COLUMNAS_ESTATUS = [
  { id: "ENVIADA", titulo: "ENVIADA", badge: "bg-[#e0edff] text-[#1d4ed8] border-[#bfdbfe]", icon: "fa-paper-plane" },
  { id: "AJUSTE", titulo: "AJUSTE SOLICITADO", badge: "bg-[#fef3c7] text-[#b45309] border-[#fde68a]", icon: "fa-comment-dots" },
  { id: "APROBADA", titulo: "APROBADA", badge: "bg-[#dcfce7] text-[#15803d] border-[#bbf7d0]", icon: "fa-check-circle" },
  { id: "APROBADA_PARCIAL", titulo: "APROBADA PARCIAL", badge: "bg-[#ccfbf1] text-[#0f766e] border-[#99f6e4]", icon: "fa-adjust" },
  { id: "RECHAZADA", titulo: "RECHAZADA", badge: "bg-[#ffe4e6] text-[#be123c] border-[#fecdd3]", icon: "fa-times-circle" },
];

// Únicamente las 3 plazas que manejas
const CIUDADES_PERMITIDAS = ["Cancún", "Playa del Carmen", "Tulum"];

// Helper para quitar acentos y comparar texto limpio ("cancún" === "cancun")
const normalizarTexto = (str) =>
  String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Helper para formatear fecha y hora corta tipo "28 oct 09:14"
const formatearFechaHoraCorta = (s) => {
  if (!s) return "";
  const valorFecha =
    typeof s === "string"
      ? s
      : s.fechaCreacion ||
        s.fecha_creacion ||
        s.fechaRegistro ||
        s.fecha_registro ||
        s.fechaSolicitud ||
        s.fecha_solicitud ||
        s.fechaEnvio ||
        s.fecha_envio ||
        s.createdAt ||
        s.created_at ||
        s.fecha ||
        Object.entries(s).find(
          ([k, v]) =>
            typeof v === "string" &&
            /fecha|created|date/i.test(k) &&
            !/cierre|fin|inicio/i.test(k)
        )?.[1];

  if (!valorFecha) return "";
  const fecha = new Date(valorFecha);
  if (isNaN(fecha.getTime())) return "";

  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const dia = fecha.getDate();
  const mes = meses[fecha.getMonth()];
  const horas = String(fecha.getHours()).padStart(2, "0");
  const minutos = String(fecha.getMinutes()).padStart(2, "0");
  return `${dia} ${mes} ${horas}:${minutos}`;
};

// Helper para obtener el periodo (ej. "Sem 41, 2026")
const obtenerTextoPeriodo = (s, listaPeriodos = []) => {
  if (!s) return "";
  if (s.semana && s.anio) return `Sem ${s.semana}, ${s.anio}`;
  if (s.semana) return `Sem ${s.semana}`;
  if (typeof s.periodo === "string" && s.periodo.trim()) return s.periodo;
  if (s.periodo?.semana) {
    return `Sem ${s.periodo.semana}${s.periodo.anio ? `, ${s.periodo.anio}` : ""}`;
  }

  const idPer =
    s.fkIdMaqintPeriodo ||
    s.fkMaqintPeriodo ||
    s.idMaqintPeriodo ||
    s.fkPeriodo ||
    s.idPeriodo ||
    s.fk_periodo ||
    s.id_periodo;

  if (listaPeriodos.length > 0) {
    const per = idPer
      ? listaPeriodos.find(
          (p) => String(p.idMaqintPeriodo || p.idPeriodo || p.id) === String(idPer)
        )
      : listaPeriodos.find((p) => p.estatus === "ABIERTO") || listaPeriodos[0];

    if (per?.semana) {
      return `Sem ${per.semana}${per.anio ? `, ${per.anio}` : ""}`;
    }
  }
  return "";
};

const extraerPrecioRegistro = (p) => {
  if (!p) return 0;
  const raw =
    p.precioLitro ??
    p.precio_litro ??
    p.precio ??
    p.monto ??
    p.valor ??
    0;
  const num = Number(raw);
  return isNaN(num) ? 0 : num;
};

const RevisionSolicitudes = () => {
  const {
    loading,
    loadingAccion,
    dataRevision,
    catPeriodos,
    catPreciosCombustible,
    catDesarrollos,
    handleObtenerSolicitudesRevision,
    handleObtenerCatalogosRevision,
    handleRevisarSolicitudSemanal,
  } = useProcesosRevisionSolicitudes();

  const [solicitudActiva, setSolicitudActiva] = useState(null);
  const [montoAutorizado, setMontoAutorizado] = useState("");
  const [comentario, setComentario] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("TODAS");

  const listaPeriodos = useMemo(() => {
    if (Array.isArray(catPeriodos)) return catPeriodos;
    if (Array.isArray(catPeriodos?.entidad)) return catPeriodos.entidad;
    return [];
  }, [catPeriodos]);

  const listaPrecios = useMemo(() => {
    if (Array.isArray(catPreciosCombustible)) return catPreciosCombustible;
    if (Array.isArray(catPreciosCombustible?.preciosCombustible)) {
      return catPreciosCombustible.preciosCombustible;
    }
    if (Array.isArray(catPreciosCombustible?.entidad)) {
      return catPreciosCombustible.entidad;
    }
    return [];
  }, [catPreciosCombustible]);

  const listaDesarrollosArray = useMemo(() => {
    if (Array.isArray(catDesarrollos)) return catDesarrollos;
    if (Array.isArray(catDesarrollos?.entidad)) return catDesarrollos.entidad;
    return [];
  }, [catDesarrollos]);

  const obtenerCiudadSolicitud = (s) => {
    const dev = listaDesarrollosArray.find(
      (d) => String(d.idCatDesarrollo || d.idcat_desarrollos || d.id) === String(s.fkCatDesarrollo)
    );

    const ciudadDetectada =
      s.ciudad ||
      s.desc_ciudad ||
      s.plaza ||
      dev?.ciudad ||
      dev?.desc_ciudad ||
      dev?.plaza ||
      "";

    const norm = normalizarTexto(ciudadDetectada || s.desarrollo);
    if (norm.includes("tulum") || norm.includes("tlm") || norm.includes("parcela")) {
      return "Tulum";
    }
    if (norm.includes("playa") || norm.includes("pdc") || norm.includes("solidaridad")) {
      return "Playa del Carmen";
    }
    return "Cancún";
  };

  const obtenerPrecioVigenteSolicitud = (s, ciudadResuelta) => {
    if (!s) return 0;

    const precioDirecto = extraerPrecioRegistro(s);
    if (precioDirecto > 0) return precioDirecto;

    const idCombustible = String(
      s.fkCatTipoCombustible ||
        s.fkMaqintCatTipoCombustible ||
        s.idTipoCombustible ||
        s.id_tipo_combustible ||
        ""
    );
    const nombreCombustible = normalizarTexto(s.tipoCombustible || s.combustible);
    const idObra = String(s.fkCatDesarrollo || "");
    const ciudadObj = normalizarTexto(ciudadResuelta);

    const esMismoCombustible = (p) => {
      const pComb = String(
        p.fkMaqintCatTipoCombustible ||
          p.fkCatTipoCombustible ||
          p.idTipoCombustible ||
          p.id_tipo_combustible ||
          p.idCatTipoCombustible ||
          p.id ||
          ""
      );
      const pNombre = normalizarTexto(
        p.tipoCombustible || p.combustible || p.nombre || p.descripcion || ""
      );
      const matchId = Boolean(idCombustible && pComb && pComb === idCombustible);
      const matchNombre = Boolean(
        nombreCombustible &&
          pNombre &&
          (pNombre === nombreCombustible ||
            pNombre.includes(nombreCombustible) ||
            nombreCombustible.includes(pNombre))
      );
      return matchId || matchNombre;
    };

    const coincidenciaExacta = listaPrecios.find((p) => {
      if (!esMismoCombustible(p)) return false;
      const pObra = String(p.fkCatDesarrollo || p.fk_cat_desarrollo || "");
      const pCiudad = normalizarTexto(p.ciudad || p.desc_ciudad || p.plaza || "");
      return (idObra && pObra === idObra) || (ciudadObj && pCiudad && pCiudad.includes(ciudadObj));
    });

    if (coincidenciaExacta) {
      const val = extraerPrecioRegistro(coincidenciaExacta);
      if (val > 0) return val;
    }

    const coincidenciaCombustible = listaPrecios.find(
      (p) => esMismoCombustible(p) && extraerPrecioRegistro(p) > 0
    );

    if (coincidenciaCombustible) {
      return extraerPrecioRegistro(coincidenciaCombustible);
    }

    const precioPredeterminado = listaPrecios.find(
      (p) => extraerPrecioRegistro(p) > 0
    );

    return extraerPrecioRegistro(precioPredeterminado);
  };

  const listaSolicitudes = useMemo(() => {
    const raw = Array.isArray(dataRevision?.solicitudesSemanales)
      ? dataRevision.solicitudesSemanales
      : Array.isArray(dataRevision)
      ? dataRevision
      : [];

    return raw
      .filter((item) => {
        const est = (item.estatus || item.estado || "").toUpperCase();
        return est !== "BORRADOR";
      })
      .map((item) => {
        const ciudadResuelta = obtenerCiudadSolicitud(item);
        const litrosSol = Number(item.litrosSolicitados ?? item.montoSolicitado ?? 0);
        const litrosAut = Number(item.litrosAutorizados ?? item.montoAutorizado ?? 0);
        const precioVigente = obtenerPrecioVigenteSolicitud(item, ciudadResuelta);
        const montoSolicitadoDinero = Number((litrosSol * precioVigente).toFixed(2));
        const montoAutorizadoDinero = Number((litrosAut * precioVigente).toFixed(2));

        return {
          ...item,
          ciudadResuelta,
          litrosSol,
          litrosAut,
          precioVigente,
          montoSolicitadoDinero,
          montoAutorizadoDinero,
        };
      });
  }, [dataRevision, listaDesarrollosArray, listaPrecios]);

  useEffect(() => {
    handleObtenerSolicitudesRevision();
    handleObtenerCatalogosRevision();
  }, [handleObtenerSolicitudesRevision, handleObtenerCatalogosRevision]);

  useEffect(() => {
    if (listaSolicitudes.length > 0 && !solicitudActiva) {
      seleccionarSolicitud(listaSolicitudes[0]);
    }
  }, [listaSolicitudes]);

  const seleccionarSolicitud = (item) => {
    setSolicitudActiva(item);
    const autPrevioDinero = Number(item.montoAutorizadoDinero ?? 0);
    setMontoAutorizado(
      String(autPrevioDinero > 0 ? autPrevioDinero : item.montoSolicitadoDinero || "")
    );
    setComentario(
      item.comentarioRevision || item.comentariosRevision || item.comentario || ""
    );
  };

  const handleCambiarCiudad = (ciudadSeleccionada) => {
    setFiltroCiudad(ciudadSeleccionada);
    setSolicitudActiva(null);
  };

  const solicitudesFiltradas = useMemo(() => {
    if (filtroCiudad === "TODAS") return listaSolicitudes;
    const objetivo = normalizarTexto(filtroCiudad);
    return listaSolicitudes.filter((s) =>
      normalizarTexto(s.ciudadResuelta).includes(objetivo)
    );
  }, [listaSolicitudes, filtroCiudad]);

  const totalPendientes = useMemo(() => {
    return solicitudesFiltradas.filter((s) => {
      const est = (s.estatus || s.estado || "").toUpperCase();
      return (
        est === "ENVIADA" ||
        est === "ENVIADO" ||
        est === "PENDIENTE" ||
        est === "SOLICITADA" ||
        est === "SOLICITADO"
      );
    }).length;
  }, [solicitudesFiltradas]);

  const handleAprobarORechazar = (tipoAccion) => {
    if (!solicitudActiva) return;

    const idSolicitud =
      solicitudActiva.idMaqintSolicitud ||
      solicitudActiva.id_solicitud ||
      solicitudActiva.id;

    const valMonto = Number(montoAutorizado);
    const solicitadoDineroNum = Number(solicitudActiva.montoSolicitadoDinero || 0);
    const litrosSolicitadosNum = Number(solicitudActiva.litrosSol || 0);
    const precioVigente = Number(solicitudActiva.precioVigente || 0);

    let estatusFinal = tipoAccion;
    if (tipoAccion === "AJUSTE") estatusFinal = "AJUSTE_SOLICITADO";
    if (tipoAccion === "PARCIAL") estatusFinal = "APROBADA_PARCIAL";

    if (
      (estatusFinal === "APROBADA" || estatusFinal === "APROBADA_PARCIAL") &&
      (isNaN(valMonto) || valMonto <= 0)
    ) {
      return toast.error("Ingresa un monto autorizado ($) válido.");
    }

    if (
      estatusFinal === "APROBADA_PARCIAL" &&
      solicitadoDineroNum > 0 &&
      valMonto >= solicitadoDineroNum
    ) {
      return toast.error(
        `Para aprobación parcial el monto autorizado debe ser menor a los $${solicitadoDineroNum.toLocaleString("es-MX", { minimumFractionDigits: 2 })} solicitados.`
      );
    }

    if (estatusFinal === "AJUSTE_SOLICITADO" && !comentario.trim()) {
      return toast.error("Por favor agrega un comentario explicando el ajuste solicitado.");
    }

    let litrosAutorizadosCalculados = 0;
    if (estatusFinal === "APROBADA") {
      litrosAutorizadosCalculados =
        precioVigente > 0
          ? Math.min(litrosSolicitadosNum, Number((valMonto / precioVigente).toFixed(2)))
          : litrosSolicitadosNum;
    } else if (estatusFinal === "APROBADA_PARCIAL") {
      litrosAutorizadosCalculados =
        precioVigente > 0
          ? Number((valMonto / precioVigente).toFixed(2))
          : valMonto;
    }

    const payload = {
      idMaqintSolicitud: Number(idSolicitud),
      estatus: estatusFinal,
      montoAutorizado: litrosAutorizadosCalculados,
      comentarioRevision: comentario.trim(),
    };

    handleRevisarSolicitudSemanal(payload, () => {
      setSolicitudActiva(null);
      handleObtenerSolicitudesRevision();
    });
  };

  return (
    <div className="h-[calc(100vh-112px)] w-full overflow-y-auto overflow-x-clip rounded-2xl bg-[#e9eef5] font-['Geist',system-ui,sans-serif] text-[#1e293b]">
      {/* HEADER */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/60 bg-white/80 px-5 py-2.5 backdrop-blur-md">
        <div>
          <h1 className="text-lg font-black text-[#0f172a]">Revisión de solicitudes</h1>
          <p className="text-[11px] font-semibold text-slate-500">
            Tablero por estatus — {solicitudesFiltradas.length} solicitudes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1 shadow-sm">
            <i className="fas fa-filter text-[10px] text-slate-400"></i>
            <span className="text-[11px] font-bold text-slate-500">Ciudad:</span>
            <select
              value={filtroCiudad}
              onChange={(e) => handleCambiarCiudad(e.target.value)}
              className="bg-transparent text-[11px] font-extrabold text-slate-700 outline-none cursor-pointer"
            >
              <option value="TODAS">todas</option>
              {CIUDADES_PERMITIDAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-extrabold text-[#b45309] border border-[#fde68a]">
            <i className="far fa-clock text-amber-600"></i>
            <span>{totalPendientes} pendientes</span>
          </div>
        </div>
      </header>

      {/* TABLERO KANBAN Y PANEL LATERAL */}
      <div className="flex flex-col xl:flex-row xl:h-[calc(100%-58px)] xl:overflow-hidden p-3 gap-3">
        {loading ? (
          <div className="flex-1 flex items-center justify-center py-12">
            <LoadingCadu titulo="Cargando solicitudes..." />
          </div>
        ) : (
          <div className="grid flex-1 min-w-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:grid-rows-[minmax(0,1fr)] gap-2.5 xl:overflow-x-auto xl:overflow-y-hidden pb-1">
            {COLUMNAS_ESTATUS.map((col) => {
              const tarjetas = solicitudesFiltradas.filter((item) => {
                const est = (item.estatus || item.estado || "ENVIADA").toUpperCase();
                if (col.id === "ENVIADA") {
                  return (
                    est === "ENVIADA" ||
                    est === "ENVIADO" ||
                    est === "PENDIENTE" ||
                    est === "SOLICITADA" ||
                    est === "SOLICITADO"
                  );
                }
                if (col.id === "AJUSTE") return est === "AJUSTE" || est === "AJUSTE_SOLICITADO" || est === "AJUSTE SOLICITADO";
                if (col.id === "APROBADA") return est === "APROBADA" || est === "APROBADO";
                if (col.id === "APROBADA_PARCIAL") return est === "APROBADA PARCIAL" || est === "APROBADA_PARCIAL";
                if (col.id === "RECHAZADA") return est === "RECHAZADA" || est === "RECHAZADO";
                return false;
              });

              return (
                <div
                  key={col.id}
                  className="flex flex-col min-w-0 xl:h-full xl:min-h-0 overflow-hidden rounded-xl border border-slate-200/60 bg-[#e2e8f0]/40 p-2 backdrop-blur-sm"
                >
                  <div className="mb-2 flex flex-none items-center justify-between px-1">
                    <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-extrabold tracking-tight ${col.badge}`}>
                      <i className={`fas ${col.icon} text-[9px]`}></i>
                      {col.titulo}
                    </span>
                    <span className="text-[10px] font-black text-slate-400">{tarjetas.length}</span>
                  </div>

                  <div className="max-h-[320px] xl:max-h-none xl:min-h-0 flex-1 overflow-y-auto pr-1">
                    <div className="flex flex-col gap-2">
                      {tarjetas.length === 0 ? (
                        <div className="flex h-16 items-center justify-center rounded-lg border border-dashed border-slate-300 text-[10px] font-medium text-slate-400">
                          Sin registros
                        </div>
                      ) : (
                        tarjetas.map((item) => {
                          const esActiva =
                            (solicitudActiva?.idMaqintSolicitud || solicitudActiva?.id) ===
                            (item.idMaqintSolicitud || item.id);

                          const montoSol = Number(item.montoSolicitadoDinero || 0);
                          const aut = Number(item.montoAutorizadoDinero || 0);
                          const porcentaje =
                            montoSol > 0 ? Math.min(100, Math.round((aut / montoSol) * 100)) : 0;

                          return (
                            <motion.div
                              key={item.idMaqintSolicitud || item.id}
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => seleccionarSolicitud(item)}
                              className={`cursor-pointer rounded-lg border p-2.5 shadow-sm transition-all ${
                                esActiva
                                  ? "border-[#2563eb] bg-white ring-2 ring-[#2563eb]/20 shadow-md"
                                  : "border-slate-200 bg-white/90 hover:border-slate-300 hover:bg-white"
                              }`}
                            >
                              <h3 className="text-xs font-bold text-slate-900 leading-snug truncate" title={item.desarrollo}>
                                {item.desarrollo || "Obra"}
                              </h3>
                              <p className="text-[10px] font-semibold text-slate-500 truncate">
                                {item.tipoCombustible || "Diésel"} · {item.litrosSol.toLocaleString()} Lts
                              </p>

                              <p className="mt-0.5 text-[9px] text-slate-400 flex items-center gap-0.5 font-medium">
                                <i className="fas fa-map-marker-alt text-[8px]"></i>
                                {item.ciudadResuelta}
                              </p>

                              <div className="mt-2 pt-1.5 border-t border-slate-100">
                                <div className="flex flex-wrap items-baseline justify-between gap-1">
                                  <span className="text-xs font-black text-slate-900">
                                    ${montoSol.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </span>
                                  <span className="text-[9px] font-bold text-slate-600">
                                    ${aut.toLocaleString("es-MX")} / ${montoSol.toLocaleString("es-MX")}
                                  </span>
                                </div>

                                {aut > 0 && (
                                  <div className="mt-0.5 text-right text-[9px] font-bold leading-none text-emerald-600">
                                    Autorizado
                                  </div>
                                )}

                                <div
                                  className="mt-1.5 h-2 w-full overflow-hidden rounded-[4px]"
                                  style={{
                                    backgroundImage:
                                      "repeating-linear-gradient(90deg, #cbd5e1 0px, #cbd5e1 1.5px, transparent 1.5px, transparent 5px)",
                                  }}
                                >
                                  <div
                                    className="h-full rounded-[4px] bg-gradient-to-r from-[#38bdf8] via-[#2563eb] to-[#f87171] transition-all duration-300"
                                    style={{ width: `${porcentaje}%` }}
                                  />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PANEL LATERAL DE CONTROL */}
        <aside className="w-full xl:w-[330px] flex xl:h-full xl:min-h-0 flex-col flex-none rounded-2xl border border-white/80 bg-white p-3.5 shadow-xl justify-between overflow-y-auto">
          {solicitudActiva ? (
            <div className="flex h-full flex-col justify-between gap-2.5">
              <div className="flex items-start justify-between border-b border-slate-100 pb-2">
                <div className="pr-2">
                  <h2 className="text-sm font-extrabold text-slate-900 leading-tight">
                    {solicitudActiva.desarrollo || "Obra"} ·{" "}
                    {solicitudActiva.tipoCombustible || "Diésel"}
                  </h2>
                  <p className="text-[10px] font-medium text-slate-400 mt-0.5">
                    Solicitada por Ing. residente · {solicitudActiva.ciudadResuelta}
                    {obtenerTextoPeriodo(solicitudActiva, listaPeriodos)
                      ? ` · ${obtenerTextoPeriodo(solicitudActiva, listaPeriodos)}`
                      : ""}
                    {formatearFechaHoraCorta(solicitudActiva)
                      ? ` · ${formatearFechaHoraCorta(solicitudActiva)}`
                      : ""}
                  </p>
                </div>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-600 border border-blue-100 uppercase flex-none">
                  {solicitudActiva.estatus || "ENVIADA"}
                </span>
              </div>

              {/* Indicador Solicitado en dinero ($) */}
              <div className="rounded-xl bg-[#eff6ff] p-2.5 border border-[#dbeafe]">
                <span className="text-[9px] font-bold uppercase text-[#2563eb] block leading-tight">
                  SOLICITADO
                </span>
                <span className="text-base font-black text-[#1e40af]">
                  ${Number(solicitudActiva.montoSolicitadoDinero || 0).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Justificación */}
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                  Justificación
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-[11px] text-slate-700 leading-snug line-clamp-3">
                  {solicitudActiva.justificacion || "Sin justificación."}
                </div>
              </div>

              {/* Entradas */}
              <div className="flex flex-col gap-2 pt-1 border-t border-slate-100">
                <div className="flex flex-col gap-0.5">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                    MONTO AUTORIZADO ($ MXN ≤ SOLICITADO)
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs font-bold text-slate-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={montoAutorizado}
                      onChange={(e) => setMontoAutorizado(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-7 pr-3 text-xs font-black text-slate-900 outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb]"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-0.5">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                    COMENTARIO
                  </label>
                  <textarea
                    rows={2}
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    placeholder="Escribe una observación o razón del ajuste..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white p-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>
              </div>

              {/* Botones de decisión */}
              <div className="flex flex-col gap-1.5 pt-1">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={loadingAccion}
                  onClick={() => handleAprobarORechazar("APROBADA")}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#16a34a] py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#15803d] disabled:opacity-50"
                >
                  <i className="fas fa-check"></i>
                  Aprobar
                </motion.button>

                <div className="grid grid-cols-2 gap-1.5">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    disabled={loadingAccion}
                    onClick={() => handleAprobarORechazar("PARCIAL")}
                    className="flex items-center justify-center gap-1 rounded-xl bg-[#d97706] py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#b45309] disabled:opacity-50"
                  >
                    Parcial
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    disabled={loadingAccion}
                    onClick={() => handleAprobarORechazar("AJUSTE")}
                    className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    Pedir ajuste
                  </motion.button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={loadingAccion}
                  onClick={() => handleAprobarORechazar("RECHAZADA")}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white py-1.5 text-xs font-bold text-[#e11d48] transition-colors hover:bg-rose-50 disabled:opacity-50"
                >
                  <i className="fas fa-times"></i>
                  Rechazar
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-center p-6 text-slate-400 text-xs font-semibold">
              Selecciona una solicitud para revisarla.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default RevisionSolicitudes;
