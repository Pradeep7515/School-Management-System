import React, { useState, useEffect, useContext } from "react";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { AuthContext } from "../../context/AuthContext";

export default function DraggableButton() {
  const { dark, modeChange } = useContext(AuthContext);

  const BUTTON_SIZE = 40; // adjust based on your design
  const MARGIN = 20;

  // start at top-right
  const [position, setPosition] = useState({
    x: window.innerWidth - BUTTON_SIZE - MARGIN,
    y: MARGIN,
  });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setDragging(true);
    setOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragging) return;
      setPosition({
        x: e.clientX - offset.x,
        y: e.clientY - offset.y,
      });
    };

    const handleMouseUp = () => setDragging(false);

    if (dragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, offset]);

  return (
    <div
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        cursor: "pointer",
        zIndex: 9999,
      }}
      onMouseDown={handleMouseDown}
    >
      <button
        onClick={modeChange}
        style={{
          width: BUTTON_SIZE,
          height: BUTTON_SIZE,
          borderRadius: "50%",
          border: "none",
          background: dark ? "#fff" : "#000",
          color: dark ? "#000" : "#fff",
        }}
      >
        {dark ? <DarkModeIcon /> : <LightModeIcon />}
      </button>
    </div>
  );
}
