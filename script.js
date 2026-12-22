const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const languageButtons = [...document.querySelectorAll('[data-language]')];
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const navigationLinks = [...navigation.querySelectorAll('a')];
const header = document.querySelector('.site-header');
const indicator = navigation.querySelector('.nav-indicator');
const backTop = document.querySelector('.back-top');
const skyButton = document.querySelector('.sky-toggle');
const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
const languageGroup = document.querySelector('.language-switch');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const descriptionMeta = document.querySelector('meta[name="description"]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileLayout = matchMedia('(max-width: 60rem)');

const translations = [...document.querySelectorAll('[data-en]')].map(element => ({
    element,
    es: element.textContent,
    en: element.dataset.en
}));

const translatedLabels = [...document.querySelectorAll('[data-en-label]')].map(element => ({
    element,
    es: element.getAttribute('aria-label'),
    en: element.dataset.enLabel
}));

const metadata = {
    es: {
        title: document.title,
        description: descriptionMeta.content,
        light: 'Modo claro',
        dark: 'Modo oscuro',
        copied: 'Correo copiado',
        copyFailed: 'Selecciona el correo y cópialo manualmente.'
    },
    en: {
        title: 'Benjamín Palma | RPA & Backend Developer',
        description: 'Portfolio of Benjamín Palma, a developer specializing in automation, RPA, machine learning, backend development, and cloud computing.',
        light: 'Light mode',
        dark: 'Dark mode',
        copied: 'Email copied',
        copyFailed: 'Select the address and copy it manually.'
    }
};

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // The control remains available when browser storage is disabled.
    }
}

function setLanguage(language) {
    if (root.lang !== language) {
        root.lang = language;
        for (const translation of translations) translation.element.textContent = translation[language];
        for (const translation of translatedLabels) translation.element.setAttribute('aria-label', translation[language]);
    }
    for (const button of languageButtons) button.setAttribute('aria-pressed', button.dataset.language === language);

    document.title = metadata[language].title;
    descriptionMeta.content = metadata[language].description;
    copyButton.title = copyButton.getAttribute('aria-label');
    copyStatus.textContent = '';
    copyButton.classList.remove('copied');
    updateThemeLabel();
}

function updateThemeLabel() {
    const key = root.dataset.theme === 'light' ? 'dark' : 'light';
    themeButton.title = metadata[root.lang][key];
    themeButton.setAttribute('aria-label', themeButton.title);
}

function setTheme(theme) {
    root.dataset.theme = theme;
    updateThemeLabel();
    themeMeta.content = theme === 'light' ? '#f7fafc' : '#060a0f';
}

setTheme(root.dataset.theme || 'dark');
setLanguage(root.dataset.preferredLanguage || 'es');

function transitionPreference(update) {
    if (document.startViewTransition && !reducedMotion.matches) {
        document.startViewTransition(update);
    } else {
        update();
    }
}

for (const button of languageButtons) {
    button.addEventListener('click', () => {
        const language = button.dataset.language;
        if (root.lang === language) return;

        // Find the reading position before the transition overlay intercepts hit testing.
        const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 1;
        const anchor = document.elementFromPoint(window.innerWidth / 3, header.offsetHeight + 90)
            ?.closest('article, section');
        transitionPreference(() => {
            const top = anchor?.getBoundingClientRect().top;
            setLanguage(language);
            renderDial();
            updateProjectCount();
            updateExplorerLanguage();
            if (atEnd) window.scrollTo({ top: root.scrollHeight, behavior: 'instant' });
            else if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: 'instant' });
            updateIndicator();
            requestScrollRender();
        });
        savePreference('portfolio-language', language);
    });
}

themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    transitionPreference(() => setTheme(theme));
    savePreference('portfolio-theme', theme);
});

let copyTimer;
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
    const address = document.getElementById('email-address');
    clearTimeout(copyTimer);
    try {
        await navigator.clipboard.writeText(address.textContent);
        copyButton.classList.add('copied');
        copyStatus.textContent = metadata[root.lang].copied;
    } catch {
        copyButton.classList.remove('copied');
        window.getSelection()?.selectAllChildren(address);
        copyStatus.textContent = metadata[root.lang].copyFailed;
    }
    copyTimer = setTimeout(() => {
        copyStatus.textContent = '';
        copyButton.classList.remove('copied');
    }, 2400);
});

function setMenu(open) {
    menuButton.setAttribute('aria-expanded', open);
    navigation.classList.toggle('is-open', open);
}

menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'false';
    setMenu(open);
    if (open) navigationLinks[0].focus();
});
for (const link of navigationLinks) {
    link.addEventListener('click', () => {
        if (!mobileLayout.matches) return;
        setMenu(false);
        document.querySelector(link.hash).focus({ preventScroll: true });
    });
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
    }
});

function closeMenuOutside(event) {
    if (menuButton.getAttribute('aria-expanded') === 'true' && !navigation.contains(event.target) && !menuButton.contains(event.target)) {
        setMenu(false);
    }
}
document.addEventListener('click', closeMenuOutside);
document.addEventListener('focusin', closeMenuOutside);
mobileLayout.addEventListener('change', () => setMenu(false));

document.getElementById('current-year').textContent = new Date().getFullYear();
root.classList.add('js');
languageGroup.hidden = false;
themeButton.hidden = false;
menuButton.hidden = false;

const progressBar = document.querySelector('.scroll-progress');
const navigationSections = navigationLinks
    .map(link => ({ link, section: document.querySelector(link.hash) }))
    .sort((first, second) => first.section.compareDocumentPosition(second.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
const hero = document.querySelector('.hero');
let scrollFrame = 0;
let currentLink;

function updateIndicator() {
    if (!currentLink || mobileLayout.matches) return;
    indicator.style.transform = `translateX(${currentLink.offsetLeft}px) scaleX(${currentLink.offsetWidth})`;
}

// A short, time-based glide for wheel notches. Leave continuous gestures to the OS.
const wheelMotion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
let glideFrame = 0;
let destination = 0;
let position = 0;
let lastFrame = 0;
let continuousUntil = 0;

function stopGlide() {
    cancelAnimationFrame(glideFrame);
    glideFrame = 0;
}

function advanceGlide(now) {
    glideFrame = 0;
    // Stop immediately if a scrollbar, focus change or navigation moved the page.
    if (!wheelMotion.matches || Math.abs(window.scrollY - position) > 1) return;
    const elapsed = Math.max(0, now - lastFrame);
    lastFrame = now;
    position += (destination - position) * (1 - Math.exp(-elapsed / 88));
    if (Math.abs(destination - position) < 1) position = destination;
    window.scrollTo({ top: position, behavior: 'instant' });
    if (position !== destination) glideFrame = requestAnimationFrame(advanceGlide);
}

function handleWheel(event) {
    const { deltaMode, deltaX, deltaY, timeStamp } = event;
    if (!wheelMotion.matches || !event.cancelable || event.defaultPrevented || !deltaY || deltaX ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        event.target.closest?.('dialog, .site-nav.is-open, textarea, select, [contenteditable]')) {
        return stopGlide();
    }

    // Browsers expose wheel deltas, not the device. Keep a precision gesture
    // native through its faster middle and its momentum tail.
    if (deltaMode === WheelEvent.DOM_DELTA_PIXEL &&
        (Math.abs(deltaY) < 48 || !Number.isInteger(deltaY) || timeStamp < continuousUntil)) {
        continuousUntil = timeStamp + 160;
        return stopGlide();
    }

    const unit = deltaMode === WheelEvent.DOM_DELTA_LINE ? 24 :
        deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
    const y = window.scrollY;
    const limit = Math.max(0, root.scrollHeight - window.innerHeight);
    if (!glideFrame || Math.abs(y - position) > 1 || (destination - y) * deltaY <= 0) {
        stopGlide();
        position = destination = y;
    }
    destination = Math.max(0, Math.min(limit, destination + deltaY * unit));
    if (destination === y) return stopGlide();
    event.preventDefault();
    if (!glideFrame) {
        lastFrame = performance.now();
        glideFrame = requestAnimationFrame(advanceGlide);
    }
}

function syncWheelMotion() {
    stopGlide();
    if (wheelMotion.matches) window.addEventListener('wheel', handleWheel, { passive: false });
    else window.removeEventListener('wheel', handleWheel);
}
wheelMotion.addEventListener('change', syncWheelMotion);
syncWheelMotion();
for (const event of ['keydown', 'pointerdown', 'touchstart', 'resize', 'pagehide', 'hashchange']) {
    window.addEventListener(event, stopGlide, { capture: true, passive: true });
}

function renderScrollState() {
    scrollFrame = 0;
    const scrollable = root.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    const activeBoundary = Math.max(100, Math.min(window.innerHeight * .33, 180));
    let nextLink;

    for (const { link, section } of navigationSections) {
        if (section.getBoundingClientRect().top <= activeBoundary) nextLink = link;
    }
    if (progress >= .999) nextLink = navigationLinks.at(-1);
    header.classList.toggle('compact', window.scrollY > 48);
    backTop.classList.toggle('visible', window.scrollY > window.innerHeight * .8 && progress < .995);
    if (currentLink !== nextLink) {
        currentLink?.removeAttribute('aria-current');
        nextLink?.setAttribute('aria-current', 'location');
        currentLink = nextLink;
        updateIndicator();
    }

    progressBar.style.transform = `scaleX(${progress})`;
}

function requestScrollRender() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScrollState);
}
window.addEventListener('scroll', requestScrollRender, { passive: true });
window.addEventListener('resize', () => {
    requestScrollRender();
    updateIndicator();
});
document.fonts.ready.then(updateIndicator);
document.addEventListener('toggle', requestScrollRender, true);
if ('ResizeObserver' in window) new ResizeObserver(requestScrollRender).observe(document.body);
renderScrollState();

for (const details of document.querySelectorAll('.project-details')) {
    const summary = details.querySelector('summary');
    summary.addEventListener('click', () => {
        if (details.open || reducedMotion.matches) return;

        requestAnimationFrame(() => {
            if (!details.open) return;
            const roomForDetails = Math.min(145, window.innerHeight * .25);
            const scrollDistance = summary.getBoundingClientRect().bottom - (window.innerHeight - roomForDetails);
            if (scrollDistance > 0) window.scrollBy({ top: scrollDistance, behavior: 'smooth' });
        });
    });

    details.addEventListener('transitionend', event => {
        if (event.propertyName === 'block-size') requestScrollRender();
    });
}

// Keep the documented values in the accessibility tree during the short count.
const metrics = document.querySelector('.evidence-metrics');
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .4) return;
        observer.disconnect();
        if (reducedMotion.matches) return;
        const counters = [...metrics.querySelectorAll('[data-count]')].map(label => {
            const display = document.createElement('strong');
            display.setAttribute('aria-hidden', 'true');
            label.before(display);
            label.classList.add('sr-only');
            return { label, display, total: Number(label.dataset.count) };
        });
        const start = performance.now();
        function count(now) {
            const progress = Math.max(0, (now - start) / 850);
            for (const { label, display, total } of counters) {
                if (progress >= 1 || reducedMotion.matches) {
                    display.remove();
                    label.classList.remove('sr-only');
                } else {
                    display.textContent = Math.floor(total * (1 - (1 - progress) ** 3));
                }
            }
            if (progress < 1 && !reducedMotion.matches) requestAnimationFrame(count);
        }
        count(start);
    }, { threshold: .4 });
    observer.observe(metrics);
}

// Animate the diagrams when they first enter the viewport.
if (window.Effects && 'IntersectionObserver' in window && Element.prototype.animate) {
    const { waapi, inView } = Effects;
    const diagramParts = '.process li, .diagram-node, .stream-chart i, .pipeline-diagram span, .model-diagram i, .device-grid span, .pixel-matrix';
    inView('.project-art, .process', art => {
        if (reducedMotion.matches) return;
        const bars = art.querySelector('.stream-chart');
        const parts = art.querySelectorAll(diagramParts);
        const sequence = waapi.animate(parts, {
            scale: [bars ? '1 0.15' : '0.8 0.8', '1 1'],
            duration: 520,
            delay: (_, index) => 300 * index / parts.length,
            ease: 'out(3)',
            persist: false
        });
        const stop = () => sequence.revert();
        reducedMotion.addEventListener('change', stop, { once: true });
        sequence.then(() => reducedMotion.removeEventListener('change', stop));
    }, { amount: .25 });
}

const starfield = document.querySelector('.starfield');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
// Only track the hovered target. A pointer drag should leave text still.
for (const element of document.querySelectorAll('.button, .project-grid .project-card')) {
    const magnetic = element.classList.contains('button');
    let frame;
    function reset() {
        cancelAnimationFrame(frame);
        frame = 0;
        element.style.removeProperty(magnetic ? 'translate' : 'rotate');
    }
    element.addEventListener('pointermove', event => {
        if (frame || event.buttons || event.pointerType === 'touch' || !finePointer.matches || reducedMotion.matches) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const rect = element.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            if (magnetic) element.style.translate = `${x * 7}px ${y * 5}px`;
            else element.style.rotate = `${-y} ${x} 0 ${Math.hypot(x,y) * 2.2}deg`;
        });
    });
    element.addEventListener('pointerleave', reset);
    element.addEventListener('pointerdown', reset);
    reducedMotion.addEventListener('change', reset);
}

const light = document.querySelector('.hero-light');
const twinkles = document.querySelector('.twinkles');
for (let i = 0; i < 16; i++) {
    const point = document.createElement('span');
    const star = document.createElement('i');
    point.style.left = (i % 8 + .5) * 12.5 + '%';
    point.style.bottom = (i < 8 ? 25 : 50) + '%';
    point.style.setProperty('--dx', (Math.random() - .5) * 10 + 'vw');
    point.style.setProperty('--dy', (Math.random() - .74) * 54 + 'svh');
    star.style.animationDelay = -Math.random() * 10 + 's';
    star.style.animationDuration = 5 + Math.random() * 6 + 's';
    point.append(star);
    twinkles.append(point);
}

skyButton.hidden = false;
skyButton.addEventListener('click', () => {
    const paused = hero.classList.toggle('paused');
    skyButton.setAttribute('aria-pressed', paused);
    light.classList.remove('lit');
});
if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        hero.classList.toggle('offscreen', !entry.isIntersecting);
        syncClock();
    }).observe(hero);
}

if (window.Effects) {
    const duration = 450;
    const offset = Effects.Ola({ x: 0, y: 0 }, duration);
    let frame = 0;
    let end = 0;

    function moveStars(now) {
        starfield.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
        light.style.transform = `translate3d(${-offset.x / 30 * 100}vw, ${-offset.y / 24 * 100}%, 0)`;
        frame = now < end ? requestAnimationFrame(moveStars) : 0;
    }

    function shift(x, y) {
        offset.set({ x, y });
        end = performance.now() + duration;
        if (!frame) frame = requestAnimationFrame(moveStars);
    }

    hero.addEventListener('pointermove', event => {
        if (event.buttons || !finePointer.matches || reducedMotion.matches || event.pointerType === 'touch' || hero.classList.contains('paused')) return;
        const bounds = hero.getBoundingClientRect();
        light.classList.add('lit');
        shift((.5 - event.clientX / bounds.width) * 30, (.5 - (event.clientY - bounds.top) / bounds.height) * 24);
    });
    hero.addEventListener('pointerleave', () => {
        light.classList.remove('lit');
        if (finePointer.matches && !reducedMotion.matches && !hero.classList.contains('paused')) shift(0, 0);
    });
    skyButton.addEventListener('click', () => {
        if (hero.classList.contains('paused')) {
            cancelAnimationFrame(frame);
            frame = 0;
        } else shift(0, 0);
    });
    reducedMotion.addEventListener('change', () => {
        cancelAnimationFrame(frame);
        frame = 0;
        offset.set({ x: 0, y: 0 }, 1);
        starfield.style.removeProperty('transform');
        light.classList.remove('lit');
    });
}

const constellations = [
    [[.002, .18], [.026, .12], [.048, .065], [.085, .018]],
    [[.46, .33], [.48, .24], [.524, .21], [.54, .135], [.585, .09]],
    [[.827, .775], [.873, .7], [.922, .717], [.958, .606], [.998, .58]]
];

function seededRandom(seed) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}

let starWidth = 0;
let starHeight = 0;

function drawStars() {
    const context = starfield.getContext('2d');
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    if (!context || !width || !height) return;

    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (starWidth === pixelWidth && starHeight === pixelHeight) return;
    starWidth = starfield.width = pixelWidth;
    starHeight = starfield.height = pixelHeight;
    context.scale(pixelWidth / width, pixelHeight / height);

    const starColor = '139 187 211';
    const random = seededRandom(9827);
    const starCount = Math.round(40 + width / 2.7);
    for (let index = 0; index < starCount; index++) {
        const x = random() * width;
        const y = random() * height;
        if (width < 960 && y < height * .62 && x < width * .78) continue;
        const size = .3 + random() ** 5 * 1.05;
        const alpha = .18 + random() * .54;
        context.beginPath();
        context.fillStyle = `rgb(${starColor} / ${alpha})`;
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
    }

    context.strokeStyle = `rgb(${starColor} / .22)`;
    context.fillStyle = `rgb(${starColor} / .65)`;
    const paths = width > 960 ? constellations : [
        [[.78, .12], [.84, .055], [.925, .082], [1, .03]]
    ];
    for (const path of paths) {
        context.beginPath();
        path.forEach(([x, y], index) => {
            if (index === 0) context.moveTo(x * width, y * height);
            else context.lineTo(x * width, y * height);
        });
        context.stroke();

        for (const [x, y] of path) {
            context.beginPath();
            context.arc(x * width, y * height, 1.6, 0, Math.PI * 2);
            context.fill();
        }
    }
}


drawStars();
if ('ResizeObserver' in window) new ResizeObserver(drawStars).observe(hero);
else window.addEventListener('resize', drawStars);

// The dial links to the original cards, including when a filter was active.
const dial = document.querySelector('.project-dial');
const dialLink = dial.querySelector('a');
const [previousProject, nextProject] = dial.querySelectorAll('button');
const cards = [...document.querySelectorAll('.project-card')];
const filters = document.querySelector('.project-filters');
const filterButtons = filters.querySelectorAll('button');
const grid = document.querySelector('.project-grid');
// Leave a 5% margin at both ends of the 100-unit orbit.
const pinStep = 90 / Math.max(1, cards.length - 1);
hero.style.setProperty('--pin-step', pinStep);
let selectedProject = 0;

function worldSource(card) {
    return card === cards[0] ? 'assets/orbita.webp' : 'assets/worlds/' + card.id.slice('proyecto-'.length) + '.webp';
}

// Keep the previous frame until its replacement is decoded, even with rapid input.
let currentWorld = document.querySelector('.planet-axis img');
let requestedWorld = currentWorld.getAttribute('src');
async function showWorld(card) {
    const src = worldSource(card);
    if (requestedWorld === src) return;
    requestedWorld = src;
    if (currentWorld.getAttribute('src') === src) return;
    const image = new Image();
    image.alt = '';
    image.src = src;
    try {
        await image.decode();
    } catch {
        if (src === requestedWorld) requestedWorld = currentWorld.getAttribute('src');
        return;
    }
    if (requestedWorld !== src || currentWorld.getAttribute('src') === src) return;
    const outgoing = currentWorld;
    currentWorld = image;
    outgoing.before(image);
    outgoing.classList.add('departing');
    if (reducedMotion.matches || !image.animate) {
        outgoing.remove();
    } else {
        const fade = { duration: 420, easing: 'ease-in-out' };
        image.animate([{ opacity: 0 }, { opacity: 1 }], fade);
        const exit = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], fade);
        exit.finished.finally(() => outgoing.remove());
    }
}

function renderDial() {
    const card = cards[selectedProject];
    const number = n => String(n).padStart(2, '0');
    dialLink.href = '#' + card.id;
    dial.querySelector('.dial-index').textContent = number(selectedProject + 1) + ' / ' + number(cards.length);
    dial.querySelector('.dial-name').textContent = card.getAttribute('data-title-' + root.lang);
    showWorld(card);
    hero.style.setProperty('--pin', -5 - pinStep * selectedProject);
}

function turnDial(direction) {
    selectedProject = (selectedProject + direction + cards.length) % cards.length;
    renderDial();
    if (!reducedMotion.matches && dialLink.animate) {
        dialLink.animate([{ opacity: .3, translate: (direction * 9) + 'px 0' }, { opacity: 1, translate: '0 0' }],
            { duration: 250, easing: 'ease-out' });
    }
}

previousProject.addEventListener('click', () => turnDial(-1));
nextProject.addEventListener('click', () => turnDial(1));
dial.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        turnDial(event.key === 'ArrowLeft' ? -1 : 1);
    }
});
renderDial();
dial.hidden = false;

