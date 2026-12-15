import Sidebar from "../../components/Sidebar";
import TemplateRutas from "../../components/templates/TemplateRutas";
import { routes } from "../../routes/routes";
import { useCallback, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const Home = () => {
 const auth = useAuth();  const isMobile = window.innerWidth >= 768 ? true : false;

  const [showSide, setShowSide] = useState(isMobile);

 const { isLoading: loading, menus: userPermissions } = useSelector(
  (state) => state?.session
 );

 const handleShowNav = useCallback(() => {
  setShowSide(!showSide);
 }, [showSide]);

  if (!auth.isAuth) {
  return <Navigate to="/" replace />;
 }

 const modulesAssigned = routes
  .filter((route) => {
    
  return (
    userPermissions.some((menu) => route.path === menu.menu_path) && route
   );
  })
  .map((route) => {
   return {
        ...route,
       submodules: [
          ...route.submodules.filter((submodule) => {
            const asignado = userPermissions.some((menu) => {
              return menu.submenus.some(
                (submenu) => submenu.submenu_path === submodule.path
             );
            });
            return asignado && submodule;
          }),
        ],
      };
    })
    .filter((route) => route.submodules.length > 0);

return (
    <div className="p-0 h-full min-h-screen">
      <button
        type="button"
        onClick={handleShowNav}
        className={`hidden md:inline-flex items-center justify-center fixed top-[8px] cursor-pointer transition-all duration-[0.5s] z-[50] hover:bg-blue-600 hover:text-white h-6 w-6 rounded-full text-tiny text-black bg-foreground-300 ${
          showSide ? "left-[208px]" : "left-[8px]"
        }`}
      >
        <i className={`fas fa-angle-${showSide ? "left" : "right"}`} />
      </button>

      <Sidebar
        {...{
          showSide,
          handleShowNav,
          modulesAssigned,
          loading,
        }}
      />

   <main
  className={`transition-all duration-[0.5s] ${
     showSide ? "md:pl-[225px] w-full" : "md:pl-3 w-full"
    }`}
   >
    <TemplateRutas
          {...{
            handleShowNav,
            modulesAssigned,
            loading,
          }}
        />
        <div
          className={`md:hidden top-0 left-0 w-screen h-screen z-[45] opacity-0 fixed transition-all duration-[0-5s] bg-neutral-900 ${
            showSide ? "opacity-25 visible" : "hidden"
          }`}
          onClick={() => setShowSide(!showSide)}
        ></div>
      </main>
    </div>
  );
};

export default Home;