'use strict';
const simulatePhone = false;
const {cleanFonts, turquoiseLayouts, localFaces, wording} = {"cleanFonts":["dm-sans","nunito","modern","outfit","rubik","dm-sans-black","montserrat","space-grotesk"],"turquoiseLayouts":{"clear-type":"Clear type","portrait-first":"Portrait first"},"localFaces":{"poster":"1000 160px DM","serif":"850 160px Round","modern":"800 160px Big","dm-sans":"805 160px DM","dm-sans-black":"925 160px DM","hand":"700 160px Note"},"wording":{"opening":{"two":["Two photos.","One portrait."]},"story":{"untaken":["The photo you","never took"]}}};
const capitals = new Set(["poster","anton","archivo-black","bungee","bowlby-one-sc","bebas-neue","luckiest-guy","archivo-narrow","josefin-sans"]);
const typeStyle = key => localFaces[key] || '400 160px type-' + key;
function typeLines(doc, svg, font, lines, story, quiet, natural) {
  const ctx = doc.createElement('canvas').getContext('2d');
  const css = typeStyle(font);
  const text = lines.map((s) => (capitals.has(font) ? s.toUpperCase() : s));
  const fit = () => {
    if (!svg.isConnected) return;
    ctx.font = css;
    const row = story ? 166 : 147;
    if (natural) {
      // Both lines share a baseline rhythm and one uniform scale. Keep the actual
      // glyph proportions even when a headline has a short first or second line.
      const nodes = [...svg.children];
      const boxes = nodes.map(el => el.getBBox());
      const metrics = text.map(str => ctx.measureText(str));
      const gap = Math.max(166,
        metrics[0].actualBoundingBoxDescent + metrics[1].actualBoundingBoxAscent + 17);
      const top = -metrics[0].actualBoundingBoxAscent;
      const extent = gap + metrics[1].actualBoundingBoxDescent - top;
      if (!extent || boxes.some(b => !b.width)) return;
      const scale = Math.min(1.13, (2 * row - 10) / extent, ...boxes.map(b => 978 / b.width));
      const baseline = row + 4 - (top + extent / 2) * scale;
      nodes.forEach((el, i) => {
        const b = boxes[i];
        const x = 515 - (b.x + b.width / 2) * scale;
        el.setAttribute('transform', `translate(${x} ${baseline + i * gap * scale}) scale(${scale})`);
      });
      return;
    }
    const boxes = text.map((str, i) => {
      const m = ctx.measureText(str);
      const actual = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const asc = m.actualBoundingBoxAscent,
        desc = m.actualBoundingBoxDescent;
      const width = story || quiet ? 990 : i ? 921 : 989;
      const center = story || quiet || !i ? 515 : 484;
      const scaleX = Math.min(width / actual, ((row * 0.87) / (asc + desc)) * 1.2);
      const scaleY = Math.min((row * 0.87) / (asc + desc), scaleX * 1.48);
      return {
        scaleX,
        scaleY,
        x: center - (actual * scaleX) / 2 + m.actualBoundingBoxLeft * scaleX,
        y: (i + 0.5) * row + ((asc - desc) * scaleY) / 2 + 4,
      };
    });
    [...svg.children].forEach((node, i) => {
      const { scaleX, scaleY, x, y } = boxes[i];
      node.setAttribute(
        'transform',
        'translate(' + x + ' ' + y + ') scale(' + scaleX + ' ' + scaleY + ')',
      );
    });
  };
  svg.style.font = css;
  if (natural) {
    svg.style.letterSpacing = '-0.015em';
    svg.style.textRendering = 'geometricPrecision';
  }
  svg.setAttribute('data-face', font);
  for (const str of text) {
    const node = doc.createElementNS('http://www.w3.org/2000/svg', 'text');
    node.textContent = str;
    svg.append(node);
  }
  fit();
  if (!doc.fonts.check(css, text.join(' '))) doc.fonts.load(css, text.join(' ')).then(fit).catch(fit);
}

