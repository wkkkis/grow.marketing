import React from "react";
import { Navigate } from "react-router-dom";

import Home from "@/ClientPanel/Home";

import TranscriptPage from "@/Pages/Transcript/TranscriptPage";
import VoucherPage from "@/Pages/Vouchers/VoucherPage";
import LeadRefunds from "@/Pages/Leads/Refund/Refund";
import {
  AllFollowUps,
  CashBook,
  Clients,
  CreateCashBook,
  CreateSale,
  DashBoard,
  Employees,
  FollowUps,
  ForgotPassword,
  InputCode,
  Inventories,
  Lead,
  Leads,
  Ledger,
  Login,
  Notifications,
  Projects,
  Refunds,
  Register,
  Request,
  ResetPassword,
  Sales,
  Societies,
  Tasks,
  Transcript,
  User,
  ViewCashBook,
  Vouchers,
} from "@/Pages";

export const authRoutes = [
  {
    path: "/auth/register",
    element: <Register />,
  },
  {
    path: "/auth/login",
    element: <Login />,
  },
  {
    path: "/auth/forgot_password",
    element: <ForgotPassword />,
  },
  {
    path: "/auth/newpassword",
    element: <ResetPassword />,
  },
  {
    path: "/auth/forgot_password/enter_code",
    element: <InputCode />,
  },
  {
    path: "/auth/change_password",
    element: <Navigate to="/auth/register" />,
  },
  {
    path: "/",
    element: <Navigate to="/auth/login" />,
  },
  {
    path: "/:anyotherRoutes",
    element: <Navigate to="/auth/login" />,
  },
];

export const adminRoutes = [
  {
    path: "/",
    element: <DashBoard />,
  },
  {
    path: "/dashboard",
    element: <DashBoard />,
  },
  {
    path: "/auth/register",
    element: <Navigate to="/" />,
  },
  {
    path: "/auth/login",
    element: <Navigate to="/" />,
  },
  {
    path: "/myLeads",
    element: <Leads />,
  },
  {
    path: "/leads",
    element: <Leads />,
  },
  {
    path: "/leads/call-reminders",
    element: <AllFollowUps />,
  },
  {
    path: "/leads/ledger",
    element: <Navigate to="/leads" />,
  },
  {
    path: "/leads/ledger/:leadId",
    element: <Ledger />,
  },
  {
    path: "/leads/:leadId",
    element: <Lead />,
  },
  {
    path: "/leads/followUps",
    element: <Navigate to="/leads" />,
  },
  {
    path: "/leads/followUps/:leadId",
    element: <FollowUps />,
  },
  {
    path: "/leads/refund",
    element: <Navigate to="/leads" />,
  },
  {
    path: "/leads/refund/:leadId",
    element: <LeadRefunds />,
  },
  {
    path: "/tasks",
    element: <Tasks />,
  },
  {
    path: "/employees",
    element: <Employees />,
  },
  {
    path: "/inventories",
    element: <Inventories />,
  },
  {
    path: "/societies",
    element: <Societies />,
  },
  {
    path: "/projects",
    element: <Projects />,
  },
  {
    path: "/clients",
    element: <Clients />,
  },
  {
    path: "/users/:userId",
    element: <User />,
  },
  {
    path: "/authorization/request",
    element: <Request />,
  },
  {
    path: "/authorization/refund",
    element: <Refunds />,
  },
  {
    path: "/cashbook",
    element: <CashBook />,
  },
  {
    path: "/cashbook/create",
    element: <CreateCashBook />,
  },
  {
    path: "/view/cashbook",
    element: <ViewCashBook />,
  },
  {
    path: "/sales",
    element: <Sales />,
  },
  {
    path: "/sales/create",
    element: <CreateSale />,
  },
  {
    path: "/transcript",
    element: <Transcript />,
  },
  {
    path: "/voucher",
    element: <Vouchers />,
  },
  {
    path: "/notifications",
    element: <Notifications />,
  },
  {
    path: "/client",
    element: <Home />,
  },
];

export const clientRoutes = [
  {
    path: "/",
    element: <Home />,
  },
];

export const downloadRoutes = [
  {
    path: "/download/transcript",
    element: <TranscriptPage />,
  },
  {
    path: "/download/voucher",
    element: <VoucherPage />,
  },
];
