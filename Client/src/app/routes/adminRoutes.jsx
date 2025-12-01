import React from "react";
import { useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";

import { adminRoutes } from "./routesConfig";

export const AdminRoutes = () => {
  const { sidebarStatus } = useSelector((state) => state.sidebar);

  return (
    <div className="flex p-[1rem] w-full">
      <Routes>
        {adminRoutes.map((route) => {
          if (route.path === "/voucher") {
            return (
              <Route
                key={route.path}
                path={route.path}
                element={React.cloneElement(route.element, { sidebarStatus })}
              />
            );
          }
          return (
            <Route key={route.path} path={route.path} element={route.element} />
          );
        })}
      </Routes>
    </div>
  );
};