function updateProjectCount() {
    const count = cards.filter(card => !card.hidden).length;
    const noun = root.lang === 'es' ? 'proyecto' : 'project';
    filters.querySelector('.project-total').textContent = count + ' ' + noun + (count === 1 ? '' : 's');
}

function filterProjects(area) {
    for (const button of filterButtons) button.setAttribute('aria-pressed', button.dataset.filter === area);
    for (const card of cards) card.hidden = area !== 'all' && card.dataset.area !== area;
    grid.dataset.filter = area;
    updateProjectCount();
    requestScrollRender();
}

for (const button of filterButtons) {
    button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        filterProjects(button.dataset.filter);
        if (!reducedMotion.matches && grid.animate) {
            const results = button.dataset.filter === 'rpa' || button.dataset.filter === 'all' ? cards[0] : grid;
            results.animate([{ opacity: .45, translate: '0 8px' }, { opacity: 1, translate: '0 0' }],
                { duration: 280, easing: 'ease-out' });
        }
    });
}
dialLink.addEventListener('click', () => {
    if (cards[selectedProject].hidden) filterProjects('all');
});
window.addEventListener('hashchange', () => {
    const target = cards.find(card => '#' + card.id === location.hash);
    if (!target?.hidden) return;
    filterProjects('all');
    target.scrollIntoView();
});
updateProjectCount();
filters.hidden = false;

// Leave the original three-step diagram intact when scripting is unavailable.
const processList = document.querySelector('.process');
const notes = document.querySelector('.process-notes');
const steps = [...processList.children].map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(...item.childNodes);
    item.append(button);
    button.addEventListener('click', () => showStage(index));
    return button;
});

function showStage(index) {
    processList.style.setProperty('--stage', index);
    steps.forEach((button, i) => {
        button.setAttribute('aria-pressed', i === index);
        notes.children[i].setAttribute('aria-hidden', i !== index);
    });
}
showStage(0);
notes.hidden = false;

// Chile's local time follows Santiago's daylight-saving rules.
const localClock = document.querySelector('.local-clock');
const clockTime = localClock.querySelector('time');
const secondHand = localClock.querySelector('.second-hand');
const chileTime = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago', hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
});
let clockTimer;
function syncClock() {
    clearTimeout(clockTimer);
    if (document.hidden || hero.classList.contains('offscreen')) return;
    const now = new Date();
    const time = chileTime.format(now);
    if (time !== clockTime.textContent) clockTime.textContent = time;
    const moving = !reducedMotion.matches && !hero.classList.contains('paused');
    secondHand.style.rotate = moving ? now.getSeconds() * 6 + 'deg' : '0deg';
    const interval = moving ? 1000 : 60000;
    clockTimer = setTimeout(syncClock, interval - now.getTime() % interval + 10);
}
localClock.hidden = false;
document.addEventListener('visibilitychange', syncClock);
reducedMotion.addEventListener('change', syncClock);
skyButton.addEventListener('click', syncClock);
syncClock();

// Constellation edges represent technologies used together in a project.
const mapPanel = document.querySelector('.constellation');
const starMap = mapPanel.querySelector('.star-map');
const mapLines = starMap.querySelector('svg');
const relatedLinks = mapPanel.querySelector('.star-links');
const toolsByProject = cards.map(card => [...card.querySelectorAll('.tags li')].map(el => el.textContent));
const nodes = [
    ['Spring Boot', 48, 45], ['Java', 285, 70], ['Kotlin', 462, 38],
    ['MySQL', 62, 134], ['Python', 240, 171], ['Rocketbot', 432, 130],
    ['Google Cloud', 40, 233], ['ML', 298, 248, 'Machine Learning'], ['Jenkins', 455, 211],
    ['BigQuery', 78, 313], ['UML', 262, 321], ['Docker', 442, 306]
].map(([name, x, y, label = name]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.title = label;
    button.style.left = x / 6 + '%';
    button.style.top = y / 3.6 + '%';
    starMap.append(button);
    const projects = cards.filter((card, i) => toolsByProject[i].some(tag => tag === label || tag.startsWith(label + ' ')));
    const node = { button, x, y, label, projects };
    button.addEventListener('click', () => selectTechnology(node));
    return node;
});

