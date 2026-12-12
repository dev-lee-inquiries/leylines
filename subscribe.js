  // Email capture for the launch announcement.
  //
  // The endpoint is one line, so moving the form to a real domain later touches nothing else. The
  // messages arrive in `data-` attributes on the form, which the translation table owns - so the
  // Indonesian page says them in Indonesian without this file knowing what language it is in.
  //
  // **A failure never loses a person.** If the request cannot be sent (offline, endpoint down,
  // blocked), the status line hands them the mailto address instead of an error with no way forward.
(() => {
  const ENDPOINT = 'https://subscribe.leylinesccg.com/subscribe';
  const FALLBACK_MAIL = 'devlee.inquiries@gmail.com';

  const form = document.getElementById('notify');
  if (!form) return;

  const status = document.getElementById('notify-status');

  // **A form with no endpoint is worse than a link.** If no endpoint is configured the section offers
  // the address directly rather than a button that cannot work, and the same line covers a
  // misconfigured host later.
  if (!ENDPOINT || ENDPOINT.indexOf('PORTAL') !== -1) {
    form.hidden = true;
    const note = document.querySelector('.notify__note');
    if (note) note.hidden = true;
    const lead = form.dataset.mailto || 'Until then, email us at';
    status.innerHTML = lead + ' <a href="mailto:' + FALLBACK_MAIL + '">' + FALLBACK_MAIL + '</a>.';
    return;
  }

  const button = form.querySelector('.notify__button');
  const field = form.querySelector('.notify__field');
  const trap = form.querySelector('.notify__trap');
  const msg = (key, fallback) => form.dataset[key] || fallback;

  const say = (text, kind) => {
    status.textContent = text;
    status.dataset.kind = kind || '';
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = (field.value || '').trim();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
      say(msg('invalid', 'That does not look like an email address.'), 'bad');
      field.focus();
      return;
    }
    button.disabled = true;
    say(msg('wait', 'Sending…'), 'busy');
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company: trap ? trap.value : '', source: 'landing' }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true) {
        throw new Error(payload.error || ('HTTP ' + response.status));
      }
      form.hidden = true;
      say(msg('done', 'You are on the list.'), 'good');
    } catch (error) {
      say(msg('error', 'That did not send — please try again, or email us at') + ' ' + FALLBACK_MAIL + '.', 'bad');
      button.disabled = false;
    }
  });
})();
