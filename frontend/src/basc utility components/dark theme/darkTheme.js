import { createTheme } from "@mui/material/styles";

let darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#1E90EF",
    },
    secondary: {
      main: "#ff4081",
    },
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          color: "#FFFFFF",
        },
      },
      h1: {
        fontSize: "2rem",
        fontWeight: 700,
        color: "#FFFFFF",
      },
      body: {
        fontSize: "1rem",
        color: "#FFFFFF",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          color: "#FFFFFF",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#666666",
          },
          "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#FFFFFF",
          },
          "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
            {
              borderColor: "#1E90EF",
            },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#CCCCCC",
          "&.Mui-focused": {
            color: "#FFFFFF",
          },
        },
      },
    },
  },
});

export default darkTheme;
