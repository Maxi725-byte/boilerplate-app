import * as yup from "yup";

export const schemaCatalogoMotivos = yup.object({
  motivo: yup.string().required("Campo requerido"),
});
