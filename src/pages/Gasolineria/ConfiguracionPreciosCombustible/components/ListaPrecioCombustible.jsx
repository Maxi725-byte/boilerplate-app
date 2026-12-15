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

const ListaPrecioCombustible = ({
  loading,
  dataPrecioCombustible,
  handleShowEditPrecioCombustible,
  handleShowDeletePrecioCombustible,
  handleLoadListaPrecioCombustible,
  needle,
}) => {
  const { preciosCombustible, paginacion } = dataPrecioCombustible;

  const totalPages = useMemo(() => {
    return Math.ceil(paginacion?.total / paginacion?.limit);
  }, [paginacion?.total, paginacion?.limit]);

  return (
    <Table
      aria-label="Tabla precios de combustible"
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
                  handleLoadListaPrecioCombustible(e, needle);
                }}
              />
            )}
          </div>
        </div>
      }
    >
      <TableHeader>
        <TableColumn colSpan={1}>CIUDAD</TableColumn>
        <TableColumn colSpan={1}>TIPO DE COMBUSTIBLE</TableColumn>
        <TableColumn colSpan={1}>PRECIO / LITRO</TableColumn>
        <TableColumn colSpan={1}>VIGENTE DESDE</TableColumn>
        <TableColumn colSpan={1} className="text-center">
          ACCIONES
        </TableColumn>
      </TableHeader>
      <TableBody
        items={preciosCombustible || []}
        isLoading={loading}
        loadingContent={<Spinner color="primary" size="lg" />}
        emptyContent="No se encontraron precios de combustible"
      >
        {(_precio) => (
          <TableRow key={_precio.idMaqintCatPreciosCombustible}>
            <TableCell>
              <span className="font-semibold">{_precio.ciudad}</span>
            </TableCell>
            <TableCell>
              <span>{_precio.tipoCombustible}</span>
            </TableCell>
            <TableCell>
              <span className="font-semibold">
                ${parseFloat(_precio.precioLitro).toFixed(2)}
              </span>
            </TableCell>
            <TableCell>
              <span>{new Date(_precio.vigenteDesde).toLocaleDateString()}</span>
            </TableCell>
            <TableCell>
              <div className="flex justify-center items-center gap-2">
                <Tooltip content="Editar" color="secondary">
                  <Button
                    size="sm"
                    color="secondary"
                    radius="full"
                    onPress={() =>
                      handleShowEditPrecioCombustible(
                        _precio.idMaqintCatPreciosCombustible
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
                    onPress={() =>
                      handleShowDeletePrecioCombustible(
                        _precio.idMaqintCatPreciosCombustible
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

export default ListaPrecioCombustible;