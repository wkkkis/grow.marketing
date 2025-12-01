import { Route, Routes } from "react-router-dom";
import { downloadRoutes } from "./routesConfig";

export const DownloadRoutes = () => {
  return (
    <Routes>
      {downloadRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  );
};