function renderPosters(doc) {
  const settings = doc.documentElement.dataset;
  if (!doc.getElementById('headline') || !doc.getElementById('letter-65')) return;
  const angles = [-4.8, 1.2, -2.2, 2.1, 0, -3, 1.7, -1.2, 2.8, -2, 3.4, 4.1];
  function line(text, lower, story) {
    const center = story || !lower ? 515 : 487;
    const maxWidth = story ? 997 : lower ? 920 : 985;
    const row = story ? 165 : 147;
    const start = lower ? row : 0;
    let x = 0;
    const paths = [...text.toUpperCase()]
      .map((l, i) => {
        if (l === ' ') {
          x += 39;
          return '';
        }
        const id = 'letter-' + l.charCodeAt(0);
        const width = Number(doc.getElementById(id).dataset.width);
        const left = x;
        x += width + 6;
        const angle = angles[(i + (lower ? 5 : 0)) % angles.length];
        return `<use href="#${id}" transform="translate(${left} 0) rotate(${angle} ${width / 2} 50)"/>`;
      })
      .join('');
    const width = Math.min(maxWidth, (x - 6) * 1.38);
    return `<g transform="translate(${center - width / 2} ${start + row * 0.08}) scale(${width / (x - 6)} ${row * 0.00845})">${paths}</g>`;
  }

  for (const section of ['opening', 'story']) {
    const story = section === 'story';
    const node = doc.getElementById(story ? 'together-title' : 'headline');
    if (!node) continue;
    const key = settings[section];
    const font =
      story && settings.storyfont && settings.storyfont !== 'match'
        ? settings.storyfont
        : settings.lettering;
    const lines = wording[section][key].slice();
    if (!story && node.classList.contains('one-photo')) {
      if (key === 'two' || key === 'painted') lines[0] = 'One photo.';
      if (['together', 'side', 'separate', 'moments', 'frame'].includes(key))
        lines.splice(0, 2, 'One photo.', 'One portrait.');
    }
    const label = lines.join(' ');
    const img = node.querySelector('img');
    const clearType = Object.hasOwn(turquoiseLayouts, settings.look);
    const quiet = clearType || ['calm', 'album', 'deco', 'flower'].includes(settings.look);
    const natural = cleanFonts.includes(font) &&
      (clearType || 'charcoal' in settings || font.startsWith('dm-sans'));
    const custom = clearType || font !== 'poster' || key !== Object.keys(wording[section])[0];
    const intro = story ? undefined : settings.intro;
    if (
      node.dataset.face === font &&
      node.dataset.words === label &&
      node.dataset.intro === intro &&
      node.classList.contains('alternate') === custom &&
      node.dataset.natural === String(natural) &&
      node.dataset.quiet === String(quiet)
    )
      continue;
    img.alt = label;
    node.dataset.face = font;
    node.dataset.words = label;
    node.dataset.natural = String(natural);
    node.dataset.quiet = String(quiet);
    node.classList.toggle('alternate', custom);
    node.querySelector('.custom-title')?.remove();
    if (intro) {
      // Keep a descriptive heading for screen readers even when the art leads straight to the button.
      node.dataset.intro = intro;
      const title = doc.createElement('span');
      title.className = 'custom-title';
      if (intro === 'small') title.textContent = label;
      else title.innerHTML = doc.querySelector('.portrait-summary').innerHTML;
      node.append(title);
      continue;
    }
    delete node.dataset.intro;
    if (!custom) continue;
    node.insertAdjacentHTML(
      'beforeend',
      `<svg class="custom-title" viewBox="0 0 1030 ${story ? 340 : 301}" aria-hidden="true" fill="currentColor" fill-rule="evenodd"></svg>`,
    );
    const svg = node.querySelector('.custom-title');
    if (font === 'poster') svg.innerHTML = line(lines[0], false, story) + line(lines[1], true, story);
    else typeLines(doc, svg, font, lines, story, quiet, natural);
  }
}

