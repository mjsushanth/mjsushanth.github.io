// Elements marked data-play animate once when seen. Without JS or with reduced
// motion they are never armed, so their content is simply there.
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

if (motion) {
    const io = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('play');
                io.unobserve(entry.target);
            }
        },
        { threshold: 0.25 },
    );
    document.querySelectorAll('[data-play]').forEach((element) => {
        element.classList.add('armed');
        io.observe(element);
    });
}
