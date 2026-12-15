import { useEffect, useMemo, useCallback, useRef, useState } from "react";
import { useDisclosure } from "@heroui/react";
import { motion, AnimatePresence } from "framer-motion";
import ListaSolicitudesSemanales from "./components/ListaSolicitudesSemanales";
import MDAgregarSolicitud from "./components/MDAgregarSolicitud";
import MDRevisarSolicitud from "./components/MDRevisarSolicitud";
import MDEliminarSolicitud from "./components/MDEliminarSolicitud";
import { useProcesosSolicitudesSemanales } from "./hooks/useProcesosSolicitudesSemanales";

const ConfiguracionSolicitudesSemanales = () => {
  const needle = useRef("");
  const [changeView, setChangeView] = useState(false);

  const {
    isOpen: isOpenRevision,
    onOpen: onOpenRevision,
    onOpenChange: onOpenChangeRevision,
  } = useDisclosure(false);

  const {
    isOpen: isOpenDelete,
    onOpen: onOpenDelete,
    onOpenChange: onOpenChangeDelete,
  } = useDisclosure(false);

  const {
    loading,
    dataSolicitudesSemanales,
    infoSolicitudSemanal,
    catDesarrollos,
    catTiposCombustible,
    catPeriodos,
    catPreciosCombustible,
    handleClearInfoSolicitudSemanal,
    handleObtenerCatalogosSolicitudSemanal,
    handleObtenerListaSolicitudesSemanales,
    handleLoadListaSolicitudesSemanales,
    handleGetSolicitudSemanal,
    handleLoadSolicitudesPorPeriodo,
    handleAgregarSolicitudSemanal,
    handleEditarSolicitudSemanal,
    handleRevisarSolicitudSemanal,
    handleEliminarSolicitudSemanal,
  } = useProcesosSolicitudesSemanales();

  const { paginacion } = dataSolicitudesSemanales || {};

  const totalItems = useMemo(() => {
    return paginacion?.total || 0;
  }, [dataSolicitudesSemanales]);

  const handleShowEditSolicitud = useCallback(
    (id) => {
      if (!id) return;
      handleGetSolicitudSemanal(id);
      setChangeView(true);
    },
    [handleGetSolicitudSemanal]
  );

  const handleShowRevisarSolicitud = useCallback(
    (id) => {
      if (!id) return;
      handleGetSolicitudSemanal(id);
      onOpenRevision();
    },
    [handleGetSolicitudSemanal, onOpenRevision]
  );

  const handleShowDeleteSolicitud = useCallback(
    (id) => {
      if (!id) return;
      handleGetSolicitudSemanal(id);
      onOpenDelete();
    },
    [handleGetSolicitudSemanal, onOpenDelete]
  );

  useEffect(() => {
    handleObtenerListaSolicitudesSemanales();
    handleObtenerCatalogosSolicitudSemanal();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="p-0 h-screen overflow-hidden">
      {/* Fondo glass decorativo */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#eceef2]">
        <div className="absolute -left-[200px] -top-[240px] size-[680px] rounded-full bg-[oklch(0.84_0.09_258)] opacity-85 blur-[100px]" />
        <div className="absolute -right-[180px] top-20 size-[560px] rounded-full bg-[oklch(0.89_0.08_185)] opacity-80 blur-[100px]" />
        <div className="absolute -bottom-[320px] left-[28%] size-[620px] rounded-full bg-[oklch(0.9_0.07_70)] opacity-75 blur-[110px]" />
        <div className="absolute bottom-[10%] right-[18%] size-[380px] rounded-full bg-[oklch(0.88_0.07_320)] opacity-45 blur-[100px]" />
      </div>

      <div className="relative h-full overflow-y-auto overflow-x-clip px-2 pb-8 font-['Geist',system-ui,sans-serif] text-[#15171c] antialiased sm:px-0">
        <div className="relative z-[1] mx-auto max-w-[1200px] mt-4">
          <AnimatePresence mode="wait">
            {!changeView ? (
              <motion.div
                key="lista"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0, transition: { duration: 0.35, ease: "easeOut" } }}
                exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                className="flex flex-col gap-4"
              >
                <header className="sticky top-0 z-20 mt-2 flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-white/80 bg-white/55 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.08)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
                  <div className="flex min-w-0 flex-row items-center gap-3">
                    <div className="flex size-10 flex-none items-center justify-center rounded-[13px] bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                      <i className="fas fa-gas-pump" />
                    </div>
                    <div className="flex min-w-0 flex-col leading-tight">
                      <span className="truncate text-[clamp(14px,2.4vw,17px)] font-semibold">
                        Solicitudes semanales por litros
                      </span>
                      <span className="truncate text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                        {totalItems === 1
                          ? "1 solicitud registrada"
                          : `${totalItems} solicitudes en la lista`}
                      </span>
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      handleClearInfoSolicitudSemanal();
                      setChangeView(true);
                    }}
                    className="flex items-center gap-2 rounded-[15px] bg-[oklch(0.52_0.18_262)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#a1b8e5] hover:text-black/90"
                  >
                    <i className="fas fa-plus" />
                    Nueva solicitud
                  </motion.button>
                </header>

                <ListaSolicitudesSemanales
                  {...{
                    loading,
                    dataSolicitudesSemanales,
                    catPeriodos,
                    handleShowEditSolicitud,
                    handleShowRevisarSolicitud,
                    handleShowDeleteSolicitud,
                    handleLoadListaSolicitudesSemanales,
                    handleLoadSolicitudesPorPeriodo,
                    needle: needle.current,
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="formulario"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0, transition: { duration: 0.35, ease: "easeOut" } }}
                exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
              >
                <MDAgregarSolicitud
                  {...{
                    setChangeView,
                    infoSolicitudSemanal,
                    listaSolicitudes: dataSolicitudesSemanales?.solicitudesSemanales || [],
                    catDesarrollos,
                    catTiposCombustible,
                    catPeriodos,
                    catPreciosCombustible,
                    handleClearInfoSolicitudSemanal,
                    handleAgregarSolicitudSemanal,
                    handleEditarSolicitudSemanal,
                    filters: {
                      page: paginacion?.pagina || 1,
                      needle: needle.current,
                    },
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <MDRevisarSolicitud
        {...{
          isOpen: isOpenRevision,
          onOpenChange: onOpenChangeRevision,
          infoSolicitudSemanal,
          handleClearInfoSolicitudSemanal,
          handleRevisarSolicitudSemanal,
          filters: {
            page: paginacion?.pagina || 1,
            needle: needle.current,
          },
        }}
      />

      <MDEliminarSolicitud
        {...{
          isOpen: isOpenDelete,
          onOpenChange: onOpenChangeDelete,
          infoSolicitudSemanal,
          handleClearInfoSolicitudSemanal,
          handleEliminarSolicitudSemanal,
          filters: {
            page: paginacion?.pagina || 1,
            needle: needle.current,
          },
        }}
      />
    </div>
  );
};

export default ConfiguracionSolicitudesSemanales;