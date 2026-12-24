import { useEffect, useRef } from "react";
import { createSunset } from "../scenes/sunset";

export default function Sunset({ reduced }) {
    const canvasRef = useRef(null);
    const drawRef = useRef(null);
    const secondsRef = useRef(0);

    // Generate the landscape when the component mounts.
    useEffect(() => {
        drawRef.current = createSunset(canvasRef.current);

        return () => {
            drawRef.current = null;
        };
    }, []);

    // Manage the animation.
    useEffect(() => {
        const draw = drawRef.current;

        draw(secondsRef.current);

        if (reduced) return;

        let frame;
        let last = performance.now();

        function tick(now) {
            if (now - last >= 1000 / 24) {
                secondsRef.current += Math.min(
                    (now - last) / 1000,
                    0.1
                );

                last = now;
                draw(secondsRef.current);
            }

            frame = requestAnimationFrame(tick);
        }

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [reduced]);

    return (
        <canvas
            ref={canvasRef}
            className="sceneCanvas"
            width={960}
            height={300}
            aria-hidden="true"
        />
    );
}