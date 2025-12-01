import React from "react";

import Carousel from "./Carousel";
import Cards from "./Cards";

const Home = () => {
  return (
    <div className="h-screen">
      <Cards />
      <div className="text-4xl flex justify-center text-blue-950 font-semibold">
        Offered Programs
      </div>
      <Carousel />
    </div>
  );
};

export default Home;
