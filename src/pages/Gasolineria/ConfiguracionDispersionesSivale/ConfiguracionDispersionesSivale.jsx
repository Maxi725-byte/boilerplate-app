import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/react";
import toast from "react-hot-toast";
import LoadingCadu from "../../../components/LoadingCadu";
import MDNuevaTarjeta from "./components/MDNuevaTarjeta";
import { useProcesosDispersionesSivale } from "./hooks/useProcesosDispersionesSivale";

const OPCIONES_TOAST_ERROR = { position: "top-right", duration: 4000 };

const FORMULARIO_DISPERSION_VACIO = {
  idTarjeta: "",
  idSaldo: "",
  monto: "",
  fechaDispersion: "",
  referenciaSivale: "",
};

const formatearMoneda = (valor) =>
  `$${Number(valor || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const formatearMascaraTarjeta = (numeroEnmascarado) => {
  const raw = String(numeroEnmascarado || "").trim();
  const ultimos4 = raw.replace(/\D/g, "").slice(-4);
  if (ultimos4.length === 4) return `XXXX-${ultimos4}`;
  return "XXXX-XXXX";
};

const formatearFechaCorta = (fechaStr) => {
  if (!fechaStr) return "—";
  const iso = String(fechaStr).split("T")[0].split(" ")[0];
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  const meses = [
    "ene", "feb", "mar", "abr", "may", "jun",
    "jul", "ago", "sep", "oct", "nov", "dic",
  ];
  return `${parseInt(partes[2], 10)} ${meses[parseInt(partes[1], 10) - 1] || ""}`;
};

const hoyIsoLocal = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const ConfiguracionDispersionesSivale = () => {
  const [periodoSeleccionadoId, setPeriodoSeleccionadoId] = useState("");
  const [tabEstatus, setTabEstatus] = useState("TODAS");
  const [errorRefObligatoria, setErrorRefObligatoria] = useState(false);
  const [errorBackendDispersion, setErrorBackendDispersion] = useState("");
  const inputRefSivaleRef = useRef(null);

  const [formularioDispersion, setFormularioDispersion] = useState({
    ...FORMULARIO_DISPERSION_VACIO,
    fechaDispersion: hoyIsoLocal(),
  });

  // Estado para el modal de autorizar/cancelar una dispersión PROGRAMADA
  const [dispersionSeleccionada, setDispersionSeleccionada] = useState(null);
  const [referenciaModal, setReferenciaModal] = useState("");
  const [errorRefModal, setErrorRefModal] = useState(false);

  const {
    isOpen: isOpenNuevaTarjeta,
    onOpen: onOpenNuevaTarjeta,
    onOpenChange: onOpenChangeNuevaTarjeta,
  } = useDisclosure();

  const {
    isOpen: isOpenGestionar,
    onOpen: onOpenGestionar,
    onClose: onCloseGestionar,
    onOpenChange: onOpenChangeGestionar,
  } = useDisclosure();

  const {
    loadingLista,
    loadingAccion,
    catPeriodos,
    catDesarrollos,
    catTiposCombustible,
    listaTarjetas,
    listaBolsas,
    listaDispersiones,
    resumenPeriodo,
    handleCargarCatalogosBase,
    handleCargarDatosPeriodo,
    handleAgregarTarjeta,
    handleToggleTarjetaActiva,
    handleRegistrarDispersion,
    handleCambiarEstatusDispersion,
  } = useProcesosDispersionesSivale();

  useEffect(() => {
    handleCargarCatalogosBase();
  }, [handleCargarCatalogosBase]);

  // Autoseleccionar el período ABIERTO en cuanto se cargue el catálogo
  useEffect(() => {
    if (!catPeriodos.length || periodoSeleccionadoId) return;
    const periodoAbierto =
      catPeriodos.find(
        (p) => String(p.estatus || "").toUpperCase() === "ABIERTO"
      ) || catPeriodos[0];

    const id = periodoAbierto?.idMaqintPeriodo || periodoAbierto?.id;
    if (id) {
      setPeriodoSeleccionadoId(String(id));
    }
  }, [catPeriodos, periodoSeleccionadoId]);

  useEffect(() => {
    setFormularioDispersion((prev) => ({ ...prev, idSaldo: "" }));
    setErrorRefObligatoria(false);
    setErrorBackendDispersion("");
    if (!periodoSeleccionadoId) return;
    handleCargarDatosPeriodo(periodoSeleccionadoId);
  }, [periodoSeleccionadoId, handleCargarDatosPeriodo]);

  const periodoActual = useMemo(
    () =>
      catPeriodos.find(
        (p) => String(p.idMaqintPeriodo || p.id) === String(periodoSeleccionadoId)
      ) || null,
    [catPeriodos, periodoSeleccionadoId]
  );

  // Enriquecer bolsas con nombres legibles de desarrollo y combustible
  const bolsasEnriquecidas = useMemo(() => {
    if (!periodoSeleccionadoId) return [];
    return listaBolsas.map((b) => {
      const dev = catDesarrollos.find(
        (d) => String(d.idCatDesarrollo || d.id) === String(b.fkCatDesarrollo)
      );
      const comb = catTiposCombustible.find(
        (c) =>
          String(c.idMaqintCatTipoCombustible || c.idCatTipoCombustible || c.id) ===
          String(b.fkCatTipoCombustible)
      );
      const asignado = Number(b.montoAsignado ?? 0);
      const ampliado = Number(b.montoAmpliado ?? 0);
      const consumido = Number(b.montoConsumido ?? 0);
      const disponible =
        b.saldoDisponible !== undefined && b.saldoDisponible !== null
          ? Number(b.saldoDisponible)
          : Math.max(0, asignado + ampliado - consumido);

      const nombreDesarrollo =
        b.desarrollo || dev?.desarrollo || dev?.nombre || `Obra #${b.fkCatDesarrollo}`;
      const nombreCombustible =
        b.tipoCombustible || comb?.nombre || comb?.tipoCombustible || "Combustible";

      return {
        ...b,
        idBolsa: b.idMaqintSaldo || b.id_maqint_saldo || b.id,
        nombreDesarrollo,
        nombreCombustible,
        etiquetaBolsa: `${nombreDesarrollo} · ${nombreCombustible}`,
        disponible,
      };
    });
  }, [periodoSeleccionadoId, listaBolsas, catDesarrollos, catTiposCombustible]);

  const dispersionesActivasPeriodo = useMemo(
    () => (periodoSeleccionadoId ? listaDispersiones : []),
    [periodoSeleccionadoId, listaDispersiones]
  );

  // Calcular monto dispersado por tarjeta en el período seleccionado
  const tarjetasConConsumoSemanal = useMemo(() => {
    return listaTarjetas.map((t) => {
      const idT = String(t.idMaqintTarjeta || t.id_maqint_tarjeta || t.id);
      const totalSemana = dispersionesActivasPeriodo
        .filter(
          (d) =>
            String(d.idTarjeta) === idT &&
            String(d.estatus || "").toUpperCase() === "APLICADA"
        )
        .reduce((acc, d) => acc + Number(d.monto || 0), 0);

      return {
        ...t,
        idTarjeta: idT,
        totalSemana,
      };
    });
  }, [listaTarjetas, dispersionesActivasPeriodo]);

  // Filtrar dispersiones según pestaña
  const dispersionesFiltradas = useMemo(() => {
    if (tabEstatus === "PROGRAMADAS") {
      return dispersionesActivasPeriodo.filter(
        (d) => String(d.estatus || "").toUpperCase() === "PROGRAMADA"
      );
    }
    if (tabEstatus === "APLICADAS") {
      return dispersionesActivasPeriodo.filter(
        (d) => String(d.estatus || "").toUpperCase() === "APLICADA"
      );
    }
    return dispersionesActivasPeriodo;
  }, [dispersionesActivasPeriodo, tabEstatus]);

  // Bolsa seleccionada y saldo restante tras dispersar
  const bolsaSeleccionada = useMemo(
    () =>
      bolsasEnriquecidas.find(
        (b) => String(b.idBolsa) === String(formularioDispersion.idSaldo)
      ) || null,
    [bolsasEnriquecidas, formularioDispersion.idSaldo]
  );

  const montoIngresado = Number(formularioDispersion.monto || 0);
  const saldoTrasDispersar = bolsaSeleccionada
    ? bolsaSeleccionada.disponible - montoIngresado
    : null;

  /* ---------------------------- Handlers Formulario y Modales ---------------------------- */
  const handleCambiarCampoFormulario = (nombreCampo, valorCampo) => {
    if (nombreCampo === "referenciaSivale" && errorRefObligatoria) {
      setErrorRefObligatoria(false);
    }
    if (errorBackendDispersion) {
      setErrorBackendDispersion("");
    }
    setFormularioDispersion((anterior) => ({
      ...anterior,
      [nombreCampo]: valorCampo,
    }));
  };

  const handleGuardarDispersion = async (estatusDestino) => {
    setErrorRefObligatoria(false);
    setErrorBackendDispersion("");

    if (!periodoSeleccionadoId) {
      toast.error("Selecciona un período semanal.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formularioDispersion.idTarjeta) {
      toast.error("Selecciona una tarjeta Sí Vale.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formularioDispersion.idSaldo) {
      toast.error("Selecciona la bolsa de saldo que descuenta.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (isNaN(montoIngresado) || montoIngresado <= 0) {
      toast.error("Ingresa un monto válido mayor a $0.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (bolsaSeleccionada && montoIngresado > bolsaSeleccionada.disponible) {
      toast.error(
        `El monto (${formatearMoneda(montoIngresado)}) supera el saldo disponible de la bolsa (${formatearMoneda(bolsaSeleccionada.disponible)}).`,
        OPCIONES_TOAST_ERROR
      );
      return;
    }
    if (estatusDestino === "APLICADA" && !formularioDispersion.referenciaSivale.trim()) {
      setErrorRefObligatoria(true);
      inputRefSivaleRef.current?.focus();
      toast.error(
        "Para autorizar y aplicar debes capturar la Referencia Sí Vale.",
        OPCIONES_TOAST_ERROR
      );
      return;
    }

    const fechaIso = `${formularioDispersion.fechaDispersion || hoyIsoLocal()}T12:00:00`;

    const mensajeError = await handleRegistrarDispersion(
      {
        idPeriodo: Number(periodoSeleccionadoId),
        idSaldo: Number(formularioDispersion.idSaldo),
        idTarjeta: Number(formularioDispersion.idTarjeta),
        monto: montoIngresado,
        fechaDispersion: fechaIso,
        referenciaSivale: formularioDispersion.referenciaSivale.trim() || null,
        estatus: estatusDestino,
      },
      periodoSeleccionadoId,
      () => {
        setErrorRefObligatoria(false);
        setErrorBackendDispersion("");
        setFormularioDispersion((prev) => ({
          ...prev,
          monto: "",
          referenciaSivale: "",
        }));
      }
    );

    if (mensajeError) {
      setErrorBackendDispersion(mensajeError);
    }
  };

  const handleAbrirGestionarProgramada = (dispersion, nombreBolsa, mascaraTarjeta) => {
    setDispersionSeleccionada({
      ...dispersion,
      nombreBolsa,
      mascaraTarjeta,
    });
    setReferenciaModal(dispersion.referenciaSivale || "");
    setErrorRefModal(false);
    onOpenGestionar();
  };

  const handleConfirmarAplicarProgramada = async () => {
    if (!dispersionSeleccionada) return;
    if (!referenciaModal.trim()) {
      setErrorRefModal(true);
      toast.error(
        "Captura el folio / referencia Sí Vale para aplicar la dispersión.",
        OPCIONES_TOAST_ERROR
      );
      return;
    }
    setErrorRefModal(false);
    await handleCambiarEstatusDispersion(
      dispersionSeleccionada,
      "APLICADA",
      referenciaModal.trim(),
      periodoSeleccionadoId
    );
    onCloseGestionar();
    setDispersionSeleccionada(null);
  };

  const handleConfirmarCancelarProgramada = async () => {
    if (!dispersionSeleccionada) return;
    setErrorRefModal(false);
    await handleCambiarEstatusDispersion(
      dispersionSeleccionada,
      "CANCELADA",
      referenciaModal.trim() || dispersionSeleccionada.referenciaSivale || null,
      periodoSeleccionadoId
    );
    onCloseGestionar();
    setDispersionSeleccionada(null);
  };

  return (
    <div className="p-0 h-screen overflow-hidden">
      {/* Fondo glass */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#eceef2]">
        <div className="absolute -left-[200px] -top-[240px] size-[680px] rounded-full bg-[oklch(0.84_0.09_258)] opacity-85 blur-[100px]" />
        <div className="absolute -right-[180px] top-20 size-[560px] rounded-full bg-[oklch(0.89_0.08_185)] opacity-80 blur-[100px]" />
        <div className="absolute -bottom-[320px] left-[28%] size-[620px] rounded-full bg-[oklch(0.9_0.07_70)] opacity-75 blur-[110px]" />
        <div className="absolute bottom-[10%] right-[18%] size-[380px] rounded-full bg-[oklch(0.88_0.07_320)] opacity-45 blur-[100px]" />
      </div>

      <div className="relative h-full overflow-y-auto overflow-x-clip px-2 pb-8 font-['Geist',system-ui,sans-serif] text-[#15171c] antialiased sm:px-0">
        <div className="relative z-[1] mx-auto max-w-[1380px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }}
            className="flex flex-col gap-4"
          >
            {/* Encabezado sticky glass */}
            <header className="sticky top-0 z-20 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[22px] border border-white/80 bg-white/55 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.08)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
              <div className="flex min-w-0 flex-row items-center gap-3">
                <div className="flex size-10 flex-none items-center justify-center rounded-[13px] bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                  <i className="fas fa-credit-card" />
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[clamp(14px,2.4vw,17px)] font-semibold">
                    Configuración dispersiones Sí Vale
                  </span>
                  <span className="truncate text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                    {periodoActual
                      ? `Semana ${periodoActual.semana}, ${periodoActual.anio} · ${dispersionesActivasPeriodo.length} movimientos`
                      : "Selecciona un período semanal"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Selector de período */}
                <div className="flex items-center gap-2 rounded-[15px] border border-[#15171c]/[0.08] bg-white/75 px-3.5 py-2">
                  <i className="far fa-calendar text-xs text-[oklch(0.45_0.18_262)]" />
                  <select
                    value={periodoSeleccionadoId}
                    onChange={(e) => setPeriodoSeleccionadoId(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-[#15171c] outline-none cursor-pointer"
                  >
                    <option value="">Seleccione un período</option>
                    {catPeriodos.map((p) => {
                      const id = p.idMaqintPeriodo || p.id;
                      return (
                        <option key={id} value={id}>
                          Semana {p.semana}, {p.anio} ({p.estatus})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Badge Estatus del Período */}
                {periodoActual && (() => {
                  const estPeriodo = String(periodoActual.estatus || "").toUpperCase();
                  const claseBadgePeriodo =
                    estPeriodo === "CERRADO"
                      ? "bg-[#15171c]/[0.08] text-[#3d424c]"
                      : estPeriodo === "PROGRAMACION" || estPeriodo === "PROGRAMADA"
                        ? "bg-amber-100/80 text-amber-800"
                        : "bg-[oklch(0.95_0.045_155)] text-[oklch(0.38_0.1_155)]";

                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${claseBadgePeriodo}`}
                    >
                      <i className="fas fa-gas-pump text-[10px]" />
                      {periodoActual.estatus}
                    </span>
                  );
                })()}

                {/* Botón Nueva Tarjeta */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={onOpenNuevaTarjeta}
                  className="flex items-center gap-2 rounded-[15px] bg-[oklch(0.52_0.18_262)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#a1b8e5] hover:text-black/90"
                >
                  <i className="fas fa-plus" />
                  Nueva tarjeta
                </motion.button>
              </div>
            </header>

            {/* Grid principal de 3 columnas */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
              {/* COLUMNA IZQUIERDA (3 cols): Tarjetas + Resumen Período */}
              <aside className="lg:col-span-3 flex flex-col gap-4">
                {/* Card Tarjetas */}
                <div className="rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#15171c]">
                      <i className="far fa-credit-card text-[oklch(0.45_0.18_262)]" />
                      <span>Tarjetas</span>
                    </div>
                    <span className="text-xs font-medium text-[#5b616e]">
                      {tarjetasConConsumoSemanal.length} reg.
                    </span>
                  </div>

                  {!tarjetasConConsumoSemanal.length ? (
                    <p className="py-4 text-center text-xs text-[#6d7485]">
                      No hay tarjetas registradas.
                    </p>
                  ) : (
                    <div className="flex flex-col divide-y divide-[#15171c]/[0.06]">
                      {tarjetasConConsumoSemanal.map((t) => {
                        const estaActiva = Number(t.activa) === 1;
                        const subtituloResponsable =
                          t.nombreUsuarioResponsable ||
                          (t.idUsuarioResponsable
                            ? `Usuario #${t.idUsuarioResponsable}`
                            : "Sin asignar");

                        return (
                          <div
                            key={t.idTarjeta}
                            className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`h-7 w-9 flex-none rounded-lg ${
                                  estaActiva
                                    ? "bg-gradient-to-br from-[#1d4ed8] to-[#3b82f6]"
                                    : "bg-slate-300"
                                }`}
                              />
                              <div className="min-w-0">
                                <div className="font-['Geist_Mono',ui-monospace,monospace] text-xs font-bold text-[#15171c]">
                                  #{t.idTarjeta} · {formatearMascaraTarjeta(t.numeroEnmascarado)}
                                </div>
                                <div
                                  title={subtituloResponsable}
                                  className="text-[11px] text-[#5b616e] truncate"
                                >
                                  {subtituloResponsable}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-none">
                              <div className="text-right">
                                <span className="block text-[9px] text-[#6d7485]">
                                  Semana
                                </span>
                                <span className="text-xs font-bold text-[#15171c]">
                                  {formatearMoneda(t.totalSemana)}
                                </span>
                              </div>

                              <button
                                type="button"
                                disabled={loadingAccion}
                                onClick={() => handleToggleTarjetaActiva(t)}
                                title={estaActiva ? "Desactivar tarjeta" : "Activar tarjeta"}
                                className={`relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors ${
                                  estaActiva ? "bg-emerald-500" : "bg-slate-300"
                                }`}
                              >
                                <span
                                  className={`inline-block size-3.5 transform rounded-full bg-white transition-transform ${
                                    estaActiva ? "translate-x-4" : "translate-x-1"
                                  }`}
                                />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2 rounded-2xl border border-rose-200/70 bg-rose-50/80 px-3 py-2 text-[11px] font-semibold text-rose-700">
                    <i className="fas fa-lock text-rose-500" />
                    <span>Solo se guardan los últimos 4 dígitos.</span>
                  </div>
                </div>

                {/* Card Dispersado en el período */}
                <div className="rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5b616e]">
                    <i className="fas fa-wallet text-[oklch(0.45_0.18_262)]" />
                    <span>Dispersado en el período</span>
                  </div>
                  <div className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#15171c]">
                    {periodoSeleccionadoId
                      ? formatearMoneda(resumenPeriodo.totalAplicado)
                      : "$0"}
                  </div>
                  <div className="mt-1 text-xs text-[#6d7485]">
                    {periodoSeleccionadoId
                      ? `${resumenPeriodo.conteoAplicadas} aplicadas · ${resumenPeriodo.conteoProgramadas} programada · ${resumenPeriodo.conteoCanceladas} cancelada`
                      : "Selecciona un período para ver totales"}
                  </div>
                </div>
              </aside>

              {/* COLUMNA CENTRAL (6 cols): Tabla de Dispersiones */}
              <section className="lg:col-span-6 rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-base font-semibold text-[#15171c]">
                    <i className="fas fa-list-ul text-[oklch(0.45_0.18_262)]" />
                    <span>Dispersiones</span>
                  </div>

                  {/* Tabs de filtro */}
                  <div className="flex items-center gap-1 rounded-2xl border border-[#15171c]/[0.06] bg-white/60 p-1 text-xs font-semibold">
                    {[
                      { id: "TODAS", label: "Todas" },
                      { id: "PROGRAMADAS", label: "Programadas" },
                      { id: "APLICADAS", label: "Aplicadas" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTabEstatus(tab.id)}
                        className={`rounded-xl px-3 py-1.5 transition-colors ${
                          tabEstatus === tab.id
                            ? "bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]"
                            : "text-[#5b616e] hover:text-[#15171c]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!periodoSeleccionadoId ? (
                  <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                    <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-white/70 text-[oklch(0.45_0.18_262)]">
                      <i className="far fa-calendar text-xl" />
                    </div>
                    <h3 className="text-base font-bold text-[#15171c]">
                      Selecciona un período semanal
                    </h3>
                    <p className="mt-1 text-xs text-[#6d7485]">
                      Elige una semana arriba para consultar sus bolsas y dispersiones.
                    </p>
                  </div>
                ) : loadingLista ? (
                  <div className="w-full py-6">
                    <LoadingCadu
                      titulo="Cargando dispersiones"
                      subtitulo="Consultando movimientos Sí Vale del período."
                    />
                  </div>
                ) : !dispersionesFiltradas.length ? (
                  <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                    <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-white/70 text-[#6d7485]">
                      <i className="fas fa-paper-plane text-xl" />
                    </div>
                    <h3 className="text-base font-bold text-[#15171c]">
                      Sin dispersiones registradas
                    </h3>
                    <p className="mt-1 text-xs text-[#6d7485]">
                      Usa el formulario lateral para programar o aplicar una recarga.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#15171c]/[0.08] text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                          <th className="pb-2.5 pr-1.5">Fecha</th>
                          <th className="pb-2.5 px-1.5">Tarjeta</th>
                          <th className="pb-2.5 px-1.5">Bolsa</th>
                          <th className="pb-2.5 px-1.5">Monto</th>
                          <th className="pb-2.5 px-1.5">Ref.</th>
                          <th className="pb-2.5 px-1.5">Estatus</th>
                          <th className="pb-2.5 px-1.5">Autoriza</th>
                          <th className="pb-2.5 pl-1.5 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#15171c]/[0.06]">
                        {dispersionesFiltradas.map((d, idx) => {
                          const est = String(d.estatus || "PROGRAMADA").toUpperCase();
                          const esAplicada = est === "APLICADA";
                          const esProgramada = est === "PROGRAMADA";

                          const dev = catDesarrollos.find(
                            (x) =>
                              String(x.idCatDesarrollo || x.id) ===
                              String(d.fkCatDesarrollo)
                          );
                          const comb = catTiposCombustible.find(
                            (x) =>
                              String(
                                x.idMaqintCatTipoCombustible ||
                                  x.idCatTipoCombustible ||
                                  x.id
                              ) === String(d.fkCatTipoCombustible)
                          );
                          const tarjetaObj = listaTarjetas.find(
                            (t) =>
                              String(t.idMaqintTarjeta || t.id) ===
                              String(d.idTarjeta)
                          );

                          const nombreBolsa = `${
                            d.desarrollo || dev?.desarrollo || `Bolsa #${d.idSaldo}`
                          } · ${d.tipoCombustible || comb?.nombre || ""}`;

                          const mascaraTarjeta = formatearMascaraTarjeta(
                            tarjetaObj?.numeroEnmascarado || d.numeroEnmascarado
                          );

                          const autorizadorTexto = esAplicada
                            ? d.nombreUsuarioAutoriza ||
                              (d.idUsuarioAutoriza
                                ? `Usuario #${d.idUsuarioAutoriza}`
                                : "Autorizado")
                            : "—";

                          return (
                            <motion.tr
                              key={d.idDispersion || idx}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="transition-colors hover:bg-white/60"
                            >
                              <td className="py-3 pr-1.5 font-medium text-[#5b616e] whitespace-nowrap">
                                {formatearFechaCorta(d.fechaDispersion)}
                              </td>
                              <td className="py-3 px-1.5 font-['Geist_Mono',ui-monospace,monospace] font-semibold text-[#15171c] whitespace-nowrap">
                                #{d.idTarjeta} · {mascaraTarjeta}
                              </td>
                              <td
                                title={nombreBolsa}
                                className="max-w-[140px] truncate py-3 px-1.5 font-medium text-[#3d424c]"
                              >
                                {nombreBolsa}
                              </td>
                              <td className="py-3 px-1.5 font-bold text-[#15171c] whitespace-nowrap">
                                {formatearMoneda(d.monto)}
                              </td>
                              <td className="py-3 px-1.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-[#5b616e] whitespace-nowrap">
                                {d.referenciaSivale || "—"}
                              </td>
                              <td className="py-3 px-1.5 whitespace-nowrap">
                                {esAplicada ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[oklch(0.95_0.045_155)] px-2.5 py-1 text-[10px] font-semibold text-[oklch(0.38_0.1_155)]">
                                    <i className="fas fa-check text-[8px]" />
                                    APLICADA
                                  </span>
                                ) : esProgramada ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/80 px-2.5 py-1 text-[10px] font-semibold text-amber-800">
                                    <i className="far fa-clock text-[8px]" />
                                    PROGRAMADA
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-red-600/15 px-2.5 py-1 text-[10px] font-semibold text-red-700">
                                    <i className="fas fa-ban text-[8px]" />
                                    CANCELADA
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-1.5 text-[11px] text-[#5b616e] whitespace-nowrap">
                                {autorizadorTexto}
                              </td>
                              <td className="py-3 pl-1.5 text-right whitespace-nowrap">
                                {esProgramada ? (
                                  <motion.button
                                    whileTap={{ scale: 0.97 }}
                                    type="button"
                                    disabled={loadingAccion}
                                    onClick={() =>
                                      handleAbrirGestionarProgramada(
                                        d,
                                        nombreBolsa,
                                        mascaraTarjeta
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-[11px] bg-[oklch(0.52_0.18_262)] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
                                  >
                                    <i className="fas fa-check text-[9px]" />
                                    <span>Autorizar</span>
                                  </motion.button>
                                ) : (
                                  <span className="text-[11px] text-[#6d7485]">—</span>
                                )}
                              </td>
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* COLUMNA DERECHA (3 cols): Formulario Nueva Dispersión */}
              <aside className="lg:col-span-3 rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
                <div className="mb-4 flex items-center gap-2 text-base font-semibold text-[#15171c]">
                  <i className="far fa-paper-plane text-[oklch(0.45_0.18_262)]" />
                  <span>Nueva dispersión</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {/* Tarjeta */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[#6d7485]">
                      Tarjeta
                    </label>
                    <select
                      value={formularioDispersion.idTarjeta}
                      onChange={(e) =>
                        handleCambiarCampoFormulario("idTarjeta", e.target.value)
                      }
                      className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-2.5 text-xs font-semibold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                    >
                      <option value="">Selecciona tarjeta activa</option>
                      {tarjetasConConsumoSemanal
                        .filter((t) => Number(t.activa) === 1)
                        .map((t) => (
                          <option key={t.idTarjeta} value={t.idTarjeta}>
                            #{t.idTarjeta} · {formatearMascaraTarjeta(t.numeroEnmascarado)}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Bolsa que descuenta */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[#6d7485]">
                      Bolsa que descuenta
                    </label>
                    <select
                      value={formularioDispersion.idSaldo}
                      onChange={(e) =>
                        handleCambiarCampoFormulario("idSaldo", e.target.value)
                      }
                      className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-2.5 text-xs font-semibold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                    >
                      <option value="">
                        {periodoSeleccionadoId
                          ? "Selecciona bolsa con saldo"
                          : "Primero selecciona un período"}
                      </option>
                      {bolsasEnriquecidas
                        .filter((b) => Number(b.bloqueado) === 0 && b.disponible > 0)
                        .map((b) => (
                          <option key={b.idBolsa} value={b.idBolsa}>
                            {b.etiquetaBolsa} ({formatearMoneda(b.disponible)})
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Monto y Fecha */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-[#6d7485]">
                        Monto
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formularioDispersion.monto}
                        onChange={(e) =>
                          handleCambiarCampoFormulario("monto", e.target.value)
                        }
                        placeholder="0.00"
                        className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-2.5 text-xs font-bold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-[#6d7485]">
                        Fecha
                      </label>
                      <input
                        type="date"
                        value={formularioDispersion.fechaDispersion}
                        onChange={(e) =>
                          handleCambiarCampoFormulario(
                            "fechaDispersion",
                            e.target.value
                          )
                        }
                        className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-2.5 text-xs font-semibold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                      />
                    </div>
                  </div>

                  {/* Referencia Sí Vale */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#6d7485]">
                        Referencia Sí Vale
                      </label>
                      <span className="text-[10px] font-semibold text-[oklch(0.45_0.18_262)]">
                        Requerida al aplicar
                      </span>
                    </div>
                    <input
                      ref={inputRefSivaleRef}
                      type="text"
                      value={formularioDispersion.referenciaSivale}
                      onChange={(e) =>
                        handleCambiarCampoFormulario(
                          "referenciaSivale",
                          e.target.value
                        )
                      }
                      placeholder="Ej. SV-88412"
                      className={`w-full rounded-2xl border-[1.5px] bg-white/65 p-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-semibold text-[#15171c] outline-none transition-colors ${
                        errorRefObligatoria
                          ? "border-red-500 bg-red-50/50"
                          : "border-[#15171c]/[0.08] focus:border-[oklch(0.52_0.18_262/0.6)]"
                      }`}
                    />
                    {errorRefObligatoria && (
                      <span className="text-[11px] font-semibold text-red-600">
                        Ingresa el folio de Sí Vale antes de autorizar y aplicar.
                      </span>
                    )}
                  </div>

                  {/* Indicador Saldo tras dispersar */}
                  {bolsaSeleccionada && (
                    <div
                      className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold ${
                        saldoTrasDispersar < 0
                          ? "bg-red-600/15 text-red-700"
                          : "bg-[oklch(0.95_0.045_155)] text-[oklch(0.38_0.1_155)]"
                      }`}
                    >
                      <i className="fas fa-wallet text-[11px]" />
                      <span>
                        Saldo tras dispersar:{" "}
                        {formatearMoneda(Math.max(0, saldoTrasDispersar))}
                      </span>
                    </div>
                  )}

                  {/* Nota ámbar */}
                  <div className="flex items-start gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-3 py-2 text-[11px] font-medium text-amber-900">
                    <i className="fas fa-exclamation-triangle mt-0.5 text-amber-600" />
                    <span>Aplicar requiere referencia y usuario autorizador.</span>
                  </div>

                  {/* Aviso de validación/error del backend visible en pantalla */}
                  {errorBackendDispersion && (
                    <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50/90 px-3 py-2 text-[11px] font-semibold text-red-700">
                      <i className="fas fa-exclamation-circle mt-0.5 text-red-600" />
                      <span>{errorBackendDispersion}</span>
                    </div>
                  )}

                  {/* Botón Autorizar y aplicar */}
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    disabled={loadingAccion}
                    onClick={() => handleGuardarDispersion("APLICADA")}
                    className="flex w-full items-center justify-center gap-2 rounded-[15px] bg-[oklch(0.52_0.18_262)] py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#1d4ed8] disabled:opacity-60"
                  >
                    <i className="fas fa-check" />
                    <span>{loadingAccion ? "Aplicando…" : "Autorizar y aplicar"}</span>
                  </motion.button>

                  {/* Botón Solo programar */}
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    disabled={loadingAccion}
                    onClick={() => handleGuardarDispersion("PROGRAMADA")}
                    className="flex w-full items-center justify-center gap-2 rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white disabled:opacity-60"
                  >
                    <i className="far fa-clock" />
                    <span>Solo programar</span>
                  </motion.button>
                </div>
              </aside>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Modal: Autorizar o cancelar dispersión PROGRAMADA */}
      <Modal
        isOpen={isOpenGestionar}
        onOpenChange={onOpenChangeGestionar}
        backdrop="blur"
        placement="center"
        isDismissable={!loadingAccion}
        classNames={{
          base: "rounded-[26px] border border-white/80 bg-white/75 backdrop-blur-[30px] backdrop-saturate-[1.8] shadow-[0_12px_40px_rgba(24,32,60,0.15)]",
        }}
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            <span className="text-xl font-semibold tracking-[-0.02em]">
              Autorizar dispersión programada
            </span>
            <span className="text-sm font-normal text-[#6d7485]">
              Al aplicar se descontará el monto de la bolsa en Saldos por ciudad.
            </span>
          </ModalHeader>
          <ModalBody>
            {dispersionSeleccionada && (
              <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[#15171c]/[0.08] bg-white/65 p-3.5 text-xs">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-[#6d7485]">
                      Tarjeta
                    </span>
                    <span className="font-['Geist_Mono',ui-monospace,monospace] font-bold text-[#15171c]">
                      #{dispersionSeleccionada.idTarjeta} ·{" "}
                      {dispersionSeleccionada.mascaraTarjeta}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase text-[#6d7485]">
                      Monto a descontar
                    </span>
                    <span className="text-sm font-bold text-[oklch(0.45_0.18_262)]">
                      {formatearMoneda(dispersionSeleccionada.monto)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[10px] font-semibold uppercase text-[#6d7485]">
                      Bolsa que descuenta
                    </span>
                    <span className="font-semibold text-[#3d424c]">
                      {dispersionSeleccionada.nombreBolsa}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm text-[#6d7485]">
                    Referencia Sí Vale <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={referenciaModal}
                    onChange={(e) => {
                      if (errorRefModal) setErrorRefModal(false);
                      setReferenciaModal(e.target.value);
                    }}
                    placeholder="Ej. SV-42001"
                    autoFocus
                    className={`w-full rounded-2xl border-[1.5px] bg-white/65 p-3 font-['Geist_Mono',ui-monospace,monospace] text-[15px] font-semibold outline-none ${
                      errorRefModal
                        ? "border-red-500"
                        : "border-[#15171c]/[0.08] focus:border-[oklch(0.52_0.18_262/0.6)]"
                    }`}
                  />
                  {errorRefModal && (
                    <span className="text-xs font-semibold text-red-600">
                      Debes capturar el folio de Sí Vale para aplicar.
                    </span>
                  )}
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter className="flex items-center justify-between gap-2">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={loadingAccion}
              onClick={handleConfirmarCancelarProgramada}
              className="rounded-[15px] bg-red-600/15 px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600/25 disabled:opacity-60"
            >
              Cancelar dispersión
            </motion.button>

            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                disabled={loadingAccion}
                onClick={onCloseGestionar}
                className="rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
              >
                Cerrar
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                disabled={loadingAccion}
                onClick={handleConfirmarAplicarProgramada}
                className="flex items-center gap-1.5 rounded-[15px] bg-[#15171c] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#2a2e36] disabled:opacity-60"
              >
                <i className="fas fa-check" />
                <span>{loadingAccion ? "Aplicando…" : "Autorizar y aplicar"}</span>
              </motion.button>
            </div>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal Nueva Tarjeta */}
      <MDNuevaTarjeta
        isOpen={isOpenNuevaTarjeta}
        onOpenChange={onOpenChangeNuevaTarjeta}
        handleAgregarTarjeta={handleAgregarTarjeta}
      />
    </div>
  );
};

export default ConfiguracionDispersionesSivale;