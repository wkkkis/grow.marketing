import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";

import { Navbar, Sidebar } from "@/Components";

import { hideSidebar, showSidebar } from "@/redux/reducer/sidebar";

export const AdminLayout = ({ children }) => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        dispatch(hideSidebar());
      } else {
        dispatch(showSidebar());
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const isHidden =
    pathname.includes("/client/") || pathname.includes("download");

  return (
    <div
      className={`flex h-screen font-primary ${
        isHidden ? "hidden" : "visible"
      }`}
    >
      <Sidebar />
      <div className={`flex flex-col overflow-y-scroll w-full`}>
        <Navbar />
        {children}
      </div>
    </div>
  );
};
