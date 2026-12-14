import { useState } from "react";
import { Link } from "react-router-dom";

import MailIcon from "../Assets/Images/MailIcon.png";
import api from "./Api";
import "../AuthPages.css";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            setMessage("Email is required");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            setMessage("Please enter a valid email");
            return;
        }

        try {
            setLoading(true);
            const response = await api.post("/forgot-password", { email });
            setMessage(response.data.message);
            setEmail("");
        } catch (error) {
            console.log(error);
            setMessage(error.response?.data?.message || "Something went wrong");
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

            <div className="auth-viewport auth-forgot-viewport" style={styles.container}>
                {/* Grid Texture */}
                <div style={styles.gridOverlay} />
                {/* Orbs */}
                <div style={styles.orb1} />
                <div style={styles.orb2} />

                <div className="auth-forgot-card" style={styles.card}>
                    <h1 style={styles.heading}>Forgot Password</h1>

                    <p style={styles.text}>
                        Enter your email address to receive a password reset link
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={styles.inputBox}>
                            <span style={styles.icon}>
                                <img src={MailIcon} alt="mail" style={styles.inputIcon} />
                            </span>
                            <input
                                type="email"
                                placeholder="Enter Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={styles.input}
                            />
                        </div>

                        <button type="submit" style={styles.button} disabled={loading}>
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>
                    </form>

                    {message && <p style={styles.message}>{message}</p>}

                    <div style={{ marginTop: "20px" }}>
                        <Link to="/SignIn" style={styles.back}>
                            ← Back To Login
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

const styles = {
    /* ================= ONLY BACKGROUND WAS CHANGED ================= */
    container: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(-45deg, #0f001a, #1a005d, #2d1b69, #0f001a)",
        backgroundSize: "300% 300%",
        animation: "gradientShift 15s ease infinite",
        fontFamily: "Arial",
        position: "relative",
        overflow: "hidden",
        padding: "20px",
        boxSizing: "border-box",
    },
    gridOverlay: {
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
        backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)`,
        backgroundSize: "40px 40px", zIndex: 0, pointerEvents: "none",
    },
    orb1: {
        position: "absolute", width: "400px", height: "400px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(90,84,255,0.25), transparent 60%)",
        top: "-10%", left: "-10%", filter: "blur(60px)",
        animation: "float1 12s ease-in-out infinite", zIndex: 0, pointerEvents: "none",
    },
    orb2: {
        position: "absolute", width: "350px", height: "350px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,152,0,0.15), transparent 60%)",
        bottom: "-10%", right: "-10%", filter: "blur(60px)",
        animation: "float2 15s ease-in-out infinite", zIndex: 0, pointerEvents: "none",
    },

    /* ================= YOUR ORIGINAL CARD ================= */
    card: {
        width: "350px",
        background: "#fff",
        padding: "30px",
        borderRadius: "10px",
        boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
        textAlign: "center",
        position: "relative",
        zIndex: 2, // Keeps it above the background
    },
    heading: { color: "#14004d", marginBottom: "10px" },
    text: { color: "#555", fontSize: "14px", marginBottom: "20px" },
    inputBox: {
        display: "flex", alignItems: "center",
        background: "#eef0ff", borderRadius: "8px", padding: "12px",
    },
    icon: { marginRight: "10px" },
    inputIcon: { width: "20px", height: "20px" },
    input: {
        border: "none", outline: "none", background: "transparent", flex: 1, fontSize: "15px",
    },
    button: {
        width: "100%", marginTop: "20px", padding: "12px", border: "none",
        borderRadius: "6px", background: "#14004d", color: "#fff",
        fontSize: "16px", fontWeight: "bold", cursor: "pointer",
    },
    message: {
        marginTop: "15px", fontSize: "14px", color: "#28a745", fontWeight: "bold",
    },
    back: {
        textDecoration: "none", color: "#5a54ff", fontWeight: "bold",
    },
};