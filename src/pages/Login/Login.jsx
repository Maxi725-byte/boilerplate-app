// import {APP_NAME} from "../../"
import { Button, Input, Card, CardBody, Divider } from "@heroui/react";
import { useAuth } from "@hooks/useAuth";
import { useForm } from "react-hook-form";
import { Toaster } from "sonner";
import { DateTime } from "luxon";

const Login = () => {
  const { signin, loading } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  return (
    <section className="w-full h-svh bg-login bg-cover object-cover">
      <div className="flex flex-col items-center justify-center min-h-svh py-2 position-relative bg-black bg-opacity-60">
        <div className="absolute top-0 left-0 p-2 text-2xl text-white">
          <div className="flex items-center">
            <strong>Contabilidad App</strong>
          </div>
        </div>
        <Card className="w-50 sm:w-1/2 lg:w-1/3 grid p-2">
          <CardBody>
            <h3 className="text-xl sm:text-3xl mb-6 ">
              <strong>Iniciar sesión</strong>
            </h3>
            <form
              onSubmit={handleSubmit((data) => {
                signin(data);
              })}
              className="grid"
            >
              <Input
                size="sm"
                className="mb-4"
                type="text"
                label="Usuario"
                isInvalid={!!errors.user}
                errorMessage={
                  errors.user && "Ingrese su usuario para continuar"
                }
                {...register("user", { required: true })}
              />
              <Input
                size="sm"
                className="mb-4"
                type="password"
                label="Contraseña"
                isInvalid={!!errors.pass}
                errorMessage={
                  errors.pass && "Ingrese su contraseña para continuar"
                }
                {...register("pass", { required: true })}
              />
              <Divider className="my-3" />
              <Button
                className="mb-2"
                color="primary"
                type="submit"
                isLoading={loading}
              >
                <span className="text-white">Iniciar sesión</span>
              </Button>
            </form>
          </CardBody>
        </Card>
        <div className="absolute bottom-0 left-0 w-full border-t-1 border-gray-400 p-3 text-start text-white">
          <small>
            Copyright {DateTime.now().year}. Todos los derechos reservados
          </small>
        </div>
      </div>
      <Toaster richColors />
    </section>
  );
};

export default Login;
