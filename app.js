'use strict';
if (!simulatePhone) {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const paths = {
    heart:
      'M20.5 4.9c-2.5-2.1-6-1.6-8.5 1.5C9.5 3.3 6 2.8 3.5 4.9.2 7.8 1.3 12 4 14.6l8 7 8-7c2.7-2.6 3.8-6.8.5-9.7Z',
    menu: 'M2 5h20M2 12h20M2 19h20',
    right: 'M3 12h18m-8-8 8 8-8 8',
    left: 'M21 12H3m8-8-8 8 8 8',
    up: 'M12 21V3m-8 8 8-8 8 8',
    down: 'M12 3v18m-8-8 8 8 8-8',
    close: 'm5 5 14 14M19 5 5 19',
    plus: 'M3 12h18M12 3v18',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
    tick: 'm3 12 6 6L21 5',
    photo: 'M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2ZM2 17l6-6 5 5 4-4 5 5M17 8a1 1 0 1 0 0 .1Z',
    expand: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    bag: 'M4 7h16l1 14H3L4 7zm4 2V6a4 4 0 1 1 8 0v3',
    person: 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
    card: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 9h20M6 15h5',
    truck:
      'M2 5h12v12H8m-4 0H2V5m12 4h5l3 4v4h-2m-4 0h-2M4 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0m12 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  };
  function icon(name) {
    if (name === 'rays')
      return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor"><path d="M6 31C1 27 11 4 16 4Q24 5 17 16ZM15 35C12 32 33 10 38 14Q43 18 34 24ZM19 41Q20 36 40 33Q47 34 45 40Q44 44 19 41"/></svg>';
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
      (name === 'heart' ? 1.95 : 2.35) +
      '"><path d="' +
      paths[name] +
      '"/></svg>'
    );
  }
  const escapeHTML = (text) =>
    String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const painting = (id, small = false) =>
    'assets/' + (small ? 'thumbs' : 'gallery') + '/' + id + '.webp';
  const originals = (id) =>
    Array.from(
      { length: dimensions[id][2] },
      (_, n) => 'assets/before/' + id + '-' + (n + 1) + '.webp',
    );
  const items = new Map(catalog.map((item) => [item.id, item]));
  const featured = ['17a-3-ta', '36-4-ta', '33-1-ta', '34-1-ta', '16-A-r1a', '10-A-r2b'];
  // The full-size opening uses only complete 4:5 paintings with their own source photos.
  const portraitIds = [
    '10-A-r2b', '36-4-ta', '17a-2-tb', '65-3b', '36-1-tb', '87-2a', '64-1b',
    '17a-3-ta', '16-A-r1a', '34-1-ta', '33-1-ta',
  ];
  const openingSlides = () => document.documentElement.matches('[data-portrait-navy][data-intro="none"]')
    ? portraitIds : featured;
  let slides = openingSlides();
  const rail = $('.portrait-thumbs');
  const picks = ['64-1b', '36-4-ta', '34-1-ta', '16-A-r1a', '33-2-ta', '10-A-r2b'];
  const storageKey = 'everstory-portraits.saved';
  const saved = new Set();
  try {
    for (const id of JSON.parse(localStorage.getItem(storageKey) || '[]'))
      if (items.has(id)) saved.add(id);
  } catch {}
  let index = 0;
  let shop;

  // Each style keeps its framing across the collage, details and sample preview.
  const finishes = {
    walnut: [
      '4',
      '11',
      '17',
      '17a',
      '30',
      '53',
      '62',
      '65',
      '87',
      '143',
      '149',
      '158',
      '172',
      '173',
      '179',
    ],
    gilt: ['16', '31', '35', '66', '79', '146', '152', '154', '160', '163', '167', '170', '171', '178'],
    ivory: [
      '4a',
      '18a',
      '33',
      '40',
      '64',
      '71',
      '75',
      '76',
      '81',
      '91',
      '93',
      '142',
      '151',
      '162',
      '168',
      '175',
      '183',
    ],
    ebony: [
      '6',
      '6a',
      '10',
      '32',
      '34',
      '42',
      '46',
      '49',
      '78',
      '94',
      '96',
      '116',
      '133',
      '155',
      '165',
      '177',
    ],
  };
  const finishFor = new Map(
    Object.entries(finishes).flatMap(([finish, setups]) => setups.map((setup) => [setup, finish])),
  );
  function catalogFinish(id) {
    const normal = finishFor.get(String(items.get(id).setup)) || 'ash';
    if (id === '66-3a' && document.documentElement.dataset.intro === 'none') return 'gilt';
    if (normal === 'gilt' && document.documentElement.hasAttribute('data-clear-type')) return 'ash';
    if (document.documentElement.matches('[data-charcoal][data-look="calm"]')) {
      if (normal === 'gilt') return 'ash';
      if (normal === 'walnut') return 'ebony';
    }
    return normal;
  }
  function frameStyle(id, finish) {
    const [w, h] = dimensions[id];
    // The aperture always has the exact proportions of the unmodified painting.
    const side = finish === 'gilt' ? (w > h ? 0.047 : 0.056) : 0.0855;
    const end = finish === 'gilt' ? side / (side * 2 + ((1 - side * 2) * h) / w) : 0.0675;
    const ratio = ((w / h) * (1 - 2 * end)) / (1 - 2 * side);
    return `--ratio:${ratio};--sides:${side * 100}%;--ends:${end * 100}%`;
  }
  // Update the surrounding moulding in place. A finish chosen in the shop always wins.
  document.addEventListener('everstory:design', () => {
    for (const el of $$('.frame:not(.configured-frame)')) {
      const { id, finish } = el.dataset;
      const next = catalogFinish(id);
      if (finish === next) continue;
      el.dataset.finish = next;
      el.style.cssText = frameStyle(id, next);
    }
  });
  function frame(id, action = 'detail', high = false, custom) {
    const { label, name } = items.get(id);
    const [w, h] = dimensions[id];
    const finish = custom || catalogFinish(id);
    return `<button class="frame${custom ? ' configured-frame' : ''}" data-finish="${finish}" style="${frameStyle(id, finish)}" data-action="${action}" data-id="${id}" aria-label="${action === 'detail' ? 'View' : 'Enlarge'} ${name}, ${label}">
      <span class="glass"><img draggable="false" src="${painting(id)}" alt="${label}" width="${w}" height="${h}" ${high ? 'fetchpriority="high"' : 'loading="lazy"'}></span></button>`;
  }
  function arrange(root, id, reverse = false) {
    const photos = originals(id);
    root.classList.toggle('single', photos.length === 1);
    root.innerHTML =
      frame(id, 'detail', !reverse) +
      `<button data-action="photo" data-id="${id}" class="before-note"><span>Original <br>photo${photos.length === 1 ? '' : 's'}</span>
        <svg viewBox="${reverse ? '0 0 90 40' : '0 0 88 61'}" fill="none" stroke="currentColor" stroke-width="3.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="${
            reverse
              ? 'M72 4C86 32 49 43 8 8 M25 5 7 8 12 27'
              : 'M35 5C67 0 82 26 60 29C44 32 37 9 56 14C78 22 40 52 -8 60 M2 43 -9 60 11 63'
          }"/>
          ${reverse ? '' : '<path class="across" display="none" d="M4 29C17 57 53 53 47 24C42 3 18 20 44 31Q64 40 84 10M67 15L85 9L81 27"/>'}
        </svg></button>` +
      `<div class="strip">${photos.map((src, n) => `<button data-action="photo" data-id="${id}" data-no="${n}" aria-label="See original photo ${n + 1} of ${photos.length}"><img src="${src}" draggable="false" width="608" height="760" alt="" ${reverse ? 'loading="lazy"' : ''}></button>`).join('')}</div><svg aria-hidden="true" class="sticker" viewBox="0 0 94 90">
<path fill="var(--red)" stroke="#fffef5" stroke-width="7" stroke-linejoin="round" d="M46 20C28-9 2 5 5 28c2 21 23 40 42 55C64 67 90 46 89 25 88 2 60-4 46 20Z"/>
<path fill="none" stroke="#fff" stroke-opacity=".47" stroke-width="6" stroke-linecap="round" d="M16 28q-1-11 8-12"/></svg>`;
  }
  function centerThumbnail() {
    const active = rail.children[index];
    if (rail.hidden || !active) return;
    rail.scrollLeft = active.offsetLeft + (active.offsetWidth - rail.clientWidth) / 2;
  }
  function showPortrait(id) {
    const { name, label } = items.get(id);
    const [w, h] = dimensions[id];
    const photos = originals(id);
    const root = $('#feature');
    root.classList.toggle('single', photos.length === 1);
    root.innerHTML = `
      <button class="full-painting" data-action="detail" data-id="${id}" aria-label="View ${name}, ${label}">
        <img src="${painting(id)}" width="${w}" height="${h}" fetchpriority="high" alt="${label}" draggable="false">
      </button>
      <div class="photo-prints">${photos.map((src, n) => `
        <button data-action="photo" data-id="${id}" data-no="${n}" aria-label="See original photo ${n + 1} of ${photos.length}">
          <img src="${src}" width="608" height="760" alt="" draggable="false">
        </button>`).join('')}
      </div>
      <button class="photo-caption" data-action="photo" data-id="${id}">
        <svg class="print-pointer" viewBox="0 0 100 60" fill="currentColor" aria-hidden="true">
          <path d="M2 30C32 40 71 42 96 15Q99 12 99 15C81 44 30 46 2 32Z"/>
          <path d="M22 22Q24 24 21 25Q14 29 5 31Q9 41 14 48Q15 52 11 51Q6 45 0 31Q-1 29 2 28Q12 26 20 22Z"/>
        </svg>
        <span>Original photo${photos.length === 1 ? '' : 's'}</span>
      </button>`;
    if (!rail.childElementCount) {
      rail.innerHTML = portraitIds.map((key, n) => `
        <button data-action="pick-portrait" data-no="${n}" aria-label="Show ${items.get(key).name}, ${items.get(key).label}">
          <img src="${painting(key, true)}" width="432" height="540" alt="" draggable="false">
        </button>`).join('');
    }
    [...rail.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    centerThumbnail();
  }
  function feature(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    const id = slides[index];
    const single = originals(id).length === 1;
    const heading = $('#headline img');
    heading.alt = single ? 'One photo. One portrait.' : 'Two photos. One portrait.';
    heading.src = single ? 'assets/single.svg' : 'assets/painted.svg';
    $('#headline').classList.toggle('one-photo', single);
    renderPosters(document);
    rail.hidden = slides !== portraitIds;
    if (rail.hidden) {
      arrange($('#feature'), id);
      $('#dots').innerHTML = slides
        .map((_, n) => '<b class="' + (index === n ? 'on' : '') + '"></b>')
        .join('');
    } else showPortrait(id);
    $('#announcement').textContent =
      index +
      1 +
      ' of ' +
      slides.length +
      '. ' +
      items.get(id).label +
      '. ' +
      items.get(id).name +
      '.';
  }
  function saveButton(id) {
    const selected = (shop?.favorites() || saved).has(id);
    return `<button class="save" data-action="save" data-id="${id}" aria-pressed="${selected}" aria-label="Save ${items.get(id).name}, ${items.get(id).label}">${icon('heart')}</button>`;
  }
  function updateSaved() {
    $$('.heart-link').forEach((b) => {
      b.classList.toggle('marked', saved.size > 0);
      b.setAttribute('aria-label', 'Saved portraits (' + saved.size + ')');
    });
    $$('[data-action="save"]').forEach((b) =>
      b.setAttribute(
        'aria-pressed',
        String((b.closest('#panel') ? shop.favorites() : saved).has(b.dataset.id)),
      ),
    );
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
    } catch {}
  }
  function card(id) {
    const { name, label } = items.get(id);
    const [width, height] = dimensions[id];
    return `<article class="card${width > height ? ' wide' : ''}"><button class="view-card" data-action="detail" data-id="${id}">
      <img src="${painting(id, true)}" loading="lazy" alt="${label}"><strong>${name}</strong>
    </button>${saveButton(id)}</article>`;
  }
  function swipe(surface, callback) {
    let start;
    surface.addEventListener(
      'touchstart',
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    // Own horizontal drags so browser fling suppression never swallows the next tap.
    // Leave ordinary vertical scrolling and browser pinch zoom alone.
    surface.addEventListener(
      'touchmove',
      (e) => {
        if (!start || !e.cancelable || e.touches.length !== 1) return;
        const dx = Math.abs(e.touches[0].screenX - start.screenX);
        const dy = Math.abs(e.touches[0].screenY - start.screenY);
        if (dx > 8 && dx > dy * 1.4) e.preventDefault();
      },
      { passive: false },
    );
    surface.addEventListener('touchcancel', () => (start = null));
    surface.addEventListener(
      'touchend',
      (e) => {
        if (!start) return;
        const dx = e.changedTouches[0].screenX - start.screenX,
          dy = e.changedTouches[0].screenY - start.screenY;
        start = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) callback(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  $$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  $('#picks').innerHTML = picks.map(card).join('');
  feature(slides === portraitIds ? slides.indexOf('65-3b') : 0);
  new ResizeObserver(centerThumbnail).observe(rail);
  document.addEventListener('everstory:design', () => {
    const next = openingSlides();
    if (next === slides) return;
    const id = slides[index];
    slides = next;
    feature(Math.max(0, slides.indexOf(id)));
  });
  swipe($('#feature'), (direction) => feature(index + direction));
  arrange($('#family'), $('#together .offer button').dataset.id, true);
  updateSaved();

  // Dialog views and event handling

  const panel = $('#panel');
  const session = Date.now();
  const trail = [];
  let depth = 0;
  const current = () => trail[depth - 1];
  let jumpTo = '';
  const cta = (action, id, text, cls = '') =>
    `<button class="primary ${cls}" data-action="${action}" data-id="${id}">${text} <i>${icon('right')}</i></button>`;
  function remember() {
    if (!depth) return;
    const active = document.activeElement;
    current().y = $('.inside', panel)?.scrollTop || 0;
    current().focus = $$('button,input,select', panel).indexOf(active);
  }
  function openView(kind, data = {}, replace = false) {
    remember();
    const guide = data.id && current()?.guide;
    const state = { kind, y: 0, example: current()?.example, ...(guide ? { guide } : {}), ...data };
    if (replace && depth > 0) trail[depth - 1] = state;
    else {
      trail.splice(depth, trail.length, state);
      depth++;
      history.pushState({ session, depth }, '');
    }
    draw();
  }
  function closeAll(destination = '') {
    jumpTo = destination;
    if (depth) history.go(-depth);
  }
  window.addEventListener('popstate', (e) => {
    remember();
    depth = e.state?.session === session && e.state.depth <= trail.length ? e.state.depth : 0;
    if (depth) draw();
    else {
      if (panel.open) panel.close();
      panel.replaceChildren();
      document.documentElement.classList.remove('locked');
      if (jumpTo) {
        const destination = $(jumpTo);
        jumpTo = '';
        destination.setAttribute('tabindex', '-1');
        destination.focus({ preventScroll: true });
        // Let the browser finish restoring its saved scroll position first.
        requestAnimationFrame(() => destination.scrollIntoView({ block: 'start' }));
      }
    }
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    history.back();
  });
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      closeAll();
  });
  function draw() {
    const state = current();
    shop.preflight(state);
    const render = { menu, gallery, styles, detail, compare, photos, sample, review, ...shop.render };
    const { title, body, foot = '', init } = render[state.kind](state);
    panel.className = state.kind;
    panel.innerHTML = `${shop.bar(state)}<div class="bar">
      ${depth > 1 ? '<button data-action="back" aria-label="Back">' + icon('left') + '</button>' : '<span></span>'}
      <h2 tabindex="-1" id="panel-name">${title}</h2>
      <button data-action="close" aria-label="Close">${icon('close')}</button></div>
      <div class="inside">${body}</div>
      ${foot ? '<div class="dock">' + foot + '</div>' : ''}`;
    if (!panel.open) {
      document.documentElement.classList.add('locked');
      panel.showModal();
    }
    init?.();
    $('.inside', panel).scrollTop = state.y;
    const target = $$('button,input,select', panel)[state.focus] || $('#panel-name');
    target.focus({ preventScroll: true });
  }
  function menu() {
    const row = (action, title, anchor = '') =>
      `<button data-action="${action}" data-anchor="${anchor}">${title}${icon('right')}</button>`;
    return {
      title: 'Menu',
      body: `<nav class="links" aria-label="All sections">
      ${row('cart', 'Your cart (' + shop.count() + ')')}
      ${row('gallery', 'Portrait gallery')}${row('saved', 'Saved portraits (' + shop.favorites().size + ')')}
      ${row('jump', 'Find a style', '#who')}${row('jump', 'How it works', '#guide')}${row('jump', 'The photo you never took', '#together')}
      ${row('jump', 'Questions', '#questions')}
      </nav>`,
      foot: cta('start', '', 'Get my free preview'),
    };
  }

  // Every version is reachable. Start with a varied selection before showing alternate examples.
  const groups = new Map();
  for (const item of catalog) {
    if (!groups.has(item.setup)) groups.set(item.setup, []);
    groups.get(item.setup).push(item);
  }
  const order = [
    ...new Set([
      ...featured,
      ...picks,
      '66-3a',
      '4a-3-tb',
      '31-2-tb',
      '74-4b',
      '49-4-b',
      '65-3b',
      '171-3a',
      '46-3-b',
      '17a-2-tb',
      '52-3-a',
      '152-3a',
      ...Array.from({ length: Math.max(...Array.from(groups.values(), (g) => g.length)) }, (_, i) =>
        Array.from(groups.values(), (g) => g[i]?.id).filter(Boolean),
      ).flat(),
    ]),
  ].map((id) => items.get(id));
  const couple = (item) =>
    item.people.length === 2 && /husband|bride|wedding|married|marriage|couple/i.test(item.label);
  const filters = {
    All: () => true,
    'One person': (item) => item.people.length === 1 && !item.dog,
    Couples: couple,
    Families: (item) => item.people.length > 1 && !couple(item),
    Dogs: (item) => item.dog,
    Originals: (item) => dimensions[item.id][2] > 0,
  };
  // Start with a matching example for every distinct style. The other examples
  // for that style stay within the chosen subject and number of people.
  const generations = (t) =>
    /generation/i.test(t.label) ||
    (/^grand(mother|father|parents),/i.test(t.label) &&
      /\b(mother|father|daughter|son)\b/i.test(t.label));
  const subjects = {
    grandkids: {
      label: 'With grandkids',
      cover: '4a-3-tb',
      fit: (t) =>
        t.people.length > 1 &&
        (/grandmother|grandfather|grandparents/i.test(t.label) || generations(t)),
    },
    couples: { label: 'Couples', cover: '31-2-tb', fit: couple },
    parents: {
      label: 'Parents & kids',
      cover: '4-A-r2a',
      fit: (t) =>
        t.people.length > 1 && /\b(mother|father|parents)\b/i.test(t.label) && !generations(t),
    },
    families: { label: 'Family groups', cover: '19-E-r1a', fit: (t) => t.people.length >= 3 },
    generations: { label: 'Generations', cover: '66-3a', fit: generations },
    children: {
      label: 'Children',
      cover: '18a-3-ta',
      fit: (t) =>
        t.people.length > 0 &&
        t.people.every((p) => (p.age == null ? /girl|boy/.test(p.type) : p.age < 18)),
    },
    one: { label: 'One person', cover: '171-3a', fit: filters['One person'] },
    dogs: { label: 'Dogs', cover: '34-3-ta', fit: filters.Dogs },
  };
  function fits(t, guide) {
    return (
      subjects[guide.key].fit(t) && (guide.size === 'any' || t.people.length === Number(guide.size))
    );
  }
  function suggestions(guide) {
    const seen = new Set();
    return [items.get(subjects[guide.key].cover), ...order].filter((t) => {
      if (!fits(t, guide) || seen.has(t.setup)) return false;
      seen.add(t.setup);
      return true;
    });
  }
  const styleCount = (n) => n + (n === 1 ? ' style' : ' styles');
  $('#subjects').innerHTML = Object.entries(subjects)
    .map(([key, subject]) => {
      const count = suggestions({ key, size: 'any' }).length;
      return `<button data-action="styles" data-subject="${key}" aria-haspopup="dialog" aria-label="${subject.label}, ${styleCount(count)}">
      <img width="240" height="160" loading="lazy" src="${painting(subject.cover, true)}" alt="">
      <strong>${subject.label}</strong><span>${styleCount(count)} ${icon('right')}</span>
    </button>`;
    })
    .join('');
  function styles({ guide }) {
    const { key, size } = guide;
    const selection = subjects[key];
    const counts = [...new Set(order.filter(selection.fit).map((t) => t.people.length))].sort(
      (a, b) => a - b,
    );
    return {
      title: 'Choose a style',
      body: `<div class="shelf">
      <label class="subject-select">
        <img width="48" height="48" src="${painting(selection.cover, true)}" alt="">
        <select aria-label="Who’s in your portrait?" id="subject-choice">
          ${Object.entries(subjects)
            .map(([k, s]) => `<option value="${k}" ${key === k ? 'selected' : ''}>${s.label}</option>`)
            .join('')}
        </select>${icon('down')}
      </label>
      ${
        counts.length > 1
          ? `<div class="headcounts" role="group" aria-labelledby="count-question">
        <h3 id="count-question">${key === 'dogs' ? 'How many people with your dog?' : 'How many people?'}</h3>
        ${['any', ...counts.map(String)].map((v) => `<button data-action="count" data-size="${v}" aria-pressed="${v === size}">${v === 'any' ? 'Any' : v === '0' ? 'None' : v}</button>`).join('')}
      </div>`
          : ''
      }
      <div class="total" aria-live="polite"></div>
      <div id="entries" class="grid"></div>
      <button class="inline-link" data-action="gallery">Browse the full gallery ${icon('right')}</button>
      </div>`,
      init: () => renderStyles(guide),
    };
  }
  function renderStyles(guide) {
    const matches = suggestions(guide);
    $('.total', panel).textContent = styleCount(matches.length) + ' for your portrait';
    $('#entries').innerHTML = matches.map((t) => card(t.id)).join('');
  }
  function keywords(item) {
    const label = item.label.toLowerCase();
    const words = [label, item.name, ...Object.keys(filters).filter((k) => filters[k](item))];
    if (label.includes('grandmother') || label.includes('grandparents'))
      words.push('grandma granny nana');
    if (label.includes('grandfather') || label.includes('grandparents')) words.push('grandpa grampa');
    if (label.includes('mother')) words.push('mom mum');
    if (label.includes('father')) words.push('dad');
    if (item.people.some((p) => p.age !== null && p.age < 18)) words.push('child children kids');
    if (item.people.some((p) => p.age !== null && p.age < 2)) words.push('baby');
    if (item.people.length > 1) words.push('family');
    if (dimensions[item.id][2]) words.push('before after photos');
    if (item.dog) words.push('pet');
    return words.join(' ').toLowerCase();
  }
  const searchWords = new Map(order.map((t) => [t.id, keywords(t)]));
  function openGallery(filter = 'All', savedOnly = false) {
    openView('gallery', { filter, savedOnly, query: '', limit: 18 });
  }
  function gallery(state) {
    return {
      title: state.savedOnly ? 'Saved portraits' : 'Portrait gallery',
      body: `<div class="shelf">
      ${
        state.savedOnly
          ? ''
          : `<label class="find">${icon('search')}<input type="search" autocomplete="off" aria-label="Search portraits" placeholder="Search styles or people" value="${escapeHTML(state.query)}"></label>
      <div class="filters" role="group" aria-label="Filter portraits">${Object.keys(filters)
        .map(
          (k) =>
            `<button data-action="filter" data-key="${k}" aria-pressed="${k === state.filter}">${k === 'Originals' ? 'With photos' : k}</button>`,
        )
        .join('')}</div>`
      }
      <div class="total" aria-live="polite"></div>
      <div id="entries" class="grid"></div>
      <div class="empty" hidden></div>
      <button data-action="more" class="primary light">Show more portraits ${icon('down')}</button>
      <button class="inline-link" data-action="top">Back to top ${icon('up')}</button>
      </div>`,
      init: () => renderEntries(state),
    };
  }
  function renderEntries(state, append = false) {
    const words = state.query.trim().toLowerCase().split(/\s+/);
    const matches = state.savedOnly
      ? [...shop.favorites()].reverse().map((id) => items.get(id))
      : order.filter(
          (t) => filters[state.filter](t) && words.every((q) => searchWords.get(t.id).includes(q)),
        );
    const styles = new Set(matches.map((t) => t.setup)).size;
    const grid = $('#entries');
    const count = matches.length;
    $('.total', panel).textContent =
      count === 0
        ? ''
        : count +
          ' portrait' +
          (count === 1 ? '' : 's') +
          ' in ' +
          styles +
          ' style' +
          (styles === 1 ? '' : 's');
    if (!append) grid.replaceChildren();
    const length = grid.children.length;
    grid.insertAdjacentHTML(
      'beforeend',
      matches
        .slice(length, state.limit)
        .map((t) => card(t.id))
        .join(''),
    );
    const more = $('[data-action="more"]', panel);
    more.hidden = state.limit >= count;
    $('[data-action="top"]', panel).hidden = grid.children.length < 7;
    const empty = $('.empty', panel);
    empty.hidden = count > 0;
    if (!count)
      empty.innerHTML = state.savedOnly
        ? '<h3>No saved portraits yet</h3><p>Tap the heart on a portrait to save it on this device.</p>' +
          cta('gallery', '', 'Browse all portraits')
        : '<h3>No matches yet</h3><p>Try another word, like “grandma” or “wedding”.</p>' +
          cta('clear', '', 'Show all portraits');
    if (append && grid.children[length]) {
      const first = grid.children[length];
      $('button', first).focus({ preventScroll: true });
      first.scrollIntoView({ block: 'start' });
    }
  }
  function sources(id) {
    const shots = originals(id);
    if (!shots.length) return '';
    return `<div class="sources"><h3>Original photo${shots.length === 1 ? '' : 's'}</h3>
      <div class="small-row">${shots.map((src, n) => `<button data-action="photo" data-id="${id}" data-no="${n}" aria-label="Enlarge original photo ${n + 1}"><img src="${src}" alt=""></button>`).join('')}</div></div>`;
  }
  function workSize(id, cap = 365) {
    const [w, h] = dimensions[id];
    return '--shape:' + w + '/' + h + ';--width:' + Math.round((cap * w) / h) + 'px';
  }
  function detail({ id, guide }) {
    const item = items.get(id);
    const variants = groups.get(item.setup).filter((t) => !guide || fits(t, guide));
    return {
      title: item.name,
      body: `<div class="show-art" style="${workSize(id)}">
        ${frame(id, 'enlarge')}${saveButton(id)}
        <button class="larger" data-action="enlarge" data-id="${id}" aria-label="View full painting">${icon('expand')}</button></div>
        <div class="details"><p class="caption">${item.label}</p>${sources(id)}
        ${
          variants.length > 1
            ? `<h3>More in this style</h3>
        <div class="small-row variants">${variants.map((t) => `<button data-action="variant" data-id="${t.id}" aria-label="${t.label}" aria-pressed="${id === t.id}"><img src="${painting(t.id, true)}" alt=""></button>`).join('')}</div>`
            : ''
        }
        <button class="inline-link" data-action="${guide ? 'back-to-styles' : 'gallery'}">Explore other styles ${icon('right')}</button></div>`,
      foot: cta('start', id, 'Use this style'),
    };
  }
  function compare({ id, no }) {
    const images = [painting(id), ...originals(id)];
    const title =
      no === 0
        ? 'Finished portrait'
        : images.length === 2
          ? 'Original photo'
          : 'Original ' + no + ' of ' + (images.length - 1);
    return {
      title,
      body: `<div id="viewer"><div class="pan"><img draggable="false" src="${images[no]}" alt="${no === 0 ? items.get(id).label : title}"></div>
        <div class="chooser">${images.map((src, n) => `<button data-action="image" aria-pressed="${no === n}" data-no="${n}" aria-label="${n === 0 ? 'Painting' : 'Photo ' + n}"><img src="${src}" alt=""></button>`).join('')}</div></div>`,
      foot: cta('start', id, 'Use this style'),
      init: () => swipe($('.pan'), flip),
    };
  }
  function flip(by) {
    const s = current(),
      length = 1 + dimensions[s.id][2];
    if (length < 2) return;
    s.no = (s.no + by + length) % length;
    draw();
  }

  // Visitor files are temporary browser objects. Never send or persist image data.
  // The screen browser has its own photo list, separate from the visitor's files.
  let busy = false;
  let message = '';
  function thumbBlock() {
    const uploads = shop.store().photos;
    return uploads.length
      ? `<div class="uploads">${uploads.map(({ src }, n) => `<div><img src="${src}" alt="Your photo ${n + 1}"><button data-action="remove" data-no="${n}" aria-label="Remove photo ${n + 1}">${icon('close')}</button></div>`).join('')}</div>`
      : '';
  }
  const styleChoice = (
    id,
  ) => `<div class="choice"><button class="chosen" data-action="detail" data-id="${id}"><img src="${painting(id, true)}" alt=""><span>Selected style<strong>${items.get(id).name}</strong></span></button>
    <button class="inline-link" data-action="${current()?.guide ? 'back-to-styles' : 'gallery'}">Change</button></div>`;
  const sandboxNote =
    '<p class="private">Your photos stay on this device. Only sample portraits are available for preview.</p>';
  function photos({ id }) {
    const { people, dog } = items.get(id);
    const hint = !people.length
      ? 'Pick a clear photo of your dog in good light.'
      : people.length === 1 && !dog
        ? 'Choose a well-lit snapshot that shows the whole face.'
        : 'Use one group photo or separate pictures. Pick a clear view of each face.';
    const added = shop.store().photos.length;
    return {
      title: 'Add your photos',
      body: `<div class="flow">
        ${styleChoice(id)}
        <p class="hint">${hint}</p>${thumbBlock()}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple hidden id="file">
        <button class="primary ${added ? 'light' : ''}" data-action="choose" ${busy ? 'disabled' : ''}><i>${icon(added ? 'plus' : 'photo')}</i>${busy ? 'Checking photos…' : added ? 'Add more photos' : 'Choose photos'}</button>
        <p class="notice" role="status">${escapeHTML(message)}</p>
        ${sandboxNote}
        ${
          added
            ? ''
            : `<div class="or">or</div>
          <button class="try" data-action="sample" data-id="${id}">${
            originals(id).length
              ? '<span>' +
                originals(id)
                  .slice(0, 2)
                  .map((src) => '<img src="' + src + '" alt="">')
                  .join('') +
                '</span>'
              : ''
          }
          <strong>${originals(id).length ? 'Try sample photos' : 'See a sample preview'}</strong>${icon('right')}</button>`
        }
      </div>`,
      foot: added ? cta('review', id, 'Review my photos') : '',
    };
  }
  async function addFiles(files) {
    if (!files.length || busy) return;
    busy = true;
    message = '';
    const choose = $('[data-action="choose"]');
    choose.disabled = true;
    choose.textContent = 'Checking photos…';
    const errors = new Set();
    const uploads = shop.store().photos;
    for (const file of files) {
      if (uploads.length >= 12) {
        errors.add('You can keep up to 12 photos in this demo.');
        break;
      }
      if (file.size > 32 * 1024 * 1024) {
        errors.add('Please choose photos smaller than 32 MB.');
        continue;
      }
      let src;
      try {
        // Camera rolls and embedded browsers sometimes omit the MIME type.
        const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
        const tag = String.fromCharCode(...header);
        let type = '';
        if (header[0] === 255 && header[1] === 216 && header[2] === 255) type = 'image/jpeg';
        if (tag.slice(0, 8) === '\x89PNG\r\n\x1a\n') type = 'image/png';
        if (tag.startsWith('RIFF') && tag.slice(8, 12) === 'WEBP') type = 'image/webp';
        if (/^ftyp(heic|heix|mif1)/.test(tag.slice(4))) type = 'image/heic';
        if (!type) throw new Error('Unsupported format');
        if (type === 'image/png' || type === 'image/webp') {
          const data = new Uint8Array(await file.arrayBuffer());
          if (animated(data, type)) throw new Error('Not a still');
        }
        src = URL.createObjectURL(file.slice(0, file.size, type));
        const img = new Image();
        img.src = src;
        await img.decode();
        uploads.push({ src });
      } catch {
        if (src) URL.revokeObjectURL(src);
        errors.add('One photo could not be opened. Try a still JPG or PNG.');
      }
    }
    busy = false;
    message = [...errors].join(' ');
    if (current()?.kind === 'photos') draw();
  }
  function animated(bytes, type) {
    const view = new DataView(bytes.buffer);
    const webp = type === 'image/webp';
    let i = webp ? 12 : 8;
    while (i + 8 <= bytes.length) {
      const tag = view.getUint32(webp ? i : i + 4);
      if (webp ? tag === 0x414e494d : tag === 0x6163544c) return true;
      const size = view.getUint32(webp ? i + 4 : i, webp);
      i += size + (webp ? 8 + (size % 2) : 12);
    }
    return false;
  }
  function review({ id }) {
    const uploads = shop.store().photos;
    return {
      title: 'Review your photos',
      body: `<div class="flow">${styleChoice(id)}
        <h3>${uploads.length} photo${uploads.length === 1 ? '' : 's'} selected</h3>
        ${thumbBlock()}
        <button class="inline-link" data-action="edit" data-id="${id}">Add or change photos</button>
        <p class="hint">Your photos are ready. Try the rest of the order with an example in this style.</p>
        <p class="private">Your photos stay on this device. Reload the page to clear them.</p>
      </div>`,
      foot: cta('prepare', id, 'See a sample preview'),
    };
  }
  function sample({ id }) {
    if (!dimensions[id][2]) return result({ id, format: 2 });
    const originalsCount = dimensions[id][2];
    return {
      title: 'Sample photos',
      body: `<div class="flow">
        <p class="sample-line">See how ${originalsCount === 1 ? 'this snapshot becomes' : 'these ' + originalsCount + ' snapshots become'} one painting in the <strong>${items.get(id).name}</strong> style.</p>
        <div class="sample-strip ${originalsCount > 3 ? 'multi' : ''}">${originals(id)
          .map(
            (source, n) =>
              `<button data-action="photo" data-id="${id}" data-no="${n}"><img alt="View sample photo ${n + 1}" src="${source}"></button>`,
          )
          .join('')}</div>
        <p class="private">This preview uses the sample photos above.</p>
      </div>`,
      foot: cta('prepare', id, 'Make a sample portrait'),
    };
  }
  function returnToScreens() {
    const last = trail
      .slice(0, depth)
      .map((s) => s.kind)
      .lastIndexOf('screens');
    if (last < 0) return false;
    if (last + 1 < depth) history.go(last + 1 - depth);
    return true;
  }
  shop = createShop({
    $,
    $$,
    panel,
    items,
    painting,
    originals,
    dimensions,
    frame,
    catalogFinish,
    cta,
    saveButton,
    workSize,
    sources,
    icon,
    escapeHTML,
    current,
    openView,
    remember,
    draw,
    closeAll,
    returnToScreens,
    saved,
  });

  panel.addEventListener('input', (e) => {
    if (e.target.type !== 'search') return;
    const state = current();
    state.query = e.target.value;
    state.limit = 18;
    renderEntries(state);
  });
  panel.addEventListener('change', (e) => {
    if (e.target.id === 'file') addFiles([...e.target.files]);
    if (e.target.id === 'subject-choice') {
      const state = current();
      state.guide = { key: e.target.value, size: 'any' };
      state.y = 0;
      draw();
      $('#subject-choice').focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', (e) => {
    if (
      !['ArrowLeft', 'ArrowRight'].includes(e.key) ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.target.matches('input,select')
    )
      return;
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    if (current()?.kind === 'compare') {
      e.preventDefault();
      flip(dir);
    } else if (!panel.open && $('#feature').getBoundingClientRect().bottom > 120) {
      e.preventDefault();
      feature(index + dir);
      if (rail.contains(e.target)) rail.children[index].focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || shop.handle(btn)) return;
    const { action, id, key } = btn.dataset;
    const uploads = shop.store().photos;
    const no = Number(btn.dataset.no) || 0;
    const view = current();
    switch (action) {
      case 'menu':
        openView('menu');
        break;
      case 'design':
        panel.addEventListener('close', () => $('.choose-colors')?.click(), { once: true });
        closeAll();
        break;
      case 'jump':
        closeAll(btn.dataset.anchor);
        break;
      case 'close':
        shop.cleanup();
        closeAll();
        break;
      case 'back':
        history.back();
        break;
      case 'previous':
        feature(index - 1);
        break;
      case 'pick-portrait':
        feature(no);
        break;
      case 'next':
        feature(index + 1);
        break;
      case 'styles':
        openView('styles', { guide: { key: btn.dataset.subject, size: 'any' } });
        break;
      case 'count':
        view.guide.size = btn.dataset.size;
        $$('.headcounts button', panel).forEach((b) =>
          b.setAttribute('aria-pressed', String(b === btn)),
        );
        renderStyles(view.guide);
        break;
      case 'back-to-styles': {
        const at = trail
          .slice(0, depth)
          .map((s) => s.kind)
          .lastIndexOf('styles');
        if (at >= 0) history.go(at + 1 - depth);
        else openGallery();
        break;
      }
      case 'gallery':
        openGallery();
        break;
      case 'dogs':
        openGallery('Dogs');
        break;
      case 'saved':
        openGallery('All', true);
        break;
      case 'save': {
        const favorites = shop.favorites();
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
        updateSaved();
        if (view?.savedOnly) renderEntries(view);
        break;
      }
      case 'clear':
        view.query = '';
        view.filter = 'All';
        view.limit = 18;
        view.y = 0;
        draw();
        break;
      case 'filter':
        view.filter = key;
        view.limit = 18;
        $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderEntries(view);
        break;
      case 'more':
        view.limit += 18;
        renderEntries(view, true);
        break;
      case 'top':
        $('.inside').scrollTop = 0;
        $('#panel-name').focus({ preventScroll: true });
        break;
      case 'detail':
        openView('detail', { id });
        break;
      case 'variant':
        openView('detail', { id }, true);
        break;
      case 'photo':
        openView('compare', { id, no: no + 1 });
        break;
      case 'enlarge':
        openView('compare', { id, no: 0 });
        break;
      case 'image':
        view.no = no;
        draw();
        break;
      case 'start':
      case 'edit':
        message = '';
        openView('photos', { id: id || slides[index] });
        break;
      case 'choose':
        $('#file').click();
        break;
      case 'remove':
        if (!uploads[no].sample) URL.revokeObjectURL(uploads[no].src);
        uploads.splice(no, 1);
        message = '';
        if (!uploads.length && view.kind === 'review') view.kind = 'photos';
        draw();
        break;
      case 'review':
        openView('review', { id });
        break;
      case 'sample':
        openView(dimensions[id][2] ? 'sample' : 'preparing', { id, format: 2 });
        break;
      case 'result':
        openView('result', { id, format: 2 });
        break;
      case 'format':
        remember();
        view.format = no;
        draw();
        break;
    }
  });
  shop.setup();
}
