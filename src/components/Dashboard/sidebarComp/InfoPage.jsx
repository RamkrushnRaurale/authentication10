import React from "react";
import "./InfoPage.css";

const pageContent = {
    web: {
        icon: "fas fa-code",
        title: "Web Development",
        subtitle: "Responsive interfaces built with modern React",
        description: "I create fast, accessible and maintainable web applications using React, JavaScript, TypeScript, HTML and CSS.",
        items: ["Responsive layouts", "Reusable components", "REST API integration", "Cross-browser compatibility"],
    },
    app: {
        icon: "fas fa-mobile-screen",
        title: "Application Development",
        subtitle: "Reliable user experiences across devices",
        description: "I develop interactive application workflows with strong state management and a focus on usability.",
        items: ["React applications", "Redux Toolkit state", "Authentication flows", "Product and cart experiences"],
    },
    seo: {
        icon: "fas fa-magnifying-glass-chart",
        title: "SEO Optimization",
        subtitle: "Clean structure for better discoverability",
        description: "I improve frontend structure, performance and semantic markup to support discoverability and faster loading.",
        items: ["Semantic HTML", "Page performance", "Responsive images", "Accessible metadata"],
    },
    faqs: {
        icon: "fas fa-circle-question",
        title: "Frequently Asked Questions",
        subtitle: "Answers about my work and availability",
        description: "The most common questions about my experience, technical skills and career preferences.",
        items: ["Available for frontend opportunities", "Experienced with React.js and Redux", "Based in Pune, Maharashtra", "Open to collaborative projects"],
    },
    tickets: {
        icon: "fas fa-headset",
        title: "My Tickets",
        subtitle: "Your support request center",
        description: "No active support tickets are currently listed. New requests can be submitted through the Contact Us page.",
        items: ["No pending tickets", "Request an update", "Ask about project availability", "Contact through email"],
    },
    settings: {
        icon: "fas fa-gear",
        title: "Account Settings",
        subtitle: "Manage your profile and account preferences",
        description: "Review your profile details or contact me to request an update. Authentication and account access are managed securely by the application.",
        items: ["View profile details", "Update contact information", "Manage account access", "Contact support"],
    },
};

export default function InfoPage({ type }) {
    const content = pageContent[type] || pageContent.web;

    return (
        <main className="info-page">
            <section className="info-hero">
                <div className="info-icon">
                    <i className={content.icon} />
                </div>
                <p>Dashboard service</p>
                <h1>{content.title}</h1>
                <h2>{content.subtitle}</h2>
                <p className="info-description">{content.description}</p>
            </section>

            <section className="info-card-grid">
                {content.items.map((item, index) => (
                    <article className="info-card" key={item}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <h3>{item}</h3>
                    </article>
                ))}
            </section>
        </main>
    );
}
