export type Side = 'left' | 'right' | 'spine';

export const chains: { side: Side; joints: number[] }[] = [
    { side: 'right', joints: [0, 2, 5, 8, 11] },
    { side: 'left', joints: [0, 1, 4, 7, 10] },
    { side: 'spine', joints: [0, 3, 6, 9, 12, 15] },
    { side: 'right', joints: [9, 14, 17, 19, 21] },
    { side: 'left', joints: [9, 13, 16, 18, 20] },
];

export interface Motion {
    id: string;
    caption: string;
    fps: number;
    frames: number[][];
}

export interface Framing {
    cx: number;
    cz: number;
    floor: number;
    reach: number;
    top: number;
}

export function framing(motion: Motion): Framing {
    const roots = motion.frames.map((f) => [f[0], f[2]]);
    const cx = roots.reduce((sum, r) => sum + r[0], 0) / roots.length;
    const cz = roots.reduce((sum, r) => sum + r[1], 0) / roots.length;
    let floor = Infinity;
    let top = -Infinity;
    let reach = 0;
    for (const f of motion.frames) {
        for (let i = 0; i < f.length; i += 3) {
            floor = Math.min(floor, f[i + 1]);
            top = Math.max(top, f[i + 1]);
            reach = Math.max(reach, Math.hypot(f[i] - cx, f[i + 2] - cz));
        }
    }
    return { cx, cz, floor, reach, top };
}

export function frameAt(motion: Motion, time: number): number[] {
    const count = motion.frames.length;
    const position = ((time * motion.fps) % count + count) % count;
    const i = Math.floor(position);
    const mix = position - i;
    const a = motion.frames[i];
    const b = motion.frames[Math.min(i + 1, count - 1)];
    return a.map((value, k) => value + (b[k] - value) * mix);
}

export function projector(view: Framing, width: number, height: number, yaw: number) {
    const pitch = 0.16;
    const tall = view.top - view.floor;
    const scale = Math.min((height * 0.8) / tall, (width * 0.92) / (2 * view.reach));
    const ground = height - (height - tall * scale) / 2;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    return {
        scale,
        ground,
        point(x: number, y: number, z: number): [number, number] {
            const dx = x - view.cx;
            const dz = z - view.cz;
            const rx = dx * cos + dz * sin;
            const depth = dz * cos - dx * sin;
            return [width / 2 + rx * scale, ground - (y - view.floor) * scale + depth * scale * Math.sin(pitch)];
        },
    };
}
