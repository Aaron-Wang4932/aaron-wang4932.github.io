import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProjectLog from "./components/ProjectLog";
import Footer from "./components/Footer";
import Sunset from "./components/Sunset";

import { useState, useEffect, useRef } from "react";

export default function App() {
    const [system, setSystem] = useState(() =>
        matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    const [choice, setChoice] = useState(() => {
        try {
            return localStorage.getItem("sunset-motion");
        } catch {
            return null;
        }
    });

    const reduced = choice === null ? system : choice === "on";
    const [notice, setNotice] = useState("");

    const bar = useRef(null);

    // Listen for changes to the system motion preference
    useEffect(() => {
        const query = matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setSystem(query.matches);

        query.addEventListener("change", update);

        return () => query.removeEventListener("change", update);
    }, []);

    // Dynamically measure the navbar height
    useEffect(() => {
        const node = bar.current;
        const root = document.documentElement;

        const measure = () =>
            root.style.setProperty("--bar", node.offsetHeight + "px");

        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    // Synchronize the motion preference with CSS
    useEffect(() => {
        document.documentElement.dataset.motion = reduced ? "less" : "full";
    }, [reduced]);

    // Dismiss the notification after 2.5 seconds
    useEffect(() => {
        if (!notice) return;

        const timer = setTimeout(() => {
            setNotice("");
        }, 2500);

        return () => clearTimeout(timer);
    }, [notice]);

    // Toggle and persist the motion preference
    function toggleMotion() {
        const nextSel = reduced ? "off" : "on";

        setChoice(nextSel);

        try {
            localStorage.setItem("sunset-motion", nextSel);
        } catch {
            // Preference remains available for this visit.
        }

        setNotice(
            nextSel === "on"
                ? "reduced motion enabled"
                : "reduced motion disabled"
        );
    }

    return (
        <>
            <nav
                ref={bar}
                className="siteBar bg-base/70 border-b border-line"
                aria-label="Main"
            >
                <Navbar reduced={reduced} onToggle={toggleMotion} />
            </nav>

            <main>
                <section className="scene" id="home" aria-label="Home">
                    <Sunset reduced={reduced} />
                    <div className="content">
                        <Hero />
                        <ProjectLog />
                    </div>
                </section>

                <section className="scene" id="about" aria-labelledby="bio">
                    <div className="content">
                        <h2 id="bio">about</h2>
                    </div>
                </section>

                <section className="scene" id="skills" aria-labelledby="tools">
                    <div className="content">
                        <h2 id="tools">skills</h2>
                    </div>
                </section>

                <section className="scene" id="contact" aria-labelledby="reach">
                    <div className="content">
                        <h2 id="reach">contact</h2>
                        <Footer />
                    </div>
                </section>
            </main>

            <div className="motionNotice" role="status">
                {notice && <span key={notice}>{notice}</span>}
            </div>
        </>
    );
}