const edges = [];
for (const [index, from] of nodes.entries()) {
    for (const to of nodes.slice(index + 1)) {
        if (!from.projects.some(card => to.projects.includes(card))) continue;
        const path = document.createElementNS(mapLines.namespaceURI, 'path');
        path.setAttribute('d', 'M' + from.x + ' ' + from.y + ' L' + to.x + ' ' + to.y);
        path.setAttribute('pathLength', '1');
        mapLines.append(path);
        edges.push({ from, to, path });
    }
}

let activeNode;
function selectTechnology(node) {
    activeNode = node;
    for (const { from, to, path } of edges) {
        path.classList.toggle('lit', from === node || to === node);
    }
    for (const other of nodes) {
        other.button.setAttribute('aria-pressed', other === node);
        other.button.classList.toggle('connected', other.projects.some(card => node.projects.includes(card)));
    }
    mapPanel.querySelector('h3').textContent = node.label;
    relatedLinks.replaceChildren(...node.projects.map(card => {
        const link = document.createElement('a');
        link.href = '#' + card.id;
        link.textContent = card.getAttribute('data-title-' + root.lang);
        link.addEventListener('click', () => {
            if (card.hidden) filterProjects('all');
        });
        return link;
    }));
}

function updateExplorerLanguage() {
    selectTechnology(activeNode);
    for (const card of cards) {
        const text = (root.lang === 'es' ? 'Explorar ' : 'Explore ') + card.getAttribute('data-title-' + root.lang);
        const control = card.querySelector('.open-case');
        control.setAttribute('aria-label', text);
    }
}
activeNode = nodes.find(node => node.label === 'Python');
mapPanel.hidden = false;

// Only fetch the dialog code on first use. Project details work independently.
const terminalButton = document.querySelector('.terminal-toggle');
let dialogsReady;
async function openOverlay(card) {
    if (document.querySelector('dialog[open]')) return;
    if (!dialogsReady) {
        dialogsReady = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'dialogs.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.append(script);
        });
    }
    try {
        await dialogsReady;
    } catch {
        dialogsReady = null;
        if (card) card.querySelector('details').open = true;
        else terminalButton.textContent = root.lang === 'es' ? 'Reintentar' : 'Retry';
        return;
    }
    if (document.querySelector('dialog[open]')) return;
    stopGlide();
    if (card) openProjectView(card);
    else openTerminal();
}

for (const card of cards) {
    card.append(document.getElementById('case-control').content.cloneNode(true));
    card.addEventListener('click', event => {
        if (event.target.closest('a, details, .process, button:not(.open-case)')) return;
        if (!event.target.closest('.open-case') && !window.getSelection().isCollapsed) return;
        openOverlay(card);
    });
}
updateExplorerLanguage();
terminalButton.hidden = false;
terminalButton.addEventListener('click', () => openOverlay());
document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest('dialog, input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    openOverlay();
});

// Keep the native cursor for text selection and touch input.
const cursorNote = document.querySelector('.cursor-note');
function hideNote() {
    cursorNote.classList.remove('shown');
}
function followCursor(event) {
    if (event.pointerType !== 'mouse' || event.buttons) return hideNote();
    const target = event.target.closest('.project-art, .open-case, a[target="_blank"]');
    if (!target || target.closest('dialog')) return hideNote();
    const es = root.lang === 'es';
    const label = target.matches('.evidence-image') ? (es ? 'Ampliar' : 'Enlarge') :
        target.matches('a') ? '↗' : (es ? 'Explorar' : 'Explore');
    if (cursorNote.textContent !== label) cursorNote.textContent = label;
    const x = Math.min(event.clientX + 16, window.innerWidth - 95);
    const y = event.clientY > window.innerHeight - 54 ? event.clientY - 42 : event.clientY + 16;
    cursorNote.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    cursorNote.classList.add('shown');
}
function syncCursor() {
    hideNote();
    if (finePointer.matches && !reducedMotion.matches) document.addEventListener('pointermove', followCursor);
    else document.removeEventListener('pointermove', followCursor);
}
window.addEventListener('scroll', hideNote, { passive: true });
document.addEventListener('pointerdown', hideNote);
document.addEventListener('pointerleave', hideNote);
finePointer.addEventListener('change', syncCursor);
reducedMotion.addEventListener('change', syncCursor);
syncCursor();
