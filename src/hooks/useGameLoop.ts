import { useRef, useEffect, useCallback } from 'react';

/**
 * requestAnimationFrame game loop hook.
 * Calls `onFrame(dt)` every frame where dt is in seconds.
 */
export function useGameLoop(
    onFrame: (dt: number) => void,
    active: boolean
) {
    const rafRef = useRef<number>(0);
    const lastTimeRef = useRef<number>(0);
    const callbackRef = useRef(onFrame);

    // Keep callback ref fresh
    callbackRef.current = onFrame;

    const loop = useCallback((time: number) => {
        if (lastTimeRef.current === 0) lastTimeRef.current = time;
        const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05); // cap at 50ms
        lastTimeRef.current = time;
        callbackRef.current(dt);
        rafRef.current = requestAnimationFrame(loop);
    }, []);

    useEffect(() => {
        if (active) {
            lastTimeRef.current = 0;
            rafRef.current = requestAnimationFrame(loop);
        }
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [active, loop]);
}
