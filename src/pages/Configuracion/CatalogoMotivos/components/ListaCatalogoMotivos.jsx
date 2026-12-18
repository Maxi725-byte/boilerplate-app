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

const ListaCatalogoMotivos = ({
  loading,
  dataCatalogoMotivo,
  handleShowEditCatalogoMotivo,
  handleShowDeleteCatalogoMotivo,
  handleLoadListaCatalogoMotivos,
  needle,
}) => {
  const { motivos, paginacion } = dataCatalogoMotivo;

  const totalPages = useMemo(() => {
    return Math.ceil(paginacion?.total / paginacion?.limit);
  }, [paginacion?.total, paginacion?.limit]);

  return (
    <Table
      aria-label="Tabla motivos facturas"
      disabledBehavior={"all"}
      classNames={{
        wrapper: "h-[calc(100vh-11rem)]",
      }}
      bottomContentPlacement="outside"
      bottomContent={
        <div className="grid md:flex md:justify-end gap-2 items-center w-full">
          <div>
            {paginacion?.total > paginacion?.limit > 0 && (
              <Pagination
                size="sm"
                className="w-full"
                showControls
                total={totalPages}
                page={paginacion?.pagina || 1}
                onChange={(e) => {
                  handleLoadListaCatalogoMotivos(e, needle);
                }}
              />
            )}
          </div>
        </div>
      }
    >
      <TableHeader>
        <TableColumn colSpan={1}>#</TableColumn>
        <TableColumn colSpan={1}>MOTIVO</TableColumn>
        <TableColumn colSpan={1} className="text-center">
          ACCIONES
        </TableColumn>
      </TableHeader>
      <TableBody
        items={motivos || []}
        isLoading={loading}
        loadingContent={<Spinner color="primary" size="lg" />}
        emptyContent="No se encontraron estatus de facturación"
      >
        {(_motivo) => (
          <TableRow key={_motivo.idcatMotivosEstatusFacturacion}>
            <TableCell>
              <span className="font-semibold">
                {_motivo.idcatMotivosEstatusFacturacion}
              </span>
            </TableCell>
            <TableCell>
              <span className="font-semibold">{_motivo.motivo}</span>
            </TableCell>
            <TableCell>
              <div className="flex justify-center items-center gap-2">
                <Tooltip content="Editar" color="secondary">
                  <Button
                    size="sm"
                    color="secondary"
                    radius="full"
                    onClick={() =>
                      handleShowEditCatalogoMotivo(
                        _motivo.idcatMotivosEstatusFacturacion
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
                      handleShowDeleteCatalogoMotivo(
                        _motivo.idcatMotivosEstatusFacturacion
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

export default ListaCatalogoMotivos;
