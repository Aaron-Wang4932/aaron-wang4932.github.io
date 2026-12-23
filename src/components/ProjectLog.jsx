import { useLayoutEffect, useRef } from "react";
import { projects } from "../data/projects.js";
import ProjectCard from "./ProjectCard";

function ProjectLog() {
    const list = useRef(null);

    useLayoutEffect(() => {
        const container = list.current;
        const cards = container.children;

        if (cards.length <= 3) return;

        function measure() {
            const third = cards[2];

            container.style.maxHeight =
                third.offsetTop + third.offsetHeight + "px";
        }

        const observer = new ResizeObserver(measure);

        measure();

        for (const card of Array.from(cards).slice(0, 3)) {
            observer.observe(card);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <>
            <div className="inline-block bg-base/70 border border-line rounded-md px-3 py-1 text-xs text-text-2 tracking-wide mb-5">
                // cool stuff
            </div>

            <div
                ref={list}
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