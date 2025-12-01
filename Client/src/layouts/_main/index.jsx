import React from "react";
import { Toaster } from "react-hot-toast";

export const Layout = ({ children }) => {
  return (
    <div className="flex flex-col w-full h-screen bg-[#f6f9fa]">
      <Toaster />
      {children}
    </div>
  );
};
