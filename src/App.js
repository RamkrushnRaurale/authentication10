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
import OrderTracking from "./components/Dashboard/OrderTracking";
import TextArea from "./components/Dashboard/TextArea";
import Products from "./components/Products/Products";
import ContactUs from "./components/Dashboard/sidebarComp/ContactUs";
import InfoPage from "./components/Dashboard/sidebarComp/InfoPage";

// IMPORTED YOUR NEW ABOUT US COMPONENT
import AboutUs from "./components/Dashboard/sidebarComp/AboutUs"; 

import { AuthProvider } from "./components/SignIn/AuthContext";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ================= 1. DEFAULT / PUBLIC ROUTES ================= */}
          <Route path="/" element={<Navigate to="/SignIn" replace />} />
          
          <Route path="/SignIn" element={<SignIn />} />
          <Route path="/SignUp" element={<SignUp />} />
          <Route path="/ForgotPassword" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* ================= 2. DASHBOARD LAYOUT ================= */}
          <Route path="/Dashboard" element={<SideBar />}>
            <Route index element={<Dashboard />} />
            
            <Route path="Home" element={<AboutUs />} />
            <Route path="TextArea" element={<TextArea />} />
            <Route path="Products" element={<Products />} />
            <Route path="orders/:orderId" element={<OrderTracking />} />

            {/* Submenu Routes */}
            <Route path="services/web" element={<InfoPage type="web" />} />
            <Route path="services/app" element={<InfoPage type="app" />} />
            <Route path="services/seo" element={<InfoPage type="seo" />} />
            <Route path="faqs" element={<InfoPage type="faqs" />} />
            <Route path="contact" element={<ContactUs />} />
            <Route path="tickets" element={<InfoPage type="tickets" />} />
            <Route path="settings" element={<InfoPage type="settings" />} />
            
            {/* RENDERS YOUR ABOUT US COMPONENT */}
            <Route path="about" element={<AboutUs />} />
          </Route>

          {/* Catch-all invalid route */}
          <Route path="*" element={<div style={{ padding: "20px", color: "red" }}><h1>404 - Page Not Found</h1></div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;