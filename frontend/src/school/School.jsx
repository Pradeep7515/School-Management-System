import * as React from "react";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import InboxIcon from "@mui/icons-material/MoveToInbox";
import MailIcon from "@mui/icons-material/Mail";
import { Outlet, useNavigate } from "react-router-dom";

//icon
import DashboardCustomizeIcon from "@mui/icons-material/DashboardCustomize";
import PeopleIcon from "@mui/icons-material/People";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SubjectIcon from "@mui/icons-material/Subject";
import ExplicitIcon from "@mui/icons-material/Explicit";
import RecentActorsIcon from "@mui/icons-material/RecentActors";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import EventIcon from "@mui/icons-material/Event";
import HomeIcon from "@mui/icons-material/Home";
import LogoutIcon from "@mui/icons-material/Logout";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import { AuthContext } from "../context/AuthContext";
import GroupsIcon from "@mui/icons-material/Groups";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ListAltIcon from "@mui/icons-material/ListAlt";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import PublishedWithChangesIcon from "@mui/icons-material/PublishedWithChanges";
import DeleteIcon from "@mui/icons-material/Delete";
import { deleteSchool } from "./unitls/schoolApi";

const drawerWidth = 240;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(9)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

export default function School() {
  const { user, authenticated } = React.useContext(AuthContext);

  const theme = useTheme();
  const [open, setOpen] = React.useState(false);

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };
  let navArr = [];

  if (user.role === "SCHOOL") {
    navArr = [
      {
        link: "/",
        component: "Home",
        icon: HomeIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/school/",
        component: "Dashboard",
        icon: DashboardCustomizeIcon,
        roles: ["SCHOOL"],
      },
      {
        link: "/logout",
        component: "Log Out",
        icon: LogoutIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/delete",
        component: "Account Delete",
        icon: DeleteIcon,
        roles: ["SCHOOL"],
      },
    ];
  } else if (user.role === "clerk" || user.role === "principal") {
    navArr = [
      {
        link: "/",
        component: "Home",
        icon: HomeIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/school/",
        component: "Dashboard",
        icon: DashboardCustomizeIcon,
        roles: ["SCHOOL"],
      },

      {
        link: "/school/staff",
        component: "Staff",
        icon: AccountCircleIcon,
        roles: ["SCHOOL"],
      },
      {
        link: "/school/standard",
        component: "Standard",
        icon: ListAltIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/school/class",
        component: "Class",
        icon: FormatListNumberedIcon,
        roles: ["SCHOOL", "principal"],
      },
      {
        link: "/school/subjects",
        component: "Subjects",
        icon: SubjectIcon,
        roles: ["SCHOOL", "principal"],
      },
      {
        link: "/school/students",
        component: "Students",
        icon: PeopleIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/school/teachers",
        component: "Teachers",
        icon: PeopleAltIcon,
        roles: ["SCHOOL", "principal"],
      },
      {
        link: "/school/schedule",
        component: "Schedule",
        icon: EventIcon,
        roles: ["SCHOOL", "clerk"],
      },
      {
        link: "/school/attendance",
        component: "Attendance",
        icon: RecentActorsIcon,
        roles: ["SCHOOL", "clerk"],
      },
      {
        link: "/school/assignments",
        component: "Assignments",
        icon: AssignmentIcon,
        roles: ["SCHOOL"],
      },
      {
        link: "/school/examinations",
        component: "Examinations",
        icon: ExplicitIcon,
        roles: ["SCHOOL", "principal"],
      },
      {
        link: "/school/multiexam",
        component: "Multi Exam",
        icon: ExplicitIcon,
        roles: ["SCHOOL", "principal"],
      },
      {
        link: "/school/event",
        component: "Events",
        icon: EmojiEventsIcon,
        roles: ["SCHOOL", "principal", "clerk"],
      },
      {
        link: "/school/parent-status",
        component: "Parent Status",
        icon: PublishedWithChangesIcon,
        roles: ["SCHOOL", "clerk"],
      },
      {
        link: "/school/notice",
        component: "Notice",
        icon: NotificationsIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/school/fees",
        component: "Fees",
        icon: CurrencyRupeeIcon,
        roles: ["SCHOOL", "clerk"],
      },
      {
        link: "/school/meeting",
        component: "Meetings",
        icon: GroupsIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
      {
        link: "/logout",
        component: "Log Out",
        icon: LogoutIcon,
        roles: ["SCHOOL", "clerk", "principal"],
      },
    ];
  }

  const navigate = useNavigate();
  // const handledNavigation = (link) => {
  //   navigate(link);
  // };

  const handledNavigation = async (link) => {
    if (link === "/delete") {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete your school account? This action cannot be undone."
      );
      if (!confirmDelete) return;

      try {
        const token = localStorage.getItem("token");
        const response = await deleteSchool(token);
        alert(response.message || "School deleted successfully.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      } catch (err) {
        alert(err?.message || "Failed to delete school.");
      }
    } else {
      navigate(link);
    }
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            sx={{
              marginRight: "36px",
              ...(open && { display: "none" }),
            }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            School Management System
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={open}>
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === "rtl" ? (
              <ChevronRightIcon />
            ) : (
              <ChevronLeftIcon />
            )}
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List>
          {navArr
            .filter((navItem) => navItem.roles.includes(user.role)) // only items for current role
            .map((navItem, index) => (
              <ListItem
                button="true"
                key={index}
                onClick={() => handledNavigation(navItem.link)}
              >
                <ListItemIcon>
                  <navItem.icon />
                </ListItemIcon>
                <ListItemText primary={navItem.component} />
              </ListItem>
            ))}
        </List>
        <Divider />
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <DrawerHeader />
        <Outlet />
      </Box>
    </Box>
  );
}
