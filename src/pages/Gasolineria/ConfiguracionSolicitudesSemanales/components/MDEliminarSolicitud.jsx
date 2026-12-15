import { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/react";
import { motion } from "framer-motion";

const MDEliminarSolicitud = ({
  isOpen,
  onOpenChange,
  infoSolicitudSemanal,
  loadingAccion,
  handleClearInfoSolicitudSemanal,
  handleEliminarSolicitudSemanal,
  filters,
}) => {
  const [isSending, setIsSending] = useState(false);

  const sendingHandler = () => setIsSending((prev) => !prev);

  const handleClose = (onClose) => {
    handleClearInfoSolicitudSemanal();
    onClose();
  };

  const handleConfirmarEliminacion = (onClose) => {
    const idRegistro =
      infoSolicitudSemanal?.idMaqintSolicitud || infoSolicitudSemanal?.id;

    if (!idRegistro) return;

    handleEliminarSolicitudSemanal(
      idRegistro,
      () => handleClose(onClose),
      sendingHandler,
      filters
    );
  };

  const litrosMostrados = Number(
    infoSolicitudSemanal?.litrosSolicitados ??
      infoSolicitudSemanal?.montoSolicitado ??
      0
  );

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      placement="center"
      isDismissable={!loadingAccion && !isSending}
      classNames={{
        base: "rounded-[26px] border border-white/80 bg-white/75 backdrop-blur-[30px] backdrop-saturate-[1.8] shadow-[0_12px_40px_rgba(24,32,60,0.15)]",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <span className="text-xl font-semibold tracking-[-0.02em]">
                Eliminar solicitud semanal
              </span>
            </ModalHeader>
            <ModalBody>
              <p className="m-0 text-[15px] leading-normal text-[#3d424c]">
                Vas a eliminar la solicitud registrada por{" "}
                <strong>
                  {litrosMostrados.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  Lts
                </strong>
                . Dejará de mostrarse en la lista.
              </p>
            </ModalBody>
            <ModalFooter>
              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={loadingAccion || isSending}
                onClick={() => handleClose(onClose)}
                className="rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
              >
                Cancelar
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={loadingAccion || isSending}
                onClick={() => handleConfirmarEliminacion(onClose)}
                className="rounded-[15px] bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(220,38,38,0.25)] transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {loadingAccion || isSending ? "Eliminando…" : "Eliminar solicitud"}
              </motion.button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default MDEliminarSolicitud;