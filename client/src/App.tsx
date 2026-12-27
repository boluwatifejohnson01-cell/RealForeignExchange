import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Homepage from "./pages/Homepage";
import { CurrencyProvider } from "./context/CurrencyContext";
import { AuthProvider } from "./context/AuthContext";
import { FavoriteProvider } from "./context/FavoriteContext";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/protected_route";
import History from "./components/History";
import Favorites from "./components/Favorites";
import Compare from "./components/Compare";
import Log from "./components/Log";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      <AuthProvider>
        <FavoriteProvider>
          <CurrencyProvider>
            <BrowserRouter>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: "#363636",
                    color: "#FFFFFF",
                    fontFamily: "Manrope, sans-serif",
                    fontSize: "14px",
                  },

                  success: {
                    iconTheme: {
                      primary: "D87D4A",
                      secondary: "#FFFFFF",
                    },
                  },
                }}
              />
              <Routes>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<Homepage />}>
                  <Route index element={<Navigate to="history" replace />} />
                  <Route path="history" element={<History />} />
                  <Route path="compare" element={<Compare />} />
                  <Route path="favorites" element={<Favorites />} />
                  <Route path="log" element={<Log />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </CurrencyProvider>
        </FavoriteProvider>
      </AuthProvider>
    </>
  );
}

export default App;
