import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/react";
import { DateTime } from "luxon";
import toast from "react-hot-toast";
import LoadingCadu from "../../../components/LoadingCadu";
import { useProcesosPeriodos } from "./hooks/useProcesosPeriodos";

const ZONA_HORARIA_PERIODOS = "America/Cancun";

const FORMULARIO_PERIODO_VACIO = {
  anio: String(DateTime.now().setZone(ZONA_HORARIA_PERIODOS).year),
  semana: "",
  fechaInicio: "",
  fechaFin: "",
  estatus: "PROGRAMACION",
};

const CICLOS_PERIODO = [
  {
    id: "PROGRAMACION",
    label: "PROGRAMACIÓN",
    icon: "fa-pen",
    claseActiva:
      "border-amber-400 bg-[oklch(0.95_0.06_80)] text-[oklch(0.45_0.12_70)] ring-2 ring-amber-400/30",
    claseInactiva:
      "border-[#15171c]/[0.08] bg-white/65 text-[#5b616e] hover:bg-white",
  },
  {
    id: "ABIERTO",
    label: "ABIERTO",
    icon: "fa-gas-pump",
    claseActiva:
      "border-emerald-500 bg-[oklch(0.95_0.045_155)] text-[oklch(0.38_0.1_155)] ring-2 ring-emerald-500/30",
    claseInactiva:
      "border-[#15171c]/[0.08] bg-white/65 text-[#5b616e] hover:bg-white",
  },
  {
    id: "CERRADO",
    label: "CERRADO",
    icon: "fa-lock",
    claseActiva:
      "border-slate-500 bg-slate-200/80 text-[#15171c] ring-2 ring-slate-400/30",
    claseInactiva:
      "border-[#15171c]/[0.08] bg-white/65 text-[#5b616e] hover:bg-white",
  },
];

const OPCIONES_TOAST_ERROR = { position: "top-right", duration: 4000 };

const formatearFecha = (fechaIso) => {
  if (!fechaIso) return "—";
  return DateTime.fromISO(fechaIso)
    .setZone(ZONA_HORARIA_PERIODOS)
    .setLocale("es")
    .toFormat("dd LLL yyyy");
};

const formatearFechaHora = (fechaIso) => {
  if (!fechaIso) return "—";
  return DateTime.fromISO(fechaIso)
    .setZone(ZONA_HORARIA_PERIODOS)
    .setLocale("es")
    .toFormat("dd LLL yyyy, HH:mm");
};

const obtenerFechaParaInput = (fechaIso) => {
  if (!fechaIso) return "";
  return DateTime.fromISO(fechaIso).setZone(ZONA_HORARIA_PERIODOS).toISODate();
};

// Sugiere el siguiente ciclo semanal Sábado (06:00 AM) -> Viernes (04:00 PM)
const calcularSiguienteCicloSabadoViernes = (listaPeriodos) => {
  const ahora = DateTime.now().setZone(ZONA_HORARIA_PERIODOS);
  // Luxon weekday: 1 = Lunes ... 6 = Sábado, 7 = Domingo
  const diasHastaSabado = (6 - ahora.weekday + 7) % 7;
  const proximoSabado = ahora.plus({ days: diasHastaSabado });
  const viernesCierre = proximoSabado.plus({ days: 6 });

  const ultimaSemana = listaPeriodos.reduce(
    (max, p) => (Number(p.semana) > max ? Number(p.semana) : max),
    0
  );

  return {
    anio: String(proximoSabado.year),
    semana: String(ultimaSemana > 0 ? Math.min(53, ultimaSemana + 1) : proximoSabado.weekNumber),
    fechaInicio: proximoSabado.toISODate(),
    fechaFin: viernesCierre.toISODate(),
    estatus: "PROGRAMACION",
  };
};

