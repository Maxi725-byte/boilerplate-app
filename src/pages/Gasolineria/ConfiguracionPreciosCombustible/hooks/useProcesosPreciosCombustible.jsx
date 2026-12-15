import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import {
  deletePrecioCombustible,
  getPreciosCombustible,
  postPrecioCombustible,
  putPrecioCombustible,
  getCatCiudades,
  getCatTiposCombustible,
} from "../slices/preciosCombustibleSlice";

const OPCIONES_TOAST = { position: "top-right", duration: 3000 };

export const useProcesosPreciosCombustible = () => {
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [loadingAccion, setLoadingAccion] = useState(false);

  const [dataPrecioCombustible, setDataPrecioCombustible] = useState({
    preciosCombustible: [],
    paginacion: {
      total: 0,
      pagina: 1,
      limit: 10,
    },
  });

  const [infoPrecioCombustible, setInfoPrecioCombustible] = useState({});
  const [catCiudades, setCatCiudades] = useState([]);
  const [catTiposCombustible, setCatTiposCombustible] = useState([]);

  /* ---------------------------- Cargar Catálogos ---------------------------- */
  const handleObtenerCatalogosPrecioCombustible = async () => {
    try {
      const [respuestaCiudades, respuestaTipos] = await Promise.all([
        dispatch(getCatCiudades({})).unwrap(),
        dispatch(getCatTiposCombustible({})).unwrap(),
      ]);

      // Ciudades
      const datosCiudades =
        respuestaCiudades?.data?.entidad ||
        (Array.isArray(respuestaCiudades?.data) ? respuestaCiudades.data : []);
      setCatCiudades(datosCiudades);

      // Tipos de combustible (Extrae la entidad si viene paginado)
      const datosTipos =
        respuestaTipos?.data?.entidad ||
        (Array.isArray(respuestaTipos?.data) ? respuestaTipos.data : []);
      setCatTiposCombustible(datosTipos);
    } catch (error) {
      console.error(error);
      toast.error("Error al obtener los catálogos", OPCIONES_TOAST);
    }
  };

  /* ---------------------------- Cargar Lista ---------------------------- */
  const handleLoadListaPrecioCombustible = async (pagina = 1, needle = "") => {
    setLoading(true);
    try {
      const respuesta = await dispatch(
        getPreciosCombustible({ pagina, busqueda: needle })
      ).unwrap();

      const { error, message, data } = respuesta;

      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }

      // Si la API devuelve data como arreglo directo o con paginación
      const items = Array.isArray(data)
        ? data
        : data?.entidad || data?.preciosCombustible || [];

      const paginacionData = data?.paginacion || {
        total: items.length,
        pagina: pagina,
        limit: 10,
      };

      setDataPrecioCombustible({
        preciosCombustible: items,
        paginacion: paginacionData,
      });
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Error al cargar los precios", OPCIONES_TOAST);
    } finally {
      setLoading(false);
    }
  };

  const handleClearInfoPrecioCombustible = () => {
    setInfoPrecioCombustible({});
  };

  /* ---------------------------- Guardar ---------------------------- */
  const handleAgregarPrecioCombustible = async (datos, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(postPrecioCombustible(datos)).unwrap();
      const { error, message } = respuesta;

      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }

      toast.success(message || "Precio registrado correctamente", OPCIONES_TOAST);
      if (typeof cerrarModal === "function") cerrarModal();
      await handleLoadListaPrecioCombustible(1);
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Error al registrar precio", OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  /* ---------------------------- Editar ---------------------------- */
  const handleEditarPrecioCombustible = async (datos, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(putPrecioCombustible(datos)).unwrap();
      const { error, message } = respuesta;

      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }

      toast.success(message || "Precio actualizado correctamente", OPCIONES_TOAST);
      if (typeof cerrarModal === "function") cerrarModal();
      await handleLoadListaPrecioCombustible(
        dataPrecioCombustible.paginacion?.pagina || 1
      );
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Error al actualizar precio", OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  /* ---------------------------- Eliminar ---------------------------- */
  const handleEliminarPrecioCombustible = async (id, cerrarModal) => {
    setLoadingAccion(true);
    try {
      const respuesta = await dispatch(deletePrecioCombustible(id)).unwrap();
      const { error, message } = respuesta;

      if (error) {
        toast.error(message, OPCIONES_TOAST);
        return;
      }

      toast.success(message || "Precio eliminado correctamente", OPCIONES_TOAST);
      if (typeof cerrarModal === "function") cerrarModal();
      await handleLoadListaPrecioCombustible(1);
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Error al eliminar precio", OPCIONES_TOAST);
    } finally {
      setLoadingAccion(false);
    }
  };

  return {
    loading,
    loadingAccion,
    dataPrecioCombustible,
    infoPrecioCombustible,
    catCiudades,
    catTiposCombustible,
    handleClearInfoPrecioCombustible,
    handleObtenerCatalogosPrecioCombustible,
    handleLoadListaPrecioCombustible,
    handleAgregarPrecioCombustible,
    handleEditarPrecioCombustible,
    handleEliminarPrecioCombustible,
  };
};