import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/react";
import toast from "react-hot-toast";
import LoadingCadu from "../../../components/LoadingCadu";
import {
  useProcesosSaldosCiudad,
  TECHO_PRESUPUESTAL_SEMANAL,
} from "./hooks/useProcesosSaldosCiudad";

const FORMULARIO_AMPLIAR_VACIO = {
  fkIdMaqintPeriodo: "",
  fkCatDesarrollo: "",
  fkCatTipoCombustible: "",
  montoAmpliar: "",
};

const OPCIONES_TOAST_ERROR = { position: "top-right", duration: 4000 };

const formatearMoneda = (valor) =>
  `$${Number(valor || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;

const formatearDiaMesCorto = (fechaStr) => {
  if (!fechaStr) return "";
  const iso = String(fechaStr).split("T")[0];
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${parseInt(partes[2], 10)} ${meses[parseInt(partes[1], 10) - 1] || ""}`;
};

const formatearNombreCiudad = (texto) => {
  if (!texto) return "Sin ciudad";
  const excepciones = new Set(["de", "del", "la", "las", "los"]);
  return String(texto)
    .toLowerCase()
    .split(" ")
    .map((palabra, i) =>
      i > 0 && excepciones.has(palabra)
        ? palabra
        : palabra.charAt(0).toUpperCase() + palabra.slice(1)
    )
    .join(" ");
};

