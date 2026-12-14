import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import api from "../SignIn/Api";
import "../AuthPages.css";

import "./SignUp.css";

function SignUp() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [nameErr, setNameErr] = useState(false);

    const navigate = useNavigate();

    const registration = async () => {
        if (!username.trim() || !email.trim() || !password.trim()) {
            setNameErr(true);
            return;
        }

        setNameErr(false);

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            alert("Please enter a valid email");
            return;
        }

        if (password.length < 8) {
            alert("Password must be at least 8 characters");
            return;
        }

        try {
            setLoading(true);

            await api.post("/signup", {
                username,
                email,
                password,
            });

            alert("Signup Successful");

            setUsername("");
            setEmail("");
            setPassword("");

            navigate("/SignIn");
        } catch (err) {
            console.log(err);
            alert(err.response?.data?.message || "Signup Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* ================= BACKGROUND ANIMATIONS ================= */}
            <style>{`
                @keyframes gradientShift {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes float1 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(40px, 30px) scale(1.1); }
                }
                @keyframes float2 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(-40px, -30px) scale(1.1); }
                }
            `}</style>

            {/* ================= LIVE BACKGROUND WRAPPER ================= */}
            <div className="auth-viewport auth-signup-viewport" style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "linear-gradient(-45deg, #0f001a, #1a005d, #2d1b69, #0f001a)",
                backgroundSize: "300% 300%",
                animation: "gradientShift 15s ease infinite",
                position: "relative",
                overflow: "hidden",
                padding: "20px",
                boxSizing: "border-box"
            }}>
                {/* Grid Texture */}
                <div style={{
                    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)`,
                    backgroundSize: "40px 40px",
                    zIndex: 0,
                    pointerEvents: "none"
                }} />
                {/* Purple Orb */}
                <div style={{
                    position: "absolute", width: "400px", height: "400px", borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(90,84,255,0.25), transparent 60%)",
                    top: "-10%", left: "-10%", filter: "blur(60px)",
                    animation: "float1 12s ease-in-out infinite", zIndex: 0, pointerEvents: "none"
                }} />
                {/* Orange Orb */}
                <div style={{
                    position: "absolute", width: "350px", height: "350px", borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(255,152,0,0.15), transparent 60%)",
                    bottom: "-10%", right: "-10%", filter: "blur(60px)",
                    animation: "float2 15s ease-in-out infinite", zIndex: 0, pointerEvents: "none"
                }} />

                {/* ================= YOUR ORIGINAL FORM ================= */}
                {/* Added position: relative and zIndex to ensure it sits above the background */}
                <div className="register-body" style={{ background: "transparent", position: "relative", zIndex: 2, width: "100%", display: "flex", justifyContent: "center" }}>
                    
                    <div className="register-main">
                        <h1>Sign Up</h1>

                        {nameErr && <p className="errP">*Please fill all fields*</p>}

                        <p>Name</p>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your name"
                        />

                        <p>Email</p>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                        />

                        <p>Password</p>
                        <div className="custom-password-container">
                            <span className="lock-icon">🔒</span>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className="password-input-field"
                            />
                            <button
                                type="button"
                                className="eye-icon-btn"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                title={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                        <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f53636" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                        <line x1="1" y1="1" x2="23" y2="23"></line>
                                    </svg>
                                )}
                            </button>
                        </div>

                        <br />
                        <br />

                        <button
                            onClick={registration}
                            disabled={loading}
                            style={{ marginBottom: "10px" }}
                        >
                            {loading ? "Creating Account..." : "Sign Up"}
                        </button>

                        <p style={{ fontSize: "15px" }}>
                            Already have an account?{" "}
                            <Link to="/SignIn">
                                <b>Sign In</b>
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

export default SignUp;