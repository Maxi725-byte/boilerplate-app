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
import toast from "react-hot-toast";
import LoadingCadu from "../../../components/LoadingCadu";
import { useProcesosTarjetasSivale } from "./hooks/useProcesosTarjetasSivale";

const FORMULARIO_TARJETA_VACIO = {
  numeroTarjeta16: "",
  activa: "1",
};

const OPCIONES_TOAST_ERROR = { position: "top-right", duration: 4000 };

// La columna "activa" es un flag: 0 = inactiva, cualquier otro valor = activa.
const estaTarjetaActiva = (tarjeta) => Number(tarjeta.activa) !== 0;

const formatearMascaraTarjeta = (numeroEnmascarado) => {
  const raw = String(numeroEnmascarado || "").trim();
  const ultimos4 = raw.replace(/\D/g, "").slice(-4);
  if (ultimos4.length === 4) return `XXXX-XXXX-XXXX-${ultimos4}`;
  return "XXXX-XXXX-XXXX-XXXX";
};

const formatearInput16Digitos = (valor) => {
  const digitos = String(valor || "").replace(/\D/g, "").slice(0, 16);
  return digitos.match(/.{1,4}/g)?.join("-") || "";
};

const ConfiguracionTarjetasSivale = () => {
  const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState(null);
  const [formularioTarjeta, setFormularioTarjeta] = useState(
    FORMULARIO_TARJETA_VACIO,
  );

  const {
    isOpen: isOpenFormulario,
    onOpen: onOpenFormulario,
    onClose: onCloseFormulario,
    onOpenChange: onOpenChangeFormulario,
  } = useDisclosure();
  const {
    isOpen: isOpenEliminar,
    onOpen: onOpenEliminar,
    onClose: onCloseEliminar,
    onOpenChange: onOpenChangeEliminar,
  } = useDisclosure();

  const {
    listaTarjetas,
    loadingLista,
    loadingAccion,
    handleCargarListaTarjetas,
    handleAgregarTarjeta,
    handleEditarTarjeta,
    handleEliminarTarjeta,
  } = useProcesosTarjetasSivale();

  useEffect(() => {
    handleCargarListaTarjetas();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------- Modales ---------------------------- */
  const handleAbrirCrearTarjeta = () => {
    setTarjetaSeleccionada(null);
    setFormularioTarjeta(FORMULARIO_TARJETA_VACIO);
    onOpenFormulario();
  };

  const handleAbrirEditarTarjeta = (tarjeta) => {
    setTarjetaSeleccionada(tarjeta);
    const ultimos4 = String(tarjeta.numeroEnmascarado ?? "")
      .replace(/\D/g, "")
      .slice(-4);
    setFormularioTarjeta({
      numeroTarjeta16: ultimos4.length === 4 ? `XXXX-XXXX-XXXX-${ultimos4}` : "",
      activa: estaTarjetaActiva(tarjeta) ? "1" : "0",
    });
    onOpenFormulario();
  };

  const handleAbrirEliminarTarjeta = (tarjeta) => {
    setTarjetaSeleccionada(tarjeta);
    onOpenEliminar();
  };

  const handleCambiarCampoFormulario = (nombreCampo, valorCampo) => {
    setFormularioTarjeta((formularioAnterior) => ({
      ...formularioAnterior,
      [nombreCampo]: valorCampo,
    }));
  };

  const handleGuardarFormulario = () => {
    const digitos16 = String(formularioTarjeta.numeroTarjeta16 || "")
      .replace(/\D/g, "")
      .slice(0, 16);

    if (digitos16.length !== 16) {
      toast.error(
        "Captura los 16 dígitos numéricos de la tarjeta.",
        OPCIONES_TOAST_ERROR,
      );
      return;
    }

    const ultimos4 = digitos16.slice(-4);
    const datosTarjeta = {
      numeroEnmascarado: `XXXX-XXXX-XXXX-${ultimos4}`,
      activa: Number(formularioTarjeta.activa),
    };

    if (tarjetaSeleccionada) {
      handleEditarTarjeta(
        tarjetaSeleccionada.idMaqintTarjeta,
        datosTarjeta,
        onCloseFormulario,
      );
      return;
    }
    handleAgregarTarjeta(datosTarjeta, onCloseFormulario);
  };

  const handleConfirmarEliminacion = () => {
    handleEliminarTarjeta(tarjetaSeleccionada.idMaqintTarjeta, onCloseEliminar);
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
                  <i className="fas fa-credit-card" />
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[clamp(14px,2.4vw,17px)] font-semibold">
                    Configuración de tarjetas Sí Vale
                  </span>
                  <span className="truncate text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                    {listaTarjetas.length === 1
                      ? "1 tarjeta en la lista"
                      : `${listaTarjetas.length} tarjetas en la lista`}
                  </span>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAbrirCrearTarjeta}
                className="flex items-center gap-2 rounded-[15px] bg-[oklch(0.52_0.18_262)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#a1b8e5] hover:text-black/90"
              >
                <i className="fas fa-plus" />
                Nueva tarjeta
              </motion.button>
            </header>

            {/* Lista */}
            {loadingLista ? (
              <div className="w-full py-4">
                <LoadingCadu
                  titulo="Buscando las tarjetas"
                  subtitulo="Espere un momento mientras se cargan las tarjetas Sí Vale."
                />
              </div>
            ) : !listaTarjetas.length ? (
              <div className="flex flex-col items-center justify-center px-4 py-16">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-200">
                  <i className="fas fa-credit-card text-2xl text-black/50" />
                </div>
                <h3 className="mb-1 text-lg font-bold text-slate-700">
                  No se encontraron tarjetas.
                </h3>
                <p className="mb-2 text-sm font-semibold tracking-tight text-black/50">
                  Registra una tarjeta nueva para empezar.
                </p>
              </div>
            ) : (
              <section className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,330px),1fr))] gap-4">
                {listaTarjetas.map((tarjeta, indiceTarjeta) => (
                  <motion.article
                    key={tarjeta.idMaqintTarjeta}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: indiceTarjeta * 0.04,
                        duration: 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    }}
                    className="flex flex-col justify-between gap-[18px] rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 flex-none items-center justify-center rounded-2xl bg-[oklch(0.9_0.06_262)] text-base text-[oklch(0.36_0.12_262)]">
                        <i className="fas fa-credit-card" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate font-['Geist_Mono',ui-monospace,monospace] text-[clamp(13px,2.4vw,16px)] font-semibold tracking-[-0.01em]">
                          {formatearMascaraTarjeta(tarjeta.numeroEnmascarado)}
                        </span>
                        <span className="text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                          {tarjeta.idUsuarioResponsable == null
                            ? "Sin responsable"
                            : `Alta por usuario #${tarjeta.idUsuarioResponsable}`}
                        </span>
                      </div>
                      {estaTarjetaActiva(tarjeta) ? (
                        <span className="rounded-full bg-[oklch(0.95_0.045_155)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.38_0.1_155)]">
                          Activa
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#15171c]/[0.06] px-2.5 py-1 text-xs font-semibold text-[#3d424c]">
                          Inactiva
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleAbrirEditarTarjeta(tarjeta)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-[13px] border border-[#15171c]/[0.08] bg-white/70 px-3.5 py-2.5 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
                      >
                        <i className="fas fa-edit" />
                        Editar
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleAbrirEliminarTarjeta(tarjeta)}
                        title="Eliminar tarjeta"
                        className="flex flex-1 items-center justify-center gap-2 rounded-[13px] bg-red-600/15 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600/25"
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

      {/* Modal: crear / editar tarjeta */}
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
              {tarjetaSeleccionada ? "Editar tarjeta" : "Nueva tarjeta"}
            </span>
            <span className="text-sm font-normal text-[#6d7485]">
              Captura los 16 dígitos de la tarjeta; se mostrarán los últimos 4.
            </span>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">
                  Número de tarjeta (16 dígitos)
                </label>
                <div className="flex items-center rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 focus-within:border-[oklch(0.52_0.18_262/0.6)]">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={19}
                    value={formularioTarjeta.numeroTarjeta16}
                    onChange={(evento) =>
                      handleCambiarCampoFormulario(
                        "numeroTarjeta16",
                        formatearInput16Digitos(evento.target.value),
                      )
                    }
                    placeholder="1234-5678-1234-5678"
                    autoFocus
                    className="w-full bg-transparent font-['Geist_Mono',ui-monospace,monospace] text-[15px] font-bold tracking-widest text-[#15171c] outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Estatus</label>
                <select
                  value={formularioTarjeta.activa}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario("activa", evento.target.value)
                  }
                  className="w-full cursor-pointer rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                >
                  <option value="1">Activa</option>
                  <option value="0">Inactiva</option>
                </select>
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
              disabled={loadingAccion}
              onClick={handleGuardarFormulario}
              className="rounded-[15px] bg-[#15171c] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#2a2e36] disabled:opacity-60"
            >
              {loadingAccion ? "Guardando…" : "Guardar tarjeta"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal: eliminar tarjeta */}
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
              Eliminar tarjeta
            </span>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-[15px] leading-normal text-[#3d424c]">
              Vas a eliminar la tarjeta{" "}
              <span className="font-['Geist_Mono',ui-monospace,monospace] font-semibold">
                {formatearMascaraTarjeta(tarjetaSeleccionada?.numeroEnmascarado)}
              </span>
              . Dejará de mostrarse en la lista.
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
              className="rounded-[15px] bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(220,38,38,0.25)] transition-colors hover:bg-red-700 disabled:opacity-60"
            >
              {loadingAccion ? "Eliminando…" : "Eliminar tarjeta"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ConfiguracionTarjetasSivale;
