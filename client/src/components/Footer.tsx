import React from "react";
import { FaInstagram } from "react-icons/fa";
import { FaFacebookF } from "react-icons/fa6";
import { FaXTwitter } from "react-icons/fa6";

const Footer: React.FC = () => {
  return (
    <div className="w-93.75 md:w-360 mx-auto flex justify-between">
      <div className="flex flex-col items-start gap-1 cursor-pointer">
        <div className="w-6 h-6 sm:w-8 sm:h-8 md:w-8 md:h-8 bg-[#CEF739] rounded-md flex items-center justify-center">
          <p className="text-[14px]">/</p>
        </div>
        <div className="flex flex-col items-start">
          <p className="text-[14px] md:text-[18px] text-white sm:text-[16px] uppercase">
            FX_CHECKER
          </p>
          <p className="text-[10px] text-[#CEF739]/90 text-normal text-start leading-2.5">
            Global Markets. <br className="md:hidden" />
            Pocket-Sized Execution
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <FaInstagram className="text-white text-[14px] md:text-[20px] cursor-pointer hover:text-[#CEF739]" />
        <FaFacebookF className="text-white text-[14px] md:text-[20px] cursor-pointer hover:text-[#CEF739]" />
        <FaXTwitter className="text-white text-[14px] md:text-[20px] cursor-pointer hover:text-[#CEF739]" />
      </div>
    </div>
  );
};

export default Footer;
