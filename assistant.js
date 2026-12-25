// Local nearest-neighbour intent classifier. Replies use hotel facts only.
(() => {
  const panel = byId('concierge'), launcher = byId('askHotel');
  const log = byId('conversation'), form = byId('question'), field = form.querySelector('input');
  function show(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    (open ? field : launcher).focus();
  }
  launcher.onclick = () => show(panel.hidden);
  byId('dismiss').onclick = () => show(false);
  panel.onkeydown = e => { if (e.key === 'Escape') show(false); };

  const intents = [
    ['room rates|price cost|how much per night|rooms|single|self contained|bathroom toilet shower|cheap affordable|accommodation|types of rooms|charges', null, 'Compare rooms', '#rooms'],
    ['directions|location|address|where are you located|find hotel|map|street|how to get there', 'Find us on Mukirania Street in Kasese, Uganda.', 'Open Google Maps', 'https://maps.app.goo.gl/5kyzS8cpfvyv4nCi7'],
    ['book a room|reserve|reservation|availability|available tonight|vacancy|check in|check out|payment|pay|cancellation', 'Choose dates and a room, then send your request on WhatsApp. Reception confirms availability, payment and arrival arrangements.', 'Choose dates', '#booking'],
    ['restaurant hours|breakfast|food|eat|lunch|dinner|bar|dining|menu', 'The restaurant opens daily from 6 am to 11 pm. Ask reception about the menu and meal prices.', 'View dining', '#dining'],
    ['wifi|wi fi|internet|parking|amenities|facilities', 'Wi-Fi and parking are free for guests.'],
    ['phone number|call|contact|email|whatsapp|reception|late arrival|staff|open hours', 'Reception is open 24 hours. Call 0702 040 084 or 0774 881 921.', 'Contact us', '#contact'],
    ['hello|hi|hey|good morning', 'Hello! How can I help with your stay?']
  ];
  const tokens = s => new Set((s.toLowerCase().match(/[a-z]+/g) || [])
    .filter(w => !/^(a|an|the|is|are|i|do|you|have|for|in|of|your|to|can|please|my|and|what)$/.test(w)));
  const examples = intents.flatMap(intent => intent[0].split('|').map(s => [tokens(s), intent]));
  function reply(text) {
    const words = tokens(text);
    let best = 0.28, match;
    for (const [sample, intent] of examples) {
      const common = [...sample].filter(w => words.has(w)).length;
      const score = common / Math.sqrt(sample.size * words.size);
      if (score > best) { best = score; match = intent; }
    }
    if (!match) return ['','I don’t have that information. Please check with reception.', 'Contact reception', '#contact'];
    if (match !== intents[0]) return match;
    const count = Number(text.match(/\b(\d{1,3})\s*nights?\b/i)?.[1] || 1);
    const n = Math.max(1,count);
    return ['', rooms.map(([name,rate,details]) =>
      name + ' · ' + money(rate*n) + (n===1?' per night':' for '+n+' nights') + '. ' + details + '.'
    ).join('\n\n'), match[2], match[3]];
  }
  function ask(text) {
    if (!text.trim()) return;
    const question = document.createElement('p');
    question.className = 'visitor';
    question.textContent = text;
    const [,answer,label,url] = reply(text);
    const response = document.createElement('p');
    response.textContent = answer;
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label + ' ↗';
      if (url.startsWith('#')) link.onclick = () => show(false);
      else link.target = '_blank';
      response.append(document.createElement('br'),link);
    }
    log.append(question,response);
    log.scrollTop = log.scrollHeight;
    field.value = '';
  }
  form.onsubmit = e => { e.preventDefault(); ask(field.value); };
  byId('topics').querySelectorAll('button').forEach(b => b.onclick = () => ask(b.textContent));
})();
