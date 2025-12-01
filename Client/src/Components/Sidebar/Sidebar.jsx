import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, IconButton } from "@mui/material";
import { Close } from "@mui/icons-material";

import SidebarItem from "./SidebarItem";

import { hideSidebar } from "@/redux/reducer/sidebar";
import { adminLinks, employeeLinks } from "@/constants/admin";

const Sidebar = () => {
  //////////////////////////////////////// Variables ////////////////////////////////////////
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { loggedUser } = useSelector((state) => state.user);
  const { sidebarStatus } = useSelector((state) => state.sidebar);

  const [openedMenu, setOpenedMenu] = useState(false);

  const links = loggedUser.role == "employee" ? employeeLinks : adminLinks;

  const handleSidebarToggle = () => {
    if (sidebarStatus) {
      dispatch(hideSidebar());
    } else {
      dispatch(showSidebar());
    }
  };

  return (
    <div
      className={`${
        pathname.includes("/client/") || pathname.includes("download")
          ? "hidden"
          : "visible"
      }`}
    >
      <Box
        className={`w-[220px] sticky top-0 flex flex-col shadow-none h-screen ${
          sidebarStatus ? "md:flex hidden" : "hidden"
        } bg-white z-[1000] border-r-[1px] border-r-[#eeeff0] border-b-[1px] border-b-[#eeeff0]`}
      >
        <a href="/">
          <div className="flex border-b-[1px] border-b-[#eeeff0] h-[4rem] items-center justify-center">
            {!sidebarStatus ? (
              ""
            ) : (
              <img className="w-[100px]" src="/images/adotmarketinglogo.png" />
            )}
          </div>
        </a>

        <div
          style={{ height: "calc(100vh - 4rem)" }}
          className="py-[5px] gap-1 flex flex-col h-fit overflow-y-scroll"
        >
          {links.map((link, index) => (
            <SidebarItem
              item={link}
              key={index}
              openedMenu={openedMenu}
              setOpenedMenu={setOpenedMenu}
              setShowSidebar={handleSidebarToggle}
            />
          ))}
        </div>
      </Box>

      {/* mobile sidebar */}
      {sidebarStatus && (
        <Box className="absolute top-0 left-0 bg-white shadow-box w-[16rem] h-screen md:hidden flex z-[1100]">
          <div className="wrapper flex flex-col w-full h-full overflow-y-scroll p-[10px]">
            <div className="w-full flex justify-between items-center mb-[1rem] h-[4rem]">
              <img
                className="h-[40px]"
                src="/background/A-consultant-logo.png"
              />
              <IconButton onClick={handleSidebarToggle}>
                <Close />
              </IconButton>
            </div>
            <div
              style={{ height: "calc(100vh - 4rem)" }}
              className="flex flex-col gap-[5px] py-[6px] overflow-y-scroll "
            >
              {links.map((link, index) => (
                <SidebarItem
                  item={link}
                  key={index}
                  openedMenu={openedMenu}
                  setOpenedMenu={setOpenedMenu}
                />
              ))}
            </div>
          </div>
        </Box>
      )}
    </div>
  );
};

export default Sidebar;
