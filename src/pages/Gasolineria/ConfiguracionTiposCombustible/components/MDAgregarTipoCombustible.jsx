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
import { useEffect } from "react";
import { useSending } from "../../../../hooks/useSending";
import { schemaTipoCombustible } from "../schemas/schemaTipoCombustible";

const MDAgregarTipoCombustible = ({
  isOpen,
  onOpenChange,
  infoTipoCombustible,
  handleClearInfoTipoCombustible,
  handleAgregarTipoCombustible,
  handleEditarTipoCombustible,
  filters,
}) => {
  const {
    setValue,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schemaTipoCombustible),
  });

  const [sending, sendingHandler] = useSending();

  useEffect(() => {
    if (infoTipoCombustible?.idMaqintCatTipoCombustible) {
      setValue("clave", infoTipoCombustible?.clave);
      setValue("nombre", infoTipoCombustible?.nombre);
    }

    return () => reset();
  }, [infoTipoCombustible]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoTipoCombustible();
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
              {infoTipoCombustible?.idMaqintCatTipoCombustible
                ? "Editar"
                : "Nuevo"}{" "}
              tipo de combustible
            </ModalHeader>
            <ModalBody>
              <form
                id="formTipoCombustible"
                className="grid grid-cols-1 gap-3"
                onSubmit={handleSubmit(async (data) => {
                  data = {
                    ...data,
                    needle: filters.needle,
                    page: filters.page,
                  };

                  sendingHandler();

                  if (infoTipoCombustible?.idMaqintCatTipoCombustible) {
                    data = {
                      ...data,
                      idMaqintCatTipoCombustible:
                        infoTipoCombustible?.idMaqintCatTipoCombustible,
                    };

                    await handleEditarTipoCombustible(data, onClose);
                  } else {
                    await handleAgregarTipoCombustible(data, onClose);
                  }

                  sendingHandler();
                })}
              >
                <Input
                  endContent={<i className="fas fa-key" />}
                  label="Clave"
                  placeholder="Ingrese la clave (ej. MAGNA)"
                  type="text"
                  variant="flat"
                  size="sm"
                  isInvalid={!!errors.clave}
                  errorMessage={errors.clave?.message}
                  {...register("clave")}
                />
                <Input
                  endContent={<i className="fas fa-pencil" />}
                  label="Nombre"
                  placeholder="Ingrese el nombre (ej. Gasolina Magna)"
                  type="text"
                  variant="flat"
                  size="sm"
                  isInvalid={!!errors.nombre}
                  errorMessage={errors.nombre?.message}
                  {...register("nombre")}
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
                form="formTipoCombustible"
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

export default MDAgregarTipoCombustible;