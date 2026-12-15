import { motion } from "framer-motion";
import { Pagination } from "@heroui/react";
import LoadingCadu from "../../../../components/LoadingCadu";

const MAPEO_ESTATUS = {
  BORRADOR: {
    label: "Borrador",
    clase: "bg-slate-100 text-slate-700 border-slate-300",
  },
  ENVIADA: {
    label: "Enviada",
    clase: "bg-blue-100 text-blue-700 border-blue-300",
  },
  AJUSTE: {
    label: "Ajuste Solicitado",
    clase: "bg-amber-100 text-amber-700 border-amber-300",
  },
  AJUSTE_SOLICITADO: {
    label: "Ajuste Solicitado",
    clase: "bg-amber-100 text-amber-700 border-amber-300",
  },
  APROBADA: {
    label: "Aprobada",
    clase: "bg-emerald-100 text-emerald-700 border-emerald-300",
  },
  APROBADA_PARCIAL: {
    label: "Aprobada Parcial",
    clase: "bg-teal-100 text-teal-700 border-teal-300",
  },
  RECHAZADA: {
    label: "Rechazada",
    clase: "bg-rose-100 text-rose-700 border-rose-300",
  },
};

const ListaSolicitudesSemanales = ({
  loading,
  dataSolicitudesSemanales,
  handleShowEditSolicitud,
  handleShowDeleteSolicitud,
  handleLoadListaSolicitudesSemanales,
  needle,
}) => {
  const { paginacion, solicitudesSemanales } = dataSolicitudesSemanales || {};

  const listaSolicitudes = Array.isArray(solicitudesSemanales)
    ? solicitudesSemanales
    : [];

  const totalPages = Math.ceil(
    (paginacion?.total || 0) / (paginacion?.limit || 10)
  );

  if (loading) {
    return (
      <div className="w-full py-4">
        <LoadingCadu
          titulo="Buscando las solicitudes semanales"
          subtitulo="Espere un momento mientras se cargan las solicitudes."
        />
      </div>
    );
  }

  if (!listaSolicitudes.length) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-200">
          <i className="fas fa-file-invoice-dollar text-2xl text-black/50" />
        </div>
        <h3 className="mb-1 text-lg font-bold text-slate-700">
          No se encontraron solicitudes.
        </h3>
        <p className="mb-2 text-sm font-semibold tracking-tight text-black/50">
          Crea una nueva solicitud semanal para empezar.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <section className="flex flex-col gap-3">
        {listaSolicitudes.map((solicitud, index) => {
          const estatusKey = (solicitud.estatus || "").toUpperCase();
          const estatusBadge =
            MAPEO_ESTATUS[estatusKey] || MAPEO_ESTATUS.ENVIADA;
          const idReg = solicitud.idMaqintSolicitud || solicitud.id;

          // Lectura de litros solicitados y monto autorizado en dinero
          const litros =
            solicitud.litrosSolicitados ?? solicitud.montoSolicitado ?? 0;
          const montoAut =
            solicitud.montoAutorizado ?? solicitud.litrosAutorizados;

          // Regla de permisos: Solo editable/eliminable en Borrador o Ajuste
          const esEditable =
            estatusKey === "BORRADOR" ||
            estatusKey === "AJUSTE" ||
            estatusKey === "AJUSTE_SOLICITADO";

          return (
            <motion.article
              key={idReg || index}
              initial={{ opacity: 0, y: 14 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  delay: index * 0.03,
                  duration: 0.35,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              className="flex flex-col justify-between gap-4 rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-row items-center gap-4">
                {/* TARJETA DE LITROS */}
                <div className="flex size-14 flex-none flex-col items-center justify-center rounded-2xl bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                  <span className="text-[10px] leading-none font-semibold">
                    LITROS
                  </span>
                  <span className="text-sm font-bold leading-none tracking-[-0.03em] mt-1">
                    {Number(litros).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    Lts
                  </span>
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[clamp(15px,2.4vw,18px)] font-semibold tracking-[-0.01em]">
                      {solicitud.desarrollo ||
                        `Desarrollo #${solicitud.fkCatDesarrollo}`}{" "}
                      —{" "}
                      {solicitud.tipoCombustible ||
                        `Combustible #${solicitud.fkCatTipoCombustible}`}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${estatusBadge.clase}`}
                    >
                      {estatusBadge.label}
                    </span>
                  </div>

                  <p className="line-clamp-1 text-xs text-[#5b616e]">
                    <span className="font-semibold text-black/70">
                      Justificación:{" "}
                    </span>
                    {solicitud.justificacion || "Sin justificación"}
                  </p>

                  {montoAut !== undefined && montoAut !== null && Number(montoAut) > 0 && (
                    <span className="font-['Geist_Mono',ui-monospace,monospace] text-[12px] text-emerald-700 font-semibold">
                      Monto autorizado: $
                      {Number(montoAut).toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  )}
                </div>
              </div>

              {/* ACCIONES DEL RESIDENTE SEGÚN ESTATUS */}
              <div className="flex flex-wrap items-center gap-2">
                {esEditable ? (
                  <>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleShowEditSolicitud(idReg)}
                      className="flex items-center gap-2 rounded-[13px] border border-[#15171c]/[0.08] bg-white/70 px-3.5 py-2 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
                    >
                      <i className="fas fa-edit" />
                      Editar
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleShowDeleteSolicitud(idReg)}
                      title="Eliminar solicitud"
                      className="flex items-center gap-2 rounded-[13px] bg-red-600/15 px-3.5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600/25"
                    >
                      <i className="fas fa-trash" />
                      Eliminar
                    </motion.button>
                  </>
                ) : (
                  <span className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 italic">
                    <i className="fas fa-lock mr-1.5 text-[10px]" />
                    En proceso de revisión
                  </span>
                )}
              </div>
            </motion.article>
          );
        })}
      </section>

      {paginacion?.total > paginacion?.limit && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center lg:justify-end mt-2"
        >
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-xl shadow-slate-200/50 p-4">
            <Pagination
              size="lg"
              showControls={true}
              boundaries={1}
              loop={true}
              isCompact={true}
              total={totalPages}
              page={paginacion?.pagina || 1}
              onChange={(e) => {
                handleLoadListaSolicitudesSemanales(e, needle);
              }}
              classNames={{
                item: "w-10 h-10 text-sm font-medium rounded-xl bg-white border-2 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all",
                cursor:
                  "w-10 h-10 text-sm font-medium rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30",
                prev: "w-10 h-10 rounded-xl bg-white border-2 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600",
                next: "w-10 h-10 rounded-xl bg-white border-2 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600",
              }}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ListaSolicitudesSemanales;
