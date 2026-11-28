const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const languageButtons = [...document.querySelectorAll('[data-language]')];
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const navigationLinks = [...navigation.querySelectorAll('a')];
const languageGroup = document.querySelector('.language-switch');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const descriptionMeta = document.querySelector('meta[name="description"]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileLayout = matchMedia('(max-width: 53rem)');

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
        theme: 'Modo claro'
    },
    en: {
        title: 'Benjamín Palma | RPA & Backend Developer',
        description: 'Portfolio of Benjamín Palma, a developer specializing in automation, RPA, machine learning, backend development, and cloud computing.',
        theme: 'Light mode'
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
    root.lang = language;
    for (const translation of translations) translation.element.textContent = translation[language];
    for (const translation of translatedLabels) translation.element.setAttribute('aria-label', translation[language]);
    for (const button of languageButtons) button.setAttribute('aria-pressed', button.dataset.language === language);

    document.title = metadata[language].title;
    descriptionMeta.content = metadata[language].description;
    themeButton.setAttribute('aria-label', metadata[language].theme);
    themeButton.title = metadata[language].theme;
}

function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-pressed', theme === 'light');
    themeMeta.content = theme === 'light' ? '#fafafa' : '#0a0a0a';
}

setTheme(root.dataset.theme || 'dark');
if (root.dataset.preferredLanguage === 'en') setLanguage('en');

for (const button of languageButtons) {
    button.addEventListener('click', () => {
        setLanguage(button.dataset.language);
        savePreference('portfolio-language', button.dataset.language);
    });
}

themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    savePreference('portfolio-theme', theme);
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

function renderScrollState() {
    scrollFrame = 0;
    const scrollable = root.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    const activeBoundary = Math.min(window.innerHeight * .33, 180);
    let nextLink;

    for (const { link, section } of navigationSections) {
        if (section.getBoundingClientRect().top <= activeBoundary) nextLink = link;
    }
    if (progress >= .999) nextLink = navigationLinks.at(-1);
    if (currentLink !== nextLink) {
        currentLink?.removeAttribute('aria-current');
        nextLink?.setAttribute('aria-current', 'location');
        currentLink = nextLink;
    }

    progressBar.style.transform = `scaleX(${progress})`;
}

function requestScrollRender() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScrollState);
}
window.addEventListener('scroll', requestScrollRender, { passive: true });
window.addEventListener('resize', requestScrollRender);
document.addEventListener('toggle', requestScrollRender, true);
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

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            target.classList.remove('awaiting-reveal');
            target.classList.add('revealing');
            revealObserver.unobserve(target);
        }
    }, { rootMargin: '0px 0px 24px 0px' });
    const viewportBottom = window.innerHeight;
    const offscreenElements = [...document.querySelectorAll('[data-reveal]')]
        .filter(element => element.getBoundingClientRect().top >= viewportBottom);
    for (const element of offscreenElements) {
        element.classList.add('awaiting-reveal');
        revealObserver.observe(element);
    }
}

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const orbit = document.querySelector('.orbit-scene');
let orbitFrame = 0;

hero.addEventListener('pointermove', event => {
    if (orbitFrame || !finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
    orbitFrame = requestAnimationFrame(() => {
        orbitFrame = 0;
        const bounds = hero.getBoundingClientRect();
        orbit.style.setProperty('--shift-x', `${(event.clientX - bounds.left - bounds.width / 2) * .028}px`);
        orbit.style.setProperty('--shift-y', `${(event.clientY - bounds.top - bounds.height / 2) * .036}px`);
    });
});
hero.addEventListener('pointerleave', () => {
    cancelAnimationFrame(orbitFrame);
    orbitFrame = 0;
    orbit.style.removeProperty('--shift-x');
    orbit.style.removeProperty('--shift-y');
});

const starfield = document.querySelector('.starfield');
const constellations = [
    [[.02, .28], [.096, .20], [.143, .24], [.208, .115], [.262, .15]],
    [[.53, .16], [.586, .11], [.649, .21], [.718, .17], [.785, .09]],
    [[.785, .09], [.855, .19], [.93, .165], [.985, .27]],
    [[.841, .80], [.9, .71], [.965, .76], [.994, .66]],
    [[.037, .77], [.115, .84], [.194, .74], [.257, .82], [.327, .71]]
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

    const starColor = '142 142 142';
    const random = seededRandom(9827);
    const starCount = Math.round(75 + width / 7);
    for (let index = 0; index < starCount; index++) {
        const x = random() * width;
        const y = random() * height;
        const size = .35 + random() ** 3 * 1.1;
        const alpha = .18 + random() * .54;
        context.beginPath();
        context.fillStyle = `rgb(${starColor} / ${alpha})`;
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
    }

    context.strokeStyle = `rgb(${starColor} / .16)`;
    context.fillStyle = `rgb(${starColor} / .65)`;
    for (const path of constellations) {
        context.beginPath();
        path.forEach(([x, y], index) => {
            if (index === 0) context.moveTo(x * width, y * height);
            else context.lineTo(x * width, y * height);
        });
        context.stroke();

        for (const [x, y] of path) {
            context.beginPath();
            context.arc(x * width, y * height, 1.15, 0, Math.PI * 2);
            context.fill();
        }
    }
}


drawStars();
if ('ResizeObserver' in window) new ResizeObserver(drawStars).observe(hero);
else window.addEventListener('resize', drawStars);
