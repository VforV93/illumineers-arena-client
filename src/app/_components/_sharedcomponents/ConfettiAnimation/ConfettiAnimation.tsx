'use client';

import { useEffect, useRef } from 'react';

interface ConfettiAnimationProps {
    trigger: boolean;
}

interface Confetto {
    frame: number;
    outer: HTMLDivElement;
    inner: HTMLDivElement;
    axis: string;
    theta: number;
    dTheta: number;
    x: number;
    y: number;
    dx: number;
    dy: number;
    splineX: number[];
    splineY: number[];
    update: (height: number, delta: number) => boolean;
}

type ColorTheme = () => string;

export default function ConfettiAnimation({ trigger }: ConfettiAnimationProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<number>();
    const timerRef = useRef<NodeJS.Timeout>();
    const confettiRef = useRef<Confetto[]>([]);

    useEffect(() => {
        if (!trigger) return;

        // Clean up any existing animation
        if (frameRef.current) {
            cancelAnimationFrame(frameRef.current);
        }
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        if (containerRef.current) {
            containerRef.current.innerHTML = '';
        }
        confettiRef.current = [];

        // Confetti configuration
        const random = Math.random;
        const cos = Math.cos;
        const sin = Math.sin;
        const PI = Math.PI;
        const PI2 = PI * 2;

        const spread = 40;
        const MAX_CONFETTI = 120; // hard cap on total confetti
        const EMIT_DURATION_MS = 3000; // stop emitting after this duration
        const sizeMin = 3;
        const sizeMax = 12 - sizeMin;
        const eccentricity = 10;
        const deviation = 100;
        const dxThetaMin = -.1;
        const dxThetaMax = -dxThetaMin - dxThetaMin;
        const dyMin = .13;
        const dyMax = .18;
        const dThetaMin = .4;
        const dThetaMax = .7 - dThetaMin;

        const colorThemes: ColorTheme[] = [
            function (): string {
                return color(200 * random() | 0, 200 * random() | 0, 200 * random() | 0);
            }, function (): string {
                const black = 200 * random() | 0; return color(200, black, black);
            }, function (): string {
                const black = 200 * random() | 0; return color(black, 200, black);
            }, function (): string {
                const black = 200 * random() | 0; return color(black, black, 200);
            }, function (): string {
                return color(200, 100, 200 * random() | 0);
            }, function (): string {
                return color(200 * random() | 0, 200, 200);
            }, function (): string {
                const black = 256 * random() | 0; return color(black, black, black);
            }, function (): string {
                return colorThemes[random() < .5 ? 1 : 2]();
            }, function (): string {
                return colorThemes[random() < .5 ? 3 : 5]();
            }, function (): string {
                return colorThemes[random() < .5 ? 2 : 4]();
            }
        ];

        function color(r: number, g: number, b: number) {
            return 'rgb(' + r + ',' + g + ',' + b + ')';
        }

        // Cosine interpolation
        function interpolation(a: number, b: number, t: number) {
            return (1 - cos(PI * t)) / 2 * (b - a) + a;
        }

        // Create a 1D Maximal Poisson Disc over [0, 1]
        const radius = 1 / eccentricity;
        const radius2 = radius + radius;
        function createPoisson(): number[] {
            // domain is the set of points which are still available to pick from
            // D = union{ [d_i, d_i+1] | i is even }
            const domain = [radius, 1 - radius];
            let measure = 1 - radius2;
            const spline = [0, 1];
            let iterations = 0;
            const maxIterations = 1000; // Prevent infinite loops
            
            while (measure && iterations < maxIterations) {
                iterations++;
                const dart = measure * random();
                
                // Safety check for valid dart value
                if (!isFinite(dart) || dart < 0 || dart > measure) {
                    break;
                }
                let i: number;
                let l: number;
                let interval: number;
                let a: number;
                let b: number;

                // Find where dart lies
                for (i = 0, l = domain.length, measure = 0; i < l; i += 2) {
                    a = domain[i];
                    b = domain[i + 1];
                    interval = b - a;
                    if (dart < measure + interval) {
                        const value = dart + a - measure;
                        if (isFinite(value) && value >= 0 && value <= 1) {
                            spline.push(value);
                        }
                        break;
                    }
                    measure += interval;
                }
                const c = dart - radius;
                const d = dart + radius;

                // Update the domain
                for (i = domain.length - 1; i > 0; i -= 2) {
                    l = i - 1;
                    a = domain[l];
                    b = domain[i];
                    // c---d          c---d  Do nothing
                    //   c-----d  c-----d    Move interior
                    //   c--------------d    Delete interval
                    //         c--d          Split interval
                    //       a------b
                    if (a >= c && a < d) {
                        if (b > d) domain[l] = d; // Move interior (Left case)
                        else domain.splice(l, 2); // Delete interval
                    } else if (a < c && b > c) {
                        if (b <= d) domain[i] = c; // Move interior (Right case)
                        else domain.splice(i, 0, c, d); // Split interval
                    }
                }

                // Re-measure the domain
                for (i = 0, l = domain.length, measure = 0; i < l; i += 2)
                    measure += domain[i + 1] - domain[i];
            }

            // Fallback: if we didn't generate enough points, create a simple uniform distribution
            if (spline.length < 3) {
                return [0, 0.5, 1];
            }
            
            return spline.sort();
        }

        // Confetto factory function
        function createConfetto(theme: () => string): Confetto {
            let frame = 0;
            const outer = document.createElement('div');
            const inner = document.createElement('div');
            outer.appendChild(inner);

            const outerStyle = outer.style;
            const innerStyle = inner.style;
            outerStyle.position = 'absolute';
            outerStyle.width = (sizeMin + sizeMax * random()) + 'px';
            outerStyle.height = (sizeMin + sizeMax * random()) + 'px';
            innerStyle.width = '100%';
            innerStyle.height = '100%';
            innerStyle.backgroundColor = theme();

            outerStyle.perspective = '50px';
            outerStyle.transform = 'rotate(' + (360 * random()) + 'deg)';
            const axis = 'rotate3D(' +
                cos(360 * random()) + ',' +
                cos(360 * random()) + ',0,';
            let theta = 360 * random();
            const dTheta = dThetaMin + dThetaMax * random();
            innerStyle.transform = axis + theta + 'deg)';

            let x = window.innerWidth * random();
            let y = -deviation;
            const dx = sin(dxThetaMin + dxThetaMax * random());
            const dy = dyMin + dyMax * random();
            outerStyle.left = x + 'px';
            outerStyle.top = y + 'px';

            // Create the periodic spline
            const splineX = createPoisson();
            const splineY: number[] = [];
            const splineLength = splineX.length - 1;
            
            // Safety check for valid spline
            if (splineLength > 0) {
                for (let i = 1; i < splineLength; ++i)
                    splineY[i] = deviation * random();
                splineY[0] = splineY[splineLength] = deviation * random();
            } else {
                // Fallback spline
                splineY[0] = splineY[1] = deviation * random();
            }

            const update = function (height: number, delta: number): boolean {
                frame += delta;
                x += dx * delta;
                y += dy * delta;
                theta += dTheta * delta;

                // Compute spline and convert to polar
                let phi = frame % 7777 / 7777;
                let i = 0;
                let j = 1;
                while (phi >= splineX[j]) i = j++;
                const rho = interpolation(
                    splineY[i],
                    splineY[j],
                    (phi - splineX[i]) / (splineX[j] - splineX[i])
                );
                phi *= PI2;

                outerStyle.left = x + rho * cos(phi) + 'px';
                outerStyle.top = y + rho * sin(phi) + 'px';
                innerStyle.transform = axis + theta + 'deg)';
                return y > height + deviation;
            };

            return {
                frame,
                outer,
                inner,
                axis,
                theta,
                dTheta,
                x,
                y,
                dx,
                dy,
                splineX,
                splineY,
                update
            };
        }

        function poof() {
            if (!frameRef.current) {
                // Add confetti
                const theme = colorThemes[0];
                let emittedCount = 0;
                const startedAt = performance.now();
                (function addConfetto() {
                    // Stop emitting if over limits
                    const elapsed = performance.now() - startedAt;
                    if (emittedCount >= MAX_CONFETTI || elapsed >= EMIT_DURATION_MS) {
                        if (timerRef.current) {
                            clearTimeout(timerRef.current);
                            timerRef.current = undefined;
                        }
                        return;
                    }

                    const confetto = createConfetto(theme);
                    emittedCount++;
                    confettiRef.current.push(confetto);
                    if (containerRef.current) {
                        containerRef.current.appendChild(confetto.outer);
                    }
                    timerRef.current = setTimeout(addConfetto, spread * random());
                })();

                // Start the loop
                let prev: number | undefined = undefined;
                function loop(timestamp: number) {
                    const delta = prev ? timestamp - prev : 0;
                    prev = timestamp;
                    const height = window.innerHeight;

                    for (let i = confettiRef.current.length - 1; i >= 0; --i) {
                        if (confettiRef.current[i].update(height, delta)) {
                            if (containerRef.current) {
                                containerRef.current.removeChild(confettiRef.current[i].outer);
                            }
                            confettiRef.current.splice(i, 1);
                        }
                    }

                    if (timerRef.current || confettiRef.current.length)
                        return frameRef.current = requestAnimationFrame(loop);

                    // Cleanup
                    frameRef.current = undefined;
                }

                frameRef.current = requestAnimationFrame(loop);
            }
        }

        poof();

        // Cleanup function
        const container = containerRef.current;
        return () => {
            if (frameRef.current) {
                cancelAnimationFrame(frameRef.current);
            }
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
            if (container) {
                container.innerHTML = '';
            }
            confettiRef.current = [];
        };
    }, [trigger]);

    return (
        <div
            ref={containerRef}
            style={{
                position: 'fixed',
                top: '0',
                left: '0',
                width: '100%',
                height: '0',
                overflow: 'visible',
                zIndex: '9999',
                pointerEvents: 'none',
            }}
        />
    );
}
