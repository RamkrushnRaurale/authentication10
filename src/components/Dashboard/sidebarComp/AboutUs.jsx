import React from "react";
import { Link } from "react-router-dom";
import "./AboutUs.css";
import "./Portfolio.css";

function AboutUs() {
    const skillGroups = [
        {
            title: "Frontend",
            icon: "fas fa-palette",
            skills: ["React.js", "JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3", "Bootstrap"],
        },
        {
            title: "React Development",
            icon: "fab fa-react",
            skills: ["React Hooks", "Functional Components", "React Router", "Reusable Components", "React Fiber"],
        },
        {
            title: "UI Development",
            icon: "fas fa-display",
            skills: ["Responsive Web Design", "Cross-Browser Compatibility", "Performance Optimization", "Code Splitting", "Lazy Loading"],
        },
        {
            title: "State Management",
            icon: "fas fa-layer-group",
            skills: ["Redux Toolkit", "Context API"],
        },
        {
            title: "API Integration",
            icon: "fas fa-plug",
            skills: ["RESTful APIs", "Axios", "Axios Interceptors", "Error Handling"],
        },
        {
            title: "Backend & Database",
            icon: "fas fa-database",
            skills: ["Node.js", "Express.js", "MySQL", "MongoDB", "Query Optimization"],
        },
        {
            title: "Authentication & Security",
            icon: "fas fa-shield-halved",
            skills: ["JWT", "bcrypt", "RBAC", "Protected Routes"],
        },
        {
            title: "Tools",
            icon: "fas fa-screwdriver-wrench",
            skills: ["Git", "GitHub", "Bitbucket", "Postman", "VS Code"],
        },
        {
            title: "Testing & Debugging",
            icon: "fas fa-bug",
            skills: ["Chrome DevTools", "LambdaTest", "Cross-Browser Testing"],
        },
    ];

    const experience = [
        {
            period: "Feb 2024 – Present",
            role: "Junior UI Developer",
            company: "Adgebra · Inuxu Digital Media Technologies",
            details: [
                "Built internal sales tools with complete CRUD functionality using Node.js, Express.js, JavaScript and EJS.",
                "Engineered real-time filtering for 500+ creative assets without noticeable UI lag.",
                "Implemented React-based user interfaces and reusable stateful components.",
                "Designed responsive layouts for live Android and iOS client demonstrations.",
                "Integrated REST APIs and optimized ad asset delivery for smooth 60FPS animations.",
            ],
        },
        {
            period: "Aug 2020 – Sep 2022",
            role: "Diploma Line Engineer Trainee",
            company: "Tata Motors",
            details: [
                "Worked in a live operational environment and followed structured quality processes.",
                "Developed problem-solving, communication and cross-team coordination skills.",
            ],
        },
    ];

    const projects = [
        {
            number: "01",
            icon: "fas fa-layer-group",
            title: "Adgebra Gallery",
            subtitle: "Internal Sales Enablement Tool",
            description: "A responsive sales gallery with full CRUD functionality and real-time filtering for more than 500 creative assets.",
            tech: ["Node.js", "Express.js", "JavaScript", "HTML", "CSS", "Bootstrap"],
            tone: "blue",
        },
        {
            number: "02",
            icon: "fas fa-shield-halved",
            title: "Authentication System",
            subtitle: "Secure Full-Stack Application",
            description: "A signup, login and password recovery system using JWT, protected routes and centralized authentication state.",
            tech: ["React", "Node.js", "Express.js", "MySQL", "JWT", "Axios"],
            tone: "purple",
            link: "https://github.com/RamkrushnRaurale/Authentication",
        },
        {
            number: "03",
            icon: "fas fa-cart-shopping",
            title: "E-commerce Cart",
            subtitle: "Shopping Experience",
            description: "A modern cart with add/remove, quantity controls and live price summaries using Redux Toolkit.",
            tech: ["React", "Redux Toolkit", "JavaScript", "CSS"],
            tone: "amber",
        },
    ];

    return (
        <main className="home-page portfolio-page">
            <section className="home-hero">
                <div className="home-glow home-glow-one" />
                <div className="home-glow home-glow-two" />
                <div className="home-hero-copy">
                    <div className="home-status">
                        <span className="home-status-dot" />
                        Available for opportunities
                    </div>

                    <p className="home-eyebrow">Hi, I'm</p>
                    <h1>Ramkrushn<span>Raurale</span></h1>
                    <h2>Frontend Developer · React.js Developer · UI Developer</h2>
                    <p className="home-summary">
                        Frontend and UI Developer with 2.5+ years of experience building
                        responsive, high-performance web applications. I work across
                        React, JavaScript, TypeScript, REST APIs and modern UI practices,
                        with a focus on reliable, accessible user experiences.
                    </p>

                    <div className="home-actions">
                        <Link className="home-button home-button-primary" to="/Dashboard/contact">
                            <span>Contact Me</span>
                            <i className="fas fa-arrow-right" />
                        </Link>
                        <a
                            className="home-button home-button-secondary"
                            href="https://linkedin.com/in/ramkrushn-raurale"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <i className="fab fa-linkedin-in" />
                            <span>LinkedIn</span>
                        </a>
                    </div>

                    <div className="home-stats">
                        <div><strong>2.5+</strong><span>Years Experience</span></div>
                        <div><strong>500+</strong><span>Creative Assets</span></div>
                        <div><strong>Pune</strong><span>Maharashtra, India</span></div>
                    </div>
                    <div className="portfolio-contact-row">
                        <a href="mailto:rdraurale10@gmail.com">
                            <i className="fas fa-envelope" /> rdraurale10@gmail.com
                        </a>
                        <a href="tel:+917744099620">
                            <i className="fas fa-phone" /> +91 77440 99620
                        </a>
                    </div>
                </div>

                <div className="home-visual" aria-label="Developer profile graphic">
                    <div className="home-orbit home-orbit-one" />
                    <div className="home-orbit home-orbit-two" />
                    <div className="home-profile-card">
                        <div className="home-profile-top"><span /><span /><span /></div>
                        <div className="home-avatar"><span>RR</span></div>
                        <h3>Ramkrushn Raurale</h3>
                        <p>Frontend & UI Developer</p>
                        <div className="home-code">
                            <span className="home-code-purple">const</span>{" "}
                            <span className="home-code-blue">developer</span>{" "}
                            <span>=</span>{" "}
                            <span className="home-code-green">{"{ React: true }"}</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="home-section" aria-labelledby="portfolio-skills-heading">
                <div className="home-section-heading">
                    <div>
                        <p>What I work with</p>
                        <h2 id="portfolio-skills-heading">Technical Expertise</h2>
                    </div>
                    <span className="home-heading-line" />
                </div>
                <div className="home-skill-groups">
                    {skillGroups.map((group) => (
                        <article className="home-skill-group" key={group.title}>
                            <div className="home-skill-group-heading">
                                <span><i className={group.icon} /></span>
                                <h3>{group.title}</h3>
                            </div>
                            <div className="home-skill-tags">
                                {group.skills.map((skill) => <span key={skill}>{skill}</span>)}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="home-section" aria-labelledby="portfolio-experience-heading">
                <div className="home-section-heading">
                    <div>
                        <p>Career timeline</p>
                        <h2 id="portfolio-experience-heading">Professional Experience</h2>
                    </div>
                    <span className="home-heading-line" />
                </div>
                <div className="portfolio-experience">
                    {experience.map((item) => (
                        <article className="portfolio-experience-card" key={item.role}>
                            <span className="home-experience-period">{item.period}</span>
                            <h3>{item.role}</h3>
                            <p className="portfolio-experience-company">{item.company}</p>
                            <ul>
                                {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                            </ul>
                        </article>
                    ))}
                </div>
            </section>

            <section className="home-section" aria-labelledby="portfolio-projects-heading">
                <div className="home-section-heading">
                    <div>
                        <p>Selected work</p>
                        <h2 id="portfolio-projects-heading">Featured Projects</h2>
                    </div>
                    <span className="home-heading-line" />
                </div>
                <div className="home-project-grid">
                    {projects.map((project) => (
                        <article className={`home-project home-project-${project.tone}`} key={project.title}>
                            <div className="home-project-header">
                                <div className="home-project-icon"><i className={project.icon} /></div>
                                <span>{project.number}</span>
                            </div>
                            <p>{project.subtitle}</p>
                            <h3>{project.title}</h3>
                            <p className="home-project-description">{project.description}</p>
                            <div className="home-project-tags">
                                {project.tech.map((item) => <span key={item}>{item}</span>)}
                            </div>
                            {project.link && (
                                <a className="portfolio-project-link" href={project.link} target="_blank" rel="noreferrer">
                                    View project <i className="fas fa-arrow-up-right-from-square" />
                                </a>
                            )}
                        </article>
                    ))}
                </div>
            </section>

            <section className="home-section" aria-labelledby="portfolio-education-heading">
                <div className="home-section-heading">
                    <div>
                        <p>Academic background</p>
                        <h2 id="portfolio-education-heading">Education & Certifications</h2>
                    </div>
                    <span className="home-heading-line" />
                </div>
                <div className="portfolio-education-grid">
                    <article className="portfolio-education-card">
                        <span className="portfolio-education-icon"><i className="fas fa-graduation-cap" /></span>
                        <div>
                            <h3>Bachelor of Engineering</h3>
                            <p>Savitribai Phule Pune University</p>
                            <span>Aug 2017 – Nov 2020</span>
                        </div>
                    </article>
                    <article className="portfolio-education-card">
                        <span className="portfolio-education-icon"><i className="fas fa-award" /></span>
                        <div>
                            <h3>Courses & Certifications</h3>
                            <ul>
                                <li>GitHub Copilot</li>
                                <li>Live DevOps</li>
                                <li>Python Training</li>
                                <li>JavaScript – Coursera</li>
                            </ul>
                        </div>
                    </article>
                </div>
            </section>
        </main>
    );
}

export default AboutUs;