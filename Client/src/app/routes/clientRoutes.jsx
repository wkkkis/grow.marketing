import { Route, Routes } from "react-router-dom";
import { clientRoutes } from "./routesConfig";

export const ClientRoutes = () => {
  return (
    <Routes>
      {clientRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  );
};
