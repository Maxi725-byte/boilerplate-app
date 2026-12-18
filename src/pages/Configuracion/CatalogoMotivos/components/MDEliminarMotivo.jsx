import {
  Modal,
  ModalContent,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { memo } from "react";
import { useSending } from "../../../../hooks/useSending";

const MDEliminarMotivo = ({
  isOpen,
  onOpenChange,
  infoCatalogoMotivo,
  handleClearInfoCatalogoMotivo,
  handleEliminarCatalogoMotivo,
  filters,
}) => {
  const [sending, sendingHandler] = useSending();

  return (
    <Modal
      isOpen={isOpen}
      backdrop="blur"
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoCatalogoMotivo();
      }}
      isDismissable={false}
      placement="center"
      hideCloseButton
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalBody>
              <div className="grid place-content-center text-center gap-3 p-2">
                <i className="fas fa-exclamation-triangle text-7xl text-red-500"></i>
                <p className="text-center text-lg font-bold">
                  ¿Está seguro de eliminar este motivo?
                </p>
                <p className="text-slate-500 text-sm">
                  {infoCatalogoMotivo?.motivo || "NA"}
                </p>
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-center">
              <Button
                color="danger"
                variant="light"
                onPress={onClose}
                isLoading={!!sending}
              >
                Cancelar
              </Button>
              <Button
                color="primary"
                className="text-white"
                onPress={() =>
                  handleEliminarCatalogoMotivo(
                    infoCatalogoMotivo?.idcatMotivosEstatusFacturacion,
                    onClose,
                    sendingHandler,
                    filters
                  )
                }
                isLoading={!!sending}
              >
                Aceptar
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default memo(MDEliminarMotivo, (prevProps, nextProps) => {
  return prevProps.isOpen === nextProps.isOpen;
});
