import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

const categories = [
  { id: "history", label: "History" },
  { id: "compare", label: "Compare" },
  { id: "favorites", label: "Favorites" },
  { id: "log", label: "Log" },
];

const HCFL: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  // label shown on the mobile button, based on the current URL
  const current =
    categories.find((c) => pathname.startsWith(`/${c.id}`))?.label ?? "History";

  return (
    <div className="w-93.75 md:w-259 mx-auto">
      {/* desktop */}
      <div className="hidden md:flex bg-[#171719] rounded-full p-3 gap-3 mt-3">
        {categories.map((cat) => (
          <NavLink
            key={cat.id}
            to={`/${cat.id}`}
            className={({ isActive }) =>
              `uppercase cursor-pointer px-3 ${
                isActive ? "text-white font-semibold" : "text-white/60"
              }`
            }
          >
            {cat.label}
          </NavLink>
        ))}
      </div>

      {/* mobile */}
      <div className="w-93.75 flex flex-col items-start mt-6 py-3 px-2 md:hidden">
        <button
          className="flex items-center justify-center border border-white rounded-2xl w-93.75 px-3 h-9 cursor-pointer"
          onClick={() => setIsOpen((o) => !o)}
        >
          <p className="text-white uppercase">{current}</p>
        </button>

        {isOpen && (
          <ul className="flex flex-col items-center w-93.75 px-3 mt-2">
            {categories.map((cat) => (
              <li key={cat.id}>
                <NavLink
                  to={`/${cat.id}`}
                  onClick={() => setIsOpen(false)}
                  className="text-white uppercase block py-1"
                >
                  {cat.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default HCFL;
