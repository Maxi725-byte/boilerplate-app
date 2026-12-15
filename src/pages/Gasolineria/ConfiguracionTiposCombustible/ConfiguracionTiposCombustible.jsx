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
import { useProcesosTipoCombustible } from "./hooks/useProcesosTipoCombustible";

const FORMULARIO_TIPO_COMBUSTIBLE_VACIO = {
  clave: "",
  nombre: "",
};

const OPCIONES_TOAST_ERROR = { position: "top-right", duration: 4000 };

const ConfiguracionTiposCombustible = () => {
  const [tipoCombustibleSeleccionado, setTipoCombustibleSeleccionado] =
    useState(null);
  const [formularioTipoCombustible, setFormularioTipoCombustible] = useState(
    FORMULARIO_TIPO_COMBUSTIBLE_VACIO,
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
    listaTiposCombustible,
    loadingLista,
    loadingAccion,
    handleCargarListaTiposCombustible,
    handleAgregarTipoCombustible,
    handleEditarTipoCombustible,
    handleEliminarTipoCombustible,
  } = useProcesosTipoCombustible();

  useEffect(() => {
    handleCargarListaTiposCombustible();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------------------- Modales ---------------------------- */
  const handleAbrirCrearTipoCombustible = () => {
    setTipoCombustibleSeleccionado(null);
    setFormularioTipoCombustible(FORMULARIO_TIPO_COMBUSTIBLE_VACIO);
    onOpenFormulario();
  };

  const handleAbrirEditarTipoCombustible = (tipoCombustible) => {
    setTipoCombustibleSeleccionado(tipoCombustible);
    setFormularioTipoCombustible({
      clave: tipoCombustible.clave ?? "",
      nombre: tipoCombustible.nombre ?? "",
    });
    onOpenFormulario();
  };

  const handleAbrirEliminarTipoCombustible = (tipoCombustible) => {
    setTipoCombustibleSeleccionado(tipoCombustible);
    onOpenEliminar();
  };

  const handleCambiarCampoFormulario = (nombreCampo, valorCampo) => {
    setFormularioTipoCombustible((formularioAnterior) => ({
      ...formularioAnterior,
      [nombreCampo]: valorCampo,
    }));
  };

  const handleGuardarFormulario = () => {
    if (!formularioTipoCombustible.clave.trim()) {
      toast.error(
        "La clave del combustible es obligatoria.",
        OPCIONES_TOAST_ERROR,
      );
      return;
    }
    if (!formularioTipoCombustible.nombre.trim()) {
      toast.error(
        "El nombre del combustible es obligatorio.",
        OPCIONES_TOAST_ERROR,
      );
      return;
    }
    const datosTipoCombustible = {
      clave: formularioTipoCombustible.clave.trim().toUpperCase(),
      nombre: formularioTipoCombustible.nombre.trim(),
    };
    if (tipoCombustibleSeleccionado) {
      handleEditarTipoCombustible(
        tipoCombustibleSeleccionado.idMaqintCatTipoCombustible,
        datosTipoCombustible,
        onCloseFormulario,
      );
      return;
    }
    handleAgregarTipoCombustible(datosTipoCombustible, onCloseFormulario);
  };

  const handleConfirmarEliminacion = () => {
    handleEliminarTipoCombustible(
      tipoCombustibleSeleccionado.idMaqintCatTipoCombustible,
      onCloseEliminar,
    );
  };

  return (
    <div className="p-0 h-screen overflow-hidden">
      {/* Fondo glass (quítalo si el layout del módulo ya lo incluye) */}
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
                  <i className="fas fa-gas-pump" />
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[clamp(14px,2.4vw,17px)] font-semibold">
                    Catálogo de tipos de combustible
                  </span>
                  <span className="truncate text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                    {listaTiposCombustible.length === 1
                      ? "1 tipo registrado"
                      : `${listaTiposCombustible.length} tipos registrados`}
                  </span>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAbrirCrearTipoCombustible}
                className="flex items-center gap-2 rounded-[15px] bg-[oklch(0.52_0.18_262)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#a1b8e5] hover:text-black/90"
              >
                <i className="fas fa-plus" />
                Nuevo tipo
              </motion.button>
            </header>

            {/* Lista */}
            {loadingLista ? (
              <div className="w-full py-4">
                <LoadingCadu
                  titulo="Buscando los tipos de combustible"
                  subtitulo="Espere un momento mientras se carga el catálogo."
                />
              </div>
            ) : !listaTiposCombustible.length ? (
              <div className="flex flex-col items-center justify-center px-4 py-16">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-200">
                  <i className="fas fa-gas-pump text-2xl text-black/50" />
                </div>
                <h3 className="mb-1 text-lg font-bold text-slate-700">
                  No se encontraron tipos de combustible.
                </h3>
                <p className="mb-2 text-sm font-semibold tracking-tight text-black/50">
                  Registra un tipo de combustible para empezar.
                </p>
              </div>
            ) : (
              <section className="flex flex-col gap-3">
                {listaTiposCombustible.map(
                  (tipoCombustible, indiceTipoCombustible) => (
                    <motion.article
                      key={tipoCombustible.idMaqintCatTipoCombustible}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: {
                          delay: indiceTipoCombustible * 0.03,
                          duration: 0.35,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }}
                      className="flex flex-col justify-between gap-4 rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8] sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-row items-center gap-4">
                        <div className="flex size-14 flex-none items-center justify-center rounded-2xl bg-[oklch(0.9_0.06_262)] text-xl text-[oklch(0.36_0.12_262)]">
                          <i className="fas fa-gas-pump" />
                        </div>
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#15171c]/[0.06] px-2.5 py-1 font-['Geist_Mono',ui-monospace,monospace] text-xs font-semibold text-[#3d424c]">
                            {tipoCombustible.clave}
                          </span>
                          <span className="text-[clamp(15px,2.4vw,18px)] font-semibold tracking-[-0.01em]">
                            {tipoCombustible.nombre}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() =>
                            handleAbrirEditarTipoCombustible(tipoCombustible)
                          }
                          className="flex items-center gap-2 rounded-[13px] border border-[#15171c]/[0.08] bg-white/70 px-3.5 py-2.5 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
                        >
                          <i className="fas fa-edit" />
                          Editar
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() =>
                            handleAbrirEliminarTipoCombustible(tipoCombustible)
                          }
                          title="Eliminar tipo de combustible"
                          className="flex items-center gap-2 rounded-[13px] bg-red-600/15 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600/25"
                        >
                          <i className="fas fa-trash" />
                          Eliminar
                        </motion.button>
                      </div>
                    </motion.article>
                  ),
                )}
              </section>
            )}
          </motion.div>
        </div>
      </div>

      {/* Modal: crear / editar tipo de combustible */}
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
              {tipoCombustibleSeleccionado
                ? "Editar tipo de combustible"
                : "Nuevo tipo de combustible"}
            </span>
            <span className="text-sm font-normal text-[#6d7485]">
              Todos los campos son obligatorios.
            </span>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Clave</label>
                <input
                  type="text"
                  value={formularioTipoCombustible.clave}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario("clave", evento.target.value)
                  }
                  placeholder="Ej: DIESEL, MAGNA, PREMIUM"
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 font-['Geist_Mono',ui-monospace,monospace] text-[15px] uppercase outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Nombre</label>
                <input
                  type="text"
                  value={formularioTipoCombustible.nombre}
                  onChange={(evento) =>
                    handleCambiarCampoFormulario("nombre", evento.target.value)
                  }
                  placeholder="Ej: Gasolina Magna"
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/65 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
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
              {loadingAccion ? "Guardando…" : "Guardar tipo"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal: eliminar tipo de combustible */}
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
              Eliminar tipo de combustible
            </span>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-[15px] leading-normal text-[#3d424c]">
              Vas a eliminar el tipo de combustible{" "}
              <span className="font-semibold">
                {tipoCombustibleSeleccionado?.nombre}
              </span>{" "}
              (
              <span className="font-['Geist_Mono',ui-monospace,monospace]">
                {tipoCombustibleSeleccionado?.clave}
              </span>
              ). Dejará de mostrarse en la lista.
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
              {loadingAccion ? "Eliminando…" : "Eliminar tipo"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ConfiguracionTiposCombustible;