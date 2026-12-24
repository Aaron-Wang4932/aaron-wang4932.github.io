import { useLayoutEffect, useRef } from "react";
import { projects } from "../data/projects.js";
import ProjectCard from "./ProjectCard";

function ProjectLog() {
    const list = useRef(null);

    useLayoutEffect(() => {
        const container = list.current;
        const cards = Array.from(container.children).slice(0, 3);

        // Measure every possible cutoff so CSS can switch at any zoom level.
        function measure() {
            cards.forEach((card, i) => {
                const bottom = card.offsetTop + card.offsetHeight;
                container.style.setProperty(`--cards-${i + 1}`, bottom + "px");
            });
        }

        const observer = new ResizeObserver(measure);
        measure();
        cards.forEach(card => observer.observe(card));

        return () => observer.disconnect();
    }, []);

    return (
        <>
            <div className="inline-block bg-base/70 border border-line rounded-md px-3 py-1 text-xs text-text-2 tracking-wide mb-5">
                // cool stuff
            </div>

            <div
                ref={list}
                role="region"
                aria-label="Projects"
                tabIndex={0}
                className="projectList relative flex flex-col gap-3.5 overflow-y-auto pt-1 pr-2 [&>*]:shrink-0"
            >
                {projects.map(project => (
                    <ProjectCard key={project.id} {...project} />
                ))}
            </div>
        </>
    );
}

export default ProjectLog;