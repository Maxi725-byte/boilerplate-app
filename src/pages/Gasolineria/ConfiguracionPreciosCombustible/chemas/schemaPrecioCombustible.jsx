import * as yup from "yup";

export const schemaPrecioCombustible = yup.object({
  fkMaqintCatTipoCombustible: yup
    .number()
    .required("El tipo de combustible es obligatorio")
    .typeError("Seleccione un tipo de combustible válido"),
  fkIdCiudad: yup
    .number()
    .required("La ciudad es obligatoria")
    .typeError("Seleccione una ciudad válida"),
  precioLitro: yup
    .number()
    .required("El precio por litro es obligatorio")
    .positive("El precio debe ser un número mayor a 0")
    .typeError("Ingrese un precio válido"),
  vigenteDesde: yup.string().required("La fecha de vigencia es obligatoria"),
});