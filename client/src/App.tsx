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
import Compare from "./components/Compare";
import Log from "./components/Log";

function App() {
  return (
    <>
      <AuthProvider>
        <FavoriteProvider>
          <CurrencyProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<Homepage />}>
                  <Route index element={<Navigate to="history" replace />} />
                  <Route path="history" element={<History />} />
                  <Route path="compare" element={<Compare />} />
                  {/* <Route path="favorites" element={<Favorite />} /> */}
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
