import React, { useState } from "react";
import "./ContactUs.css";

export default function ContactUs() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [status, setStatus] = useState("");

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setStatus("Sending...");

        setTimeout(() => {
            setStatus("Thank you! Your message has been received.");
            setFormData({ name: "", email: "", subject: "", message: "" });
        }, 900);
    };

    return (
        <main className="contact-page">
            <section className="contact-heading">
                <p>Get in touch</p>
                <h1>Let's work together</h1>
                <span>
                    I am available for frontend development roles and collaborative projects.
                </span>
            </section>

            <div className="contact-layout">
                <aside className="contact-details">
                    <h2>Contact information</h2>
                    <p className="contact-intro">
                        Feel free to reach out about React development opportunities,
                        UI projects or professional collaboration.
                    </p>

                    <a className="contact-detail" href="mailto:rdraurale10@gmail.com">
                        <span><i className="fas fa-envelope" /></span>
                        <div>
                            <small>Email</small>
                            <strong>rdraurale10@gmail.com</strong>
                        </div>
                    </a>

                    <a className="contact-detail" href="tel:+917744099620">
                        <span><i className="fas fa-phone" /></span>
                        <div>
                            <small>Phone</small>
                            <strong>+91 77440 99620</strong>
                        </div>
                    </a>

                    <div className="contact-detail">
                        <span><i className="fas fa-location-dot" /></span>
                        <div>
                            <small>Location</small>
                            <strong>Pune, Maharashtra, India</strong>
                        </div>
                    </div>

                    <a
                        className="contact-detail"
                        href="https://linkedin.com/in/ramkrushn-raurale"
                        target="_blank"
                        rel="noreferrer"
                    >
                        <span><i className="fab fa-linkedin-in" /></span>
                        <div>
                            <small>LinkedIn</small>
                            <strong>ramkrushn-raurale</strong>
                        </div>
                    </a>
                </aside>

                <section className="contact-form-card">
                    <h2>Send a message</h2>
                    <form className="contact-form" onSubmit={handleSubmit}>
                        <div className="contact-form-row">
                            <label>
                                Your name
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    required
                                />
                            </label>
                            <label>
                                Email address
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            </label>
                        </div>

                        <label>
                            Subject
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="What would you like to discuss?"
                                required
                            />
                        </label>

                        <label>
                            Message
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Tell me about your project or opportunity..."
                                rows="6"
                                required
                            />
                        </label>

                        <button type="submit" disabled={status === "Sending..."}>
                            {status === "Sending..." ? "Sending..." : "Send Message"}
                            <i className="fas fa-paper-plane" />
                        </button>

                        {status && status !== "Sending..." && (
                            <p className="contact-status">{status}</p>
                        )}
                    </form>
                </section>
            </div>
        </main>
    );
}
