import React, { useState } from "react";

import Rate from "../components/Rate";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import Livemarkets from "../components/Livemarkets";
import HCFL from "../components/HCFL";
import { Outlet } from "react-router-dom";

const HomePage: React.FC = () => {
  const [sendCurrency, setSendCurrency] = useState("EUR");
  const [receiveCurrency, setReceiveCurrency] = useState("USD");

  return (
    <div className="bg-black h-full p-2 flex flex-col gap-4">
      <Navbar />
      <Livemarkets />
      <Rate
        sendCurrency={sendCurrency}
        setSendCurrency={setSendCurrency}
        receiveCurrency={receiveCurrency}
        setReceiveCurrency={setReceiveCurrency}
      />

      <div className="flex flex-col gap-3">
        <HCFL />
        <Outlet context={{ from: sendCurrency, to: receiveCurrency }} />
      </div>

      <Footer />
    </div>
  );
};

export default HomePage;
