// Initialize Lenis for smooth scrolling
const lenis = new Lenis();
lenisRef.current = lenis;

const raf = (time: number) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
};
requestAnimationFrame(raf);

const handleKeyPress = (e: KeyboardEvent) => {
    const scrollAmount = 100;

    switch (e.key) {
        case 'ArrowDown':
            e.preventDefault();
            lenis.scrollTo(lenis.scroll + scrollAmount, { lock: false });
            break;
        case 'ArrowUp':
            e.preventDefault();
            lenis.scrollTo(lenis.scroll - scrollAmount, { lock: false });
            break;
        case 'PageDown':
            e.preventDefault();
            lenis.scrollTo(lenis.scroll + window.innerHeight, { lock: false });
            break;
        case 'PageUp':
            e.preventDefault();
            lenis.scrollTo(lenis.scroll - window.innerHeight, { lock: false });
            break;
        case 'Home':
            e.preventDefault();
            lenis.scrollTo(0, { lock: false });
            break;
        case 'End':
            e.preventDefault();
            lenis.scrollTo(document.body.scrollHeight, { lock: false });
            break;
        case ' ':
            e.preventDefault();
            if (e.shiftKey) {
                lenis.scrollTo(lenis.scroll - window.innerHeight, { lock: false });
            } else {
                lenis.scrollTo(lenis.scroll + window.innerHeight, { lock: false });
            }
            break;
    }
};