const ConfiguracionSaldosPorCiudad = () => {
  const [periodoSeleccionadoId, setPeriodoSeleccionadoId] = useState("");
  const [filtroCombustible, setFiltroCombustible] = useState("TODOS");
  const [formularioSaldo, setFormularioSaldo] = useState(FORMULARIO_AMPLIAR_VACIO);

  const {
    isOpen: isOpenAmpliar,
    onOpen: onOpenAmpliar,
    onClose: onCloseAmpliar,
    onOpenChange: onOpenChangeAmpliar,
  } = useDisclosure();

  const {
    listaSaldos,
    saldosModal,
    loadingLista,
    loadingAccion,
    catDesarrollos,
    catTiposCombustible,
    catPeriodos,
    metricasGlobales,
    handleCargarCatalogosSaldos,
    handleCargarListaSaldosCiudad,
    handleCargarSaldosModal,
    handleAmpliarSaldoCiudad,
    handleActualizarSaldoCiudad,
    handleEliminarSaldoCiudad,
  } = useProcesosSaldosCiudad();

  useEffect(() => {
    handleCargarCatalogosSaldos();
  }, [handleCargarCatalogosSaldos]);

  // Seleccionar automáticamente el período ABIERTO al cargar los períodos
  useEffect(() => {
    if (!catPeriodos.length || periodoSeleccionadoId) return;
    const norm = (s) =>
      String(s || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .trim();
    const abierto = catPeriodos.find((p) => norm(p.estatus) === "ABIERTO");
    const inicial = abierto || catPeriodos[0];
    const idInicial = inicial?.idMaqintPeriodo || inicial?.id || "";
    if (idInicial) {
      setPeriodoSeleccionadoId(String(idInicial));
    }
  }, [catPeriodos, periodoSeleccionadoId]);

  useEffect(() => {
    if (!periodoSeleccionadoId) return;
    handleCargarListaSaldosCiudad({
      fkIdMaqintPeriodo: Number(periodoSeleccionadoId),
    });
  }, [periodoSeleccionadoId, handleCargarListaSaldosCiudad]);

  useEffect(() => {
    if (!isOpenAmpliar) return;
    handleCargarSaldosModal(formularioSaldo.fkIdMaqintPeriodo);
  }, [isOpenAmpliar, formularioSaldo.fkIdMaqintPeriodo, handleCargarSaldosModal]);

  const subtituloMesAnio = useMemo(() => {
    const fecha = new Date();
    const mes = fecha.toLocaleDateString("es-MX", { month: "long" });
    return `${mes} ${fecha.getFullYear()}`;
  }, []);

  // Periodos activos (excluye CERRADO para asignar saldo en el modal)
  const periodosDisponibles = useMemo(() => {
    return catPeriodos.filter((p) => {
      const est = String(p.estatus || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .trim();
      return !est.startsWith("CERRAD");
    });
  }, [catPeriodos]);

  // Obtener los 3 estados del ciclo de periodos para el widget lateral
  const cicloPeriodos = useMemo(() => {
    const norm = (s) =>
      String(s || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .trim();

    const programacion = catPeriodos.find((p) => norm(p.estatus) === "PROGRAMACION");
    const abierto = catPeriodos.find((p) => norm(p.estatus) === "ABIERTO");
    const cerrado = catPeriodos.find((p) => norm(p.estatus).startsWith("CERRAD"));

    return { programacion, abierto, cerrado };
  }, [catPeriodos]);

  // Filtrar bolsas por tipo de combustible
  const saldosFiltrados = useMemo(() => {
    if (filtroCombustible === "TODOS") return listaSaldos;
    return listaSaldos.filter(
      (item) => String(item.fkCatTipoCombustible) === String(filtroCombustible)
    );
  }, [listaSaldos, filtroCombustible]);

  // Agrupar bolsas por la Ciudad real de admon_db.cat_ciudades (vía catDesarrollos)
  // Siempre muestra las 3 plazas principales: Cancún, Playa del Carmen y Tulum
  const gruposPorCiudad = useMemo(() => {
    const plazasBase = ["Cancún", "Playa del Carmen", "Tulum"];
    const normalizarClave = (txt) =>
      String(txt || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

    const mapa = new Map();
    plazasBase.forEach((nombrePlaza) => {
      mapa.set(normalizarClave(nombrePlaza), {
        claveCiudad: normalizarClave(nombrePlaza),
        ciudad: nombrePlaza,
        totalDisponible: 0,
        bolsas: [],
      });
    });

    saldosFiltrados.forEach((bolsa) => {
      const devCat = catDesarrollos.find(
        (d) =>
          String(d.idCatDesarrollo || d.id) === String(bolsa.fkCatDesarrollo)
      );
      const combCat = catTiposCombustible.find(
        (c) =>
          String(
            c.idMaqintCatTipoCombustible || c.idCatTipoCombustible || c.id
          ) === String(bolsa.fkCatTipoCombustible)
      );

      const nombreCiudadRaw = formatearNombreCiudad(
        bolsa.ciudad || devCat?.ciudad || ""
      );
      const claveCiudad = normalizarClave(nombreCiudadRaw);

      // Solo agrupar en las 3 plazas oficiales: Cancún, Playa del Carmen y Tulum
      if (!mapa.has(claveCiudad)) return;

      const nombreDesarrollo =
        bolsa.desarrollo ||
        bolsa.nombreDesarrollo ||
        devCat?.desarrollo ||
        devCat?.nombre ||
        `Desarrollo #${bolsa.fkCatDesarrollo}`;

      const nombreCombustible =
        bolsa.tipoCombustible ||
        bolsa.nombreCombustible ||
        combCat?.nombre ||
        combCat?.tipoCombustible ||
        `Combustible #${bolsa.fkCatTipoCombustible}`;

      const grupo = mapa.get(claveCiudad);
      grupo.totalDisponible += bolsa.disponible;
      grupo.bolsas.push({
        ...bolsa,
        nombreDesarrollo,
        nombreCombustible,
      });
    });

    return Array.from(mapa.values());
  }, [saldosFiltrados, catDesarrollos, catTiposCombustible]);

  // Techo semanal independiente del período seleccionado en el modal
  const resumenPeriodoModal = useMemo(() => {
    const asignadoPeriodo = saldosModal.reduce(
      (acc, b) => acc + Number(b.asignado ?? 0),
      0
    );
    const porAsignarPeriodo = Math.max(
      0,
      TECHO_PRESUPUESTAL_SEMANAL - asignadoPeriodo
    );
    return { asignadoPeriodo, porAsignarPeriodo };
  }, [saldosModal]);

  // Detectar si la combinación del modal ya tiene bolsa en el período seleccionado
  const bolsaExistenteEnModal = useMemo(() => {
    if (
      !formularioSaldo.fkIdMaqintPeriodo ||
      !formularioSaldo.fkCatDesarrollo ||
      !formularioSaldo.fkCatTipoCombustible
    ) {
      return null;
    }
    return (
      saldosModal.find(
        (b) =>
          String(b.fkIdMaqintPeriodo) ===
            String(formularioSaldo.fkIdMaqintPeriodo) &&
          String(b.fkCatDesarrollo) ===
            String(formularioSaldo.fkCatDesarrollo) &&
          String(b.fkCatTipoCombustible) ===
            String(formularioSaldo.fkCatTipoCombustible)
      ) || null
    );
  }, [formularioSaldo, saldosModal]);

  /* ---------------------------- Handlers Modal ---------------------------- */
  const handleAbrirAmpliarSaldo = () => {
    setFormularioSaldo({
      ...FORMULARIO_AMPLIAR_VACIO,
      fkIdMaqintPeriodo: periodoSeleccionadoId || "",
    });
    onOpenAmpliar();
  };

  const handleCambiarCampo = (campo, valor) => {
    setFormularioSaldo((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleGuardarAmpliacion = () => {
    if (!formularioSaldo.fkIdMaqintPeriodo) {
      toast.error("Selecciona un período semanal.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formularioSaldo.fkCatDesarrollo) {
      toast.error("Selecciona un desarrollo / obra.", OPCIONES_TOAST_ERROR);
      return;
    }
    if (!formularioSaldo.fkCatTipoCombustible) {
      toast.error("Selecciona un tipo de combustible.", OPCIONES_TOAST_ERROR);
      return;
    }
    const montoNum = Number(formularioSaldo.montoAmpliar);
    if (isNaN(montoNum) || montoNum <= 0) {
      toast.error("Ingresa un monto válido mayor a $0.", OPCIONES_TOAST_ERROR);
      return;
    }

    if (!bolsaExistenteEnModal) {
      if (montoNum > resumenPeriodoModal.porAsignarPeriodo) {
        toast.error(
          resumenPeriodoModal.porAsignarPeriodo === 0
            ? `Ya se alcanzó el techo asignado semanal de ${formatearMoneda(TECHO_PRESUPUESTAL_SEMANAL)} en este período. Selecciona una bolsa existente para ampliarla.`
            : `El monto supera el techo semanal de ${formatearMoneda(TECHO_PRESUPUESTAL_SEMANAL)}. Solo quedan ${formatearMoneda(resumenPeriodoModal.porAsignarPeriodo)} por asignar en este período.`,
          OPCIONES_TOAST_ERROR
        );
        return;
      }
    }

    const periodoDestino = String(formularioSaldo.fkIdMaqintPeriodo);

    // Cambiar vista al período donde se guardó para que se vea reflejado al instante
    setPeriodoSeleccionadoId(periodoDestino);

    handleAmpliarSaldoCiudad(
      {
        fkIdMaqintPeriodo: Number(periodoDestino),
        fkCatDesarrollo: Number(formularioSaldo.fkCatDesarrollo),
        fkCatTipoCombustible: Number(formularioSaldo.fkCatTipoCombustible),
        montoAmpliar: montoNum,
      },
      onCloseAmpliar,
      { fkIdMaqintPeriodo: Number(periodoDestino) }
    );
  };

  const handleToggleBloqueoBolsa = (bolsa) => {
    const idTarget =
      bolsa.idMaqintSaldo || bolsa.id_maqint_saldo || bolsa.id;
    const nuevoEstadoBloqueado = Number(bolsa.bloqueado) === 1 ? 0 : 1;

    handleActualizarSaldoCiudad(
      idTarget,
      {
        fkIdMaqintPeriodo: Number(bolsa.fkIdMaqintPeriodo),
        fkCatDesarrollo: Number(bolsa.fkCatDesarrollo),
        fkCatTipoCombustible: Number(bolsa.fkCatTipoCombustible),
        fkIdMaqintSolicitud: bolsa.fkIdMaqintSolicitud ?? null,
        montoAsignado: Number(bolsa.asignado),
        montoAmpliado: Number(bolsa.ampliado),
        montoConsumido: Number(bolsa.consumido),
        bloqueado: nuevoEstadoBloqueado,
      },
      null,
      periodoSeleccionadoId ? { fkIdMaqintPeriodo: Number(periodoSeleccionadoId) } : {}
    );
  };

  const handleBorrarBolsa = (bolsa) => {
    const idTarget =
      bolsa.idMaqintSaldo || bolsa.id_maqint_saldo || bolsa.id;
    if (!idTarget) return;

    if (
      !window.confirm(
        `¿Eliminar la bolsa de ${bolsa.nombreDesarrollo} (${bolsa.nombreCombustible})?`
      )
    ) {
      return;
    }

    handleEliminarSaldoCiudad(
      idTarget,
      null,
      periodoSeleccionadoId ? { fkIdMaqintPeriodo: Number(periodoSeleccionadoId) } : {}
    );
  };

  const radioAnillo = 42;
  const circunferencia = 2 * Math.PI * radioAnillo;
  const offsetAnillo =
    circunferencia - (metricasGlobales.porcentajeConsumido / 100) * circunferencia;

  return (
    <div className="p-0 min-h-screen">
      {/* Fondo glass */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f1f5f9]">
        <div className="absolute -left-[200px] -top-[240px] size-[680px] rounded-full bg-[oklch(0.84_0.09_258)] opacity-60 blur-[100px]" />
        <div className="absolute -right-[180px] top-20 size-[560px] rounded-full bg-[oklch(0.89_0.08_185)] opacity-55 blur-[100px]" />
      </div>

      <div className="relative z-[1] mx-auto max-w-[1320px] px-4 py-4 font-['Geist',system-ui,sans-serif] text-[#0f172a] antialiased">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
          }}
          className="flex flex-col gap-5"
        >
          {/* ENCABEZADO SUPERIOR */}
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black tracking-tight text-[#0f172a]">
                Saldos por ciudad
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Bolsas de combustible por desarrollo · {subtituloMesAnio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Selector de Período Semanal */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
                <i className="far fa-calendar text-xs text-[#2563eb]" />
                <span className="text-xs font-semibold text-slate-500">
                  Período:
                </span>
                <select
                  value={periodoSeleccionadoId}
                  onChange={(e) => setPeriodoSeleccionadoId(e.target.value)}
                  className="bg-transparent text-xs font-extrabold text-slate-800 outline-none cursor-pointer"
                >
                  {catPeriodos.map((p) => {
                    const id = p.idMaqintPeriodo || p.id;
                    return (
                      <option key={id} value={id}>
                        Semana {p.semana}, {p.anio} ({p.estatus})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Filtro Combustible */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
                <i className="fas fa-filter text-xs text-slate-400" />
                <span className="text-xs font-semibold text-slate-500">
                  Combustible:
                </span>
                <select
                  value={filtroCombustible}
                  onChange={(e) => setFiltroCombustible(e.target.value)}
                  className="bg-transparent text-xs font-extrabold text-slate-800 outline-none cursor-pointer"
                >
                  <option value="TODOS">todos</option>
                  {catTiposCombustible.map((t) => {
                    const id =
                      t.idMaqintCatTipoCombustible ||
                      t.idCatTipoCombustible ||
                      t.id;
                    return (
                      <option key={id} value={id}>
                        {t.nombre || t.tipoCombustible}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Botón Ampliar Saldo */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAbrirAmpliarSaldo}
                className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#1d4ed8]"
              >
                <i className="fas fa-plus" />
                Ampliar saldo
              </motion.button>
            </div>
          </header>

          {/* HERO BANNER: RESUMEN GLOBAL + CICLO DEL PERIODO */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Tarjeta Azul Principal (8 columnas) */}
            <div className="lg:col-span-8 flex flex-col sm:flex-row items-center gap-6 rounded-2xl bg-gradient-to-br from-[#0055c4] via-[#0062e0] to-[#0270f3] p-6 text-white shadow-lg">
              <div className="relative flex size-32 flex-none items-center justify-center">
                <svg className="size-32 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radioAnillo}
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radioAnillo}
                    stroke="#facc15"
                    strokeWidth="10"
                    strokeDasharray={circunferencia}
                    strokeDashoffset={offsetAnillo}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute flex flex-col items-center text-center">
                  <span className="text-xl font-black leading-none">
                    {metricasGlobales.porcentajeConsumido}%
                  </span>
                  <span className="mt-1 text-[10px] font-medium text-blue-100">
                    consumido
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col w-full">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-blue-100">
                    Saldo disponible total
                  </span>
                  <span className="text-[11px] font-semibold text-blue-100/90">
                    Techo semanal: {formatearMoneda(metricasGlobales.techoSemanal)} · Por asignar:{" "}
                    {formatearMoneda(metricasGlobales.porAsignar)}
                  </span>
                </div>
                <span className="mt-0.5 text-3xl sm:text-4xl font-black tracking-tight">
                  {formatearMoneda(metricasGlobales.disponible)}
                </span>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-white/15 px-3.5 py-2.5 backdrop-blur-sm">
                    <span className="block text-[10px] font-medium text-blue-100">
                      Asignado
                    </span>
                    <span className="text-sm sm:text-base font-extrabold">
                      {formatearMoneda(metricasGlobales.asignado)}
                    </span>
                  </div>

                  <div className="rounded-xl bg-white/15 px-3.5 py-2.5 backdrop-blur-sm">
                    <span className="block text-[10px] font-medium text-blue-100">
                      Ampliado
                    </span>
                    <span className="text-sm sm:text-base font-extrabold">
                      {formatearMoneda(metricasGlobales.ampliado)}
                    </span>
                  </div>

                  <div className="rounded-xl bg-white/15 px-3.5 py-2.5 backdrop-blur-sm">
                    <span className="block text-[10px] font-medium text-blue-100">
                      Consumido
                    </span>
                    <span className="text-sm sm:text-base font-extrabold">
                      {formatearMoneda(metricasGlobales.consumido)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tarjeta Lateral: Ciclo del periodo (4 columnas) */}
            <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                  <i className="far fa-calendar text-[#2563eb]" />
                  <span>Ciclo del periodo</span>
                </div>

                <div className="mt-3.5 flex flex-col divide-y divide-slate-100">
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                        <i className="fas fa-pen text-[8px]" />
                        PROGRAMACION
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        {cicloPeriodos.programacion?.fechaFin
                          ? `Solicitudes · hasta ${formatearDiaMesCorto(cicloPeriodos.programacion.fechaFin)}`
                          : "Solicitudes"}
                      </span>
                    </div>
                    <i className="fas fa-check text-xs text-emerald-600" />
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        <i className="fas fa-gas-pump text-[8px]" />
                        ABIERTO
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        Surtido y dispersión
                      </span>
                    </div>
                    <span className="text-[11px] font-black text-slate-800">
                      HOY
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-600">
                        <i className="fas fa-lock text-[8px]" />
                        CERRADO
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        {cicloPeriodos.cerrado?.fechaFin
                          ? `Cierre · ${formatearDiaMesCorto(cicloPeriodos.cerrado.fechaFin)}`
                          : "Cierre de ciclo"}
                      </span>
                    </div>
                    <i className="fas fa-lock text-xs text-slate-400" />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200/70 px-3 py-2 text-[11px] font-semibold text-amber-800">
                <i className="fas fa-exclamation-triangle text-amber-600" />
                <span>
                  {metricasGlobales.bolsasBloqueadas} bolsas bloqueadas ·{" "}
                  {metricasGlobales.bolsasSaldoBajo} con saldo bajo
                </span>
              </div>
            </div>
          </section>

          {/* GRID DE TARJETAS POR CIUDAD */}
          {loadingLista ? (
            <div className="w-full py-10">
              <LoadingCadu
                titulo="Cargando saldos por ciudad"
                subtitulo="Consultando bolsas de combustible por desarrollo..."
              />
            </div>
          ) : !gruposPorCiudad.length ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-16 shadow-sm">
              <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <i className="fas fa-map-marker-alt text-xl" />
              </div>
              <h3 className="text-base font-bold text-slate-700">
                No hay bolsas registradas en este período
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Usa el botón "Ampliar saldo" para asignar fondos de los{" "}
                {formatearMoneda(TECHO_PRESUPUESTAL_SEMANAL)} semanales.
              </p>
            </div>
          ) : (
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {gruposPorCiudad.map((grupo, idx) => (
                <motion.article
                  key={grupo.claveCiudad}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      delay: idx * 0.04,
                      duration: 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }}
                  className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  {/* Cabecera de la Ciudad */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563eb]">
                        <i className="fas fa-map-marker-alt" />
                      </div>
                      <div>
                        <h2 className="text-sm font-black text-slate-900">
                          {grupo.ciudad}
                        </h2>
                        <span className="text-[11px] font-medium text-slate-400">
                          {grupo.bolsas.length}{" "}
                          {grupo.bolsas.length === 1 ? "bolsa" : "bolsas"}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="block text-[10px] font-medium text-slate-400">
                        Disponible
                      </span>
                      <span className="text-base font-black text-slate-900">
                        {formatearMoneda(grupo.totalDisponible)}
                      </span>
                    </div>
                  </div>

                  {/* Lista de Desarrollos / Bolsas de esa ciudad */}
                  <div className="mt-3.5 flex flex-col divide-y divide-slate-100">
                    {grupo.bolsas.map((bolsa, bIdx) => {
                      const pctConsumido =
                        bolsa.totalBolsa > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (bolsa.consumido / bolsa.totalBolsa) * 100
                              )
                            )
                          : 0;

                      const esBloqueado = bolsa.estatusBolsa === "BLOQUEADO";
                      const esSaldoBajo = bolsa.estatusBolsa === "SALDO BAJO";

                      const combNorm = String(bolsa.nombreCombustible || "")
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .toLowerCase();

                      const esMagna = combNorm.includes("magna");
                      const esPremium = combNorm.includes("premium");

                      const dotColor = esMagna
                        ? "bg-emerald-500"
                        : esPremium
                        ? "bg-rose-500"
                        : "bg-[#2563eb]";

                      const barColor = esMagna
                        ? "bg-emerald-500"
                        : esPremium
                        ? "bg-rose-500"
                        : "bg-[#2563eb]";

                      return (
                        <div
                          key={bolsa.idMaqintSaldo || bolsa.id || bIdx}
                          className="py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-800 truncate">
                              {bolsa.nombreDesarrollo}
                            </span>

                            <div className="flex items-center gap-1.5 flex-none">
                              {esBloqueado ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[9px] font-extrabold text-rose-700">
                                  <i className="fas fa-lock text-[8px]" />
                                  BLOQUEADO
                                </span>
                              ) : esSaldoBajo ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9px] font-extrabold text-amber-700">
                                  <i className="fas fa-exclamation-triangle text-[8px]" />
                                  SALDO BAJO
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9px] font-extrabold text-emerald-700">
                                  <i className="fas fa-check text-[8px]" />
                                  DISPONIBLE
                                </span>
                              )}

                              <button
                                type="button"
                                disabled={loadingAccion}
                                onClick={() => handleToggleBloqueoBolsa(bolsa)}
                                title={
                                  Number(bolsa.bloqueado) === 1
                                    ? "Desbloquear bolsa"
                                    : "Bloquear bolsa"
                                }
                                className="flex size-5 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-[10px] transition-colors hover:bg-slate-100 disabled:opacity-50"
                              >
                                <i
                                  className={`fas ${
                                    Number(bolsa.bloqueado) === 1
                                      ? "fa-unlock text-emerald-600"
                                      : "fa-lock text-rose-500"
                                  }`}
                                />
                              </button>
                            </div>
                          </div>

                          <div className="mt-1.5 flex items-center justify-between text-[11px]">
                            <span className="flex items-center gap-1.5 font-medium text-slate-500">
                              <span
                                className={`size-2 rounded-full ${dotColor}`}
                              />
                              {bolsa.nombreCombustible}
                            </span>
                            <span className="font-semibold text-slate-600">
                              {formatearMoneda(bolsa.disponible)} de{" "}
                              {formatearMoneda(bolsa.totalBolsa)}
                            </span>
                          </div>

                          {/* Barra de progreso */}
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${pctConsumido}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.article>
              ))}
            </section>
          )}
        </motion.div>
      </div>

      {/* MODAL: ASIGNAR / AMPLIAR SALDO */}
      <Modal
        isOpen={isOpenAmpliar}
        onOpenChange={onOpenChangeAmpliar}
        backdrop="blur"
        placement="center"
        isDismissable={!loadingAccion}
        classNames={{
          base: "rounded-[26px] border border-white/80 bg-white/85 backdrop-blur-[30px] backdrop-saturate-[1.8] shadow-[0_12px_40px_rgba(24,32,60,0.15)]",
        }}
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            <span className="text-xl font-semibold tracking-[-0.02em]">
              {bolsaExistenteEnModal
                ? "Ampliar saldo a bolsa"
                : "Asignar saldo a bolsa"}
            </span>
            <span className="text-sm font-normal text-[#6d7485]">
              {bolsaExistenteEnModal
                ? `Bolsa existente (${formatearMoneda(bolsaExistenteEnModal.disponible)} disp.). Se sumará a montoAmpliado.`
                : `Techo semanal: ${formatearMoneda(TECHO_PRESUPUESTAL_SEMANAL)} (${formatearMoneda(resumenPeriodoModal.porAsignarPeriodo)} por asignar).`}
            </span>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Período Semanal</label>
                <select
                  value={formularioSaldo.fkIdMaqintPeriodo}
                  onChange={(e) =>
                    handleCambiarCampo("fkIdMaqintPeriodo", e.target.value)
                  }
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/75 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                >
                  <option value="">Seleccione un período</option>
                  {periodosDisponibles.map((p) => (
                    <option
                      key={p.idMaqintPeriodo || p.id}
                      value={p.idMaqintPeriodo || p.id}
                    >
                      Semana {p.semana}, {p.anio} ({p.estatus})
                    </option>
                  ))}
                </select>
              </div>

              {/* Aviso dinámico sobre el techo semanal de $160,000 */}
              {!bolsaExistenteEnModal && resumenPeriodoModal.porAsignarPeriodo === 0 ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-900">
                  <i className="fas fa-exclamation-triangle mt-0.5 text-amber-600" />
                  <div className="leading-snug">
                    <p className="font-extrabold">
                      Techo semanal de {formatearMoneda(TECHO_PRESUPUESTAL_SEMANAL)} cubierto
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-amber-800">
                      Ya no queda presupuesto inicial disponible para crear bolsas nuevas en este período. Selecciona una bolsa existente si deseas ampliarla.
                    </p>
                  </div>
                </div>
              ) : !bolsaExistenteEnModal &&
                Number(formularioSaldo.montoAmpliar) > resumenPeriodoModal.porAsignarPeriodo ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-900">
                  <i className="fas fa-times-circle mt-0.5 text-rose-600" />
                  <div className="leading-snug">
                    <p className="font-extrabold">Monto excede el saldo por asignar</p>
                    <p className="mt-0.5 text-[11px] font-medium text-rose-800">
                      Solo quedan{" "}
                      <strong>{formatearMoneda(resumenPeriodoModal.porAsignarPeriodo)}</strong>{" "}
                      disponibles dentro del techo semanal de {formatearMoneda(TECHO_PRESUPUESTAL_SEMANAL)}.
                    </p>
                  </div>
                </div>
              ) : bolsaExistenteEnModal ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/90 p-3 text-xs text-blue-900">
                  <i className="fas fa-info-circle mt-0.5 text-[#2563eb]" />
                  <div className="leading-snug">
                    <p className="font-extrabold">Ampliación de bolsa existente</p>
                    <p className="mt-0.5 text-[11px] font-medium text-blue-800">
                      Esta combinación ya tiene{" "}
                      <strong>{formatearMoneda(bolsaExistenteEnModal.totalBolsa)}</strong> asignados. El monto se sumará como ampliación.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Desarrollo / Obra</label>
                <select
                  value={formularioSaldo.fkCatDesarrollo}
                  onChange={(e) =>
                    handleCambiarCampo("fkCatDesarrollo", e.target.value)
                  }
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/75 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                >
                  <option value="">Seleccione un desarrollo</option>
                  {catDesarrollos.map((d) => (
                    <option
                      key={d.idCatDesarrollo || d.id}
                      value={d.idCatDesarrollo || d.id}
                    >
                      {d.desarrollo || d.nombre}
                      {d.ciudad ? ` (${formatearNombreCiudad(d.ciudad)})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">Tipo de combustible</label>
                <select
                  value={formularioSaldo.fkCatTipoCombustible}
                  onChange={(e) =>
                    handleCambiarCampo("fkCatTipoCombustible", e.target.value)
                  }
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/75 p-3 text-[15px] outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                >
                  <option value="">Seleccione combustible</option>
                  {catTiposCombustible.map((t) => {
                    const id =
                      t.idMaqintCatTipoCombustible ||
                      t.idCatTipoCombustible ||
                      t.id;
                    return (
                      <option key={id} value={id}>
                        {t.nombre || t.tipoCombustible}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm text-[#6d7485]">
                  {bolsaExistenteEnModal
                    ? "Monto a ampliar ($ MXN)"
                    : "Monto inicial asignado ($ MXN)"}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formularioSaldo.montoAmpliar}
                  onChange={(e) =>
                    handleCambiarCampo("montoAmpliar", e.target.value)
                  }
                  placeholder="Ej: 15000"
                  className="w-full rounded-2xl border-[1.5px] border-[#15171c]/[0.08] bg-white/75 p-3 text-[15px] font-semibold outline-none focus:border-[oklch(0.52_0.18_262/0.6)]"
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={onCloseAmpliar}
              className="rounded-[15px] border border-[#15171c]/[0.08] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3d424c] transition-colors hover:bg-white"
            >
              Cancelar
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={loadingAccion}
              onClick={handleGuardarAmpliacion}
              className="rounded-[15px] bg-[#2563eb] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition-colors hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {loadingAccion ? "Guardando…" : "Confirmar saldo"}
            </motion.button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ConfiguracionSaldosPorCiudad;