import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import AdbIcon from "@mui/icons-material/Adb";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";

// const pages = ["Products", "Pricing", "Blog"];

function Navbar() {
  const { user, authenticated } = React.useContext(AuthContext);
  const [pages, setPages] = React.useState([
    { link: "/", component: "Home" },
    { link: "/login", component: "Login" },
    { link: "/register", component: "Register" },
    { link: "/clerkRegister", component: "Staff-Register" },
    // { link: "/principalRegister", component: "PrincipalRegister" },
  ]);
  const [anchorElNav, setAnchorElNav] = React.useState(null);

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const navigate = useNavigate();

  const handleCloseNavMenu = (link) => {
    setAnchorElNav(null);
    navigate(link);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  React.useEffect(() => {
    if (authenticated) {
      setPages([
        // { link: "/", component: "Home" },
        { link: "/logout", component: "Logout" },
        {
          link:
            user?.role?.toLowerCase() === "clerk" ||
            user?.role?.toLowerCase() === "principal"
              ? "/school"
              : `/${user?.role?.toLowerCase()}`,
          component: "Dashboard",
        },
      ]);
    }
  }, [authenticated]);

  return (
    <AppBar position="static">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <AdbIcon sx={{ display: { xs: "none", md: "flex" }, mr: 1 }} />
          <Typography
            variant="h6"
            noWrap
            sx={{
              mr: 2,
              display: { xs: "none", md: "flex" },
              fontFamily: "monospace",
              fontWeight: 700,
              letterSpacing: ".3rem",
              color: "inherit",
              textDecoration: "none",
              cursor: "pointer", // make it look clickable
            }}
            onClick={() => navigate("/")}
          >
            SCHOOL MANAGEMENT SYSTEM
          </Typography>

          {/* Mobile Menu */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
              keepMounted
              transformOrigin={{ vertical: "top", horizontal: "left" }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{ display: { xs: "block", md: "none" } }}
            >
              {pages.map((page, i) => (
                <MenuItem
                  key={i}
                  onClick={() => {
                    handleCloseNavMenu(page.link);
                  }}
                >
                  <Typography sx={{ textAlign: "center" }}>
                    {page.component}
                  </Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* Logo for Mobile */}
          <AdbIcon sx={{ display: { xs: "flex", md: "none" }, mr: 1 }} />
          <Typography
            variant="h5"
            noWrap
            sx={{
              mr: 2,
              display: { xs: "flex", md: "none" },
              flexGrow: 1,
              fontFamily: "monospace",
              fontWeight: 700,
              letterSpacing: ".3rem",
              color: "inherit",
              textDecoration: "none",
            }}
            onClick={() => navigate("/")}
          >
            SCHOOL MANAGEMENT SYSTEM
          </Typography>

          {/* Desktop Menu */}
          {/* Desktop Menu - Left Side (Home, Login, Register) */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {pages
              .filter(
                (page) =>
                  page.component !== "Logout" && page.component !== "Dashboard"
              )
              .map((page, i) => (
                <Button
                  key={i}
                  onClick={() => {
                    handleCloseNavMenu(page.link);
                  }}
                  sx={{ my: 2, color: "white", display: "block" }}
                >
                  {page.component}
                </Button>
              ))}
          </Box>

          {/* Desktop Menu - Right Side (Logout, Dashboard) */}
          <Box sx={{ display: { xs: "none", md: "flex" } }}>
            {pages
              .filter(
                (page) =>
                  page.component === "Logout" || page.component === "Dashboard"
              )
              .map((page, i) => (
                <Button
                  key={i}
                  onClick={() => {
                    handleCloseNavMenu(page.link);
                  }}
                  sx={{ my: 2, color: "white", display: "block" }}
                >
                  {page.component}
                </Button>
              ))}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
