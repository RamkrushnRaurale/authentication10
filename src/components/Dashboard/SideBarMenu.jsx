import React, { useState } from "react";
import { Link } from "react-router-dom";

import LogoImg from "../Assets/Images/images.png"; 

export default function SideBarMenu({ closeMobileDrawer }) {
    const [openSubmenu, setOpenSubmenu] = useState(null);

    const toggleSubmenu = (menuName) => {
        setOpenSubmenu((prev) => (prev === menuName ? null : menuName));
    };

    return (
        <ul className="sidebar-nav">
            <li className="sidebar-item">
                <Link className="sidebar-link" to="/" onClick={closeMobileDrawer}>
                    <img src={LogoImg} alt="Logo" className="sidebar-logo" />
                    <span className="sidebar-text">My App</span>
                </Link>
            </li>

            {/* Notice paths do NOT have a leading slash so they nest correctly */}
            <li className="sidebar-item">
                <Link className="sidebar-link" to="/Dashboard" onClick={closeMobileDrawer}>
                    <i className="fas fa-home"></i>
                    <span className="sidebar-text">Dashboard</span>
                </Link>
            </li>

            <li className="sidebar-item">
                <Link className="sidebar-link" to="Home" onClick={closeMobileDrawer}>
                    <i className="fas fa-file-alt"></i>
                    <span className="sidebar-text">Home</span>
                </Link>
            </li>

            {/* ================= SUBMENU 1 (Services) ================= */}
            <li className="sidebar-item">
                <div 
                    className={`sidebar-link submenu-toggle ${openSubmenu === 'services' ? 'active' : ''}`}
                    onClick={() => toggleSubmenu('services')}
                >
                    <i className="fas fa-cog"></i>
                    <span className="sidebar-text">Services</span>
                    <i className={`fas fa-chevron-down arrow-icon ${openSubmenu === 'services' ? 'open' : ''}`}></i>
                </div>

                <ul className={`sidebar-submenu ${openSubmenu === 'services' ? 'open' : ''}`}>
                    <li>
                        <Link to="services/web" onClick={closeMobileDrawer}>Web Development</Link>
                    </li>
                    <li>
                        <Link to="services/app" onClick={closeMobileDrawer}>App Development</Link>
                    </li>
                    <li>
                        <Link to="services/seo" onClick={closeMobileDrawer}>SEO Optimization</Link>
                    </li>
                </ul>
            </li>

            {/* ================= SUBMENU 2 (Support) ================= */}
            <li className="sidebar-item">
                <div 
                    className={`sidebar-link submenu-toggle ${openSubmenu === 'support' ? 'active' : ''}`}
                    onClick={() => toggleSubmenu('support')}
                >
                    <i className="fas fa-question-circle"></i>
                    <span className="sidebar-text">Support</span>
                    <i className={`fas fa-chevron-down arrow-icon ${openSubmenu === 'support' ? 'open' : ''}`}></i>
                </div>

                <ul className={`sidebar-submenu ${openSubmenu === 'support' ? 'open' : ''}`}>
                    <li>
                        <Link to="faqs" onClick={closeMobileDrawer}>FAQs</Link>
                    </li>
                    <li>
                        <Link to="contact" onClick={closeMobileDrawer}>Contact Us</Link>
                    </li>
                    <li>
                        <Link to="tickets" onClick={closeMobileDrawer}>My Tickets</Link>
                    </li>
                </ul>
            </li>

            <li className="sidebar-item">
                <Link className="sidebar-link" to="about" onClick={closeMobileDrawer}>
                    <i className="fas fa-user-circle"></i>
                    <span className="sidebar-text">About Us</span>
                </Link>
            </li>
        </ul>
    );
}