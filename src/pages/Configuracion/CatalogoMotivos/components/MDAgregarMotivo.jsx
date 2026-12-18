import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
} from "@heroui/react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { schemaCatalogoMotivos } from "../schemas/schemaCatalogoMotivos";
import { useEffect } from "react";
import { useSending } from "../../../../hooks/useSending";

const MDAgregarMotivo = ({
  isOpen,
  onOpenChange,
  infoCatalogoMotivo,
  handleClearInfoCatalogoMotivo,
  handleAgregarCatalogoMotivo,
  handleEditarCatalogoMotivo,
  filters,
}) => {
  const {
    setValue,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schemaCatalogoMotivos),
  });

  const [sending, sendingHandler] = useSending();

  useEffect(() => {
    if (infoCatalogoMotivo?.idcatMotivosEstatusFacturacion) {
      setValue("motivo", infoCatalogoMotivo?.motivo);
    }

    return () => reset();
  }, [infoCatalogoMotivo]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoCatalogoMotivo();
      }}
      isDismissable={false}
      placement="center"
      size="lg"
      scrollBehavior="inside"
      classNames={{
        base: "z-0",
        body: "z-0",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              {infoCatalogoMotivo?.idcatMotivosEstatusFacturacion
                ? "Editar"
                : "Nueva"}{" "}
              motivo
            </ModalHeader>
            <ModalBody>
              <form
                id="formCatalogoMotivo"
                className="grid grid-cols-1 gap-3"
                onSubmit={handleSubmit(async (data) => {
                  data = {
                    ...data,
                    needle: filters.needle,
                    page: filters.page,
                  };

                  sendingHandler();

                  if (infoCatalogoMotivo?.idcatMotivosEstatusFacturacion) {
                    data = {
                      ...data,
                      idcatMotivosEstatusFacturacion:
                        infoCatalogoMotivo?.idcatMotivosEstatusFacturacion,
                    };

                    await handleEditarCatalogoMotivo(data, onClose);
                  } else {
                    await handleAgregarCatalogoMotivo(data, onClose);
                  }

                  sendingHandler();
                })}
              >
                <Input
                  endContent={<i className="fas fa-pencil" />}
                  label="Motivo"
                  placeholder="Ingrese un motivo"
                  type="text"
                  variant="flat"
                  size="sm"
                  isInvalid={!!errors.motivo}
                  errorMessage={errors.motivo?.message}
                  {...register("motivo")}
                />
              </form>
            </ModalBody>
            <ModalFooter>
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
                form="formCatalogoMotivo"
                type="submit"
                isLoading={!!sending}
              >
                Guardar
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

// export default memo(MDAgregarMotivo, (prevProps, nextProps) => {
//   return prevProps.isOpen === nextProps.isOpen;
// });

export default MDAgregarMotivo;
