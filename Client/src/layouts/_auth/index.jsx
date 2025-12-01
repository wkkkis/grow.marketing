import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

export const AuthLayout = ({ children }) => {
  const navigate = useNavigate();
  const { loggedUser } = useSelector((state) => state.user);

  if (loggedUser) {
    navigate.go(-1);

    return null;
  }

  return (
    <div className="flex justify-center items-center w-full">{children}</div>
  );
};
