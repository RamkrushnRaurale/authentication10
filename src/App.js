import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import SignUp from "./components/SignUp/SignUp";
import SignIn from "./components/SignIn/SignIn";
import ForgotPassword from "./components/SignIn/ForgotPassword";
import ResetPassword from "./components/SignIn/ResetPassword";

// Layout & Pages
import SideBar from "./components/Dashboard/SideBar"; 
import Dashboard from "./components/Dashboard/Dashboard";
import TextArea from "./components/Dashboard/TextArea";
import Products from "./components/Products/Products";
import Home from "./components/Dashboard/sidebarComp/Home"; 

import { AuthProvider } from "./components/SignIn/AuthContext";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ================= 1. DEFAULT / PUBLIC ROUTES ================= */}
          {/* Forces localhost:3000 to go to Sign In */}
          <Route path="/" element={<Navigate to="/SignIn" replace />} />
          
          <Route path="/SignIn" element={<SignIn />} />
          <Route path="/SignUp" element={<SignUp />} />
          <Route path="/ForgotPassword" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* ================= 2. DASHBOARD LAYOUT ================= */}
          {/* SideBar wraps all these routes. You can access these without logging in. */}
          <Route path="/Dashboard" element={<SideBar />}>
            {/* When you go to /Dashboard, it shows the main Dashboard component */}
            <Route index element={<Dashboard />} />
            
            {/* These render INSIDE the <Outlet /> of SideBar.jsx */}
            <Route path="Home" element={<Home />} />
            <Route path="TextArea" element={<TextArea />} />
            <Route path="Products" element={<Products />} />

            {/* Submenu Routes */}
            <Route path="services/web" element={<h2 style={{ padding: "20px" }}>Web Development</h2>} />
            <Route path="services/app" element={<h2 style={{ padding: "20px" }}>App Development</h2>} />
            <Route path="services/seo" element={<h2 style={{ padding: "20px" }}>SEO Optimization</h2>} />
            <Route path="faqs" element={<h2 style={{ padding: "20px" }}>FAQs Page</h2>} />
            <Route path="contact" element={<h2 style={{ padding: "20px" }}>Contact Page</h2>} />
            <Route path="tickets" element={<h2 style={{ padding: "20px" }}>Tickets Page</h2>} />
            <Route path="about" element={<h2 style={{ padding: "20px" }}>About Us</h2>} />
          </Route>

          {/* Catch-all invalid route */}
          <Route path="*" element={<div style={{ padding: "20px", color: "red" }}><h1>404 - Page Not Found</h1></div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;