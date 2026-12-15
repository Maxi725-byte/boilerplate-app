import {
  Modal,
  ModalContent,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { memo } from "react";
import { useSending } from "../../../../hooks/useSending";

const MDEliminarPrecioCombustible = ({
  isOpen,
  onOpenChange,
  infoPrecioCombustible,
  handleClearInfoPrecioCombustible,
  handleEliminarPrecioCombustible,
  filters,
}) => {
  const [sending, sendingHandler] = useSending();

  return (
    <Modal
      isOpen={isOpen}
      backdrop="blur"
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoPrecioCombustible();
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
                  ¿Está seguro de eliminar este precio de combustible?
                </p>
                <p className="text-slate-500 text-sm">
                  {infoPrecioCombustible?.tipoCombustible &&
                  infoPrecioCombustible?.ciudad
                    ? `${infoPrecioCombustible.tipoCombustible} - ${infoPrecioCombustible.ciudad}`
                    : "NA"}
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
                  handleEliminarPrecioCombustible(
                    infoPrecioCombustible?.idMaqintCatPreciosCombustible,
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

export default memo(MDEliminarPrecioCombustible, (prevProps, nextProps) => {
  return prevProps.isOpen === nextProps.isOpen;
});