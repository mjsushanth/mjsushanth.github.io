import motions from '../data/motions.json';
import { chains, frameAt, framing, projector, type Motion, type Side } from '../lib/pose';

export function mountPose(root: HTMLElement): void {
    const canvas = root.querySelector('canvas')!;
    const context = canvas.getContext('2d');
    if (!context) return;
    root.classList.add('live');

    const clips = motions as Motion[];
    const views = clips.map(framing);
    const styles = getComputedStyle(root);
    const token = (name: string) => styles.getPropertyValue(name).trim();
    const colors: Record<Side, string> = {
        left: token('--limb-left'),
        right: token('--limb-right'),
        spine: token('--ink'),
    };
    const ink = token('--ink');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let clip = 0;
    let time = still ? clips[0].frames.length / clips[0].fps / 2 : 0;
    let sway = 0;
    let drag = 0;
    let grabbed: number | null = null;
    let paused = still;
    let visible = false;
    let raf = 0;
    let last = 0;

    const draw = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
        }
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.clearRect(0, 0, width, height);
        const motion = clips[clip];
        const view = views[clip];
        const camera = projector(view, width, height, 0.55 + 0.35 * Math.sin(sway * 0.22) + drag);

        context.fillStyle = ink;
        context.globalAlpha = 0.09;
        context.beginPath();
        const [gx, gy] = camera.point(view.cx, view.floor, view.cz);
        context.ellipse(gx, gy, Math.min(width * 0.46, view.reach * camera.scale * 1.1), height * 0.055, 0, 0, Math.PI * 2);
        context.fill();

        context.lineCap = 'round';
        context.lineJoin = 'round';
        const limb = Math.max(7, camera.scale * 62);
        for (let ghost = 4; ghost >= 0; ghost--) {
            const earlier = time - ghost * 0.28;
            if (ghost && earlier < 0) continue;
            const joints = frameAt(motion, earlier);
            context.globalAlpha = ghost ? 0.2 - ghost * 0.035 : 1;
            context.lineWidth = ghost ? limb * 0.45 : limb;
            for (const chain of chains) {
                context.strokeStyle = colors[chain.side];
                context.beginPath();
                chain.joints.forEach((j, i) => {
                    const [x, y] = camera.point(joints[j * 3], joints[j * 3 + 1], joints[j * 3 + 2]);
                    if (i) context.lineTo(x, y);
                    else context.moveTo(x, y);
                });
                context.stroke();
            }
            if (!ghost) {
                const [x, y] = camera.point(joints[45], joints[46], joints[47]);
                context.fillStyle = colors.spine;
                context.beginPath();
                context.arc(x, y, limb * 1.05, 0, Math.PI * 2);
                context.fill();
            }
        }
        context.globalAlpha = 1;
    };

    const tick = (now: number) => {
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
        last = now;
        time += dt;
        sway += dt;
        draw();
        raf = visible && !paused ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
        if (!raf && visible && !paused) {
            last = 0;
            raf = requestAnimationFrame(tick);
        }
    };

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        start();
    }).observe(canvas);
    new ResizeObserver(draw).observe(canvas);

    const toggle = root.querySelector<HTMLButtonElement>('.pause')!;
    toggle.hidden = still;
    toggle.addEventListener('click', () => {
        paused = !paused;
        toggle.textContent = paused ? 'Play motion' : 'Pause motion';
        start();
    });

    const buttons = root.querySelectorAll<HTMLButtonElement>('[data-clip]');
    buttons.forEach((button, i) => {
        button.addEventListener('click', () => {
            clip = i;
            time = still ? clips[i].frames.length / clips[i].fps / 2 : 0;
            paused = still;
            toggle.textContent = 'Pause motion';
            buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            draw();
            start();
        });
    });

    canvas.addEventListener('pointerdown', (event) => {
        grabbed = event.clientX;
        canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (grabbed === null) return;
        drag += (event.clientX - grabbed) * 0.01;
        grabbed = event.clientX;
        draw();
    });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => (grabbed = null));
}
