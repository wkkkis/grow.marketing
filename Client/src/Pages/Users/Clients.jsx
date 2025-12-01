import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PiTrashLight, PiShieldCheck } from "react-icons/pi";
import { Add } from "@mui/icons-material";
import { Tooltip } from "@mui/material";
import { CiEdit } from "react-icons/ci";

import IntegrityHistory from "./IntegrityHistory";
import CreateClient from "./CreateClient";
import EditClient from "./EditClient";
import DeleteClient from "./Delete";
import Filter from "./Filter";
import Topbar from "./Topbar";
import User from "./User";

import { Table } from "@/Components";

import { getEmployeeClients, getClients } from "@/redux/action/user";
import { getUserReducer } from "@/redux/reducer/user";

const Clients = () => {
  ////////////////////////////////////// VARIABLES /////////////////////////////////////
  const dispatch = useDispatch();
  const { clients, isFetching, error, loggedUser } = useSelector(
    (state) => state.user
  );

  const columns = [
    {
      field: "uid",
      headerName: "ID",
      width: 70,
      headerClassName: "super-app-theme--header",
      renderCell: (params) => (
        <Tooltip title={""}>
          <span className="font-primary capitalize">{params.row.uid}</span>
        </Tooltip>
      ),
    },
    {
      headerClassName: "super-app-theme--header",
      field: "Client Name",
      headerName: "Client Name",
      width: "200",
      renderCell: (params) => (
        <div className="capitalize text-[#20aee3] font-primary hover:text-[#007bff] cursor-pointer font-light">
          {params.row.firstName} {params.row.lastName}
        </div>
      ),
    },
    {
      field: "username",
      headerName: "Client Username",
      headerClassName: "super-app-theme--header",
      width: "200",
      renderCell: (params) => (
        <div className="capitalize font-primary">{params.row.username}</div>
      ),
    },
    {
      field: "phone",
      headerName: "Phone",
      headerClassName: "super-app-theme--header",
      width: "150",
      renderCell: (params) => (
        <div className="font-primary">{params.row.phone}</div>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      headerClassName: "super-app-theme--header",
      width: "220",
      renderCell: (params) => (
        <div className="font-primary">{params.row?.email}</div>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 180,
      headerClassName: "super-app-theme--header",
      renderCell: (params) => (
        <div className="flex gap-[10px]">
          <Tooltip placement="top" title="View Integrity History" arrow>
            <PiShieldCheck
              onClick={() => handleOpenIntegrityModal(params.row)}
              className="cursor-pointer text-blue-500 text-[23px] hover:text-blue-600"
            />
          </Tooltip>
          <Tooltip placement="top" title="Edit" arrow>
            <CiEdit
              onClick={() => handleOpenEditModal(params.row)}
              className="cursor-pointer text-green-500 text-[23px] hover:text-green-600"
            />
          </Tooltip>
          {loggedUser?.role != "employee" && (
            <Tooltip placement="top" title="Delete" arrow>
              <PiTrashLight
                onClick={() => handleOpenDeleteModal(params.row._id)}
                className="cursor-pointer text-red-500 text-[23px] hover:text-red-400"
              />
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  ////////////////////////////////////// STATES ////////////////////////////////////////
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openIntegrityModal, setOpenIntegrityModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [openFilters, setOpenFilters] = useState("");
  const [openUser, setOpenUser] = useState(false);

  ////////////////////////////////////// USE EFFECTS ////////////////////////////////////
  useEffect(() => {
    loggedUser.role == "employee"
      ? dispatch(getEmployeeClients())
      : dispatch(getClients());
  }, []);

  ////////////////////////////////////// FUNCTIONS //////////////////////////////////////////
  const handleClickOpen = () => {
    setOpenUser(true);
  };
  const handleOpenCreateModal = () => {
    setOpenCreateModal(true);
  };
  const handleOpenEditModal = (client) => {
    dispatch(getUserReducer(client));
    setOpenEditModal(true);
  };
  const handleOpenDeleteModal = (userId) => {
    setSelectedUserId(userId);
    setOpenDeleteModal(true);
  };
  const handleOpenIntegrityModal = (client) => {
    setSelectedClient(client);
    setOpenIntegrityModal(true);
  };

  return (
    <div className="w-full">
      <CreateClient
        open={openCreateModal}
        setOpen={setOpenCreateModal}
        scroll="paper"
      />
      <EditClient open={openEditModal} setOpen={setOpenEditModal} />
      <DeleteClient
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        userId={selectedUserId}
      />
      <IntegrityHistory
        open={openIntegrityModal}
        setOpen={setOpenIntegrityModal}
        client={selectedClient}
      />
      <Filter open={openFilters} setOpen={setOpenFilters} />
      <User open={openUser} setOpen={setOpenUser} />

      <div className="flex justify-between items-center mb-5">
        <Topbar />
        <Tooltip title="Add New Client" placement="top" arrow>
          <button
            onClick={handleOpenCreateModal}
            className="bg-primary-red hover:bg-red-400 transition-all text-white w-[44px] h-[44px] flex justify-center items-center rounded-full shadow-xl"
          >
            <Add />
          </button>
        </Tooltip>
      </div>

      <Table
        rows={clients}
        columns={columns}
        isFetching={isFetching}
        error={error}
        rowsPerPage={10}
      />
    </div>
  );
};

export default Clients;
