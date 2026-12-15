import { useCallback, useState, useEffect, useRef } from "react";
import {
  Button,
  ButtonGroup,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Kbd,
} from "@heroui/react";

const CrudTemplate = ({
  totalItems,
  attrButton,
  handleSearch,
  extraFilter,
  extraButton,
  children,
}) => {
  const inputRef = useRef(null);
  const [showFilter, setShowFilter] = useState(false);
  const handleShowFilter = useCallback(() => {
    setShowFilter(!showFilter);
  }, [showFilter]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="container mx-auto">
      <div className="grid grid-cols-1">
        <div className="mb-3 text-end lg:text-start">
          <div className="grid grid-cols-1 lg:flex lg:justify-between lg:items-center mb-2">
            <div className="text-slate-500">
              {totalItems || 0}{" "}
              {totalItems === 1
                ? "registro encontrado"
                : "registros encontrados"}
            </div>
            <div className="grid lg:flex lg:justify-between items-center gap-1">
              <Input
                ref={inputRef}
                type="search"
                placeholder="Buscar..."
                labelPlacement="outside"
                startContent={
                  <i className="fas fa-search text-foreground-400" />
                }
                endContent={<Kbd keys={["ctrl"]}>K</Kbd>}
                size="sm"
                onChange={handleSearch}
              />
              {extraFilter && (
                <Button
                  size="sm"
                  className="bg-white border-2 border-foreground-200 text-black"
                  onClick={handleShowFilter}
                  startContent={
                    <i className="fas fa-filter text-foreground-400" />
                  }
                >
                  <span className="font-semibold">Filtros</span>
                </Button>
              )}
              {attrButton && (
                <ButtonGroup variant="solid" size="sm" color="primary">
                  <Button
                    startContent={<i className="fas fa-plus" />}
                    onClick={attrButton?.handleClickButton}
                  >
                    {attrButton?.texto || "Nuevo"}
                  </Button>
                  <Dropdown placement="bottom-end">
                    <DropdownTrigger>
                      <Button isIconOnly>
                        <i className="fas fa-angle-down" />
                      </Button>
                    </DropdownTrigger>
                    <DropdownMenu
                      disallowEmptySelection
                      aria-label="Opciones crud"
                    >
                      <DropdownItem
                        key="nuevo"
                        description="Nuevo elemento a la lista"
                        onClick={attrButton?.handleClickButton}
                      >
                        {attrButton?.texto || "Nuevo"}
                      </DropdownItem>
                      {extraButton && (
                        <DropdownItem
                          key="extrabutton"
                          description={extraButton?.description || ""}
                          onClick={extraButton?.handleClickButton}
                        >
                          {extraButton?.texto || "Nuevo"}
                        </DropdownItem>
                      )}
                    </DropdownMenu>
                  </Dropdown>
                </ButtonGroup>
              )}
            </div>
          </div>
        </div>
        {extraFilter && showFilter && <div className="mb-3">{extraFilter}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
};

export default CrudTemplate;
