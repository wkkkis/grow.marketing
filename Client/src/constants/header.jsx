import {
  HomeOutlined,
  PeopleAltOutlined,
  AssignmentOutlined,
  AccountCircleOutlined,
  LockOutlined,
  LocalAtmOutlined,
  ShoppingCartOutlined,
  CardGiftcardOutlined,
  SettingsOutlined,
  Logout,
} from "@mui/icons-material";

export const linksArray = [
  {
    id: 1,
    title: "DashBoard",
    link: "/",
    icon: <HomeOutlined />,
  },
  {
    id: 2,
    title: "Leads",
    link: "/leads",
    icon: <PeopleAltOutlined />,
  },
  {
    id: 3,
    title: "To Do Tasks",
    icon: <AssignmentOutlined />,
    link: "tasks",
  },
  {
    id: 4,
    title: "User",
    link: "user",
    icon: <AccountCircleOutlined />,
  },
  {
    id: 5,
    title: "Authorization",
    icon: <LockOutlined />,
    link: "/authorization/request",
  },
  {
    id: 6,
    title: "Cash Book",
    icon: <LocalAtmOutlined />,
    link: "cashbook",
  },
  {
    id: 7,
    title: "Sales",
    icon: <ShoppingCartOutlined />,
    link: "sales",
  },
  {
    id: 8,
    title: "Vouchers",
    link: "/voucher",
    icon: <CardGiftcardOutlined />,
  },
  {
    id: 9,
    title: "Settings",
    link: "/setting",
    icon: <SettingsOutlined />,
  },
  {
    id: 10,
    title: "Logout",
    link: "/login",
    icon: <Logout />,
  },
];
