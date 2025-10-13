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

function Navbar() {
  const { user, authenticated } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const [pages, setPages] = React.useState([
    { link: "/", component: "Home" },
    { link: "/login", component: "Login" },
  ]);

  const registerPages = [
    { link: "/register", component: "Register" },
    { link: "/clerkRegister", component: "Staff-Register" },
    { link: "/parent/register", component: "Parent-Register" },
  ];

  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElRegisterDesktop, setAnchorElRegisterDesktop] =
    React.useState(null);
  const [anchorElRegisterMobile, setAnchorElRegisterMobile] =
    React.useState(null);

  React.useEffect(() => {
    if (authenticated && user) {
      // ✅ If logged in
      setPages([
        { link: "/logout", component: "Logout" },
        {
          link:
            user.role?.toLowerCase() === "clerk" ||
            user.role?.toLowerCase() === "principal"
              ? "/school"
              : `/${user.role?.toLowerCase()}`,
          component: "Dashboard",
        },
      ]);
    } else {
      // ✅ If logged out
      setPages([
        { link: "/", component: "Home" },
        { link: "/login", component: "Login" },
      ]);
    }
  }, [authenticated, user]);

  const handleOpenNavMenu = (event) => setAnchorElNav(event.currentTarget);
  const handleCloseNavMenu = (link) => {
    setAnchorElNav(null);
    if (link) navigate(link);
  };

  const handleOpenRegisterDesktop = (event) =>
    setAnchorElRegisterDesktop(event.currentTarget);
  const handleCloseRegisterDesktop = (link) => {
    setAnchorElRegisterDesktop(null);
    if (link) navigate(link);
  };

  const handleOpenRegisterMobile = (event) =>
    setAnchorElRegisterMobile(event.currentTarget);
  const handleCloseRegisterMobile = (link) => {
    setAnchorElRegisterMobile(null);
    if (link) navigate(link);
  };

  return (
    <AppBar position="static">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          {/* Logo for Desktop */}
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
              cursor: "pointer",
            }}
            onClick={() => navigate("/")}
          >
            SCHOOL MANAGEMENT SYSTEM
          </Typography>

          {/* Mobile Menu Icon */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="menu"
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
              onClose={() => handleCloseNavMenu()}
            >
              {pages.map((page) => (
                <MenuItem
                  key={page.link}
                  onClick={() => handleCloseNavMenu(page.link)}
                >
                  <Typography textAlign="center">{page.component}</Typography>
                </MenuItem>
              ))}

              {/* Mobile Register Dropdown - only show if not authenticated */}
              {!authenticated && (
                <MenuItem onClick={handleOpenRegisterMobile}>
                  <Typography textAlign="center">Register</Typography>
                </MenuItem>
              )}
            </Menu>
            <Menu
              anchorEl={anchorElRegisterMobile}
              open={Boolean(anchorElRegisterMobile)}
              onClose={() => handleCloseRegisterMobile()}
              anchorOrigin={{ vertical: "top", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
            >
              {registerPages.map((page) => (
                <MenuItem
                  key={page.link}
                  onClick={() => handleCloseRegisterMobile(page.link)}
                >
                  {page.component}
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

          {/* Desktop Menu Left */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {pages
              .filter(
                (page) =>
                  page.component !== "Logout" && page.component !== "Dashboard"
              )
              .map((page) => (
                <Button
                  key={page.link}
                  onClick={() => handleCloseNavMenu(page.link)}
                  sx={{ my: 2, color: "white", display: "block" }}
                >
                  {page.component}
                </Button>
              ))}
          </Box>

          {/* Desktop Menu Right */}
          <Box
            sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}
          >
            {/* Desktop Register Dropdown - only if not authenticated */}
            {!authenticated && (
              <>
                <Button
                  onClick={handleOpenRegisterDesktop}
                  sx={{ my: 2, color: "white", display: "block" }}
                >
                  Register
                </Button>
                <Menu
                  anchorEl={anchorElRegisterDesktop}
                  open={Boolean(anchorElRegisterDesktop)}
                  onClose={() => handleCloseRegisterDesktop()}
                  anchorOrigin={{ vertical: "top", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  {registerPages.map((page) => (
                    <MenuItem
                      key={page.link}
                      onClick={() => handleCloseRegisterDesktop(page.link)}
                    >
                      {page.component}
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}

            {/* Clerk / Principal Button */}
            {(user?.role?.toLowerCase() === "clerk" ||
              user?.role?.toLowerCase() === "principal") && (
              <Button
                onClick={() => navigate("/school")}
                sx={{ my: 2, color: "white", display: "block", ml: 2 }}
              >
                {user.role.toLowerCase() === "clerk" ? "Clerk" : "Principal"}
              </Button>
            )}

            {/* Logout / Dashboard */}
            {pages
              .filter(
                (page) =>
                  page.component === "Logout" || page.component === "Dashboard"
              )
              .map((page) => (
                <Button
                  key={page.link}
                  onClick={() => handleCloseNavMenu(page.link)}
                  sx={{ my: 2, color: "white", display: "block", ml: 2 }}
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
