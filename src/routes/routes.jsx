import { lazy } from "react";

export const routes = [
  {
    name: "Inicio",
    path: "/inicio",
    icon: "fas fa-home",
    submodules: [],
  },
  {
    name: "Configuración",
    path: "/configuracion",
    icon: "fas fa-gear",
    submodules: [],
  },
  {
    name: "Gasolinería",
    path: "/gasolineria",
    icon: "fas fa-gas-pump",
    submodules: [
      {
        name: "Surtido Diario",
        path: "/surtido-diario",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionSurtidos/ConfiguracionSurtidoDiario")
        ),
      },
      {
        name: "Configuración Saldos Por Ciudad",
        path: "/configuracion-saldos-por-ciudad",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionSaldos/ConfiguracionSaldosPorCiudad")
        ),
      },
      {
        name: "Configuración Periodos",
        path: "/configuracion-periodos",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionPeriodos/ConfiguracionPeriodos")
        ),
      },
      {
        name: "Configuración Precios Combustible",
        path: "/configuracion-precios-combustible",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionPreciosCombustible/ConfiguracionPreciosCombustible")
        ),
      },
      {
        name: "Configuración Solicitudes Semanales",
        path: "/configuracion-solicitudes-semanales",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionSolicitudesSemanales/ConfiguracionSolicitudesSemanales")
        ),
      },
      {
        name: "Revision Solicitudes Semanales",
        path: "/revision-solicitudes-semanales",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionRevisionSoliciutdes/RevisionSolicitudes")
        ),
      },
      {
        name: "Dispersiones Sí Vale",
        path: "/dispersiones-sivale",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionDispersionesSivale/ConfiguracionDispersionesSivale")
        ),
      },
      {
        name: "Configuración Tarjetas Sí Vale",
        path: "/configuracion-tarjetas-si-vale",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionTarjetasSivale/ConfiguracionTarjetasSivale")
        ),
      },
      {
        name: "Configuracion Reportes",
        path: "/configuracion-reportes",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionReportes/ConfiguracionReportes")
        ),
      },
      {
        name: "Configuración Tipos de combustible",
        path: "/configuracion-tipos-de-combustible",
        element: lazy(() =>
          import("../pages/Gasolineria/ConfiguracionTiposCombustible/ConfiguracionTiposCombustible")
        ),
      },
    ],
  },
];