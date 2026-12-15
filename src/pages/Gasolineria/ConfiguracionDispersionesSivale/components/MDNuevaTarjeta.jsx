import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Switch,
} from "@heroui/react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from "react";
import { useSending } from "../../../../hooks/useSending";
import { schemaTarjetaSivale } from "../schemas/schemaTarjetaSivale";

const MDNuevaTarjeta = ({
  isOpen,
  onOpenChange,
  infoTarjeta = null,
  handleClearInfoTarjeta = () => {},
  handleAgregarTarjeta,
  handleEditarTarjeta,
}) => {
  const {
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schemaTarjetaSivale),
    defaultValues: {
      ultimos4Digitos: "",
      activa: true,
    },
  });

  const [sending, sendingHandler] = useSending();

  const idTarjetaEdicion =
    infoTarjeta?.idMaqintTarjeta || infoTarjeta?.id_maqint_tarjeta || infoTarjeta?.id;

  useEffect(() => {
    if (idTarjetaEdicion) {
      const ultimos4 = String(infoTarjeta?.numeroEnmascarado || "")
        .replace(/\D/g, "")
        .slice(-4);
      setValue("ultimos4Digitos", ultimos4);
      setValue("activa", Number(infoTarjeta?.activa ?? 1) === 1);
    }

    return () => reset({ ultimos4Digitos: "", activa: true });
  }, [infoTarjeta, idTarjetaEdicion, setValue, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoTarjeta();
      }}
      isDismissable={false}
      placement="center"
      size="md"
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
              {idTarjetaEdicion ? "Editar" : "Nueva"} tarjeta Sí Vale
              <span className="text-xs font-normal text-slate-500">
                Solo se guardan los últimos 4 dígitos; los anteriores permanecen ocultos.
              </span>
            </ModalHeader>

            <ModalBody>
              <form
                id="formTarjetaSivale"
                className="grid grid-cols-1 gap-4"
                onSubmit={handleSubmit(async (data) => {
                  const payload = {
                    ultimos4Digitos: data.ultimos4Digitos,
                    numeroEnmascarado: `XXXX-${data.ultimos4Digitos}`,
                    activa: data.activa ? 1 : 0,
                  };

                  sendingHandler();

                  if (idTarjetaEdicion && typeof handleEditarTarjeta === "function") {
                    await handleEditarTarjeta(
                      {
                        ...payload,
                        id: idTarjetaEdicion,
                        idMaqintTarjeta: idTarjetaEdicion,
                      },
                      onClose
                    );
                  } else {
                    await handleAgregarTarjeta(payload, onClose);
                  }

                  sendingHandler();
                })}
              >
                <Controller
                  name="ultimos4Digitos"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      label="Tarjeta (Últimos 4 dígitos)"
                      placeholder="1234"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      variant="flat"
                      size="sm"
                      startContent={
                        <span className="select-none font-mono text-xs font-bold tracking-wider text-slate-400">
                          XXXX-
                        </span>
                      }
                      endContent={<i className="fas fa-credit-card text-slate-400" />}
                      classNames={{
                        input: "font-mono font-extrabold tracking-widest",
                      }}
                      isInvalid={!!errors.ultimos4Digitos}
                      errorMessage={errors.ultimos4Digitos?.message}
                      autoFocus
                    />
                  )}
                />

                <Controller
                  name="activa"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between rounded-xl bg-default-100 px-3.5 py-2.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Tarjeta activa para dispersiones
                      </span>
                      <Switch
                        size="sm"
                        isSelected={field.value}
                        onValueChange={field.onChange}
                      />
                    </div>
                  )}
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
                form="formTarjetaSivale"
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

export default MDNuevaTarjeta;