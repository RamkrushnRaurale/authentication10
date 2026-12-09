import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import api from "./Api";

export default function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!password || !confirmPassword) {
            setMessage("All fields are required");
            return;
        }

        if (password.length < 8) {
            setMessage("Password must be at least 8 characters");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        try {
            setLoading(true);
            const response = await api.post(`/reset-password/${token}`, { password });
            setMessage(response.data.message);
            setTimeout(() => {
                navigate("/SignIn");
            }, 2000);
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

            <div style={styles.container}>
                {/* Grid Texture */}
                <div style={styles.gridOverlay} />
                {/* Orbs */}
                <div style={styles.orb1} />
                <div style={styles.orb2} />

                <div style={styles.card}>
                    <h2 style={styles.heading}>Reset Password</h2>

                    <form onSubmit={handleSubmit}>
                        <input
                            type="password"
                            placeholder="Enter New Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                        />

                        <input
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            style={styles.input}
                        />

                        <button type="submit" style={styles.button} disabled={loading}>
                            {loading ? "Updating..." : "Reset Password"}
                        </button>
                    </form>

                    {message && <p style={styles.message}>{message}</p>}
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
    heading: { marginBottom: "20px", color: "#14004d" },
    input: {
        width: "100%", padding: "12px", marginBottom: "15px",
        borderRadius: "5px", border: "1px solid #ccc",
        outline: "none", boxSizing: "border-box",
    },
    button: {
        width: "100%", padding: "12px", border: "none",
        borderRadius: "5px", background: "#14004d",
        color: "#fff", fontWeight: "bold", cursor: "pointer",
    },
    message: {
        marginTop: "15px", color: "#28a745", fontWeight: "bold",
    },
};