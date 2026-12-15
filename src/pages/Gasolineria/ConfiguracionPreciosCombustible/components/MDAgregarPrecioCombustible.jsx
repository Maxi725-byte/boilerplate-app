import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Select,
  SelectItem,
} from "@heroui/react";
import { useForm, Controller } from "react-hook-form";
import { useEffect } from "react";
import { useSending } from "../../../../hooks/useSending";

const MDAgregarPrecioCombustible = ({
  isOpen,
  onOpenChange,
  infoPrecioCombustible,
  handleClearInfoPrecioCombustible,
  handleAgregarPrecioCombustible,
  handleEditarPrecioCombustible,
  catCiudades = [],
  catTiposCombustible = [],
  filters,
}) => {
  const esEdicion = Boolean(
    infoPrecioCombustible?.idMaqintCatPreciosCombustible
  );

  const {
    control,
    setValue,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fkMaqintCatTipoCombustible: "",
      fkIdCiudad: "",
      precioLitro: "",
      vigenteDesde: "",
    },
  });

  const [sending, sendingHandler] = useSending();

  // Asegura que las listas sean arreglos limpios si vienen dentro de objeto paginado .entidad
  const listaCiudades = Array.isArray(catCiudades?.entidad) ? catCiudades.entidad : (Array.isArray(catCiudades) ? catCiudades : []);
  const listaTipos = Array.isArray(catTiposCombustible?.entidad) ? catTiposCombustible.entidad : (Array.isArray(catTiposCombustible) ? catTiposCombustible : []);

  useEffect(() => {
    if (infoPrecioCombustible?.idMaqintCatPreciosCombustible) {
      setValue(
        "fkMaqintCatTipoCombustible",
        infoPrecioCombustible?.fkMaqintCatTipoCombustible
      );
      setValue("fkIdCiudad", infoPrecioCombustible?.fkIdCiudad);
      setValue("precioLitro", infoPrecioCombustible?.precioLitro);
      setValue(
        "vigenteDesde",
        infoPrecioCombustible?.vigenteDesde
          ? infoPrecioCombustible.vigenteDesde.split("T")[0]
          : ""
      );
    }

    return () => reset();
  }, [infoPrecioCombustible]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={() => {
        onOpenChange();
        handleClearInfoPrecioCombustible();
      }}
      isDismissable={false}
      placement="center"
      size="lg"
      scrollBehavior="inside"
      classNames={{
        base: "rounded-[26px] border border-white/80 bg-white/80 backdrop-blur-[30px] backdrop-saturate-[1.8] shadow-[0_12px_40px_rgba(24,32,60,0.15)]",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <span className="text-xl font-semibold tracking-[-0.02em]">
                {esEdicion ? "Editar" : "Nuevo"} precio de combustible
              </span>
              <span className="text-sm font-normal text-[#6d7485]">
                Todos los campos son obligatorios.
              </span>
            </ModalHeader>
            <ModalBody>
              <form
                id="formPrecioCombustible"
                className="grid grid-cols-1 gap-3"
                onSubmit={handleSubmit(async (data) => {
                  data = {
                    ...data,
                    needle: filters.needle,
                    page: filters.page,
                  };

                  sendingHandler();

                  if (esEdicion) {
                    data = {
                      ...data,
                      idMaqintCatPreciosCombustible:
                        infoPrecioCombustible?.idMaqintCatPreciosCombustible,
                    };

                    await handleEditarPrecioCombustible(data, onClose);
                  } else {
                    await handleAgregarPrecioCombustible(data, onClose);
                  }

                  sendingHandler();
                })}
              >
                <Controller
                  name="fkIdCiudad"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Ciudad"
                      placeholder="Seleccione una ciudad"
                      variant="flat"
                      size="sm"
                      selectedKeys={field.value ? [String(field.value)] : []}
                      onSelectionChange={(keys) =>
                        field.onChange(Array.from(keys)[0] ?? "")
                      }
                      isInvalid={!!errors.fkIdCiudad}
                      errorMessage={errors.fkIdCiudad?.message}
                    >
                      {listaCiudades.map((ciudad) => (
                        <SelectItem
                          key={String(ciudad.fkIdCiudad || ciudad.id_ciudad)}
                          textValue={ciudad.ciudad || ciudad.desc_ciudad}
                        >
                          {ciudad.ciudad || ciudad.desc_ciudad}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                />

                <Controller
                  name="fkMaqintCatTipoCombustible"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Tipo de combustible"
                      placeholder="Seleccione un tipo"
                      variant="flat"
                      size="sm"
                      selectedKeys={field.value ? [String(field.value)] : []}
                      onSelectionChange={(keys) =>
                        field.onChange(Array.from(keys)[0] ?? "")
                      }
                      isInvalid={!!errors.fkMaqintCatTipoCombustible}
                      errorMessage={errors.fkMaqintCatTipoCombustible?.message}
                    >
                      {listaTipos.map((tipo) => (
                        <SelectItem
                          key={String(tipo.idMaqintCatTipoCombustible)}
                          textValue={tipo.nombre}
                        >
                          {tipo.nombre}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                />

                <Input
                  endContent={<i className="fas fa-pencil" />}
                  label="Precio por litro"
                  placeholder="Ingrese el precio por litro"
                  type="number"
                  step="0.01"
                  variant="flat"
                  size="sm"
                  isInvalid={!!errors.precioLitro}
                  errorMessage={errors.precioLitro?.message}
                  {...register("precioLitro")}
                />

                <Input
                  label="Vigente desde"
                  type="date"
                  variant="flat"
                  size="sm"
                  isInvalid={!!errors.vigenteDesde}
                  errorMessage={errors.vigenteDesde?.message}
                  {...register("vigenteDesde")}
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
                className="bg-[#15171c] text-white rounded-[15px] font-semibold hover:bg-[#2a2e36]"
                form="formPrecioCombustible"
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

export default MDAgregarPrecioCombustible;