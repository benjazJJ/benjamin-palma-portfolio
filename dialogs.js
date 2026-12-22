// Loaded on first use. Both dialogs use native focus containment and Escape.
const projectView = document.querySelector('.project-view');
const terminal = document.querySelector('.terminal');
const languageText = (es, en) => root.lang === 'es' ? es : en;

function element(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
}

function dialogHeader(title, close) {
    const bar = element('div', 'dialog-header');
    const closeButton = element('button', 'icon-button', '×');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', languageText('Cerrar', 'Close'));
    closeButton.onclick = close;
    bar.append(element('span', '', title), closeButton);
    return bar;
}

function openProjectView(card) {
    const rect = card.getBoundingClientRect();
    const frame = [rect.top, innerWidth - rect.right, innerHeight - rect.bottom, rect.left]
        .map(distance => Math.max(0, distance) + 'px').join(' ');
    const frames = [{ clipPath: 'inset(' + frame + ' round 18px)' }, { clipPath: 'inset(0 round 0px)' }];
    let opening;
    let closing = false;
    function close() {
        if (closing) return;
        closing = true;
        if (opening && !reducedMotion.matches) {
            opening.reverse();
            opening.finished.then(() => projectView.close());
        } else projectView.close();
    }
    projectView.oncancel = event => {
        event.preventDefault();
        close();
    };
    projectView.onclose = () => {
        opening?.cancel();
        projectView.replaceChildren();
        card.querySelector('.open-case').focus({ preventScroll: true });
    };

    const section = element('div', 'case-layout container');
    const intro = element('div', 'case-intro');
    const title = element('h2', '', card.querySelector('h3').textContent);
    title.id = 'case-heading';
    const clone = selector => card.querySelector(selector).cloneNode(true);
    intro.append(clone('.project-category'), title, clone('.project-description'), clone('.tags'));
    if (card.querySelector('.project-links')) intro.append(clone('.project-links'));
    const image = new Image();
    image.src = worldSource(card);
    image.alt = '';
    image.className = 'case-world';
    const tech = element('div', 'case-tech');
    if (card.classList.contains('featured-project')) {
        const roles = element('div', 'case-roles');
        roles.append(element('h3', '', card.querySelector('summary span').textContent),
            clone('.featured-contribution p'), clone('.featured-roles'));
        const evidence = clone('.featured-evidence');
        // A copy can be opened while the counters are running.
        evidence.querySelectorAll('strong[aria-hidden]').forEach(number => number.remove());
        evidence.querySelectorAll('strong.sr-only').forEach(number => number.classList.remove('sr-only'));
        tech.append(roles, evidence);
    } else {
        tech.append(clone('.project-art'), clone('.details-body'));
    }
    section.append(intro, image, tech);
    const number = String(cards.indexOf(card) + 1).padStart(2, '0');
    projectView.replaceChildren(dialogHeader(languageText('Proyecto ', 'Project ') + number + ' / ' +
        String(cards.length).padStart(2, '0'), close), section);
    projectView.showModal();
    projectView.scrollTop = 0;
    if (!reducedMotion.matches && projectView.animate) {
        opening = projectView.animate(frames, { duration: 360, easing: 'cubic-bezier(.26,.75,.26,1)', fill: 'both' });
    }
}

function openTerminal() {
    const log = element('div', 'terminal-log');
    log.setAttribute('role', 'log');
    const form = element('form');
    const input = element('input');
    input.type = 'text';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.maxLength = 80;
    input.setAttribute('aria-label', languageText('Comando', 'Command'));
    form.append(element('span', '', '❯'), input);
    const commands = element('div', 'terminal-commands');
    const write = text => log.append(element('p', '', text));
    const history = [];
    let current = 0;

    function linkTo(text, hash) {
        const link = element('a', '', text + ' ↗');
        link.href = hash;
        link.onclick = () => {
            const target = document.querySelector(hash);
            if (target.hidden) filterProjects('all');
            terminal.close();
        };
        log.append(link);
    }

    function run(value) {
        const command = value.trim().toLowerCase();
        if (!command) return;
        history.push(command);
        current = history.length;
        log.append(element('p', 'echo', '❯ ' + command));
        // Portfolio queries only. Never execute user-provided code.
        switch (command) {
            case 'help':
                write(languageText('whoami · perfil   /   projects · proyectos   /   skills · tecnologías   /   contact · contacto   /   clear · limpiar   /   exit · salir',
                    'whoami · profile   /   projects · work   /   skills · tools   /   contact · get in touch   /   clear · clear screen   /   exit · close'));
                break;
            case 'whoami':
                write('Benjamín Palma · ' + document.querySelector('.hero-role').textContent);
                write(document.querySelector('.hero-description').textContent);
                linkTo(languageText('Sobre mí', 'About me'), '#sobre-mi');
                break;
            case 'projects':
                cards.forEach(card => linkTo(card.querySelector('h3').textContent, '#' + card.id));
                break;
            case 'skills':
                write([...document.querySelectorAll('.stack-strip li')].map(el => el.textContent).join(' · '));
                linkTo(languageText('Ver tecnologías', 'Technology stack'), '#tecnologias');
                break;
            case 'contact':
                linkTo(document.getElementById('email-address').textContent, '#contacto');
                break;
            case 'clear': log.replaceChildren(); break;
            case 'exit': terminal.close(); return;
            default: write(languageText('Comando desconocido. Escribe help.', 'Unknown command. Type help.'));
        }
        input.value = '';
        input.focus({ preventScroll: true });
        log.scrollTop = log.scrollHeight;
    }
    for (const command of ['help', 'whoami', 'projects', 'skills', 'contact', 'clear']) {
        const key = element('button', '', command);
        key.onclick = () => run(command);
        commands.append(key);
    }
    form.onsubmit = event => {
        event.preventDefault();
        run(input.value);
    };
    input.onkeydown = event => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        current = Math.max(0, Math.min(history.length, current + (event.key === 'ArrowUp' ? -1 : 1)));
        input.value = history[current] || '';
    };
    write(languageText('Escribe help o selecciona un comando.', 'Type help or select a command.'));
    terminal.replaceChildren(dialogHeader('bpalm ~ /portfolio', () => terminal.close()), log, form, commands);
    terminal.onclose = () => terminal.replaceChildren();
    terminal.showModal();
    input.focus();
}
