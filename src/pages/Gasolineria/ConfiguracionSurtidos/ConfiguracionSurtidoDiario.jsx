import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useDisclosure } from "@heroui/react";
import toast from "react-hot-toast";
import LoadingCadu from "../../../components/LoadingCadu";
import MDCancelarSurtido from "./components/MDCancelarSurtido";
import { useProcesosSurtidos } from "./hooks/useProcesosSurtidos";

const OPCIONES_TOAST_ERROR = { position: "top-right", duration: 4000 };

const FORMULARIO_SURTIDO_VACIO = {
  canal: "OBRA",
  fkIdmaqintCatActivo: "",
  fkCatTipoCombustible: "",
  fkIdTarjetaSivale: "",
  folioVale: "",
  litros: "",
  importe: "",
  precioLitro: "",
  lecturaAnterior: "",
  lecturaMedidor: "",
  operadorNombre: "",
};

const formatearMoneda = (valor, decimales = 0) =>
  `$${Number(valor || 0).toLocaleString("es-MX", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })}`;

const formatearNumero = (valor, decimales = 1) =>
  Number(valor || 0).toLocaleString("es-MX", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });

const hoyIsoLocal = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const extraerFechaIso = (fechaRaw) => {
  if (!fechaRaw) return "";
  return String(fechaRaw).split("T")[0].split(" ")[0];
};

const extraerHoraCorta = (fechaRaw) => {
  if (!fechaRaw) return "—";
  const str = String(fechaRaw);
  const parteHora = str.includes("T") ? str.split("T")[1] : str.split(" ")[1];
  if (!parteHora) return "—";
  return parteHora.slice(0, 5);
};

const formatearEtiquetaDiaPill = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const fecha = new Date(y, m - 1, d);
  const dias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  return `${dias[fecha.getDay()]} ${d}`;
};

const formatearFechaLarga = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const fecha = new Date(y, m - 1, d);
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  const meses = [
    "ene", "feb", "mar", "abr", "may", "jun",
    "jul", "ago", "sep", "oct", "nov", "dic",
  ];
  return `${dias[fecha.getDay()]} ${d} ${meses[m - 1] || ""}`;
};

