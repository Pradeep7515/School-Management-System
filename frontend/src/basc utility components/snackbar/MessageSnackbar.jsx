import * as React from "react";
import Snackbar from "@mui/material/Snackbar";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

export default function MessageSnackbar({ message, messageType, handleClose }) {
  const action = (
    <React.Fragment>
      {/* <Button color="secondary" size="small" onClick={handleClose}>
        UNDO
      </Button> */}
      <IconButton
        size="small"
        aria-label="close"
        color="inherit"
        onClick={handleClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </React.Fragment>
  );

  return (
    <div>
      {messageType}
      <Snackbar
        open={message}
        autoHideDuration={6000}
        onClose={handleClose}
        message={message}
        action={action}
        ContentProps={{
          sx: {
            background: messageType === "success" ? "red" : "green",
            color: "white",
            fontWeight: "bold",
          },
        }}
      />
    </div>
  );
}
