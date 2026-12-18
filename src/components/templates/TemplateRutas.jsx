import NavbarComponent from "@components/NavbarComponent";
import PrivateRoute from "@src/routes/PrivateRoute";
import NotFound from "@components/NotFound";
import SVGWelcome from "@assets/images/welcome.svg";
import { Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { Image, Spinner } from "@heroui/react";
import ConfiguracionPeriodos from "@src/pages/Gasolineria/ConfiguracionPeriodos/ConfiguracionPeriodos";
import ConfiguracionTarjetasSivale from "@src/pages/Gasolineria/ConfiguracionTarjetasSivale/ConfiguracionTarjetasSivale";
import ConfiguracionTiposCombustible from "../../pages/Gasolineria/ConfiguracionTiposCombustible/ConfiguracionTiposCombustible";
import ConfiguracionPreciosCombustible from "@src/pages/Gasolineria/ConfiguracionPreciosCombustible/ConfiguracionPreciosCombustible";
import ConfiguracionSolicitudesSemanales from "@src/pages/Gasolineria/ConfiguracionSolicitudesSemanales/ConfiguracionSolicitudesSemanales";
import RevisionSolicitudes from "@src/pages/Gasolineria/ConfiguracionRevisionSoliciutdes/RevisionSolicitudes";
import ConfiguracionSaldosPorCiudad from "@src/pages/Gasolineria/ConfiguracionSaldos/ConfiguracionSaldosPorCiudad";
import ConfiguracionDispersionesSivale from "@src/pages/Gasolineria/ConfiguracionDispersionesSivale/ConfiguracionDispersionesSivale";
import ConfiguracionSurtidoDiario from "@src/pages/Gasolineria/ConfiguracionSurtidos/ConfiguracionSurtidoDiario";
import ConfiguracionReportes from "@src/pages/Gasolineria/ConfiguracionReportes/ConfiguracionReportes";

const TemplateRutas = ({ handleShowNav, loading, modulesAssigned }) => {
  console.log(modulesAssigned);
  const listarRutas = () => {
    if (loading) {
      return (
        <div className="w-full h-auto grid place-content-center py-40">
          <Spinner color="primary" />
        </div>
      );
    }

    return (
      <Routes>
        <Route
          path="/inicio"
          element={
            <PrivateRoute>
              <div className="h-[90vh] grid place-content-center text-center">
                <div className="flex justify-center w-full">
                  <Image
                    src={SVGWelcome}
                    alt="Bienvenido"
                    className="flex justify-center w-full"
                  />
                </div>
                <p className="font-semibold text-lg">
                  Bienvenido a la aplicación
                </p>
                <p className="text-foreground-400">
                  Selecciona una opción del menú lateral
                </p>
              </div>
            </PrivateRoute>
          }
        />
        {modulesAssigned.map((_menu) =>
          _menu.submodules.map((_submenu) => (
            <Route
              key={`${_menu.path}${_submenu.path}`}
              path={`${_menu.path}${_submenu.path}`}
              element={
                <PrivateRoute>
                  <_submenu.element />
                </PrivateRoute>
              }
            />
          ))
        )}

        <Route
          key={`/gasolineria/surtido-diario`}
          path={`/gasolineria/surtido-diario`}
          element={
            <PrivateRoute>
              <ConfiguracionSurtidoDiario />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-saldos-por-ciudad`}
          path={`/gasolineria/configuracion-saldos-por-ciudad`}
          element={
            <PrivateRoute>
              <ConfiguracionSaldosPorCiudad />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-tipos-de-combustible`}
          path={`/gasolineria/configuracion-tipos-de-combustible`}
          element={
            <PrivateRoute>
              <ConfiguracionTiposCombustible />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-periodos`}
          path={`/gasolineria/configuracion-periodos`}
          element={
            <PrivateRoute>
              <ConfiguracionPeriodos />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/revision-solicitudes-semanales`}
          path={`/gasolineria/revision-solicitudes-semanales`}
          element={
            <PrivateRoute>
              <RevisionSolicitudes />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/dispersiones-sivale`}
          path={`/gasolineria/dispersiones-sivale`}
          element={
            <PrivateRoute>
              <ConfiguracionDispersionesSivale />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-solicitudes-semanales`}
          path={`/gasolineria/configuracion-solicitudes-semanales`}
          element={
            <PrivateRoute>
              <ConfiguracionSolicitudesSemanales />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-tarjetas-si-vale`}
          path={`/gasolineria/configuracion-tarjetas-si-vale`}
          element={
            <PrivateRoute>
              <ConfiguracionTarjetasSivale />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-precios-combustible`}
          path={`/gasolineria/configuracion-precios-combustible`}
          element={
            <PrivateRoute>
              <ConfiguracionPreciosCombustible />
            </PrivateRoute>
          }
        />
        <Route
          key={`/gasolineria/configuracion-reportes`}
          path={`/gasolineria/configuracion-reportes`}
          element={
            <PrivateRoute>
              <ConfiguracionReportes  />
            </PrivateRoute>
          }
        />
        <Route
          path="*"
          element={
            <PrivateRoute>
              <NotFound />
            </PrivateRoute>
          }
        />
      </Routes>
    );
  };

  return (
    <>
      <NavbarComponent handleShowNav={handleShowNav} />
      <div className="h-auto w-full ps-3 pr-2 py-1 text-[14px]">
        {listarRutas()}
        <Toaster richColors />
      </div>
    </>
  );
};

export default TemplateRutas;