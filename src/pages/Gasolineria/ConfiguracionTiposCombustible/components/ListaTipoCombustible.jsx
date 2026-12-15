import {
  Tooltip,
  Table,
  TableHeader,
  TableColumn,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Pagination,
  Spinner,
} from "@heroui/react";
import { useMemo } from "react";

const ListaTipoCombustible = ({
  loading,
  dataTipoCombustible,
  handleShowEditTipoCombustible,
  handleShowDeleteTipoCombustible,
  handleLoadListaTipoCombustible,
  needle,
}) => {
  const { tiposCombustible, paginacion } = dataTipoCombustible || {};

  const totalPages = useMemo(() => {
    return Math.ceil((paginacion?.total || 0) / (paginacion?.limit || 10));
  }, [paginacion?.total, paginacion?.limit]);

  return (
    <Table
      aria-label="Tabla tipos de combustible"
      disabledBehavior={"all"}
      classNames={{
        wrapper: "h-[calc(100vh-11rem)]",
      }}
      bottomContentPlacement="outside"
      bottomContent={
        <div className="grid md:flex md:justify-end gap-2 items-center w-full">
          <div>
            {paginacion?.total > paginacion?.limit && (
              <Pagination
                size="sm"
                className="w-full"
                showControls
                total={totalPages}
                page={paginacion?.pagina || 1}
                onChange={(e) => {
                  handleLoadListaTipoCombustible(e, needle);
                }}
              />
            )}
          </div>
        </div>
      }
    >
      <TableHeader>
        <TableColumn colSpan={1}>#</TableColumn>
        <TableColumn colSpan={1}>CLAVE</TableColumn>
        <TableColumn colSpan={1}>NOMBRE</TableColumn>
        <TableColumn colSpan={1} className="text-center">
          ACCIONES
        </TableColumn>
      </TableHeader>
      <TableBody
        items={tiposCombustible || []}
        isLoading={loading}
        loadingContent={<Spinner color="primary" size="lg" />}
        emptyContent="No se encontraron tipos de combustible"
      >
        {(_tipo) => (
          <TableRow key={_tipo.idMaqintCatTipoCombustible}>
            <TableCell>
              <span className="font-semibold">
                {_tipo.idMaqintCatTipoCombustible}
              </span>
            </TableCell>
            <TableCell>
              <span className="font-semibold">{_tipo.clave}</span>
            </TableCell>
            <TableCell>
              <span className="font-semibold">{_tipo.nombre}</span>
            </TableCell>
            <TableCell>
              <div className="flex justify-center items-center gap-2">
                <Tooltip content="Editar" color="secondary">
                  <Button
                    size="sm"
                    color="secondary"
                    radius="full"
                    onClick={() =>
                      handleShowEditTipoCombustible(
                        _tipo.idMaqintCatTipoCombustible
                      )
                    }
                    isIconOnly
                  >
                    <i className="fas fa-edit"></i>
                  </Button>
                </Tooltip>
                <Tooltip content="Eliminar" color="danger">
                  <Button
                    size="sm"
                    color="danger"
                    radius="full"
                    onClick={() =>
                      handleShowDeleteTipoCombustible(
                        _tipo.idMaqintCatTipoCombustible
                      )
                    }
                    isIconOnly
                  >
                    <i className="fas fa-trash"></i>
                  </Button>
                </Tooltip>
              </div>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

export default ListaTipoCombustible;