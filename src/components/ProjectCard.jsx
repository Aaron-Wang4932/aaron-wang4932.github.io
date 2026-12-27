import { useRef, useState } from "react";

function ProjectCard({ id, status, title, description, techStack, features, images = [], url }) {
    const dialog = useRef(null);
    const [index, setIndex] = useState(0);
    const image = images[index];

    function step(direction) {
        setIndex(current => (current + direction + images.length) % images.length);
    }

    function handleArrow(event) {
        if (images.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
    }

    const heading = `project-${id}`;
    const badge = (
        <span className={status === "done" ? "text-done" : "text-wip"}>
            [ {status} ]
        </span>
    );

    return (
        <article>
            <button
                type="button"
                className="projectCard"
                aria-haspopup="dialog"
                aria-label={`View details for ${title}`}
                onClick={() => dialog.current.showModal()}
            >
                <span className="flex justify-between text-xs mb-2">
                    {badge}
                    <span className="projectHint">details +</span>
                </span>
                <span className="block text-lg mb-1.5">{title}</span>
                <span className="block text-sm leading-relaxed text-text-2">{description}</span>
            </button>

            <dialog
                ref={dialog}
                onKeyDown={handleArrow}
                onClose={() => setIndex(0)}
                aria-labelledby={heading}
                className="projectDialog"
                onClick={event => {
                    if (event.target === event.currentTarget) dialog.current.close();
                }}
            >
                <div className="projectBody">
                    <header className="flex items-center justify-between text-sm">
                        {badge}
                        <button type="button" onClick={() => dialog.current.close()}>[ close × ]</button>
                    </header>
                    <div className="projectDetails">
                        <h3 id={heading}>{title}</h3>
                        <p>{description}</p>

                        <h4>// tech stack</h4>
                        {techStack.length ? (
                            <ul className="flex flex-wrap gap-2">
                                {techStack.map(tool => <li className="techTag" key={tool}>{tool}</li>)}
                            </ul>
                        ) : <p>to be announced</p>}

                        <h4>// features</h4>
                        <ul className="featureList">
                            {features.map(feature => <li key={feature}>{feature}</li>)}
                        </ul>

                        {image && (
                            <section className="projectGallery" aria-label="Screenshots">
                                <div className="galleryBar">
                                    <h4>// screenshots</h4>
                                    <div className="galleryControls">
                                        {images.length > 1 && (
                                            <button type="button" aria-label="Previous screenshot"
                                                onClick={() => step(-1)}>←</button>
                                        )}
                                        <span role="status" aria-atomic="true">
                                            {index + 1}/{images.length}
                                            <span className="sr-only"> {image.alt}</span>
                                        </span>
                                        {images.length > 1 && (
                                            <button type="button" aria-label="Next screenshot"
                                                onClick={() => step(1)}>→</button>
                                        )}
                                    </div>
                                </div>
                                <a href={image.src} target="_blank" rel="noopener noreferrer">
                                    <img key={image.src} src={image.src} alt={image.alt} loading="lazy" />
                                </a>
                            </section>
                        )}
                    </div>
                    <footer>
                        {url ? (
                            <a href={url} target="_blank" rel="noopener noreferrer">view on GitHub ↗</a>
                        ) : "private repository"}
                    </footer>
                </div>
            </dialog>
        </article>
    );
}

export default ProjectCard;
