'use strict';
function createShop({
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
}) {
  // The shopping demo never sends a form. All state belongs to the open tab.
  const productNames = ['Digital download', 'Art print', 'Framed print', 'Canvas'];
  const prices = [[29], [39, 59, 89], [89, 119, 159], [69, 99, 139]];
  const woods = { walnut: 'Walnut', ebony: 'Black', ivory: 'White', ash: 'Natural', gilt: 'Gold' };
  const shipping = [
    { name: 'Standard', days: '7–10 business days', cost: 0 },
    { name: 'Express', days: '4–6 business days', cost: 15 },
  ];
  const sampleGuest = {
    name: 'Jamie Taylor',
    email: 'jamie@example.com',
    street: '123 Example Lane',
    unit: '',
    city: 'Portland',
    region: 'OR',
    zip: '97205',
  };
  const demoID = '17a-3-ta';
  const blankOrder = () => ({
    photos: [],
    lines: [],
    guest: { ...sampleGuest },
    speed: 0,
    decline: false,
    receipt: null,
    next: 1,
  });
  const customer = blankOrder();
  const store = () => current()?.example || customer;
  const usd = (n) => '$' + n;
  const count = (order) => order.lines.reduce((n, l) => n + l.qty, 0);
  const physical = (order) => order.lines.some((l) => l.format !== 0);
  const rate = (line) => prices[line.format][line.format === 0 ? 0 : line.size];
  const subtotal = (order) => order.lines.reduce((total, l) => total + rate(l) * l.qty, 0);
  const postage = (order) => (physical(order) ? shipping[order.speed].cost : 0);
  const total = (order) => subtotal(order) + postage(order);
  const defaultFinish = (id) => {
    const normal = catalogFinish(id);
    const look = document.documentElement.dataset.look;
    if (normal !== 'walnut') return normal;
    return (
      { calm: 'ebony', bits: 'ebony', flower: 'ivory', picnic: 'ivory', deco: 'gilt' }[look] || normal
    );
  };
  function newLine(id, format = 2) {
    return { id, format, size: 0, finish: defaultFinish(id), qty: 1 };
  }
  function sizes(id) {
    const [w, h] = dimensions[id];
    const aspect = Math.min(w, h) / Math.max(w, h);
    const dimensionsInches =
      aspect > 0.91
        ? [
            [10, 10],
            [14, 14],
            [18, 18],
          ]
        : aspect < 0.71
          ? [
              [8, 12],
              [12, 18],
              [16, 24],
            ]
          : aspect < 0.78
            ? [
                [9, 12],
                [12, 16],
                [18, 24],
              ]
            : [
                [8, 10],
                [12, 15],
                [16, 20],
              ];
    return dimensionsInches.map(([a, b]) => (w > h ? [b, a] : [a, b]).join(' × ') + ' in');
  }
  const describe = (l) =>
    [
      productNames[l.format],
      l.format ? sizes(l.id)[l.size] : 'WebP file',
      l.format === 2 ? woods[l.finish] : '',
    ]
      .filter(Boolean)
      .join(' · ');
  const notes = (message) => `<p class="shop-note">${message}</p>`;
  const demoNote = notes('Demo only. No money will be taken.');
  const lineLink = (action, label, attrs = '') =>
    `<button type="button" class="text-action" data-action="${action}" ${attrs}>${label}</button>`;
  const jump = (action, label, attrs = '') =>
    `<button type="button" class="next-link" data-action="${action}" ${attrs}>${label}${icon('right')}</button>`;
  const convert = (id, l) =>
    l.format === 2
      ? frame(id, 'enlarge', false, l.finish)
      : `<button data-action="enlarge" data-id="${id}" aria-label="Enlarge sample painting" class="mock"><img src="${painting(id)}" alt="${items.get(id).label}"></button>`;
  function product(l, cap, extras = '', cls = '') {
    return `<div class="show-art shop-product product product-${l.format} ${cls}" style="${workSize(l.id, cap)}">${convert(l.id, l)}${extras}</div>`;
  }
  const formatName = (f) => (f === 0 ? 'Digital' : productNames[f]);
  function result(s) {
    const { id, format: f } = s;
    const l = { ...newLine(id, f), ...s, format: f };
    const descriptions = [
      'A file you can save and share.',
      'On matte paper, ready for your own frame.',
      'A framed print, ready to hang.',
      'Stretched canvas with a textured finish.',
    ];
    return {
      title: 'Sample preview',
      body:
        product(
          l,
          291,
          saveButton(id) +
            `<button class="larger" data-action="enlarge" data-id="${id}" aria-label="Enlarge painting">${icon('expand')}</button>`,
        ) +
        `<div class="shop-wrap preview-choices">
        <h3>${items.get(id).name}</h3>
        <div class="formats" role="group" aria-label="Choose a format">${productNames.map((name, n) => `<button data-action="format" data-no="${n}" aria-pressed="${f === n}">${formatName(n)}<span>${n ? 'From ' : ''}${usd(prices[n][0])}</span></button>`).join('')}</div>
        <p class="short-copy" aria-live="polite">${descriptions[f]}</p>
        ${notes('Sample artwork and prices. No real orders.')}
        <div class="details">${sources(id)}${jump('start', 'Choose my photos', `data-id="${id}"`)}${jump('gallery', 'Explore other portraits')}</div>
      </div>`,
      foot: cta(
        'options',
        id,
        f === 0 ? 'View download details' : f === 2 ? 'Choose size & frame' : 'Choose a size',
      ),
    };
  }
  function preparing({ id }) {
    const shots = originals(id);
    return {
      title: 'Making your portrait',
      body: `<section class="shop-wrap prepare-view">
        <div class="sample-pile" aria-hidden="true">${(shots.length ? shots : [painting(id, true)])
          .slice(0, 3)
          .map((src) => `<img src="${src}" alt="">`)
          .join('')}<i>${icon('rays')}</i></div>
        <h3>One last look…</h3>
        <p>See the sample portrait in the <strong>${items.get(id).name}</strong> style.</p>
        <div class="proof"><span>${icon('tick')}Style selected</span><span>${icon('tick')}Sample artwork ready</span></div>
        ${notes('This demo shows an existing painting. Your photos stay on this device.')}
      </section>`,
      foot: cta('result', id, 'Reveal the portrait'),
    };
  }
  function options(s) {
    const f = s.format,
      file = f === 0;
    const scale = [183, 213, 244][s.size];
    const finish =
      f === 2
        ? `<fieldset class="finishes"><legend>Frame finish <span>${woods[s.finish]}</span></legend>
      <div>${Object.entries(woods)
        .map(
          ([id, label]) =>
            `<button data-action="finish" data-wood="${id}" aria-pressed="${id === s.finish}"><span></span>${label}</button>`,
        )
        .join('')}</div>
    </fieldset>`
        : '';
    const setting = file
      ? `<div class="file-features"><h3>Digital download</h3><p>Keep the picture on your device or share a copy with family.</p>
        <div class="proof"><span>${icon('tick')}No shipping needed</span><span>${icon('tick')}Save a sample after checkout</span></div>
        ${notes('The download contains an example portrait in WebP format.')}</div>`
      : `<fieldset class="size-choices"><legend>Print size</legend><div>${sizes(s.id)
          .map(
            (name, i) =>
              `<button data-action="size" data-no="${i}" aria-pressed="${i === s.size}">${name}<strong>${usd(prices[f][i])}</strong></button>`,
          )
          .join('')}</div></fieldset>${finish}
        ${notes('Sample prices in US dollars. Your whole portrait stays visible.')}`;
    return {
      title: productNames[f],
      body:
        product(s, file ? 274 : scale, '', 'size-scene') +
        `<div class="shop-wrap configure">
        <div class="option-heading"><strong>${items.get(s.id).name}</strong>${lineLink('change-format', 'Change format')}</div>
        ${setting}
      </div>`,
      foot: cta(
        'add-cart',
        s.id,
        (s.edit ? 'Save changes' : 'Add to cart') + ' · ' + usd(rate(s) * s.qty),
      ),
    };
  }
  function itemInfo(l, editable = false) {
    return `<article class="order-item">
      <div class="line-summary">
        <div class="sample-thumb product-${l.format}">${convert(l.id, l)}</div>
        <div class="line-info"><h3>${items.get(l.id).name}</h3><p>${describe(l)}</p>${!editable && l.qty > 1 ? `<p>Qty ${l.qty} × ${usd(rate(l))}</p>` : ''}</div>
        <strong>${usd(rate(l) * l.qty)}</strong>
      </div>
      ${
        editable
          ? `<div class="cart-controls">
        ${l.format ? `<div class="amount" role="group" aria-label="Quantity for ${items.get(l.id).name}"><button data-action="quantity" data-key="${l.key}" data-no="-1" aria-label="Decrease quantity" ${l.qty === 1 ? 'disabled' : ''}>−</button><strong aria-live="polite">${l.qty}</strong><button data-action="quantity" data-key="${l.key}" data-no="1" aria-label="Increase quantity" ${l.qty === 10 ? 'disabled' : ''}>+</button></div>` : '<span>One file</span>'}
        ${lineLink('edit-item', 'Edit', `data-key="${l.key}"`)}
        ${lineLink('remove-item', 'Remove', `data-key="${l.key}"`)}
      </div>`
          : ''
      }
    </article>`;
  }
  function totals(order, final = true) {
    const cost = postage(order);
    return `<div class="bill">
      <div><span>Subtotal</span><span>${usd(subtotal(order))}</span></div>
      <div><span>${physical(order) ? shipping[order.speed].name + ' shipping' : 'Digital delivery'}</span><span>${cost ? usd(cost) : 'Free'}</span></div>
      ${final ? '<div><span>Sample tax</span><span>$0</span></div>' : ''}
      <div class="grand-total"><strong>${final ? 'Demo total' : 'Estimated total'}</strong><strong>${usd(total(order))}</strong></div>
    </div>`;
  }
  function cart() {
    const order = store();
    if (!order.lines.length)
      return {
        title: 'Your cart',
        body: `<div class="shop-wrap blank-cart"><div class="bag-art">${icon('bag')}</div><h3>Your cart is empty</h3>
        <p>Pick a painting you love, then try it as a print, a canvas or a download.</p>
        ${order.removed ? lineLink('undo-remove', 'Undo removal') : ''}
        ${order.receipt ? jump('receipt', 'View last demo order') : ''}</div>`,
        foot: cta('gallery', '', 'Browse portraits'),
      };
    return {
      title: `Your cart (${count(order)})`,
      body: `<div class="shop-wrap cart-wrap">
        <div class="cart-heading"><h3>${physical(order) ? 'Your portrait order' : 'Your digital order'}</h3></div>
        ${order.lines.map((l) => itemInfo(l, true)).join('')}
        ${order.removed ? lineLink('undo-remove', 'Undo removal') : ''}
        ${totals(order, false)}
        ${jump('gallery', 'Add another portrait')}
        ${demoNote}
      </div>`,
      foot: cta('checkout', '', 'Checkout · ' + usd(total(order))),
    };
  }
  const steps = [
    ['checkout', 'Details'],
    ['shipping', 'Delivery'],
    ['payment', 'Payment'],
    ['summary', 'Review'],
  ];
  function progress(kind) {
    const path = steps.filter(([id]) => id !== 'shipping' || physical(store()));
    const at = path.findIndex(([id]) => id === kind);
    return `<ol class="order-progress" aria-label="Checkout progress">${path.map(([id, name], i) => `<li ${i === at ? 'aria-current="step"' : ''} class="${i <= at ? 'reached' : ''}"><span>${i < at ? icon('tick') : i + 1}</span>${name}</li>`).join('')}</ol>`;
  }
  const fields = {
    email: ['Email address', 'email'],
    name: ['Full name'],
    street: ['Street address'],
    unit: ['Apartment, suite (optional)'],
    city: ['City'],
    region: ['State', 'text', 2],
    zip: ['ZIP code', 'text', 5],
  };
  const fieldKeys = (order) => (physical(order) ? Object.keys(fields) : ['email', 'name']);
  function input(key) {
    const [name, type = 'text', max = 75] = fields[key];
    return `<label class="field field-${key}">${name}<input value="${escapeHTML(store().guest[key])}" data-detail="${key}" maxlength="${max}" type="${type}" autocomplete="off" ${key === 'unit' ? '' : 'required'} ${key === 'zip' ? 'inputmode="numeric"' : ''} ${key === 'region' ? 'autocapitalize="characters"' : ''}><span class="field-issue"></span></label>`;
  }
  function checkout() {
    const order = store(),
      ship = physical(order);
    return {
      title: ship ? 'Shipping details' : 'Contact details',
      body:
        progress('checkout') +
        `<div class="shop-wrap guest-wrap">
        <div class="guest-callout">${icon('person')}<div><strong>Guest checkout</strong><p>Use the sample details below. Nothing is sent.</p></div></div>
        <div class="fields">${fieldKeys(order).map(input).join('')}</div>
        ${ship ? '<p class="us-label">United States</p>' : ''}
        ${lineLink('fill-guest', 'Restore sample details')}
        <p class="notice" role="alert"></p>
      </div>`,
      foot: cta('next-details', '', ship ? 'Choose delivery' : 'Continue to payment'),
    };
  }
  function invalidField(key, value) {
    const v = value.trim();
    if (!v && key !== 'unit')
      return (
        'Enter ' +
        (key === 'email'
          ? 'an email address.'
          : key === 'name'
            ? 'a name.'
            : key === 'street'
              ? 'a street address.'
              : key === 'city'
                ? 'a city.'
                : key === 'region'
                  ? 'a state.'
                  : 'a ZIP code.')
      );
    if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return 'Use an address like jamie@example.com.';
    if (key === 'region' && !/^[a-z]{2}$/i.test(v)) return 'Use two letters, like OR.';
    if (key === 'zip' && !/^\d{5}$/.test(v)) return 'Use five digits.';
    return '';
  }
  function validDetails(order) {
    return fieldKeys(order).every((key) => !invalidField(key, order.guest[key]));
  }
  function validate(order) {
    let first;
    $$('[data-detail]', panel).forEach((control) => {
      const key = control.dataset.detail;
      const v = control.value.trim();
      order.guest[key] = key === 'region' ? v.toUpperCase() : v;
      const issue = invalidField(key, v);
      control.setAttribute('aria-invalid', String(!!issue));
      control.nextElementSibling.textContent = issue;
      if (issue && !first) first = control;
    });
    if (first) {
      first.focus();
      first.scrollIntoView({ block: 'center' });
      return false;
    }
    return true;
  }
  const address = (guest) =>
    `${escapeHTML(guest.name)}<br>${escapeHTML([guest.street, guest.unit].filter(Boolean).join(', '))}<br>${escapeHTML(guest.city)}, ${escapeHTML(guest.region)} ${escapeHTML(guest.zip)}<br>United States`;
  function info(label, description, change = '') {
    return `<section class="order-info"><div><strong>${label}</strong><p>${description}</p></div>${change ? lineLink(change, 'Edit', `aria-label="Edit ${label.toLowerCase()}"`) : ''}</section>`;
  }
  function choice(key, index, title, detail, cost, selected) {
    return `<button class="option-row" data-action="${key}" data-no="${index}" aria-pressed="${selected}">
      <span class="option-dot"></span><span>${title}<small>${detail}</small></span>${cost ? `<strong>${cost}</strong>` : ''}
    </button>`;
  }
  function delivery() {
    const order = store();
    return {
      title: 'Delivery',
      body:
        progress('shipping') +
        `<div class="shop-wrap">
        <h3>How soon would you like it?</h3>
        <div class="order-options" role="group" aria-label="Shipping speed">${shipping.map((s, i) => choice('speed', i, s.name, s.days, s.cost ? usd(s.cost) : 'Free', order.speed === i)).join('')}</div>
        ${info('Deliver to', address(order.guest), 'checkout')}
        ${totals(order, false)}
        ${notes('These are sample delivery times. Nothing will ship.')}
      </div>`,
      foot: cta('next-delivery', '', 'Continue to payment'),
    };
  }

  function payment() {
    const order = store();
    return {
      title: 'Payment',
      body:
        progress('payment') +
        `<div class="shop-wrap">
        <h3>Try a test payment</h3>
        <p class="shop-copy">Pick a demo card. No real payment is needed.</p>
        <div class="demo-card" aria-hidden="true"><div>Everstory <span>Demo card</span></div>
          <span class="chip"></span><b>•••• &nbsp; •••• &nbsp; •••• &nbsp; ${order.decline ? '0002' : '4242'}</b>
          <small>Sample cardholder</small></div>
        <div class="order-options" role="group" aria-label="Demo card">
          ${choice('card', 0, 'Card ending in 4242', 'Simulate an approved payment', '', !order.decline)}
          ${choice('card', 1, 'Card ending in 0002', 'Try a declined payment', '', order.decline)}
        </div>
        <div class="payment-total"><span>Demo total</span><strong>${usd(total(order))}</strong></div>
      </div>`,
      foot: cta('summary', '', 'Review order'),
    };
  }
  function orderLines(order, edit) {
    return `<div class="order-block"><div class="order-head"><h3>${count(order) > 1 ? 'Your portraits' : 'Your portrait'}</h3>
      ${edit ? lineLink('cart', 'Edit cart') : ''}</div>
      ${order.lines.map((l) => itemInfo(l)).join('')}</div>
      ${info('Email', escapeHTML(order.guest.email), edit ? 'checkout' : '')}
      ${
        physical(order)
          ? info('Shipping address', address(order.guest), edit ? 'checkout' : '') +
            info(
              'Delivery',
              shipping[order.speed].name + ' · ' + shipping[order.speed].days,
              edit ? 'shipping' : '',
            )
          : info('Digital delivery', 'Sample file available on the confirmation screen.')
      }
      ${info('Payment', `Demo card ending in ${order.decline ? '0002' : '4242'}`, edit ? 'payment' : '')}
      ${totals(order)}`;
  }
  function summary() {
    const order = store();
    return {
      title: 'Review order',
      body:
        progress('summary') +
        `<div class="shop-wrap summary-wrap">
        ${orderLines(order, true)}
        ${notes('This is a demo. Nothing will be charged, sent or shipped.')}
      </div>`,
      foot: cta('place', '', 'Place demo order · ' + usd(total(order))),
    };
  }
  function declined() {
    return {
      title: 'Payment declined',
      body: `<div class="shop-wrap declined-wrap">
        <div class="decline-icon">${icon('card')}${icon('close')}</div>
        <h3>Let’s try another card</h3>
        <p>The demo card ending in 0002 was declined. Your cart and order details are still here.</p>
        <p>Choose the card ending in <strong>4242</strong> to finish the demo.</p>
        ${totals(store())}${notes('No payment was taken.')}${jump('cart', 'Return to cart')}
      </div>`,
      foot: cta('retry', '', 'Change demo card'),
    };
  }
  function makeReceipt(order) {
    return {
      lines: order.lines.map((l) => ({ ...l })),
      guest: { ...order.guest },
      speed: order.speed,
      decline: false,
      number: 'ES–' + String(1048 + (order.sequence || 0)),
    };
  }
  function confirmation(s) {
    const r = s.record;
    const file = r.lines.some((l) => l.format === 0),
      ship = physical(r);
    const l = r.lines[0];
    return {
      title: 'Order confirmation',
      body: `<div class="thank-you">
        ${product(l, 207, `<div class="approved-icon">${icon('tick')}</div>`, 'done-art')}
        <div class="shop-wrap">
          <h3>Thank you, ${escapeHTML(r.guest.name.trim().split(/\s+/)[0])}!</h3>
          <p class="order-number">Demo order #${r.number} · ${usd(total(r))}</p>
          <p class="shop-copy">${ship ? 'Your sample order is complete. See what happens next on the delivery timeline.' : 'Your sample portrait is ready to save.'}</p>
          ${notes('No payment, email or shipment will follow.')}
          <div class="post-links">${file && ship ? jump('download', 'Save digital portrait') : ''}
          ${jump('receipt', 'View demo receipt')}${jump('restart-order', 'Start another portrait')}</div>
        </div>
      </div>`,
      foot: cta(
        ship ? 'tracking' : 'download',
        '',
        ship ? 'View delivery timeline' : 'Get sample download',
      ),
    };
  }
  function receipt(s) {
    const r = s.record;
    return {
      title: 'Demo receipt',
      body: `<div class="shop-wrap receipt-wrap">
        <div class="stub"><strong>Everstory</strong><span>Demo order #${r.number}</span></div>
        ${orderLines(r, false)}
        ${notes('This receipt is for demonstration only. Amount charged $0.')}
        ${r.lines.some((l) => !l.format) && physical(r) ? jump('download', 'Get sample download') : ''}
        ${jump('restart-order', 'Back to Everstory')}
      </div>`,
      foot: cta(
        physical(r) ? 'tracking' : 'download',
        '',
        physical(r) ? 'View delivery timeline' : 'Get sample download',
      ),
    };
  }
  function tracking(s) {
    const r = s.record;
    const events = [
      ['Order confirmed', 'The order details have been reviewed.'],
      ['In the print studio', 'The print is being prepared and checked.'],
      ['On the way', 'The print has left the studio.'],
      ['Delivered', 'The package has arrived.'],
    ];
    return {
      title: 'Delivery timeline',
      body: `<div class="shop-wrap tracking-wrap">
        <div class="tracking-head">${icon('truck')}<div><strong>Demo order #${r.number}</strong><p>${shipping[r.speed].name} · ${shipping[r.speed].days}</p></div></div>
        <ol class="tracking-events">${events.map(([title, copy], i) => `<li class="${i <= s.phase ? 'done' : ''}" ${i === s.phase ? 'aria-current="step"' : ''}><span>${i <= s.phase ? icon('tick') : i + 1}</span><div><strong>${title}</strong><p>${copy}</p></div></li>`).join('')}</ol>
        ${notes('Sample timeline only. No package will be sent.')}
        ${info('Delivery address', address(r.guest))}
        ${jump('receipt', 'View demo receipt')}${jump('restart-order', 'Back to Everstory')}
      </div>`,
      foot:
        s.phase < 3
          ? cta('advance-parcel', '', 'Preview next update')
          : cta('restart-order', '', 'Back to Everstory'),
    };
  }
  function download(s) {
    const files = s.record.lines.filter((l) => !l.format);
    return {
      title: 'Digital delivery',
      body: `<section class="shop-wrap files-wrap"><h3>${files.length > 1 ? 'Save your sample portraits' : 'Save your sample portrait'}</h3>
        <p class="shop-copy">This is the example artwork used in your demo order.</p>
        ${files
          .map(
            (l) => `<article class="sample-file">
          <img src="${painting(l.id)}" alt="${items.get(l.id).label}">
          <strong>${items.get(l.id).name}</strong>
          <p>${dimensions[l.id][0]} × ${dimensions[l.id][1]} pixels · WebP</p>
          <a href="${painting(l.id)}" class="primary" download="Everstory-sample-${l.id}.webp">Save sample image <i>${icon('download')}</i></a>
        </article>`,
          )
          .join('')}${jump('receipt', 'View demo receipt')}</section>`,
      foot: cta('restart-order', '', 'Back to Everstory'),
    };
  }
  function syncCart() {
    const n = count(customer);
    const row = $('#cart-link');
    row.hidden = !n && !customer.receipt;
    row.dataset.action = n ? 'cart' : 'receipt';
    row.innerHTML = n
      ? `${icon('bag')} View cart (${n}) · ${usd(subtotal(customer))} ${icon('right')}`
      : `View last demo order ${icon('right')}`;
  }
  function saveItem(s) {
    const order = store();
    const { id, format, finish } = s;
    const next = { id, format, finish, size: format ? s.size : 0, qty: format ? s.qty : 1 };
    const index = order.lines.findIndex((l) => l.key === s.edit);
    const match = order.lines.find(
      (l) =>
        l.key !== s.edit &&
        l.id === id &&
        l.format === format &&
        l.size === next.size &&
        (format !== 2 || l.finish === finish),
    );
    if (match && (!format || match.qty + next.qty <= 10)) {
      if (format) match.qty += next.qty;
      if (index >= 0) order.lines.splice(index, 1);
      s.edit = match.key;
    } else {
      s.edit = index >= 0 ? s.edit : order.next++;
      order.lines.splice(index >= 0 ? index : order.lines.length, index >= 0 ? 1 : 0, {
        ...next,
        key: s.edit,
      });
    }
    order.removed = null;
    syncCart();
    openView('cart', {}, true);
  }
  function redisplay(changes) {
    remember();
    Object.assign(current(), changes);
    draw();
  }
  function goCheckout(kind) {
    const order = store();
    if (!order.lines.length) return openView('cart');
    if (kind !== 'checkout' && !validDetails(order)) kind = 'checkout';
    if (kind === 'shipping' && !physical(order)) kind = 'payment';
    openView(kind);
  }
  function handle(button) {
    const { action, key, id, wood } = button.dataset;
    const no = Number(button.dataset.no);
    const s = current(),
      order = store();
    const item = () => order.lines.find((l) => l.key === Number(key));
    switch (action) {
      case 'screens':
        openScreens();
        break;
      case 'go-screen':
        goScreen(key);
        break;
      case 'tour-exit':
        exitTour();
        break;
      case 'try-order':
        startExample();
        break;
      case 'prepare':
        openView('preparing', { id });
        break;
      case 'options':
        openView('options', { ...newLine(s.id, s.format), ...pickConfig(s) });
        break;
      case 'change-format':
        openView('result', pickConfig(s), true);
        break;
      case 'size':
        redisplay({ size: no });
        break;
      case 'finish':
        redisplay({ finish: wood });
        break;
      case 'add-cart':
        saveItem(s);
        break;
      case 'cart':
        openView('cart');
        break;
      case 'quantity':
        if (item()) item().qty = Math.min(10, Math.max(1, item().qty + no));
        syncCart();
        redisplay({});
        break;
      case 'edit-item':
        if (item()) openView('options', { ...item(), edit: item().key });
        break;
      case 'remove-item':
        if (item()) {
          const where = order.lines.indexOf(item());
          order.removed = { where, line: order.lines.splice(where, 1)[0] };
          syncCart();
          redisplay({ focus: undefined });
        }
        break;
      case 'undo-remove':
        if (order.removed) {
          order.lines.splice(order.removed.where, 0, order.removed.line);
          order.removed = null;
          syncCart();
          redisplay({ focus: undefined });
        }
        break;
      case 'checkout':
      case 'shipping':
      case 'payment':
      case 'summary':
        goCheckout(action);
        break;
      case 'fill-guest':
        order.guest = { ...sampleGuest };
        redisplay({});
        break;
      case 'next-details':
        if (validate(order)) goCheckout(physical(order) ? 'shipping' : 'payment');
        break;
      case 'speed':
        order.speed = no;
        redisplay({});
        break;
      case 'next-delivery':
        goCheckout('payment');
        break;
      case 'card':
        order.decline = no === 1;
        redisplay({});
        break;
      case 'retry':
        order.decline = false;
        goCheckout('payment');
        break;
      case 'place': {
        if (!order.lines.length) {
          openView('cart', {}, true);
          break;
        }
        if (!validDetails(order)) {
          goCheckout('checkout');
          break;
        }
        if (order.decline) {
          openView('declined');
          break;
        }
        order.receipt = makeReceipt(order);
        order.sequence = (order.sequence || 0) + 1;
        order.lines = [];
        order.removed = null;
        order.speed = 0;
        order.guest = { ...sampleGuest };
        order.decline = false;
        syncCart();
        openView('confirmation', { record: order.receipt }, true);
        break;
      }
      case 'tracking':
      case 'receipt':
      case 'download':
        if (s?.record || order.receipt)
          openView(action, { record: s?.record || order.receipt, phase: 1 });
        break;
      case 'advance-parcel':
        redisplay({ phase: Math.min(3, s.phase + 1) });
        break;
      case 'restart-order':
        exitTour();
        break;
      default:
        return false;
    }
    return true;
  }
  function pickConfig(s) {
    const l = newLine(s.id, s.format);
    return {
      ...l,
      size: s.size ?? 0,
      qty: s.format ? s.qty || 1 : 1,
      finish: s.finish || l.finish,
      edit: s.edit,
    };
  }

  // The screen browser uses the same renderers as the live walkthrough. Each jump
  // gets its own cart, contact details and example photos, never the visitor's files.
  const chapters = [
    [
      'Explore Everstory',
      [
        ['home', 'Home & carousel', '#top'],
        ['menu', 'Main menu'],
        ['who', 'Who’s in the portrait?', '#who'],
        ['styles', 'Matching styles'],
        ['family', 'Three generations', '#together'],
        ['collection', 'Featured styles', '#collection'],
        ['guide', 'How it works', '#guide'],
        ['questions', 'Questions', '#questions'],
        ['gallery', 'Portrait gallery'],
        ['search', 'Search results', 'gallery'],
        ['no-matches', 'No matches', 'gallery'],
        ['saved', 'Saved portraits', 'gallery'],
        ['no-saves', 'No saved portraits', 'gallery'],
        ['detail', 'Portrait details'],
        ['original', 'Original photos', 'compare'],
        ['painting', 'Enlarged painting', 'compare'],
      ],
    ],
    [
      'Make a preview',
      [
        ['photos', 'Add your photos'],
        ['selected', 'Photos selected', 'photos'],
        ['review', 'Review your photos'],
        ['sample', 'Try sample photos'],
        ['preparing', 'Preparing the portrait'],
        ['preview', 'Portrait preview', 'result'],
      ],
    ],
    [
      'Choose a product',
      [
        ['frame', 'Framed print · size & finish', 'options', 2],
        ['print', 'Art print · size', 'options', 1],
        ['canvas', 'Canvas · size', 'options', 3],
        ['digital', 'Digital download', 'options', 0],
        ['cart', 'Shopping cart'],
        ['edit', 'Edit a cart item', 'options', 2],
        ['mixed', 'Print and download', 'cart'],
        ['empty', 'Empty cart', 'cart'],
      ],
    ],
    [
      'Checkout',
      [
        ['checkout', 'Contact & address'],
        ['shipping', 'Shipping speed'],
        ['payment', 'Demo payment'],
        ['summary', 'Review order'],
        ['declined', 'Declined payment & retry'],
        ['confirmation', 'Order confirmation'],
        ['receipt', 'Order receipt'],
        ['tracking', 'Delivery timeline'],
      ],
    ],
    [
      'Digital orders',
      [
        ['digital-cart', 'Digital cart', 'cart', 0],
        ['contact', 'Contact without shipping', 'checkout', 0],
        ['digital-payment', 'Digital payment', 'payment', 0],
        ['digital-review', 'Review digital order', 'summary', 0],
        ['digital-confirmation', 'Digital confirmation', 'confirmation', 0],
        ['download', 'Save sample file', 'download', 0],
      ],
    ],
  ];
  const screens = chapters.flatMap(([, group]) =>
    group.map(([key, name, kind = key, format = 2]) => ({ key, name, kind, format })),
  );
  const byKey = (key) => screens.find((s) => s.key === key);
  const homeDeck = $('#tour-home');
  function screenList() {
    let n = 0;
    return {
      title: 'All screens',
      body: `<div class="screen-intro">
        <div class="tour-stack">${originals(demoID)
          .map((src) => `<img src="${src}" alt="">`)
          .join('')}<img src="${painting(demoID, true)}" alt=""></div>
        <div><h3>${screens.length} demo screens</h3><p>Jump to any step or try a full order with sample photos.</p></div>
      </div>
      <nav class="screen-list" aria-label="Browse all screens">
        <div class="quick-steps">${[
          ['preview', 'Preview'],
          ['cart', 'Cart'],
          ['checkout', 'Checkout'],
          ['confirmation', 'Confirmation'],
        ]
          .map(([key, name]) => `<button data-action="go-screen" data-key="${key}">${name}</button>`)
          .join('')}</div>
        ${chapters.map(([title, group]) => `<section><h3>${title}</h3>${group.map(([key, name]) => `<button data-action="go-screen" data-key="${key}"><span>${String(++n).padStart(2, '0')}</span>${name}${icon('right')}</button>`).join('')}</section>`).join('')}
      </nav>`,
      foot: cta('try-order', '', 'Start a sample order'),
    };
  }
  function toolbar(key, onHome = false) {
    const i = screens.findIndex((s) => s.key === key);
    if (i < 0) return '';
    const prev = screens[(i + screens.length - 1) % screens.length];
    const next = screens[(i + 1) % screens.length];
    return `<div class="tour-controls" role="group" aria-label="Demo navigation">
      <button data-action="screens">${icon('grid')}All screens</button>
      <span>${i + 1} / ${screens.length}</span>
      <button data-action="go-screen" data-key="${prev.key}" aria-label="Previous demo screen">${icon('left')}</button>
      <button data-action="go-screen" data-key="${next.key}" aria-label="Next demo screen">${icon('right')}</button>
      ${onHome ? '<button data-action="tour-exit" aria-label="Exit demo navigation">' + icon('close') + '</button>' : ''}
    </div>`;
  }
  function keyFor(s) {
    if (!s.example || s.kind === 'screens') return '';
    if (s.route) return s.route;
    switch (s.kind) {
      case 'gallery':
        return s.savedOnly ? 'saved' : s.query ? 'search' : 'gallery';
      case 'compare':
        return s.no ? 'original' : 'painting';
      case 'result':
        return 'preview';
      case 'photos':
        return s.example.photos.length ? 'selected' : 'photos';
      case 'options':
        return s.edit ? 'edit' : ['digital', 'print', 'frame', 'canvas'][s.format];
      case 'cart':
        return !s.example.lines.length
          ? 'empty'
          : !physical(s.example)
            ? 'digital-cart'
            : s.example.lines.some((l) => !l.format)
              ? 'mixed'
              : 'cart';
      case 'checkout':
        return physical(s.example) ? 'checkout' : 'contact';
      case 'payment':
        return physical(s.example) ? 'payment' : 'digital-payment';
      case 'summary':
        return physical(s.example) ? 'summary' : 'digital-review';
      case 'confirmation':
        return physical(s.record) ? 'confirmation' : 'digital-confirmation';
      default:
        return s.kind;
    }
  }
  function openScreens() {
    if (returnToScreens()) return;
    openView('screens', { example: null }, Boolean(current()?.example));
  }
  function startExample() {
    openView('sample', { id: demoID, example: blankOrder() });
  }
  function exitTour() {
    homeDeck.replaceChildren();
    homeDeck.hidden = true;
    if (current()) closeAll('#top');
    else window.scrollTo(0, 0);
  }
  function goScreen(key) {
    const target = byKey(key);
    if (!target) return;
    const { kind, format } = target;
    const replace = !!current()?.example;
    if (kind.startsWith('#')) {
      homeDeck.hidden = false;
      homeDeck.innerHTML = toolbar(key, true);
      if (current()) closeAll(kind);
      else $(kind).scrollIntoView();
      return;
    }
    const example = blankOrder();
    const s = { example, route: key };
    if (
      [
        'styles',
        'detail',
        'compare',
        'photos',
        'sample',
        'preparing',
        'result',
        'review',
        'options',
      ].includes(kind)
    )
      s.id = demoID;
    if (kind === 'gallery') {
      Object.assign(s, {
        savedOnly: ['saved', 'no-saves'].includes(key),
        filter: 'All',
        limit: 18,
        query: key === 'search' ? 'grandma' : key === 'no-matches' ? 'lighthouse xyz' : '',
      });
      if (s.savedOnly) example.saved = new Set(key === 'saved' ? [demoID, '66-3a', '36-4-ta'] : []);
    }
    if (kind === 'styles') s.guide = { key: 'grandkids', size: 'any' };
    if (kind === 'compare') s.no = key === 'original' ? 1 : 0;
    if (kind === 'review' || key === 'selected')
      example.photos = originals(demoID).map((src) => ({ src, sample: true }));
    if (kind === 'options' || kind === 'result') Object.assign(s, newLine(demoID, format));
    if (
      [
        'cart',
        'checkout',
        'shipping',
        'payment',
        'summary',
        'declined',
        'receipt',
        'confirmation',
        'tracking',
        'download',
      ].includes(kind) ||
      key === 'edit'
    ) {
      if (key !== 'empty') example.lines.push({ ...newLine(demoID, format), key: example.next++ });
      if (key === 'mixed') example.lines.push({ ...newLine('66-3a', 0), key: example.next++ });
      if (key === 'edit') s.edit = example.lines[0].key;
      if (key === 'declined') example.decline = true;
      if (['receipt', 'confirmation', 'tracking', 'download'].includes(kind)) {
        s.record = example.receipt = makeReceipt(example);
        s.phase = 1;
        example.lines = [];
      }
    }
    openView(kind, s, replace);
  }
  function setup() {
    syncCart();
    document.addEventListener('everstory:screens', openScreens);
    panel.addEventListener('input', (e) => {
      const key = e.target.dataset.detail;
      if (key && Object.hasOwn(fields, key)) {
        store().guest[key] = e.target.value;
        e.target.removeAttribute('aria-invalid');
        e.target.nextElementSibling.textContent = '';
      }
    });
  }
  function preflight(s) {
    if (['checkout', 'shipping', 'payment', 'summary', 'declined'].includes(s.kind)) {
      const order = store();
      if (!order.lines.length) {
        Object.assign(s, { kind: 'cart', y: 0, route: '' });
      } else if (!validDetails(order)) {
        s.kind = 'checkout';
      } else if (s.kind === 'shipping' && !physical(order)) s.kind = 'payment';
    }
    if (s.kind === 'review' && !store().photos.length) s.kind = 'photos';
  }
  return {
    render: {
      screens: screenList,
      preparing,
      result,
      options,
      cart,
      checkout,
      shipping: delivery,
      payment,
      summary,
      declined,
      confirmation,
      receipt,
      tracking,
      download,
    },
    store,
    handle,
    setup,
    preflight,
    count: () => count(store()),
    bar: (s) => toolbar(keyFor(s)),
    favorites: () => store().saved || saved,
    cleanup: () => {
      homeDeck.replaceChildren();
      homeDeck.hidden = true;
    },
  };
}
