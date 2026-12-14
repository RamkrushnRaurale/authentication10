import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../SignIn/AuthContext";

import LogoImg from "../Assets/Images/images.png"; 

export default function SideBarMenu({ closeMobileDrawer }) {
    const [openSubmenu, setOpenSubmenu] = useState(null);
    const location = useLocation();
    const { user } = useAuth();
    const profileName = user?.username || user?.name || user?.email || "My Profile";
    const profileInitials = user
        ? profileName
            .split(/\s+/)
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "";

    useEffect(() => {
        if (location.pathname.includes("/services/")) {
            setOpenSubmenu("services");
        } else if (
            ["/Dashboard/faqs", "/Dashboard/contact", "/Dashboard/tickets"].includes(location.pathname)
        ) {
            setOpenSubmenu("support");
        }
    }, [location.pathname]);

    const toggleSubmenu = (menuName) => {
        setOpenSubmenu((prev) => (prev === menuName ? null : menuName));
    };

    return (
        <div className="sidebar-menu-layout">
            <ul className="sidebar-nav">
                <li className="sidebar-item">
                    <Link className="sidebar-link" to="/Dashboard/about" onClick={closeMobileDrawer}>
                        <img src={LogoImg} alt="Logo" className="sidebar-logo" />
                        <span className="sidebar-text">MyApp</span>
                    </Link>
                </li>

                <li className="sidebar-item">
                    <NavLink className="sidebar-link" to="/Dashboard" end onClick={closeMobileDrawer}>
                        <i className="fas fa-home"></i>
                        <span className="sidebar-text">Ecommerce Cart</span>
                    </NavLink>
                </li>

                <li className="sidebar-item">
                    <button
                        type="button"
                        className={`sidebar-link submenu-toggle ${openSubmenu === 'services' ? 'active' : ''}`}
                        onClick={() => toggleSubmenu('services')}
                        aria-expanded={openSubmenu === "services"}
                        aria-controls="services-submenu"
                    >
                        <i className="fas fa-cog"></i>
                        <span className="sidebar-text">Services</span>
                        <i className={`fas fa-chevron-down arrow-icon ${openSubmenu === 'services' ? 'open' : ''}`}></i>
                    </button>

                    <ul
                        id="services-submenu"
                        className={`sidebar-submenu ${openSubmenu === 'services' ? 'open' : ''}`}
                        inert={openSubmenu !== "services"}
                    >
                        <li>
                            <NavLink to="services/web" onClick={closeMobileDrawer}>Web Development</NavLink>
                        </li>
                        <li>
                            <NavLink to="services/app" onClick={closeMobileDrawer}>App Development</NavLink>
                        </li>
                        <li>
                            <NavLink to="services/seo" onClick={closeMobileDrawer}>SEO Optimization</NavLink>
                        </li>
                    </ul>
                </li>

                <li className="sidebar-item">
                    <button
                        type="button"
                        className={`sidebar-link submenu-toggle ${openSubmenu === 'support' ? 'active' : ''}`}
                        onClick={() => toggleSubmenu('support')}
                        aria-expanded={openSubmenu === "support"}
                        aria-controls="support-submenu"
                    >
                        <i className="fas fa-question-circle"></i>
                        <span className="sidebar-text">Support</span>
                        <i className={`fas fa-chevron-down arrow-icon ${openSubmenu === 'support' ? 'open' : ''}`}></i>
                    </button>

                    <ul
                        id="support-submenu"
                        className={`sidebar-submenu ${openSubmenu === 'support' ? 'open' : ''}`}
                        inert={openSubmenu !== "support"}
                    >
                        <li>
                            <NavLink to="faqs" onClick={closeMobileDrawer}>FAQs</NavLink>
                        </li>
                        <li>
                            <NavLink to="contact" onClick={closeMobileDrawer}>Contact Us</NavLink>
                        </li>
                        <li>
                            <NavLink to="tickets" onClick={closeMobileDrawer}>My Tickets</NavLink>
                        </li>
                    </ul>
                </li>
            </ul>

            <NavLink
                className="sidebar-profile-footer"
                to="/Dashboard/about"
                onClick={closeMobileDrawer}
            >
                <span className="sidebar-profile-avatar">
                    {profileInitials || <i className="fas fa-user" />}
                </span>
                <span className="sidebar-profile-info">
                    <strong>{profileName}</strong>
                    <small>View profile</small>
                </span>
                <i className="fas fa-arrow-up-right-from-square sidebar-profile-arrow" />
            </NavLink>
        </div>
    );
}