import { useEffect, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
} from "@heroui/react";
import { useSending } from "../../../../hooks/useSending";

const MDCancelarSurtido = ({
  isOpen,
  onOpenChange,
  surtidoSeleccionado,
  handleConfirmarCancelacion,
}) => {
  const [motivo, setMotivo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState(false);
  const [sending, sendingHandler] = useSending();

  useEffect(() => {
    setMotivo("");
    setErrorMotivo(false);
  }, [surtidoSeleccionado, isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={false}
      placement="center"
      size="md"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Cancelar surtido{" "}
              {surtidoSeleccionado?.folioVale
                ? `· Folio ${surtidoSeleccionado.folioVale}`
                : "· Canal Sí Vale"}
              <span className="text-xs font-normal text-slate-500">
                Esta acción anulará el vale y revertirá el saldo consumido.
              </span>
            </ModalHeader>

            <ModalBody>
              {surtidoSeleccionado && (
                <div className="mb-2 rounded-xl bg-slate-100 p-3 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">
                    {surtidoSeleccionado.activoNombre || "Activo"}
                  </div>
                  <div className="mt-0.5 text-slate-600">
                    {Number(surtidoSeleccionado.litros || 0).toFixed(1)} L · $
                    {Number(surtidoSeleccionado.importe || 0).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>
              )}

              <Textarea
                label="Motivo de cancelación"
                placeholder="Ej. Vale duplicado, ya existía el 12247"
                value={motivo}
                onValueChange={(val) => {
                  if (errorMotivo) setErrorMotivo(false);
                  setMotivo(val);
                }}
                isInvalid={errorMotivo}
                errorMessage={
                  errorMotivo ? "El motivo de cancelación es obligatorio." : ""
                }
                variant="flat"
                minRows={3}
                autoFocus
              />
            </ModalBody>

            <ModalFooter>
              <Button
                variant="light"
                onPress={onClose}
                isDisabled={!!sending}
              >
                Cerrar
              </Button>
              <Button
                color="danger"
                className="text-white"
                isLoading={!!sending}
                onPress={async () => {
                  if (!motivo.trim()) {
                    setErrorMotivo(true);
                    return;
                  }
                  sendingHandler();
                  await handleConfirmarCancelacion(
                    surtidoSeleccionado.idSurtido,
                    motivo.trim(),
                    onClose
                  );
                  sendingHandler();
                }}
              >
                Confirmar cancelación
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default MDCancelarSurtido;