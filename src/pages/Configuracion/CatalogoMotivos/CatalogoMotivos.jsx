import CrudTemplate from "../../../components/templates/CrudTemplate";
import MDAgregarMotivo from "./components/MDAgregarMotivo";
import ListaCatalogoMotivos from "./components/ListaCatalogoMotivos";
import MDEliminarEstatus from "./components/MDEliminarMotivo";
import { useDisclosure } from "@heroui/react";
import { useEffect, useMemo, useCallback } from "react";
import { useProcesosCatalogoMotivos } from "./hooks/useProcesosCatalogoMotivos";
import { useRef } from "react";

const CatalogoMotivo = () => {
  const needle = useRef(null);
  const { isOpen, onOpen, onOpenChange } = useDisclosure(false);
  const {
    isOpen: isOpenDelete,
    onOpen: onOpenDelente,
    onOpenChange: onOpenChangeDelete,
  } = useDisclosure(false);
  const {
    loading,
    dataCatalogoMotivo,
    infoCatalogoMotivo,
    handleClearInfoCatalogoMotivo,
    handleObtenerListaCatalogoMotivos,
    handleLoadListaCatalogoMotivos,
    handleGetCatalogoMotivo,
    handleAgregarCatalogoMotivo,
    handleEditarCatalogoMotivo,
    handleEliminarCatalogoMotivo,
  } = useProcesosCatalogoMotivos();

  const { paginacion } = dataCatalogoMotivo;

  const totalItems = useMemo(() => {
    return paginacion?.total || 0;
  }, [dataCatalogoMotivo]);

  const handleShowEditCatalogoMotivo = useCallback(
    async (id) => {
      if (!id) return;

      await handleGetCatalogoMotivo(id);

      onOpen();
    },
    [handleGetCatalogoMotivo]
  );

  const handleShowDeleteCatalogoMotivo = useCallback(
    async (id) => {
      if (!id) return;

      await handleGetCatalogoMotivo(id);

      onOpenDelente();
    },
    [handleGetCatalogoMotivo]
  );

  useEffect(() => {
    handleObtenerListaCatalogoMotivos();
  }, []);

  return (
    <>
      <CrudTemplate
        {...{
          attrButton: {
            handleClickButton: onOpen,
            texto: "Nuevo motivo",
          },
          totalItems: totalItems,
          limit: paginacion?.limit,
          handleSearch: (e) => {
            needle.current = e.target.value;
            handleLoadListaCatalogoMotivos(1, e.target.value);
          },
        }}
      >
        <ListaCatalogoMotivos
          {...{
            loading,
            dataCatalogoMotivo,
            handleShowEditCatalogoMotivo,
            handleShowDeleteCatalogoMotivo,
            handleLoadListaCatalogoMotivos,
            needle: needle.current,
          }}
        />
      </CrudTemplate>

      <MDAgregarMotivo
        {...{
          isOpen,
          onOpenChange,
          infoCatalogoMotivo,
          handleClearInfoCatalogoMotivo,
          handleAgregarCatalogoMotivo,
          handleEditarCatalogoMotivo,
          filters: {
            page: paginacion?.pagina || 1,
            needle: needle.current,
          },
        }}
      />

      <MDEliminarEstatus
        {...{
          isOpen: isOpenDelete,
          onOpenChange: onOpenChangeDelete,
          infoCatalogoMotivo,
          handleClearInfoCatalogoMotivo,
          handleEliminarCatalogoMotivo,
          filters: {
            page: paginacion?.pagina || 1,
            needle: needle.current,
          },
        }}
      />
    </>
  );
};

export default CatalogoMotivo;
