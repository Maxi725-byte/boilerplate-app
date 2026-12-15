import {
  Avatar,
  AvatarIcon,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSection,
  DropdownTrigger,
} from "@heroui/react";
import { useAuth } from "@hooks/useAuth";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { routes } from "@src/routes/routes";

const NavbarComponent = ({ handleShowNav }) => {
  const { usuario } = useSelector((state) => state.session || {});
  const { nombreCompleto, correo } = usuario || {};
  const location = useLocation();
  const navigate = useNavigate();

  const firstPath = location.pathname.split("/")[1];
  const secondPath = location.pathname.split("/")[2];

  // Mapeo dinámico o fallback manual para rutas personalizadas
  let name = routes.find((route) => route.path === `/${firstPath}`)?.name;
  let subname = routes
    .find((route) => route.path === `/${firstPath}`)
    ?.submodules?.find((submodule) => submodule.path === `/${secondPath}`)?.name;

  // Fallback visual para el módulo de Gasolinería
  if (firstPath === "gasolineria") {
    name = name || "Gasolinería";
    if (secondPath === "tipos-de-combustible") {
      subname = subname || "Tipos de combustible";
    }
  }

  const { signout } = useAuth();

  return (
    <nav className="sticky top-0 bg-white z-30 flex justify-between items-center h-14 px-4 border-b border-gray-100 shadow-sm">
      {/* Sección Izquierda: Botón regresar + Breadcrumbs / Título */}
      <div className="flex items-center gap-3">
        {/* Botón de Regresar / Flechita alineada */}
        <Button
          isIconOnly
          size="sm"
          radius="full"
          variant="light"
          onClick={() => navigate(-1)}
          className="text-gray-600 hover:bg-gray-100"
          title="Regresar"
        >
          <i className="fas fa-chevron-left text-xs" />
        </Button>

        <span className="text-black font-semibold md:hidden text-sm">
          Facturación Digital
        </span>

        <div className="hidden md:flex items-center">
          <Breadcrumbs
            separator="/"
            size="md"
            itemClasses={{
              separator: "px-1.5 text-gray-400",
              item: "font-medium text-gray-700",
            }}
          >
            <BreadcrumbItem>
              <span>{name || "Inicio"}</span>
            </BreadcrumbItem>
            {subname && (
              <BreadcrumbItem>
                <span className="font-bold text-gray-900">{subname}</span>
              </BreadcrumbItem>
            )}
          </Breadcrumbs>
        </div>
      </div>

      {/* Sección Derecha: Usuario / Menú */}
      <div className="flex items-center gap-2">
        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <Avatar
              isBordered
              as="button"
              className="transition-transform cursor-pointer my-auto"
              color="success"
              size="sm"
              icon={<AvatarIcon />}
            />
          </DropdownTrigger>
          <DropdownMenu aria-label="Profile Actions" variant="flat">
            <DropdownSection aria-label="Profile" showDivider>
              <DropdownItem key="profile" textValue="profile">
                <div className="flex items-center gap-3 py-1">
                  <Avatar
                    color="success"
                    size="md"
                    icon={<AvatarIcon />}
                  />
                  <div className="flex flex-col">
                    <span className="font-semibold text-small text-gray-800">
                      {nombreCompleto || "Usuario"}
                    </span>
                    <span className="text-tiny text-gray-500">
                      {correo || "correo@ejemplo.com"}
                    </span>
                  </div>
                </div>
              </DropdownItem>
            </DropdownSection>

            <DropdownSection aria-label="User logout">
              <DropdownItem
                key="logout"
                textValue="logout"
                color="danger"
                onClick={signout}
              >
                <div className="flex items-center gap-2">
                  <i className="fas fa-right-from-bracket text-red-500" />
                  <span>Cerrar sesión</span>
                </div>
              </DropdownItem>
            </DropdownSection>
          </DropdownMenu>
        </Dropdown>

        {/* Menú responsive lateral para móviles */}
        <Button
          isIconOnly
          radius="full"
          variant="light"
          onClick={handleShowNav}
          className="md:hidden"
        >
          <i className="fas fa-bars-staggered" />
        </Button>
      </div>
    </nav>
  );
};

export default NavbarComponent;
