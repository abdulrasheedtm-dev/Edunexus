import { FirstSetup } from "./components/first-setup";
import { LandingPage } from "./components/landingpage";
import { Login } from "./components/login";
import { MustChangePassword } from "./components/mustchangepassword";
import { Navigation } from "./components/navigation";
import { BrowserRouter, Routes, Route } from "react-router-dom";
function App() {
  return (
    <div>
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/setup" element={<FirstSetup />} />
          <Route path="/change-password" element={<MustChangePassword />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
