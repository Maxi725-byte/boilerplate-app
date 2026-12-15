import {
  Modal,
  ModalContent,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { memo } from "react";
import { useSending } from "../../../../hooks/useSending";

const MDEliminarTipoCombustible = ({
  isOpen,
  onOpenChange,
  infoTipoCombustible,
  handleClearInfoTipoCombustible,
  handleEliminarTipoCombustible,
  filters,
}) => {
  const [sending, sendingHandler] = useSending();

  return (
    <Modal
      isOpen={isOpen}
      backdrop="blur"
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoTipoCombustible();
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
                  ¿Está seguro de eliminar este tipo de combustible?
                </p>
                <p className="text-slate-500 text-sm">
                  {infoTipoCombustible?.nombre || infoTipoCombustible?.clave || "NA"}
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
                  handleEliminarTipoCombustible(
                    infoTipoCombustible?.idMaqintCatTipoCombustible,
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

export default memo(MDEliminarTipoCombustible, (prevProps, nextProps) => {
  return prevProps.isOpen === nextProps.isOpen;
});