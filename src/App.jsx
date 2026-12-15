import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import PublicRoute from "@src/routes/PublicRoute";
import Loading from "@components/Loading";

function App() {
  const Login = lazy(() => {
    return new Promise((resolve) => {
      resolve(import("./pages/Login/Login"));
    });
  });

  const Home = lazy(() => {
    return new Promise((resolve) => {
      resolve(import("./pages/Home/Home"));
    });
  });

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/">
          <Route
            index
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route path="/*" element={<Home />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
