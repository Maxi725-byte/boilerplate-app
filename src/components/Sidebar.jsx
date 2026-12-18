import { APP_VERSION } from "../../config.js";
import { Accordion, AccordionItem, Spinner } from "@heroui/react";
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";

const Sidebar = ({ showSide, handleShowNav, loading, modulesAssigned }) => {
  const location = useLocation();

  const listarMenus = () => {
    if (loading) {
      return (
        <div className="w-full h-auto grid place-content-center py-40">
          <Spinner color="white" />
        </div>
      );
    }

    if (!modulesAssigned || modulesAssigned.length === 0) {
      return null;
    }

    return (
      <Accordion
        isCompact
        itemClasses={{
          title: "text-white text-[14px] lg:text-normal",
          content: "text-white text-[14px] lg:text-normal py-0.5",
          indicator: "text-[14px] lg:text-normal",
          trigger: "px-2 data-[hover=true]:bg-foreground-800 rounded-lg",
        }}
      >
        {modulesAssigned.map((_menu) => {
          return (
            <AccordionItem
              key={_menu.path}
              aria-label={_menu.name}
              title={_menu.name}
              startContent={<i className={_menu.icon} />}
              indicator={({ isOpen }) =>
                isOpen ? (
                  <i className="fas fa-minus fa-rotate-90" />
                ) : (
                  <i className="fas fa-plus" />
                )
              }
            >
              {_menu.submodules?.map((_submenu, j) => {
                const isActive =
                  location.pathname === _menu.path + _submenu.path;

                return (
                  <Link
                    key={j}
                    to={_menu.path + _submenu.path}
                    className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                      isActive ? "bg-foreground-800 rounded-lg" : ""
                    }`}
                    title={_submenu.name}
                  >
                    {_submenu.name}
                  </Link>
                );
              })}
            </AccordionItem>
          );
        })}
      </Accordion>
    );
  };

  return (
    <aside
      className={`h-screen fixed top-0 left-0 w-3/4 sm:w-3/5 md:min-w-[220px] md:max-w-[220px] text-[14px] lg:text-normal overflow-hidden transition-all duration-[0.5s] z-[49] p-0 ${
        showSide ? "ml-0" : "ml-[-550px] sm:ml-[-650px] md:ml-[-220px]"
      }`}
    >
      <div className="h-full !overflow-y-auto overflow-x-hidden bg-black text-white py-1 px-2 rounded-lg md:rounded-none">
        <div className="md:hidden py-2 px-2">
          <i
            className="fas fa-times fa-lg cursor-pointer"
            onClick={handleShowNav}
          />
        </div>
        <div className="flex justify-between items-center gap-2 py-3 px-2">
          <span className="font-bold">Contabilidad App</span>
          <span className="text-tiny text-gray-300 ">{APP_VERSION}</span>
        </div>
        <div className="px-2 w-full">
          <Link
            to="/inicio"
            className={
              location.pathname === "/inicio"
                ? "flex justify-start items-center gap-2 hover:bg-foreground-800 hover:rounded-lg p-2 bg-foreground-800 rounded-lg"
                : "flex justify-start items-center gap-2 hover:bg-foreground-800 hover:rounded-lg p-2"
            }
            title="Inicio"
          >
            <i className="fas fa-home" />
            <span>Inicio</span>
          </Link>
        </div>

        {listarMenus()}

        <Accordion
          isCompact
          itemClasses={{
            title: "text-white text-[14px] lg:text-normal",
            content: "text-white text-[14px] lg:text-normal py-0.5",
            indicator: "text-[14px] lg:text-normal",
            trigger: "px-2 data-[hover=true]:bg-foreground-800 rounded-lg",
          }}
        >
          <AccordionItem
            key={"/gasolineria"}
            aria-label={"Gasolinería"}
            title={"Gasolinería"}
            startContent={<i className={"fas fa-gas-pump"} />}
            indicator={({ isOpen }) =>
              isOpen ? (
                <i className="fas fa-minus fa-rotate-90" />
              ) : (
                <i className="fas fa-plus" />
              )
            }
          >
            <Link
              to={"/gasolineria/surtido-diario"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/surtido-diario"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Surtido Diario"}
            >
              Surtido Diario
            </Link>
            <Link
              to={"/gasolineria/configuracion-saldos-por-ciudad"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-saldos-por-ciudad"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuración Saldos Por Ciudad"}
            >
              Saldos por Ciudad
            </Link>
            <Link
              to={"/gasolineria/configuracion-solicitudes-semanales"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-solicitudes-semanales"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuración Solicitudes Semanales"}
            >
              Solicitudes Semanales
            </Link>
            <Link
              to={"/gasolineria/revision-solicitudes-semanales"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/revision-solicitudes-semanales"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Revision Solicitudes Semanales"}
            >
              Revision Solicitudes
            </Link>
            <Link
              to={"/gasolineria/dispersiones-sivale"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/dispersiones-sivale"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Dispersiones Sí Vale"}
            >
              Dispersiones Sí Vale
            </Link>
            <Link
              to={"/gasolineria/configuracion-periodos"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-periodos"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuración Periodos"}
            >
              Configuración Periodos
            </Link>
            <Link
              to={"/gasolineria/configuracion-tarjetas-si-vale"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-tarjetas-si-vale"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuración Tarjetas Sí Vale"}
            >
              Configuración Tarjetas Sí Vale
            </Link>
            <Link
              to={"/gasolineria/configuracion-precios-combustible"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-precios-combustible"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuración Precios Combustible"}
            >
              Configuración Precios Combustible
            </Link>
            <Link
              to={"/gasolineria/configuracion-reportes"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-reportes"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuracion Reportes"}
            >
              Configuracion Reportes
            </Link>
            <Link
              to={"/gasolineria/configuracion-tipos-de-combustible"}
              className={`flex justify-start gap-2 py-2 ps-[30px] hover:bg-foreground-800 hover:rounded-lg mb-0.5 ${
                location.pathname === "/gasolineria/configuracion-tipos-de-combustible"
                  ? "bg-foreground-800 rounded-lg"
                  : ""
              }`}
              title={"Configuración Tipos de combustible"}
            >
              Configuración Tipos de combustible
            </Link>
          </AccordionItem>
        </Accordion>
      </div>
    </aside>
  );
};

export default Sidebar;