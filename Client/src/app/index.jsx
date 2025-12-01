import React from "react";
import { useSelector } from "react-redux";

import { Layout, AdminLayout, AuthLayout } from "@/layouts";

import { DownloadRoutes } from "./routes/downloadRoutes";
import { ClientRoutes } from "./routes/clientRoutes";
import { AdminRoutes } from "./routes/adminRoutes";
import { AuthRoutes } from "./routes/authRoutes";

import "./index.css";

const App = () => {
  const { loggedUser } = useSelector((state) => state.user);

  return (
    <Layout>
      {!loggedUser ? (
        <AuthLayout>
          <AuthRoutes />
        </AuthLayout>
      ) : loggedUser.role !== "client" ? (
        <AdminLayout>
          <AdminRoutes />
        </AdminLayout>
      ) : (
        <ClientRoutes />
      )}
      <DownloadRoutes />
    </Layout>
  );
};

export default App;
