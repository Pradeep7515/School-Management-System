import React from "react";
import Gallery from "./gallery/Gallery";
import Carousel from "./carousel/Carousel";

export default function Home() {
  return (
    <div>
      <Carousel />
      <Gallery />
    </div>
  );
}
