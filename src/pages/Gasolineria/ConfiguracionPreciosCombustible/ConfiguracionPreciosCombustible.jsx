import { useEffect, useState, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Pagination } from "@heroui/react";
import { DateTime } from "luxon";
import LoadingCadu from "../../../components/LoadingCadu";
import { useProcesosPreciosCombustible } from "./hooks/useProcesosPreciosCombustible";

const ZONA_HORARIA_PRECIOS = "America/Cancun";

const formatearFecha = (fechaIso) => {
  if (!fechaIso) return "—";
  return DateTime.fromISO(fechaIso)
    .setZone(ZONA_HORARIA_PRECIOS)
    .setLocale("es")
    .toFormat("dd LLL yyyy");
};

const obtenerPeriodoTexto = (precio) => {
  if (precio?.periodo) return precio.periodo;
  if (precio?.semana && precio?.anio) {
    return `Semana ${precio.semana}, ${precio.anio}`;
  }
  if (precio?.semana) return `Semana ${precio.semana}`;
  return "—";
};

const obtenerObraDesarrolloTexto = (precio) => {
  return (
    precio?.desarrollo ||
    precio?.nombreDesarrollo ||
    precio?.desc_desarrollo ||
    precio?.obra ||
    "—"
  );
};

const ConfiguracionPreciosCombustible = () => {
  const needle = useRef("");
  const [paginaActual, setPaginaActual] = useState(1);

  const {
    loading,
    dataPrecioCombustible,
    handleLoadListaPrecioCombustible,
  } = useProcesosPreciosCombustible();

  // Paginación oficial del equipo
  const { paginacion, preciosCombustible } = dataPrecioCombustible;

  const totalItems = useMemo(() => {
    return paginacion?.total || 0;
  }, [dataPrecioCombustible]);

  const totalPages = useMemo(() => {
    return Math.ceil((paginacion?.total || 0) / (paginacion?.limit || 10));
  }, [paginacion?.total, paginacion?.limit]);

  // Asegura arreglos limpios
  const listaPrecios = Array.isArray(preciosCombustible)
    ? preciosCombustible
    : [];

  useEffect(() => {
    handleLoadListaPrecioCombustible(1, needle.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="p-0 h-screen overflow-hidden">
      {/* Fondo glass */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#eceef2]">
        <div className="absolute -left-[200px] -top-[240px] size-[680px] rounded-full bg-[oklch(0.84_0.09_258)] opacity-85 blur-[100px]" />
        <div className="absolute -right-[180px] top-20 size-[560px] rounded-full bg-[oklch(0.89_0.08_185)] opacity-80 blur-[100px]" />
        <div className="absolute -bottom-[320px] left-[28%] size-[620px] rounded-full bg-[oklch(0.9_0.07_70)] opacity-75 blur-[110px]" />
        <div className="absolute bottom-[10%] right-[18%] size-[380px] rounded-full bg-[oklch(0.88_0.07_320)] opacity-45 blur-[100px]" />
      </div>

      <div className="relative h-full overflow-y-auto overflow-x-clip px-2 pb-8 font-['Geist',system-ui,sans-serif] text-[#15171c] antialiased sm:px-0">
        <div className="relative z-[1] mx-auto max-w-[1200px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }}
            className="flex flex-col gap-4"
          >
            {/* Encabezado */}
            <header className="sticky top-0 z-20 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[22px] border border-white/80 bg-white/55 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.08)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
              <div className="flex min-w-0 flex-row items-center gap-3">
                <div className="flex size-10 flex-none items-center justify-center rounded-[13px] bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                  <i className="fas fa-gas-pump" />
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[clamp(14px,2.4vw,17px)] font-semibold">
                    Configuración precios de combustible
                  </span>
                  <span className="truncate text-[clamp(10px,2.4vw,12px)] text-[#5b616e]">
                    {totalItems === 1
                      ? "1 precio en la lista"
                      : `${totalItems} precios en la lista`}
                  </span>
                </div>
              </div>
            </header>

            {/* Lista */}
            {loading ? (
              <div className="w-full py-4">
                <LoadingCadu
                  titulo="Buscando los precios de combustible"
                  subtitulo="Espere un momento mientras se cargan los precios."
                />
              </div>
            ) : !listaPrecios.length ? (
              <div className="flex flex-col items-center justify-center px-4 py-16">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-200">
                  <i className="fas fa-gas-pump text-2xl text-black/50" />
                </div>
                <h3 className="mb-1 text-lg font-bold text-slate-700">
                  No se encontraron precios.
                </h3>
                <p className="mb-2 text-sm font-semibold tracking-tight text-black/50">
                  Los precios se registran desde Surtido Diario.
                </p>
              </div>
            ) : (
              <section className="flex flex-col gap-3">
                {listaPrecios.map((precio, indicePrecio) => (
                  <motion.article
                    key={
                      precio.idMaqintCatPreciosCombustible ||
                      precio.id ||
                      indicePrecio
                    }
                    initial={{ opacity: 0, y: 14 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: indicePrecio * 0.03,
                        duration: 0.35,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    }}
                    className="flex flex-col justify-between gap-4 rounded-[26px] border border-white/80 bg-white/[0.52] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px] backdrop-saturate-[1.8] sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-row items-center gap-4">
                      <div className="flex size-14 flex-none flex-col items-center justify-center rounded-2xl bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]">
                        <span className="text-[10px] leading-none">PRECIO</span>
                        <span className="text-sm font-bold leading-none tracking-[-0.03em] mt-1">
                          ${Number(precio.precioLitro || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[clamp(15px,2.4vw,18px)] font-semibold tracking-[-0.01em]">
                            {precio.ciudad || precio.desc_ciudad || "Ciudad"} —{" "}
                            {precio.tipoCombustible ||
                              precio.nombre ||
                              "Combustible"}
                          </span>
                          <span className="rounded-full bg-[oklch(0.95_0.045_155)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.38_0.1_155)]">
                            Vigente desde {formatearFecha(precio.vigenteDesde)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-[#5b616e]">
                          <span>
                            <strong>Período:</strong> {obtenerPeriodoTexto(precio)}
                          </span>
                          <span>
                            <strong>Obra / Desarrollo:</strong>{" "}
                            {obtenerObraDesarrolloTexto(precio)}
                          </span>
                        </div>
                        <span className="font-['Geist_Mono',ui-monospace,monospace] text-[12px] text-[oklch(0.45_0.18_262)]">
                          Precio por litro: ${Number(precio.precioLitro || 0).toFixed(4)} MXN
                        </span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </section>
            )}

            {/* Paginación exacta de tu equipo */}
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
                    page={paginacion?.pagina || paginaActual}
                    onChange={(e) => {
                      setPaginaActual(e);
                      handleLoadListaPrecioCombustible(e, needle.current);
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
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ConfiguracionPreciosCombustible;