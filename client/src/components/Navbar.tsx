import { IoMenu } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import { useState } from "react";

const Navbar = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();

    navigate("/");
  };

  return (
    <div className="w-93.75 sm:w-3xl md:w-360 h-full bg-[#0A0A0A] px-2 py-4 sm:px-4 md:px-4 flex items-center justify-between relative mx-auto">
      <div className="flex items-center gap-[6.15px]">
        <div className="w-4 h-4 sm:w-6.5 sm:h-6.5 md:w-6.5 md:h-6.5 bg-[#CEF739] rounded-md flex items-center justify-center">
          <p className="text-[15px]">/</p>
        </div>
        <p className="text-[15px] text-white sm:text-[16px] md:text-[16px] uppercase">
          FX_CHECKER
        </p>
      </div>

      <div className="flex items-center gap-2 ">
        <div>
          <button type="button" onClick={() => setIsOpen((prev) => !prev)}>
            <IoMenu className="text-white text-[30px] cursor-pointer sm:hidden md:hidden" />
          </button>
        </div>

        <div
          className={`flex flex-col items-center py-2 justify-between gap-1.5 absolute sm:relative md:relative sm:w-90 md:w-200 sm:flex-row md:flex-row bg-[#0A0A0A] min-h-60 w-45 right-0 top-13 ${isOpen ? "scale-y-100" : "scale-y-0"} z-20 md:min-h-0 md:top-0 md:gap-0 md:scale-y-100`}
        >
          <div className="sm:flex md:flex w-45 md:w-120 sm:w-120 sm:items-center md:item-center">
            <p className="text-[12px] sm:text-[14px] md:text-[14px] text-[#9D9D9D] uppercase text-left hover:text-[#CEF739] cursor-pointer transition-colors hover:bg-[#9D9D9D]/50 w-full p-2 md:hover:bg-transparent sm:hover:bg-transparent sm:p-0 md:p-0">
              55 CURRENCIES
            </p>
            <span className="text-[14px] text-[#9D9D9D] uppercase hidden sm:flex md:flex md:justify-center md:items-center pb-2">
              .
            </span>
            <p className="text-[12px] sm:text-[14px] md:text-[14px] text-[#9D9D9D] uppercase text-left hover:text-[#CEF739] cursor-pointer transition-colors hover:bg-[#9D9D9D]/50 w-full p-2 md:hover:bg-transparent sm:hover:bg-transparent sm:flex sm:justify-center sm:p-0 md:p-0">
              EOD
            </p>
            <span className="text-[14px] text-[#9D9D9D] uppercase hidden sm:flex md:flex pb-2">
              .
            </span>
            <p className="text-[12px] sm:text-[14px] md:text-[14px] text-[#9D9D9D] uppercase text-left hover:text-[#CEF739] cursor-pointer transition-colors hover:bg-[#9D9D9D]/50 w-full p-2 md:hover:bg-transparent sm:hover:bg-transparent sm:flex sm:justify-center sm:p-0 md:p-0">
              ECB DATA
            </p>
          </div>

          <div className="flex flex-col items-start justify-start gap-2 w-42 md:gap-2 md:w-70 sm:flex-row md:flex-row">
            {user ? (
              <>
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 md:w-10 md:h-10 shrink-0 self-center rounded-full border-2 border-white object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 md:w-10 md:h-10 shrink-0 rounded-full border-2 border-white flex items-center justify-center">
                    <p className="text-white text-[12px] md:text-[14px] font-medium">
                      {user.name?.slice(0, 2).toUpperCase()}
                    </p>
                  </div>
                )}

                <button
                  onClick={handleLogout}
                  className="border border-[#9D9D9D] w-30 flex items-center justify-center py-0.5 md:py-2 cursor-pointer group"
                >
                  <p className="text-white text-[12px] md:text-[14px] group-hover:text-[#CEF739] transition-colors">
                    Logout
                  </p>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="border border-[#9D9D9D] w-full flex items-center justify-center py-0.5 md:py-2 cursor-pointer group"
                >
                  <p className="text-white text-[12px] md:text-[14px] group-hover:text-[#CEF739] transition-colors">
                    Login
                  </p>
                </Link>
                <Link
                  to="/register"
                  className="bg-[#CEF739] w-full flex items-center justify-center py-0.5 md:py-2 hover:bg-[#4D6104] group cursor-pointer"
                >
                  <p className="text-[#0A0A0A] text-[12px] group-hover:text-white md:text-[14px]">
                    Register
                  </p>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
