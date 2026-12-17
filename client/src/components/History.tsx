import React from "react";
import RateChart from "./rate-chart";
import { useOutletContext } from "react-router-dom";

const History: React.FC = () => {
  const { from, to } = useOutletContext<{ from: string; to: string }>();
  return (
    <div className="w-93.75 md:w-300 mx-auto">
      <RateChart from={from} to={to} />
    </div>
  );
};

export default History;