const SurtidoDiario = () => {
  const [periodoSeleccionadoId, setPeriodoSeleccionadoId] = useState("");
  const [desarrolloSeleccionadoId, setDesarrolloSeleccionadoId] = useState("");
  const [fechaSeleccionada, setFechaSeleccionada] = useState(hoyIsoLocal());
  const [busquedaActivo, setBusquedaActivo] = useState("");
  const [dropdownActivoAbierto, setDropdownActivoAbierto] = useState(false);
  const [surtidoACancelar, setSurtidoACancelar] = useState(null);

  const [formulario, setFormulario] = useState(FORMULARIO_SURTIDO_VACIO);

  const {
    isOpen: isOpenCancelar,
    onOpen: onOpenCancelar,
    onOpenChange: onOpenChangeCancelar,
  } = useDisclosure();

  const {
    loadingLista,
    loadingAccion,
    catPeriodos,
    catDesarrollos,
    catTiposCombustible,
    catPrecios,
    catActivos,
    listaBolsas,
    listaSurtidos,
    tarjetasConDisponible,
    handleCargarCatalogosBase,
    handleCargarDatosPeriodo,
    handleRegistrarSurtido,
    handleCancelarSurtido,
  } = useProcesosSurtidos();

  useEffect(() => {
    handleCargarCatalogosBase();
  }, [handleCargarCatalogosBase]);

  // Autoseleccionar período ABIERTO
  useEffect(() => {
    if (!catPeriodos.length || periodoSeleccionadoId) return;
    const abierto =
      catPeriodos.find(
        (p) => String(p.estatus || "").toUpperCase() === "ABIERTO"
      ) || catPeriodos[0];
    const id = abierto?.idMaqintPeriodo || abierto?.id;
    if (id) setPeriodoSeleccionadoId(String(id));
  }, [catPeriodos, periodoSeleccionadoId]);

  // Autoseleccionar primer desarrollo disponible
  useEffect(() => {
    if (!catDesarrollos.length || desarrolloSeleccionadoId) return;
    const primero = catDesarrollos[0];
    const id = primero?.idCatDesarrollo || primero?.id;
    if (id) setDesarrolloSeleccionadoId(String(id));
  }, [catDesarrollos, desarrolloSeleccionadoId]);

  useEffect(() => {
    if (!periodoSeleccionadoId) return;
    handleCargarDatosPeriodo(periodoSeleccionadoId);
  }, [periodoSeleccionadoId, handleCargarDatosPeriodo]);

  const periodoActual = useMemo(
    () =>
      catPeriodos.find(
        (p) => String(p.idMaqintPeriodo || p.id) === String(periodoSeleccionadoId)
      ) || null,
    [catPeriodos, periodoSeleccionadoId]
  );

  const desarrolloActual = useMemo(
    () =>
      catDesarrollos.find(
        (d) =>
          String(d.idCatDesarrollo || d.id) === String(desarrolloSeleccionadoId)
      ) || null,
    [catDesarrollos, desarrolloSeleccionadoId]
  );

  // Generar los 7 días del período (si tiene fechaInicio) o los 7 días alrededor de la fecha seleccionada
  const diasDelPeriodo = useMemo(() => {
    const inicioRaw =
      periodoActual?.fechaInicio || periodoActual?.fecha_inicio || null;
    const baseIso = inicioRaw ? extraerFechaIso(inicioRaw) : hoyIsoLocal();
    const [y, m, d] = baseIso.split("-").map(Number);
    const fechaBase = new Date(y, m - 1, d);

    return Array.from({ length: 7 }, (_, idx) => {
      const f = new Date(fechaBase);
      f.setDate(fechaBase.getDate() + idx);
      const yy = f.getFullYear();
      const mm = String(f.getMonth() + 1).padStart(2, "0");
      const dd = String(f.getDate()).padStart(2, "0");
      const iso = `${yy}-${mm}-${dd}`;
      return {
        iso,
        etiqueta: formatearEtiquetaDiaPill(iso),
      };
    });
  }, [periodoActual]);

  // Ajustar fecha seleccionada si el período cambia y la fecha actual no pertenece a esa semana
  useEffect(() => {
    if (!diasDelPeriodo.length) return;
    const hoy = hoyIsoLocal();
    if (diasDelPeriodo.some((d) => d.iso === hoy)) {
      setFechaSeleccionada(hoy);
    } else if (!diasDelPeriodo.some((d) => d.iso === fechaSeleccionada)) {
      setFechaSeleccionada(diasDelPeriodo[0].iso);
    }
  }, [diasDelPeriodo]);

  // Actualizar lectura anterior automáticamente al seleccionar un activo
  const handleSeleccionarActivo = (activoObj) => {
    const idActivoStr = String(
      activoObj?.idMaqintCatActivo || activoObj?.id_maqint_cat_activo || activoObj?.id || ""
    );

    const surtidosActivo = listaSurtidos
      .filter(
        (s) =>
          String(s.fkIdmaqintCatActivo) === idActivoStr &&
          String(s.estatus || "").toUpperCase() === "APLICADO"
      )
      .sort((a, b) => Number(b.idSurtido || 0) - Number(a.idSurtido || 0));

    const ultimaLectura = surtidosActivo[0]?.lecturaMedidor ?? 0;

    const etiqueta = `${activoObj.codigoFracttal ? `[${activoObj.codigoFracttal}] ` : ""}${activoObj.nombre || ""}${activoObj.placa ? ` (${activoObj.placa})` : ""}`;

    setBusquedaActivo(etiqueta);
    setDropdownActivoAbierto(false);
    setFormulario((prev) => ({
      ...prev,
      fkIdmaqintCatActivo: idActivoStr,
      lecturaAnterior: String(ultimaLectura),
    }));
  };

  // Filtrar activos por texto de búsqueda
  const activosFiltrados = useMemo(() => {
    const q = busquedaActivo.trim().toLowerCase();
    if (!q) return catActivos;
    return catActivos.filter(
      (a) =>
        String(a.nombre || "").toLowerCase().includes(q) ||
        String(a.codigoFracttal || a.codigo_fracttal || "").toLowerCase().includes(q) ||
        String(a.placa || "").toLowerCase().includes(q)
    );
  }, [catActivos, busquedaActivo]);

  // Bolsa activa para el desarrollo y combustible seleccionados
  const bolsaActiva = useMemo(() => {
    if (!desarrolloSeleccionadoId) return null;
    return (
      listaBolsas.find(
        (b) =>
          String(b.fkCatDesarrollo) === String(desarrolloSeleccionadoId) &&
          (!formulario.fkCatTipoCombustible ||
            String(b.fkCatTipoCombustible) ===
              String(formulario.fkCatTipoCombustible))
      ) ||
      listaBolsas.find(
        (b) => String(b.fkCatDesarrollo) === String(desarrolloSeleccionadoId)
      ) ||
      null
    );
  }, [listaBolsas, desarrolloSeleccionadoId, formulario.fkCatTipoCombustible]);

  const saldoBolsaDisponible = useMemo(() => {
    if (!bolsaActiva) return 0;
    if (
      bolsaActiva.saldoDisponible !== undefined &&
      bolsaActiva.saldoDisponible !== null
    ) {
      return Number(bolsaActiva.saldoDisponible);
    }
    return Math.max(
      0,
      Number(bolsaActiva.montoAsignado ?? 0) +
        Number(bolsaActiva.montoAmpliado ?? 0) -
        Number(bolsaActiva.montoConsumido ?? 0)
    );
  }, [bolsaActiva]);

  // Surtidos filtrados por desarrollo y fecha seleccionada
  const surtidosDelDia = useMemo(() => {
    return listaSurtidos.filter((s) => {
      const coincideDev =
        !desarrolloSeleccionadoId ||
        String(s.fkCatDesarrollo) === String(desarrolloSeleccionadoId);
      const coincideDia =
        !fechaSeleccionada ||
        extraerFechaIso(s.fechaCarga) === fechaSeleccionada;
      return coincideDev && coincideDia;
    });
  }, [listaSurtidos, desarrolloSeleccionadoId, fechaSeleccionada]);

  // KPIs del día
  const kpisDia = useMemo(() => {
    const aplicados = surtidosDelDia.filter(
      (s) => String(s.estatus || "").toUpperCase() === "APLICADO"
    );
    const conteoSivale = aplicados.filter(
      (s) => String(s.canal || "").toUpperCase() === "SIVALE"
    ).length;

    let totalLitros = 0;
    let totalImporte = 0;
    const desglosePorCombustible = {};

    aplicados.forEach((s) => {
      const l = Number(s.litros || 0);
      const imp = Number(s.importe || 0);
      totalLitros += l;
      totalImporte += imp;

      const combObj = catTiposCombustible.find(
        (c) =>
          String(
            c.idMaqintCatTipoCombustible || c.idCatTipoCombustible || c.id
          ) === String(s.fkCatTipoCombustible)
      );
      const nombreComb = combObj?.nombre || combObj?.tipoCombustible || "Comb.";
      desglosePorCombustible[nombreComb] =
        (desglosePorCombustible[nombreComb] || 0) + l;
    });

    const textoDesglose = Object.entries(desglosePorCombustible)
      .map(([k, v]) => `${k} ${formatearNumero(v, 0)}`)
      .join(" · ");

    const cancelados = surtidosDelDia.filter(
      (s) => String(s.estatus || "").toUpperCase() === "CANCELADO"
    );

    return {
      totalSurtidos: aplicados.length,
      conteoSivale,
      totalLitros,
      totalImporte,
      textoDesglose: textoDesglose || "Sin consumos en el día",
      cancelados,
    };
  }, [surtidosDelDia, catTiposCombustible]);

  // Cálculos en tiempo real: el usuario ingresa Litros e Importe ($), y se calcula Precio / L
  const litrosNum = Number(formulario.litros || 0);
  const importeNum = Number(formulario.importe || 0);
  const precioCalculado =
    litrosNum > 0 && importeNum > 0 ? importeNum / litrosNum : 0;

  const lecturaAnteriorNum = Number(formulario.lecturaAnterior || 0);
  const lecturaActualNum = Number(formulario.lecturaMedidor || 0);
  const lecturaActualInvalidaConAnterior =
    formulario.lecturaMedidor !== "" &&
    lecturaAnteriorNum > 0 &&
    lecturaActualNum <= lecturaAnteriorNum;
  const usoMedidorCalculado =
    formulario.lecturaMedidor !== "" && lecturaActualNum >= lecturaAnteriorNum
      ? lecturaActualNum - lecturaAnteriorNum
      : 0;

  /* ---------------------------- Handlers ---------------------------- */
  const handleCambiarCampo = (campo, valor) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
      ...(campo === "fkCatTipoCombustible"
        ? { litros: "", importe: "", precioLitro: "" }
        : {}),
    }));
  };

  const handleSubmitSurtido = () => {
    const esObra = formulario.canal === "OBRA";

    if (!periodoSeleccionadoId || !desarrolloSeleccionadoId) {
      toast.error("Selecciona un período y un desarrollo.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formulario.fkIdmaqintCatActivo) {
      toast.error("Selecciona el activo o vehículo.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formulario.fkCatTipoCombustible) {
      toast.error("Selecciona el tipo de combustible.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (esObra && !formulario.folioVale.trim()) {
      toast.error("Ingresa el folio del vale de obra.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (esObra && !bolsaActiva) {
      toast.error(
        "Este desarrollo no tiene bolsa de saldo asignada en el período.",
        OPCIONES_TOAST_ERROR
      );
      return;
    }
    if (!esObra && !formulario.fkIdTarjetaSivale) {
      toast.error("Selecciona la tarjeta Sí Vale utilizada.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (litrosNum <= 0 || importeNum <= 0 || precioCalculado <= 0) {
      toast.error("Ingresa litros e importe ($) válidos.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (
      formulario.lecturaMedidor === "" ||
      lecturaActualNum < lecturaAnteriorNum ||
      lecturaActualInvalidaConAnterior
    ) {
      toast.error(
        lecturaAnteriorNum > 0
          ? "La lectura actual debe ser mayor a la lectura anterior."
          : "La lectura actual debe ser mayor o igual a la lectura anterior.",
        OPCIONES_TOAST_ERROR
      );
      return;
    }
    if (!formulario.operadorNombre.trim()) {
      toast.error("Ingresa el nombre del operador que recibe.", OPCIONES_TOAST_ERROR);
      return;
    }

    const ahora = new Date();
    const horaActual = `${String(ahora.getHours()).padStart(2, "0")}:${String(
      ahora.getMinutes()
    ).padStart(2, "0")}:00`;

    const idCiudadDev =
      desarrolloActual?.fkIdCiudad ||
      desarrolloActual?.fk_id_ciudad ||
      desarrolloActual?.idCiudad;

    const precioLitroEnviar = Number(precioCalculado.toFixed(4));

    handleRegistrarSurtido(
      {
        canal: formulario.canal,
        idPeriodo: Number(periodoSeleccionadoId),
        idSaldo: esObra
          ? Number(
              bolsaActiva?.idMaqintSaldo ||
                bolsaActiva?.id_maqint_saldo ||
                bolsaActiva?.id
            )
          : null,
        fkIdmaqintCatActivo: Number(formulario.fkIdmaqintCatActivo),
        fkCatDesarrollo: Number(desarrolloSeleccionadoId),
        fkCatTipoCombustible: Number(formulario.fkCatTipoCombustible),
        fkIdTarjetaSivale: !esObra
          ? Number(formulario.fkIdTarjetaSivale)
          : null,
        folioVale: esObra ? formulario.folioVale.trim() : null,
        fechaCarga: `${fechaSeleccionada} ${horaActual}`,
        litros: litrosNum,
        precioLitro: precioLitroEnviar,
        lecturaAnterior: lecturaAnteriorNum,
        lecturaMedidor: lecturaActualNum,
        operadorNombre: formulario.operadorNombre.trim(),
      },
      periodoSeleccionadoId,
      () => {
        setFormulario((prev) => ({
          ...prev,
          fkCatTipoCombustible: "",
          folioVale: "",
          litros: "",
          importe: "",
          precioLitro: "",
          lecturaAnterior: String(lecturaActualNum),
          lecturaMedidor: "",
          operadorNombre: "",
        }));
      },
      idCiudadDev
    );
  };

  const handleExportarCsvDia = () => {
    if (!surtidosDelDia.length) {
      toast.error("No hay movimientos en este día para exportar.", OPCIONES_TOAST_ERROR);
      return;
    }
    const encabezados = [
      "Hora",
      "Canal",
      "Folio",
      "Activo",
      "Litros",
      "Precio/L",
      "Importe",
      "Lectura Anterior",
      "Lectura Actual",
      "Recibe",
      "Estatus",
    ];
    const filas = surtidosDelDia.map((s) => [
      extraerHoraCorta(s.fechaCarga),
      s.canal,
      s.folioVale || "—",
      `"${String(s.activoNombre || "").replace(/"/g, '""')}"`,
      Number(s.litros || 0).toFixed(2),
      Number(s.precioLitro || 0).toFixed(4),
      Number(s.importe || 0).toFixed(2),
      Number(s.lecturaAnterior || 0).toFixed(1),
      Number(s.lecturaMedidor || 0).toFixed(1),
      `"${String(s.operadorNombre || "").replace(/"/g, '""')}"`,
      s.estatus,
    ]);

    const csv = [encabezados.join(","), ...filas.map((f) => f.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `surtido_diario_${fechaSeleccionada}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const estPeriodo = String(periodoActual?.estatus || "").toUpperCase();
  const claseBadgePeriodo =
    estPeriodo === "CERRADO"
      ? "bg-[#15171c]/[0.08] text-[#3d424c]"
      : estPeriodo === "PROGRAMACION" || estPeriodo === "PROGRAMADA"
        ? "bg-amber-100/80 text-amber-800"
        : "bg-[oklch(0.95_0.045_155)] text-[oklch(0.38_0.1_155)]";

  return (
    <div className="p-0 h-[calc(100vh-56px)] overflow-hidden">
      {/* Fondo glass */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#eceef2]">
        <div className="absolute -left-[200px] -top-[240px] size-[680px] rounded-full bg-[oklch(0.84_0.09_258)] opacity-85 blur-[100px]" />
        <div className="absolute -right-[180px] top-20 size-[560px] rounded-full bg-[oklch(0.89_0.08_185)] opacity-80 blur-[100px]" />
        <div className="absolute -bottom-[320px] left-[28%] size-[620px] rounded-full bg-[oklch(0.9_0.07_70)] opacity-75 blur-[110px]" />
        <div className="absolute bottom-[10%] right-[18%] size-[380px] rounded-full bg-[oklch(0.88_0.07_320)] opacity-45 blur-[100px]" />
      </div>

      <div className="relative h-full overflow-y-auto lg:overflow-hidden px-2 py-1.5 font-['Geist',system-ui,sans-serif] text-[#15171c] antialiased sm:px-0">
        <div className="relative z-[1] mx-auto flex h-full max-w-[1440px] flex-col">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }}
            className="flex h-full flex-col gap-2"
          >
            {/* Header sticky glass */}
            <header className="flex-none flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-white/80 bg-white/55 px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.08)] backdrop-blur-[30px] backdrop-saturate-[1.8]">
              <div className="flex min-w-0 flex-col leading-tight">
                <h1 className="text-[clamp(16px,2vw,18px)] font-bold tracking-[-0.02em] text-[#15171c]">
                  Surtido diario
                </h1>
                <span className="truncate text-[11px] text-[#5b616e]">
                  Bitácora del almacenista · {formatearFechaLarga(fechaSeleccionada)} ·{" "}
                  {desarrolloActual?.desarrollo ||
                    desarrolloActual?.nombre ||
                    "Selecciona desarrollo"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Selector Desarrollo */}
                <div className="flex items-center gap-2 rounded-[13px] border border-[#15171c]/[0.08] bg-white/75 px-2.5 py-1.5">
                  <i className="fas fa-building text-xs text-[oklch(0.45_0.18_262)]" />
                  <select
                    value={desarrolloSeleccionadoId}
                    onChange={(e) => {
                      setDesarrolloSeleccionadoId(e.target.value);
                      setFormulario((prev) => ({
                        ...prev,
                        litros: "",
                        importe: "",
                        precioLitro: "",
                      }));
                    }}
                    className="bg-transparent text-xs font-semibold text-[#15171c] outline-none cursor-pointer"
                  >
                    <option value="">Todos los desarrollos</option>
                    {catDesarrollos.map((d) => {
                      const id = d.idCatDesarrollo || d.id;
                      return (
                        <option key={id} value={id}>
                          {d.desarrollo || d.nombre}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Selector Período */}
                <div className="flex items-center gap-2 rounded-[13px] border border-[#15171c]/[0.08] bg-white/75 px-2.5 py-1.5">
                  <i className="far fa-calendar text-xs text-[oklch(0.45_0.18_262)]" />
                  <select
                    value={periodoSeleccionadoId}
                    onChange={(e) => setPeriodoSeleccionadoId(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-[#15171c] outline-none cursor-pointer"
                  >
                    <option value="">Período</option>
                    {catPeriodos.map((p) => {
                      const id = p.idMaqintPeriodo || p.id;
                      return (
                        <option key={id} value={id}>
                          Semana {p.semana}, {p.anio}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Badge Estatus del Período */}
                {periodoActual && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold ${claseBadgePeriodo}`}
                  >
                    <i className="fas fa-gas-pump text-[10px]" />
                    {periodoActual.estatus}
                  </span>
                )}

                {/* Botón Exportar día */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={handleExportarCsvDia}
                  className="flex items-center gap-1.5 rounded-[13px] border border-[#15171c]/[0.08] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#15171c] shadow-sm transition-colors hover:bg-white"
                >
                  <i className="far fa-file-alt text-[#5b616e]" />
                  <span>Exportar día</span>
                </motion.button>
              </div>
            </header>

            {/* Fila de 4 KPI Cards */}
            <div className="flex-none grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {/* Card 1: Surtidos hoy */}
              <div className="flex items-center gap-3 rounded-[18px] border border-white/80 bg-white/[0.62] px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(24,32,60,0.05)] backdrop-blur-[24px]">
                <div className="flex size-8 flex-none items-center justify-center rounded-xl bg-[oklch(0.92_0.05_262)] text-xs text-[oklch(0.45_0.18_262)]">
                  <i className="fas fa-gas-pump" />
                </div>
                <div className="leading-tight">
                  <span className="block text-[10px] font-medium text-[#6d7485]">
                    Surtidos hoy
                  </span>
                  <span className="block text-lg font-bold tracking-[-0.03em] text-[#15171c]">
                    {kpisDia.totalSurtidos}
                  </span>
                  <span className="block text-[10px] text-[#6d7485]">
                    {kpisDia.conteoSivale} canal Sí Vale
                  </span>
                </div>
              </div>

              {/* Card 2: Litros */}
              <div className="flex items-center gap-3 rounded-[18px] border border-white/80 bg-white/[0.62] px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(24,32,60,0.05)] backdrop-blur-[24px]">
                <div className="flex size-8 flex-none items-center justify-center rounded-xl bg-[oklch(0.93_0.05_175)] text-xs text-[oklch(0.42_0.12_175)]">
                  <i className="fas fa-tint" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-medium text-[#6d7485]">
                    Litros
                  </span>
                  <span className="block text-lg font-bold tracking-[-0.03em] text-[#15171c]">
                    {formatearNumero(kpisDia.totalLitros, 1)}
                  </span>
                  <span className="block truncate text-[10px] text-[#6d7485]">
                    {kpisDia.textoDesglose}
                  </span>
                </div>
              </div>

              {/* Card 3: Importe */}
              <div className="flex items-center gap-3 rounded-[18px] border border-white/80 bg-white/[0.62] px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(24,32,60,0.05)] backdrop-blur-[24px]">
                <div className="flex size-8 flex-none items-center justify-center rounded-xl bg-amber-100/90 text-xs text-amber-700">
                  <i className="fas fa-dollar-sign" />
                </div>
                <div className="leading-tight">
                  <span className="block text-[10px] font-medium text-[#6d7485]">
                    Importe
                  </span>
                  <span className="block text-lg font-bold tracking-[-0.03em] text-[#15171c]">
                    {formatearMoneda(kpisDia.totalImporte, 0)}
                  </span>
                  <span className="block text-[10px] text-[#6d7485]">
                    calculado litros × precio
                  </span>
                </div>
              </div>

              {/* Card 4: Saldo bolsa */}
              <div className="flex items-center gap-3 rounded-[18px] border border-white/80 bg-white/[0.62] px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(24,32,60,0.05)] backdrop-blur-[24px]">
                <div className="flex size-8 flex-none items-center justify-center rounded-xl bg-[oklch(0.95_0.045_155)] text-xs text-[oklch(0.38_0.1_155)]">
                  <i className="fas fa-wallet" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-medium text-[#6d7485]">
                    Saldo bolsa
                  </span>
                  <span className="block text-lg font-bold tracking-[-0.03em] text-[#15171c]">
                    {formatearMoneda(saldoBolsaDisponible, 0)}
                  </span>
                  <span className="block truncate text-[10px] text-[#6d7485]">
                    {desarrolloActual?.desarrollo || "Desarrollo"} ·{" "}
                    {catTiposCombustible.find(
                      (c) =>
                        String(
                          c.idMaqintCatTipoCombustible ||
                            c.idCatTipoCombustible ||
                            c.id
                        ) === String(formulario.fkCatTipoCombustible)
                    )?.nombre || "Combustible"}
                  </span>
                </div>
              </div>
            </div>

            {/* Grid Principal: Bitácora del día (8 cols) + Nuevo surtido (4 cols) */}
            <div className="min-h-0 flex-1 grid grid-cols-1 gap-2.5 lg:grid-cols-12 items-stretch">
              {/* COLUMNA IZQUIERDA (8 cols): Bitácora del día */}
              <section className="lg:col-span-8 flex min-h-0 flex-col rounded-[22px] border border-white/80 bg-white/[0.62] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px]">
                <div className="mb-2 flex-none flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#15171c]">
                    <i className="fas fa-list-ul text-[oklch(0.45_0.18_262)]" />
                    <span>Bitácora del día</span>
                  </div>

                  {/* Pills de días de la semana */}
                  <div className="flex flex-wrap items-center gap-1">
                    {diasDelPeriodo.map((dia) => {
                      const activo = dia.iso === fechaSeleccionada;
                      return (
                        <button
                          key={dia.iso}
                          type="button"
                          onClick={() => setFechaSeleccionada(dia.iso)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                            activo
                              ? "bg-[oklch(0.9_0.06_262)] text-[oklch(0.36_0.12_262)]"
                              : "bg-white/70 text-[#5b616e] hover:bg-white hover:text-[#15171c]"
                          }`}
                        >
                          {dia.etiqueta}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {loadingLista ? (
                  <div className="flex flex-1 items-center justify-center">
                    <LoadingCadu
                      titulo="Cargando bitácora"
                      subtitulo="Consultando surtidos registrados del día."
                    />
                  </div>
                ) : !surtidosDelDia.length ? (
                  <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <div className="mb-2.5 flex size-12 items-center justify-center rounded-full bg-white/80 text-[#6d7485]">
                      <i className="fas fa-gas-pump text-base" />
                    </div>
                    <h3 className="text-xs font-bold text-[#15171c]">
                      Sin surtidos registrados este día
                    </h3>
                    <p className="mt-1 text-[11px] text-[#6d7485]">
                      Captura el primer vale o carga Sí Vale usando el formulario lateral.
                    </p>
                  </div>
                ) : (
                  <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[11px]">
                        <thead>
                          <tr className="border-b border-[#15171c]/[0.08] text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            <th className="pb-1.5 pr-1.5">Hora</th>
                            <th className="pb-1.5 px-1.5">Canal</th>
                            <th className="pb-1.5 px-1.5">Folio</th>
                            <th className="pb-1.5 px-1.5">Activo</th>
                            <th className="pb-1.5 px-1.5">Comb.</th>
                            <th className="pb-1.5 px-1.5 text-right">Litros</th>
                            <th className="pb-1.5 px-1.5 text-right">Importe</th>
                            <th className="pb-1.5 px-1.5">Recibe</th>
                            <th className="pb-1.5 pl-1.5 text-right">Estatus</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#15171c]/[0.06]">
                          {surtidosDelDia.map((s) => {
                            const esCancelado =
                              String(s.estatus || "").toUpperCase() === "CANCELADO";
                            const esObra =
                              String(s.canal || "").toUpperCase() === "OBRA";

                            const combObj = catTiposCombustible.find(
                              (c) =>
                                String(
                                  c.idMaqintCatTipoCombustible ||
                                    c.idCatTipoCombustible ||
                                    c.id
                                ) === String(s.fkCatTipoCombustible)
                            );
                            const nombreComb =
                              combObj?.nombre || combObj?.tipoCombustible || "Diésel";
                            const esDiesel = nombreComb
                              .toLowerCase()
                              .includes("di");
                            const esPremium = nombreComb
                              .toLowerCase()
                              .includes("premium");

                            return (
                              <tr
                                key={s.idSurtido}
                                className="transition-colors hover:bg-white/60"
                              >
                                <td className="py-1.5 pr-1.5 font-['Geist_Mono',ui-monospace,monospace] text-[#5b616e] whitespace-nowrap">
                                  {extraerHoraCorta(s.fechaCarga)}
                                </td>
                                <td className="py-1.5 px-1.5 whitespace-nowrap">
                                  {esObra ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[oklch(0.92_0.05_262)] px-2 py-0.5 text-[10px] font-bold text-[oklch(0.36_0.12_262)]">
                                      <i className="fas fa-building text-[8px]" />
                                      OBRA
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                                      <i className="far fa-credit-card text-[8px]" />
                                      SÍ VALE
                                    </span>
                                  )}
                                </td>
                                <td className="py-1.5 px-1.5 font-['Geist_Mono',ui-monospace,monospace] font-bold text-[#15171c] whitespace-nowrap">
                                  {s.folioVale || "—"}
                                </td>
                                <td
                                  title={s.activoNombre}
                                  className="max-w-[140px] truncate py-1.5 px-1.5 font-medium text-[#15171c]"
                                >
                                  {s.activoNombre || `Activo #${s.fkIdmaqintCatActivo}`}
                                </td>
                                <td className="py-1.5 px-1.5 whitespace-nowrap text-[#3d424c]">
                                  <span className="inline-flex items-center gap-1">
                                    <span
                                      className={`size-2 rounded-full ${
                                        esPremium
                                          ? "bg-red-500"
                                          : esDiesel
                                            ? "bg-blue-600"
                                            : "bg-emerald-500"
                                      }`}
                                    />
                                    {nombreComb}
                                  </span>
                                </td>
                                <td className="py-1.5 px-1.5 text-right font-['Geist_Mono',ui-monospace,monospace] font-semibold text-[#15171c] whitespace-nowrap">
                                  {esCancelado
                                    ? "—"
                                    : formatearNumero(s.litros, 1)}
                                </td>
                                <td className="py-1.5 px-1.5 text-right font-bold text-[#15171c] whitespace-nowrap">
                                  {esCancelado
                                    ? "—"
                                    : formatearMoneda(s.importe, 0)}
                                </td>
                                <td
                                  title={s.operadorNombre || ""}
                                  className="max-w-[110px] truncate py-1.5 px-1.5 text-[#3d424c]"
                                >
                                  {esCancelado ? "—" : s.operadorNombre || "—"}
                                </td>
                                <td className="py-1.5 pl-1.5 text-right whitespace-nowrap">
                                  {esCancelado ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600/15 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                      <i className="fas fa-ban text-[8px]" />
                                      CANCELADO
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      title="Clic para cancelar este surtido"
                                      onClick={() => {
                                        setSurtidoACancelar(s);
                                        onOpenCancelar();
                                      }}
                                      className="inline-flex items-center gap-1 rounded-full bg-[oklch(0.95_0.045_155)] px-2 py-0.5 text-[10px] font-bold text-[oklch(0.38_0.1_155)] transition-opacity hover:opacity-80"
                                    >
                                      <i className="fas fa-check text-[8px]" />
                                      APLICADO
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-[#15171c]/[0.1] font-bold text-[#15171c]">
                            <td colSpan={5} className="pt-2 text-[11px]">
                              Totales del día (sin cancelados)
                            </td>
                            <td className="pt-2 px-1.5 text-right font-['Geist_Mono',ui-monospace,monospace] text-[11px]">
                              {formatearNumero(kpisDia.totalLitros, 1)}
                            </td>
                            <td className="pt-2 px-1.5 text-right text-[11px]">
                              {formatearMoneda(kpisDia.totalImporte, 0)}
                            </td>
                            <td colSpan={2} />
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {/* Alertas rojas de folios cancelados */}
                    {kpisDia.cancelados.map((c) => (
                      <div
                        key={c.idSurtido}
                        className="mt-2 flex items-center gap-2 rounded-xl border border-red-200/80 bg-red-50/90 px-3 py-1.5 text-[11px] text-red-700"
                      >
                        <i className="fas fa-ban text-red-600" />
                        <span>
                          <strong>
                            {c.folioVale
                              ? `Folio ${c.folioVale} cancelado`
                              : `Surtido #${c.idSurtido} cancelado`}
                          </strong>{" "}
                          — motivo: “{c.motivoCancelacion || "Sin motivo especificado"}”.
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* COLUMNA DERECHA (4 cols): Nuevo surtido */}
              <aside className="lg:col-span-4 flex min-h-0 flex-col justify-between rounded-[22px] border border-white/80 bg-white/[0.62] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_40px_rgba(24,32,60,0.07)] backdrop-blur-[30px]">
                <div className="flex flex-1 flex-col justify-between gap-1.5">
                  <div>
                    <div className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#15171c]">
                      <i className="fas fa-plus text-[oklch(0.45_0.18_262)]" />
                      <span>Nuevo surtido</span>
                    </div>

                    {/* Toggle Canal: Obra vs Sí Vale */}
                    <div className="mb-1.5 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCambiarCampo("canal", "OBRA")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition-all ${
                          formulario.canal === "OBRA"
                            ? "bg-[oklch(0.52_0.18_262)] text-white shadow-sm"
                            : "border border-[#15171c]/[0.08] bg-white/75 text-[#3d424c] hover:bg-white"
                        }`}
                      >
                        <i className="fas fa-building" />
                        <span>Obra</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCambiarCampo("canal", "SIVALE")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition-all ${
                          formulario.canal === "SIVALE"
                            ? "bg-[oklch(0.52_0.18_262)] text-white shadow-sm"
                            : "border border-[#15171c]/[0.08] bg-white/75 text-[#3d424c] hover:bg-white"
                        }`}
                      >
                        <i className="far fa-credit-card" />
                        <span>Sí Vale</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      {/* Buscador / Selector unificado de Activo */}
                      <div className="relative flex flex-col gap-0.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                          Activo
                        </label>
                        <div className="relative">
                          <i className="fas fa-truck-pickup pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                          <input
                            type="text"
                            value={busquedaActivo}
                            onFocus={() => setDropdownActivoAbierto(true)}
                            onBlur={() =>
                              setTimeout(() => setDropdownActivoAbierto(false), 180)
                            }
                            onChange={(e) => {
                              setBusquedaActivo(e.target.value);
                              setDropdownActivoAbierto(true);
                              if (formulario.fkIdmaqintCatActivo) {
                                handleCambiarCampo("fkIdmaqintCatActivo", "");
                              }
                            }}
                            placeholder="Busca por código, placa o nombre..."
                            className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-8 pr-7 text-xs font-semibold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                          />
                          {busquedaActivo ? (
                            <button
                              type="button"
                              onClick={() => {
                                setBusquedaActivo("");
                                handleCambiarCampo("fkIdmaqintCatActivo", "");
                                setDropdownActivoAbierto(true);
                              }}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485] hover:text-[#15171c]"
                            >
                              <i className="fas fa-times" />
                            </button>
                          ) : (
                            <i className="fas fa-search pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                          )}
                        </div>

                        {dropdownActivoAbierto && (
                          <div className="absolute left-0 right-0 top-[48px] z-30 max-h-44 overflow-y-auto rounded-xl border border-[#15171c]/[0.1] bg-white/95 p-1 shadow-xl backdrop-blur-md">
                            {!activosFiltrados.length ? (
                              <div className="px-2.5 py-2 text-xs text-[#6d7485]">
                                Sin coincidencias para "{busquedaActivo}"
                              </div>
                            ) : (
                              activosFiltrados.map((a) => {
                                const id =
                                  a.idMaqintCatActivo || a.id_maqint_cat_activo || a.id;
                                const seleccionado =
                                  String(id) === String(formulario.fkIdmaqintCatActivo);
                                return (
                                  <button
                                    key={id}
                                    type="button"
                                    onMouseDown={() => handleSeleccionarActivo(a)}
                                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                      seleccionado
                                        ? "bg-[oklch(0.9_0.06_262)] font-bold text-[oklch(0.36_0.12_262)]"
                                        : "text-[#15171c] hover:bg-slate-100"
                                    }`}
                                  >
                                    <span className="truncate font-semibold">
                                      {a.codigoFracttal ? `[${a.codigoFracttal}] ` : ""}
                                      {a.nombre}
                                    </span>
                                    {a.placa && (
                                      <span className="ml-2 flex-none rounded bg-slate-100 px-1.5 py-0.5 font-['Geist_Mono',ui-monospace,monospace] text-[10px] font-bold text-[#5b616e]">
                                        {a.placa}
                                      </span>
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>

                      {/* Combustible y Tarjeta (si es Sí Vale) */}
                      <div
                        className={`grid gap-2 ${
                          formulario.canal === "SIVALE" ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            Combustible
                          </label>
                          <div className="relative">
                            <i className="fas fa-gas-pump pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                            <select
                              value={formulario.fkCatTipoCombustible}
                              onChange={(e) =>
                                handleCambiarCampo(
                                  "fkCatTipoCombustible",
                                  e.target.value
                                )
                              }
                              className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-8 pr-2.5 text-xs font-semibold text-[#15171c] outline-none"
                            >
                              <option value="">Selecciona</option>
                              {catTiposCombustible.map((c) => {
                                const id =
                                  c.idMaqintCatTipoCombustible ||
                                  c.idCatTipoCombustible ||
                                  c.id;
                                return (
                                  <option key={id} value={id}>
                                    {c.nombre || c.tipoCombustible}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        </div>

                        {formulario.canal === "SIVALE" && (
                          <div className="flex flex-col gap-0.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                              Tarjeta Sí Vale
                            </label>
                            <div className="relative">
                              <i className="far fa-credit-card pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                              <select
                                value={formulario.fkIdTarjetaSivale}
                                onChange={(e) =>
                                  handleCambiarCampo(
                                    "fkIdTarjetaSivale",
                                    e.target.value
                                  )
                                }
                                className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-8 pr-2.5 text-xs font-semibold text-[#15171c] outline-none"
                              >
                                <option value="">Selecciona tarjeta</option>
                                {tarjetasConDisponible
                                  .filter((t) => Number(t.activa) === 1)
                                  .map((t) => (
                                    <option key={t.idTarjeta} value={t.idTarjeta}>
                                      #{t.idTarjeta} · {t.numeroEnmascarado} (
                                      {formatearMoneda(t.disponiblePeriodo)})
                                    </option>
                                  ))}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Folio del vale (solo Obra) y Litros */}
                      <div
                        className={`grid gap-2 ${
                          formulario.canal === "OBRA" ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        {formulario.canal === "OBRA" && (
                          <div className="flex flex-col gap-0.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                              Folio del vale
                            </label>
                            <div className="relative">
                              <i className="fas fa-hashtag pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                              <input
                                type="text"
                                value={formulario.folioVale}
                                onChange={(e) =>
                                  handleCambiarCampo("folioVale", e.target.value)
                                }
                                placeholder="—"
                                className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-7 pr-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-bold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            Litros
                          </label>
                          <div className="relative">
                            <i className="fas fa-tint pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={formulario.litros}
                              onChange={(e) =>
                                handleCambiarCampo("litros", e.target.value)
                              }
                              placeholder="0.0"
                              className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-7 pr-6 font-['Geist_Mono',ui-monospace,monospace] text-xs font-bold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                            />
                            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#6d7485]">
                              L
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Importe ($ capturado) y Precio / L (calculado automáticamente) */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            Importe ($)
                          </label>
                          <div className="relative">
                            <i className="fas fa-dollar-sign pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={formulario.importe}
                              onChange={(e) =>
                                handleCambiarCampo("importe", e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-7 pr-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-bold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            Precio / L (calc.)
                          </label>
                          <div className="relative flex h-[30px] items-center rounded-xl border border-[#15171c]/[0.08] bg-[#eef1f6] pl-7 pr-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-bold text-[#15171c]">
                            <i className="fas fa-dollar-sign pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                            <span>
                              {precioCalculado > 0
                                ? precioCalculado.toLocaleString("es-MX", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 4,
                                  })
                                : "0.00"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Lectura anterior y Lectura actual */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            Lectura anterior
                          </label>
                          <div className="relative">
                            <i className="fas fa-tachometer-alt pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                            <input
                              type="number"
                              step="0.1"
                              value={formulario.lecturaAnterior}
                              onChange={(e) =>
                                handleCambiarCampo("lecturaAnterior", e.target.value)
                              }
                              placeholder="0.0"
                              className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-[#eef1f6] py-1.5 pl-8 pr-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-semibold text-[#3d424c] outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                            Lectura actual
                          </label>
                          <div className="relative">
                            <i className="fas fa-tachometer-alt pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={formulario.lecturaMedidor}
                              onChange={(e) =>
                                handleCambiarCampo("lecturaMedidor", e.target.value)
                              }
                              placeholder="—"
                              className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-8 pr-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-bold text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                            />
                          </div>
                        </div>
                      </div>

                      {lecturaActualInvalidaConAnterior && (
                        <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/90 px-2.5 py-1 text-[10px] font-semibold text-red-700">
                          <i className="fas fa-exclamation-circle text-red-600" />
                          <span>
                            La lectura actual ({lecturaActualNum}) debe ser mayor a la
                            lectura anterior ({lecturaAnteriorNum}).
                          </span>
                        </div>
                      )}

                      {formulario.lecturaMedidor !== "" && !lecturaActualInvalidaConAnterior && (
                        <div className="flex items-center justify-between rounded-lg bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-[#3d424c]">
                          <span>Uso de medidor calculado:</span>
                          <span className="font-['Geist_Mono',ui-monospace,monospace] text-[oklch(0.45_0.18_262)]">
                            +{formatearNumero(usoMedidorCalculado, 1)} km / hrs
                          </span>
                        </div>
                      )}

                      {/* Operador que recibe */}
                      <div className="flex flex-col gap-0.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#6d7485]">
                          Operador que recibe
                        </label>
                        <div className="relative">
                          <i className="far fa-user pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#6d7485]" />
                          <input
                            type="text"
                            value={formulario.operadorNombre}
                            onChange={(e) =>
                              handleCambiarCampo("operadorNombre", e.target.value)
                            }
                            placeholder="Nombre de quien recibe"
                            className="w-full rounded-xl border-[1.5px] border-[#15171c]/[0.08] bg-white/80 py-1.5 pl-8 pr-2.5 text-xs font-medium text-[#15171c] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {/* Nota ámbar */}
                    <div className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/90 px-2.5 py-1 text-[10px] font-medium text-amber-900 leading-tight">
                      <i className="fas fa-exclamation-triangle text-amber-600" />
                      <span>
                        Folio único por desarrollo. Precio/L y uso de medidor se
                        calculan solos.
                      </span>
                    </div>

                    {/* Botón Registrar surtido */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      disabled={loadingAccion}
                      onClick={handleSubmitSurtido}
                      className="flex w-full items-center justify-center gap-2 rounded-[13px] bg-[oklch(0.52_0.18_262)] py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(21,23,28,0.18)] transition-colors hover:bg-[#1d4ed8] disabled:opacity-60"
                    >
                      <i className="fas fa-check" />
                      <span>
                        {loadingAccion ? "Registrando…" : "Registrar surtido"}
                      </span>
                    </motion.button>
                  </div>
                </div>
              </aside>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Modal Cancelación con motivo obligatorio */}
      <MDCancelarSurtido
        isOpen={isOpenCancelar}
        onOpenChange={onOpenChangeCancelar}
        surtidoSeleccionado={surtidoACancelar}
        handleConfirmarCancelacion={(idSurtido, motivo, onClose) =>
          handleCancelarSurtido(
            idSurtido,
            motivo,
            periodoSeleccionadoId,
            onClose
          )
        }
      />
    </div>
  );
};

export default SurtidoDiario;