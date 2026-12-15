import * as yup from "yup";

export const schemaTarjetaSivale = yup.object().shape({
  ultimos4Digitos: yup
    .string()
    .required("Los últimos 4 dígitos son obligatorios")
    .matches(/^\d{4}$/, "Debe ingresar exactamente 4 dígitos numéricos"),
  activa: yup.boolean().default(true),
});