const ConfiguracionPeriodos = () => {
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState(null);
  const [periodoConflicto, setPeriodoConflicto] = useState(null);
  const [formularioPeriodo, setFormularioPeriodo] = useState(
    FORMULARIO_PERIODO_VACIO,
  );

  const {
    isOpen: isOpenFormulario,
    onOpen: onOpenFormulario,
    onClose: onCloseFormulario,
    onOpenChange: onOpenChangeFormulario,
  } = useDisclosure();
  const {
    isOpen: isOpenCerrar,
    onOpen: onOpenCerrar,
    onClose: onCloseCerrar,
    onOpenChange: onOpenChangeCerrar,
  } = useDisclosure();
  const {
    isOpen: isOpenEliminar,
    onOpen: onOpenEliminar,
    onClose: onCloseEliminar,
    onOpenChange: onOpenChangeEliminar,
  } = useDisclosure();
  const {
    isOpen: isOpenAvisoAbierto,
    onOpen: onOpenAvisoAbierto,
    onClose: onCloseAvisoAbierto,
    onOpenChange: onOpenChangeAvisoAbierto,
  } = useDisclosure();

  const {
    listaPeriodos,
    loadingLista,
    loadingAccion,
    handleCargarListaPeriodos,
    handleAgregarPeriodo,
    handleEditarPeriodo,
    handleCambiarEstatusPeriodo,
    handleCerrarPeriodo,
    handleEliminarPeriodo,
  } = useProcesosPeriodos();

  const otroPeriodoAbierto =
    formularioPeriodo.estatus === "ABIERTO"
      ? listaPeriodos.find(
          (p) =>
            p.estatus === "ABIERTO" &&
            String(p.idMaqintPeriodo) !==
              String(periodoSeleccionado?.idMaqintPeriodo || "")
        )
      : null;

  useEffect(() => {
    handleCargarListaPeriodos();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------- Modales ---------------------------- */
  const handleAbrirCrearPeriodo = () => {
    setPeriodoSeleccionado(null);
    setFormularioPeriodo(calcularSiguienteCicloSabadoViernes(listaPeriodos));
    onOpenFormulario();
  };

  const handleAbrirEditarPeriodo = (periodo) => {
    setPeriodoSeleccionado(periodo);
    setFormularioPeriodo({
      anio: String(periodo.anio),
      semana: String(periodo.semana),
      fechaInicio: obtenerFechaParaInput(periodo.fechaInicio),
      fechaFin: obtenerFechaParaInput(periodo.fechaFin),
      estatus: periodo.estatus || "PROGRAMACION",
    });
    onOpenFormulario();
  };

  const handleAbrirCerrarPeriodo = (periodo) => {
    setPeriodoSeleccionado(periodo);
    onOpenCerrar();
  };

  const handleAbrirEliminarPeriodo = (periodo) => {
    setPeriodoSeleccionado(periodo);
    onOpenEliminar();
  };

  const handleCambiarCampoFormulario = (nombreCampo, valorCampo) => {
    setFormularioPeriodo((formularioAnterior) => ({
      ...formularioAnterior,
      [nombreCampo]: valorCampo,
    }));
  };

  const handleGuardarFormulario = () => {
    if (otroPeriodoAbierto) {
      setPeriodoConflicto(otroPeriodoAbierto);
      onOpenAvisoAbierto();
      return;
    }
    const anioNumero = Number(formularioPeriodo.anio);
    const semanaNumero = Number(formularioPeriodo.semana);
    if (!Number.isInteger(anioNumero) || anioNumero < 2000) {
      toast.error("Captura un año válido.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (
      !Number.isInteger(semanaNumero) ||
      semanaNumero < 1 ||
      semanaNumero > 53
    ) {
      toast.error("La semana debe estar entre 1 y 53.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formularioPeriodo.fechaInicio || !formularioPeriodo.fechaFin) {
      toast.error(
        "Captura la fecha de inicio y la fecha de fin.",
        OPCIONES_TOAST_ERROR,
      );
      return;
    }
    if (formularioPeriodo.fechaFin < formularioPeriodo.fechaInicio) {
      toast.error(
        "La fecha de fin no puede ser anterior a la fecha de inicio.",
        OPCIONES_TOAST_ERROR,
      );
      return;
    }
    const datosPeriodo = {
      anio: anioNumero,
      semana: semanaNumero,
      fechaInicio: formularioPeriodo.fechaInicio,
      fechaFin: formularioPeriodo.fechaFin,
      estatus: formularioPeriodo.estatus,
    };
    if (periodoSeleccionado) {
      handleEditarPeriodo(
        periodoSeleccionado.idMaqintPeriodo,
        datosPeriodo,
        onCloseFormulario,
      );
      return;
    }
    handleAgregarPeriodo(datosPeriodo, onCloseFormulario);
  };

  const handleConfirmarCierre = () => {
    handleCerrarPeriodo(periodoSeleccionado.idMaqintPeriodo, onCloseCerrar);
  };

  const handleConfirmarEliminacion = () => {
    handleEliminarPeriodo(periodoSeleccionado.idMaqintPeriodo, onCloseEliminar);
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
        <div className="relative z-[1] mx-auto max-w-[1200px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }}
            className="flex flex-col gap-4"
          >
            {/* Encabezado */}
            <header className="sticky top-0 z-20 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[22px] border border-white/80 bg-white/55 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.08)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
              <div className="flex min-w-0 flex-row items-center gap-3">
                <div className="flex size-10 flex-none items-center justify-center rounded-[13px] bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                  <i className="fas fa-calendar-week" />
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[clamp(14px,2.4vw,17px)] font-semibold">
                    Configuración de periodos
                  </span>
                  <span className="truncate text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                    {listaPeriodos.length === 1
                      ? "1 periodo en la lista"
                      : `${listaPeriodos.length} periodos en la lista`}{" "}
                    · Ciclo automático Sáb 06:00 AM a Vie 04:00 PM
                  </span>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAbrirCrearPeriodo}
                className="flex items-center gap-2 rounded-[15px] bg-[oklch(0.52_0.18_262)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#a1b8e5] hover:text-black/90"
              >
                <i className="fas fa-plus" />
                Nuevo periodo
              </motion.button>
            </header>

            {/* Lista */}
            {loadingLista ? (
              <div className="w-full py-4">
                <LoadingCadu
                  titulo="Buscando los periodos"
                  subtitulo="Espere un momento mientras se cargan los periodos."
                />
              </div>
            ) : !listaPeriodos.length ? (
              <div className="flex flex-col items-center justify-center px-4 py-16">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-200">
                  <i className="fas fa-calendar-day text-2xl text-black/50" />
                </div>
                <h3 className="mb-1 text-lg font-bold text-slate-700">
                  No se encontraron periodos.
                </h3>
                <p className="mb-2 text-sm font-semibold tracking-tight text-black/50">
                  Crea un periodo nuevo para empezar.
                </p>
              </div>
            ) : (
              <section className="flex flex-col gap-3">
                {listaPeriodos.map((periodo, indicePeriodo) => (
                  <motion.article
                    key={periodo.idMaqintPeriodo}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: indicePeriodo * 0.03,
                        duration: 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    }}
                    className="flex flex-col justify-between gap-4 rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8] sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-row items-center gap-4">
                      <div className="flex size-14 flex-none flex-col items-center justify-center rounded-2xl bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                        <span className="text-[10px] leading-none">Sem</span>
                        <span className="text-xl font-semibold leading-none tracking-[-0.03em]">
                          {periodo.semana}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[clamp(15px,2.4vw,18px)] font-semibold tracking-[-0.01em]">
                            Semana {periodo.semana}, {periodo.anio}
                          </span>
                          {periodo.estatus === "ABIERTO" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[oklch(0.95_0.045_155)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.38_0.1_155)]">
                              <i className="fas fa-gas-pump text-[10px]" />
                              Abierto
                            </span>
                          ) : periodo.estatus === "PROGRAMACION" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[oklch(0.95_0.06_80)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.45_0.12_70)]">
                              <i className="fas fa-pen text-[10px]" />
                              Programación
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15171c]/[0.06] px-2.5 py-1 text-xs font-semibold text-[#3d424c]">
                              <i className="fas fa-lock text-[10px]" />
                              Cerrado
                            </span>
                          )}
                        </div>
                        <span className="font-['Geist_Mono',ui-monospace,monospace] text-[12px] text-[oklch(0.45_0.18_262)]">
                          {formatearFecha(periodo.fechaInicio)} (06:00 AM) a{" "}
                          {formatearFecha(periodo.fechaFin)} (04:00 PM)
                        </span>
                        {periodo.fechaCierre && (
                          <span className="text-[11px] text-[#5b616e]">
                            Cerrado el {formatearFechaHora(periodo.fechaCierre)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Acción rápida: Si está en PROGRAMACION -> Botón Abrir periodo */}
                      {periodo.estatus === "PROGRAMACION" && (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          disabled={loadingAccion}
                          onClick={() => {
                            const abierto = listaPeriodos.find(
                              (p) =>
                                p.estatus === "ABIERTO" &&
                                String(p.idMaqintPeriodo) !==
                                  String(periodo.idMaqintPeriodo)
                            );
                            if (abierto) {
                              setPeriodoConflicto(abierto);
                              onOpenAvisoAbierto();
                              return;
                            }
                            handleCambiarEstatusPeriodo(periodo, "ABIERTO");
                          }}
                          className="flex items-center gap-2 rounded-[13px] bg-[oklch(0.95_0.045_155)] px-3.5 py-2.5 text-sm font-semibold text-[oklch(0.38_0.1_155)] transition-colors hover:bg-[oklch(0.9_0.07_155)] disabled:opacity-60"
                        >
                          <i className="fas fa-gas-pump" />
                          Abrir periodo
                        </motion.button>
                      )}

                      {/* Acción rápida: Si está ABIERTO -> Botón Cerrar periodo */}
                      {periodo.estatus === "ABIERTO" && (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          disabled={loadingAccion}
                          onClick={() => handleAbrirCerrarPeriodo(periodo)}
                          className="flex items-center gap-2 rounded-[13px] bg-[oklch(0.95_0.06_80)] px-3.5 py-2.5 text-sm font-semibold text-[oklch(0.45_0.12_70)] transition-colors hover:bg-[oklch(0.9_0.08_80)] disabled:opacity-60"
                        >
                          <i className="fas fa-lock" />
                          Cerrar periodo
                        </motion.button>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleAbrirEditarPeriodo(periodo)}
                        className="flex items-center gap-2 rounded-[13px] border border-[#15171c]/[0.08] bg-white/70 px-3.5 py-2.5 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
                      >
                        <i className="fas fa-edit" />
                        Editar
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleAbrirEliminarPeriodo(periodo)}
                        title="Eliminar periodo"
                        className="flex items-center gap-2 rounded-[13px] bg-red-600/15 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600/25"
                      >
                        <i className="fas fa-trash" />
                        Eliminar
                      </motion.button>
                    </div>
                  </motion.article>
                ))}
              </section>
            )}
          </motion.div>
        </div>
      </div>

      {/* Modal: crear / editar periodo */}
      <Modal
        isOpen={isOpenFormulario}
        onOpenChange={onOpenChangeFormulario}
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
              {periodoSeleccionado ? "Editar periodo" : "Nuevo periodo"}
            </span>
            <span className="text-sm font-normal text-[#6d7485]">
              Apertura Sábado 06:00 AM · Cierre Viernes 04:00 PM.
            </span>
          </ModalHeader>
          <ModalBody>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Año</label>
                <input
                  type="number"
                  value={formularioPeriodo.anio}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario("anio", evento.target.value)
                  }
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Semana</label>
                <input
                  type="number"
                  min={1}
                  max={53}
                  value={formularioPeriodo.semana}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario("semana", evento.target.value)
                  }
                  placeholder="1 a 53"
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">
                  Fecha de inicio (Sáb 06:00 AM)
                </label>
                <input
                  type="date"
                  value={formularioPeriodo.fechaInicio}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario(
                      "fechaInicio",
                      evento.target.value,
                    )
                  }
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">
                  Fecha de fin (Vie 04:00 PM)
                </label>
                <input
                  type="date"
                  value={formularioPeriodo.fechaFin}
                  min={formularioPeriodo.fechaInicio || undefined}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario("fechaFin", evento.target.value)
                  }
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
              </div>

              {/* Selector de Ciclo del periodo (Programación / Abierto / Cerrado) */}
              <div className="col-span-2 flex flex-col gap-2 pt-1">
                <label className="flex items-center gap-1.5 text-sm font-medium text-[#6d7485]">
                  <i className="far fa-calendar text-[oklch(0.52_0.18_262)]" />
                  Ciclo del periodo (máx. 1 abierto a la vez)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CICLOS_PERIODO.map((ciclo) => {
                    const seleccionado = formularioPeriodo.estatus === ciclo.id;
                    return (
                      <button
                        key={ciclo.id}
                        type="button"
                        onClick={() =>
                          handleCambiarCampoFormulario("estatus", ciclo.id)
                        }
                        className={`flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold tracking-wide transition-all ${
                          seleccionado
                            ? ciclo.claseActiva
                            : ciclo.claseInactiva
                        }`}
                      >
                        <i className={`fas ${ciclo.icon} text-[11px]`} />
                        {ciclo.label}
                      </button>
                    );
                  })}
                </div>

                {otroPeriodoAbierto && (
                  <div className="mt-1 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50/90 p-3 text-xs text-amber-900">
                    <i className="fas fa-exclamation-triangle mt-0.5 text-amber-600" />
                    <div className="leading-snug">
                      <span className="font-bold block">
                        No puede haber más de 1 periodo abierto a la vez
                      </span>
                      <span>
                        Actualmente la{" "}
                        <strong>
                          Semana {otroPeriodoAbierto.semana},{" "}
                          {otroPeriodoAbierto.anio}
                        </strong>{" "}
                        se encuentra en estatus <strong>ABIERTO</strong>.
                        Ciérrala primero o guarda este periodo en{" "}
                        <strong>PROGRAMACIÓN</strong>.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={onCloseFormulario}
              className="rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
            >
              Cancelar
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion || Boolean(otroPeriodoAbierto)}
              onClick={handleGuardarFormulario}
              className="rounded-[15px] bg-[#15171c] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#2a2e36] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loadingAccion ? "Guardando…" : "Guardar periodo"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal: cerrar periodo */}
      <Modal
        isOpen={isOpenCerrar}
        onOpenChange={onOpenChangeCerrar}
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
              Cerrar periodo
            </span>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-[15px] leading-normal text-[#3d424c]">
              Vas a cerrar la semana {periodoSeleccionado?.semana} de{" "}
              {periodoSeleccionado?.anio}. Se guardará la fecha y hora del
              cierre y el periodo pasará a estatus CERRADO.
            </p>
          </ModalBody>
          <ModalFooter>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={onCloseCerrar}
              className="rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
            >
              Cancelar
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={handleConfirmarCierre}
              className="rounded-[15px] bg-[#15171c] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#2a2e36] disabled:opacity-60"
            >
              {loadingAccion ? "Cerrando…" : "Cerrar periodo"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal: eliminar periodo */}
      <Modal
        isOpen={isOpenEliminar}
        onOpenChange={onOpenChangeEliminar}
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
              Eliminar periodo
            </span>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-[15px] leading-normal text-[#3d424c]">
              Vas a eliminar la semana {periodoSeleccionado?.semana} de{" "}
              {periodoSeleccionado?.anio}. El periodo dejará de mostrarse en la
              lista.
            </p>
          </ModalBody>
          <ModalFooter>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={onCloseEliminar}
              className="rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
            >
              Cancelar
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={handleConfirmarEliminacion}
              className="rounded-[15px] bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(220,38,38,0.22)] transition-colors hover:bg-red-700 disabled:opacity-60"
            >
              {loadingAccion ? "Eliminando…" : "Eliminar"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal: aviso de periodo abierto duplicado */}
      <Modal
        isOpen={isOpenAvisoAbierto}
        onOpenChange={onOpenChangeAvisoAbierto}
        backdrop="blur"
        placement="center"
        classNames={{
          base: "rounded-[26px] border border-white/80 bg-white/85 backdrop-blur-[30px] backdrop-saturate-[1.8] shadow-[0_12px_40px_rgba(24,32,60,0.18)]",
        }}
      >
        <ModalContent>
          <ModalHeader className="flex items-center gap-2.5">
            <div className="flex size-9 flex-none items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <i className="fas fa-exclamation-triangle" />
            </div>
            <span className="text-lg font-bold tracking-[-0.02em] text-[#15171c]">
              Periodo abierto en curso
            </span>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-[14px] leading-relaxed text-[#3d424c]">
              No pueden existir <strong>2 periodos abiertos al mismo tiempo</strong>.
              Actualmente la{" "}
              <strong>
                Semana {periodoConflicto?.semana}, {periodoConflicto?.anio}
              </strong>{" "}
              sigue abierta.
            </p>
            <p className="m-0 text-[13px] leading-relaxed text-[#5b616e]">
              Cierra primero ese periodo o mantén el nuevo en{" "}
              <strong>PROGRAMACIÓN</strong> para que entre en vigor el siguiente
              sábado a las 06:00 AM.
            </p>
          </ModalBody>
          <ModalFooter>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onCloseAvisoAbierto}
              className="rounded-[15px] bg-[#15171c] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#2a2e36]"
            >
              Entendido
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ConfiguracionPeriodos;