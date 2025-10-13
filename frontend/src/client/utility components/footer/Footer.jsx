import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import React from "react";
import { useTheme } from "@mui/material/styles";

export default function Footer() {
  const theme = useTheme();
  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          backgroundColor: theme.palette.background.footer,
        }}
        component={"div"}
      >
        <Typography variant="h5"> School Management System</Typography>
        <Typography variant="p"> Copyright@2025</Typography>
      </Box>
    </>
  );
}
