const landed = [
    "............",
    "......bbb...",
    ".....bbbbb..",
    ".....bb.bbg.",
    "..b..bbbbbb.",
    "..bbbbbbbb..",
    "...bbbbbbb..",
    "....bbbbb...",
    ".....b.b....",
    ".....g.g....",
    "....gg.gg...",
    "............"
];

const flying = [
    "............",
    "..bb........",
    "...bbb......",
    "....bbb.bb..",
    "....bbbbb.b.",
    ".b..bbbbbbbg",
    "..bbbbbbbbb.",
    "...bbbbbbb..",
    "....bbbb....",
    "...bbb......",
    "..bb........",
    "............"
];

function BirdIcon({ reduced }) {
    const sprite = reduced ? landed : flying;

    return (
        <span className="birdIcon" aria-hidden="true">
            {sprite.flatMap(row => [...row]).map((pixel, i) => (
                <span
                    key={i}
                    className={pixel === "." ? undefined : `pixel-${pixel}`}
                />
            ))}
        </span>
    );
}

function Navbar({ reduced, onToggle }) {
    return (
        <div className="barInner text-sm">
            <a className="text-accent hover:text-highlight" href="#home">
                ~/thunderborb.
            </a>

            <div className="barLinks">
                <a className="pick" href="#home">home</a>
                <span aria-hidden="true" className="select-none">·</span>

                <a className="pick" href="#about">about</a>
                <span aria-hidden="true" className="select-none">·</span>

                <a className="pick" href="#skills">skills</a>
                <span aria-hidden="true" className="select-none">·</span>

                <a className="pick" href="#contact">contact</a>
                <span aria-hidden="true" className="select-none">·</span>

                <button
                    type="button"
                    className="motionButton"
                    onClick={onToggle}
                    aria-label="Reduce motion"
                    aria-pressed={reduced}
                    title={`Reduce motion: ${reduced ? "on" : "off"}`}
                    >
                    <BirdIcon reduced={reduced} />
                </button>
            </div>
        </div>
    );
}

export default Navbar;