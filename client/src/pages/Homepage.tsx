import React from "react";

import Rate from "../components/Rate";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import Livemarkets from "../components/Livemarkets";

const HomePage: React.FC = () => {
  return (
    <div className="bg-black h-full p-2">
      <Navbar />
      <Livemarkets />
      <Rate />

      <Footer />
    </div>
  );
};

export default HomePage;
