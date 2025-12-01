import { Route, Routes } from "react-router-dom";
import { authRoutes } from "./routesConfig";

export const AuthRoutes = () => {
  return (
    <Routes>
      {authRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  );
};
