import { useState } from "react";
import SwipeableViews from "react-swipeable-views";
import { Typography, Box, Button } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

const carouseItems = [
  {
    image: "https://images.unsplash.com/photo-1636772523547-5577d04e8dc1?w=60",
    title: "Explore Our Classrooms",
    description:
      "Explore our classrooms and learn about the different subjects we offer.",
  },
  {
    image: "https://images.unsplash.com/photo-1679785580069-657e6d23698c?w=600",
    title: "Empowering Students",
    description: "Empowering students to reach their full potential.",
  },
  {
    image: "https://images.unsplash.com/photo-1560361635-9d6b6befc49b?w=600",
    title: "Learning Tools",
    description: "Learning tools to make learning fun and engaging.",
  },
];

export default function Carousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleNext = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % carouseItems.length);
  };

  const handleBack = () => {
    setActiveIndex((prevIndex) =>
      prevIndex === 0 ? carouseItems.length - 1 : prevIndex - 1
    );
  };
  const navButtonStyle = {
    backgroundColor: "#2c2f33",
    color: "#fff",
    "&:hover": { backgroundColor: "#3a3f44" },
  };

  return (
    <Box sx={{ position: "relative", width: "100%" }}>
      <SwipeableViews
        index={activeIndex}
        onChangeIndex={(index) => setActiveIndex(index)}
      >
        {carouseItems.map((item, index) => (
          <Box
            key={index}
            sx={{ position: "relative", textAlign: "center", color: "white" }}
          >
            <img
              src={item.image}
              alt={item.title}
              style={{
                width: "100%",
                height: "70vh",
                objectFit: "cover",
                minHeight: "400px",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: 20,
                left: "50%",
                transform: "translateX(-50%)",
                bgcolor: "rgba(0, 0, 0, 0.6)",
                padding: "10px 20px",
                borderRadius: 1,
              }}
            >
              <Typography variant="h5">{item.title}</Typography>
              <Typography variant="body1">{item.description}</Typography>
            </Box>
          </Box>
        ))}
      </SwipeableViews>

      {/* Navigation Buttons */}
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: 0,
          transform: "translateY(-50%)",
          zIndex: 1,
        }}
      >
        {localStorage.getItem("mode") === "true" ? (
          <Button variant="contained" onClick={handleBack} sx={navButtonStyle}>
            <ArrowBackIosIcon />
          </Button>
        ) : (
          <Button variant="contained" onClick={handleBack}>
            <ArrowBackIosIcon />
          </Button>
        )}
      </Box>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          right: 0,
          transform: "translateY(-50%)",
          zIndex: 1,
        }}
      >
        {localStorage.getItem("mode") === "true" ? (
          <Button variant="contained" onClick={handleNext} sx={navButtonStyle}>
            <ArrowForwardIosIcon />
          </Button>
        ) : (
          <Button variant="contained" onClick={handleNext}>
            <ArrowForwardIosIcon />
          </Button>
        )}
      </Box>
    </Box>
  );
}
