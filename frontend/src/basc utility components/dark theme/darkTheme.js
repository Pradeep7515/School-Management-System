import { createTheme } from "@mui/material/styles";

let darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#1E90EF" },
    secondary: { main: "#ff4081" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // Override react-big-calendar styles globally
        ".rbc-today": {
          backgroundColor: "#4a4e51 !important", // today column
        },
        ".rbc-time-slot": {
          backgroundColor: "#2c2f33", // dark background for other time slots
          color: "#fff",
        },
        ".rbc-event": {
          backgroundColor: "#1E90EF",
          color: "#fff",
          borderRadius: "4px",
          border: "none",
        },
        ".rbc-header": {
          backgroundColor: "#2c2f33",
          color: "#fff",
        },
        ".rbc-month-row .rbc-header": {
          backgroundColor: "#2c2f33",
          color: "#fff",
        },
        ".rbc-today .rbc-day-bg": {
          backgroundColor: "#4a4e51 !important",
        },

        // Toolbar (Day/Week/Month/Agenda, Today, Back, Next) styles
        ".rbc-toolbar": {
          backgroundColor: "#2c2f33",
          color: "#fff",
          border: "none",
        },
        ".rbc-toolbar .rbc-toolbar-label": {
          color: "#fff",
          fontWeight: 600,
        },
        ".rbc-toolbar button": {
          color: "#fff",
          backgroundColor: "transparent",
          borderColor: "#666",
        },
        ".rbc-btn-group button": {
          color: "#fff",
          backgroundColor: "transparent",
          borderColor: "#666",
        },
        ".rbc-toolbar button:hover, .rbc-btn-group button:hover": {
          color: "#fff",
          backgroundColor: "#3a3f44",
          borderColor: "#888",
        },
        ".rbc-toolbar button:focus, .rbc-btn-group button:focus": {
          color: "#fff",
          backgroundColor: "#3a3f44",
          borderColor: "#1E90EF",
          outline: "none",
        },
        ".rbc-btn-group .rbc-active": {
          color: "black",
          backgroundColor: "#1E90EF",
          borderColor: "#1E90EF",
        },
      },
    },

    MuiBox: {
      styleOverrides: {
        ".css-13eic7x:hover": {
          backgroundColor: "#e4e8ec",
          color: "black",
        },
      },
    },

    MuiTypography: {
      styleOverrides: {
        root: { color: "#FFFFFF" },
        h1: { fontSize: "2rem", fontWeight: 700, color: "#FFFFFF" },
        body: { fontSize: "1rem", color: "#FFFFFF" },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          color: "#FFFFFF",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#666666" },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#FFFFFF",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#1E90EF",
          },
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#CCCCCC",
          "&.Mui-focused": { color: "#FFFFFF" },
        },
      },
    },
  },
});

export default darkTheme;
