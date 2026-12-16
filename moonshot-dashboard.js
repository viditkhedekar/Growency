const byId = id => document.getElementById(id);
const dayMs = 86_400_000;
const goal = 300;
const storageKey = 'growency-moonshot-daily-v1';
const fields = ['date', 'channel', 'views', 'signups', 'preorders', 'converted_signups', 'spend'];
const required = fields.slice(0, 5);
const seedChannels = ['Organic', 'Waitlist email', 'Creator links', 'Meta ads', 'Search'];
const dateKey = ms => new Date(ms).toISOString().slice(0, 10);
const dateMs = date => Date.parse(date + 'T00:00:00Z');
const formatDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const formatNumber = new Intl.NumberFormat('en-GB');
const formatShort = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 });
const formatMoney = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 2 });
const formatRate = new Intl.NumberFormat('en-GB', { style: 'percent', maximumFractionDigits: 1 });
const fmt = value => value === null ? '–' : formatNumber.format(value);
const rate = value => value === null ? '–' : formatRate.format(value);
const ratio = (top, bottom) => top !== null && bottom > 0 ? top / bottom : null;
const labels = { views: 'Landing page views', signups: 'Waitlist signups', preorders: 'Paid pre-orders' };
const metricColour = { views: '#4c60bd', signups: '#ac651e', preorders: '#4356ad', conversion: '#765aaa' };
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function validateRow(row) {
  const date = String(row.date ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(dateMs(date)) || dateKey(dateMs(date)) !== date) {
    throw new Error('Use a valid date in YYYY-MM-DD format.');
  }
  const channel = String(row.channel ?? '').trim();
  if (!channel || channel.length > 60 || /[\n\r]/.test(channel)) throw new Error('Enter a channel name between 1 and 60 characters.');
  const result = { date, channel };
  for (const field of fields.slice(2)) {
    const value = String(row[field] ?? '').trim();
    if (!value && !required.includes(field)) {
      result[field] = null;
      continue;
    }
    const pattern = field === 'spend' ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/;
    if (!pattern.test(value) || !Number.isSafeInteger(Math.round(Number(value) * (field === 'spend' ? 100 : 1)))) {
      throw new Error(field.replaceAll('_', ' ') + ' must be a non-negative ' + (field === 'spend' ? 'amount in pounds.' : 'whole number.'));
    }
    result[field] = Number(value);
  }
  if (result.converted_signups > result.signups) throw new Error('Converted signups cannot exceed signups in that row.');
  return result;
}

function readSaved() {
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(rows) ? rows.map(validateRow) : [];
  } catch {
    return [];
  }
}

function sampleRows() {
  const first = dateMs('2026-11-17');
  const baselines = [430, 96, 180, 210, 85];
  return Array.from({ length: 30 }, (_, day) => seedChannels.map((channel, index) => {
    const wave = 1 + day * .025 + .15 * Math.sin(day * .69 + index);
    const launch = index === 0 ? 940 * Math.exp(-((day - 17) ** 2) / 13) : 0;
    const views = Math.round(baselines[index] * wave + launch);
    const signups = Math.round(views * [.034, .021, .055, .044, .061][index]);
    const preorders = Math.max(0, Math.round((signups + (index === 1 ? 15 : 0)) * (.075 + .04 * Math.cos(day * .52 + index * .8))));
    const converted_signups = Math.min(signups, Math.max(0, Math.round(signups * (.078 + .018 * Math.sin(day * .8 + index)))));
    return { date: dateKey(first + day * dayMs), channel, views, signups, preorders, converted_signups, spend: index === 3 ? 27 + day * 1.2 : index === 2 && day % 5 === 0 ? 100 : 0 };
  })).flat();
}

let saved = readSaved();
const sample = sampleRows();
let source = 'example';
let metric = 'views';
let selectedRows = [];
let chartDays = [];
let chartPoints = [];
let chartRange = { from: null, to: null };
let sorting = { key: 'preorders', desc: true };
const chart = byId('trend-chart');
const channelPicker = byId('channel');
const dialog = byId('data-dialog');
const form = byId('entry-form');

function stats(rows) {
  const sum = field => rows.reduce((n, row) => n + (row[field] ?? 0), 0);
  const optional = field => rows.length && rows.every(row => row[field] !== null) ? sum(field) : null;
  const views = sum('views');
  const signups = sum('signups');
  const preorders = sum('preorders');
  const converted = optional('converted_signups');
  const spend = optional('spend');
  return {
    views, signups, preorders, converted, spend,
    signupRate: ratio(signups, views),
    conversion: ratio(converted, signups),
    costPerOrder: ratio(spend, preorders)
  };
}

function element(name, content, className) {
  const el = document.createElement(name);
  if (content !== undefined) el.textContent = content;
  if (className) el.className = className;
  return el;
}

function buttonState(attribute, current) {
  document.querySelectorAll('button[data-' + attribute + ']').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset[attribute] === current ? 'true' : 'false');
  });
}

function channelOptions(rows) {
  const previous = channelPicker.value;
  const channels = Array.from(new Set(rows.map(row => row.channel))).sort((a, b) => a.localeCompare(b));
  channelPicker.replaceChildren(new Option('All channels', ''), ...channels.map(channel => new Option(channel, channel)));
  channelPicker.value = channels.includes(previous) ? previous : '';
  byId('known-channels').replaceChildren(...Array.from(new Set([...seedChannels, ...saved.map(row => row.channel)])).map(channel => new Option(channel, channel)));
}

function sparkline(days, field) {
  const canvas = element('canvas', undefined, 'sparkline');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 360;
  canvas.height = 58;
  const points = days.map(day => ({
    date: dateMs(day.date),
    value: field === 'conversion' ? ratio(day.converted, day.signups) : day[field]
  })).filter(point => point.value !== null);
  if (points.length < 2) {
    canvas.hidden = true;
    return canvas;
  }
  const max = Math.max(.0001, points.reduce((peak, point) => Math.max(peak, point.value), 0));
  const first = points[0].date;
  const span = points.at(-1).date - first;
  const coords = points.map(point => ({
    x: 4 + (point.date - first) * 352 / span,
    y: 51 - point.value * 43 / max
  }));
  const context = canvas.getContext('2d');
  const colour = metricColour[field];
  const fill = context.createLinearGradient(0, 0, 0, 58);
  fill.addColorStop(0, colour + '37');
  fill.addColorStop(1, colour + '02');
  const trace = () => {
    context.beginPath();
    coords.forEach(({x, y}, i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
  };
  trace();
  context.lineTo(coords.at(-1).x, 58);
  context.lineTo(coords[0].x, 58);
  context.fillStyle = fill;
  context.fill();
  trace();
  context.strokeStyle = colour;
  context.lineWidth = 2.5;
  context.lineJoin = 'round';
  context.stroke();
  return canvas;
}

function renderCards(current, previous) {
  const cards = [
    { title: 'Landing page views', field: 'views', value: fmt(current.views), note: 'Recorded across selected channels' },
    { title: 'Waitlist signups', field: 'signups', value: fmt(current.signups), note: current.signupRate === null ? 'Signup rate unavailable' : rate(current.signupRate) + ' of page views' },
    { title: 'Paid pre-orders', field: 'preorders', value: fmt(current.preorders), note: 'Includes direct and waitlist orders' },
    { title: 'Waitlist conversion', field: 'conversion', value: rate(current.conversion), note: current.converted === null ? 'Add converted signup counts to measure' : fmt(current.converted) + ' signups became paid orders' }
  ];
  byId('metrics').replaceChildren(...cards.map(card => {
    const section = element('section', undefined, 'kpi');
    const caption = element('p', undefined, 'kpi-caption');
    let difference;
    if (previous && card.field === 'conversion' && previous.conversion !== null && current.conversion !== null) {
      const points = (current.conversion - previous.conversion) * 100;
      difference = [points, Math.abs(points).toFixed(1) + ' pp'];
    } else if (previous && card.field !== 'conversion' && previous[card.field] > 0) {
      const change = (current[card.field] - previous[card.field]) / previous[card.field];
      difference = [change, rate(Math.abs(change))];
    }
    if (difference) {
      const [change, amount] = difference;
      const sign = change < 0 ? '−' : change > 0 ? '+' : '';
      caption.append(element('strong', sign + amount, change < 0 ? 'down' : ''), ' vs prior period');
      caption.title = card.note;
    } else {
      caption.textContent = card.note;
    }
    section.append(element('h2', card.title), element('p', card.value, 'kpi-value'), sparkline(chartDays, card.field), caption);
    if (!motion.matches) section.animate([{ opacity: .45, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220 });
    return section;
  }));
}

function renderFunnel(totals) {
  const rows = [
    ['Page views', totals.views, totals.views > 0 ? 1 : null, 'Recorded page views'],
    ['Joined the waitlist', totals.signups, totals.signupRate, totals.signupRate === null ? 'Signup rate unavailable' : rate(totals.signupRate) + ' of page views'],
    ['Waitlist signups that ordered', totals.converted, totals.conversion, totals.conversion === null ? 'Conversion data unavailable' : rate(totals.conversion) + ' of waitlist signups']
  ];
  byId('funnel-rows').replaceChildren(...rows.map(([name, count, pct, caption]) => {
    const li = element('li');
    const label = element('div', undefined, 'funnel-label');
    label.append(element('span', name), element('strong', fmt(count)));
    const bar = element('span', undefined, 'funnel-track');
    bar.setAttribute('aria-hidden', 'true');
    const fill = element('span', undefined, 'funnel-fill');
    fill.style.width = (Math.min(1, pct ?? 0) * 100) + '%';
    bar.append(fill);
    li.append(label, bar, element('span', caption, 'funnel-rate'));
    return li;
  }));
  byId('funnel-note').textContent = totals.converted === null
    ? 'Import converted_signups for each selected row to see how many people on the waitlist later ordered.'
    : 'Each bar compares the step with the one above it. A signup that orders later is counted in its original signup cohort.';
}

function drawChart(focus = -1) {
  if (chart.hidden || !chartDays.length) return;
  const size = chart.getBoundingClientRect();
  if (!size.width) return;
  const scale = Math.min(devicePixelRatio || 1, 2);
  const width = size.width;
  const height = size.height;
  chart.width = Math.round(width * scale);
  chart.height = Math.round(height * scale);
  const ctx = chart.getContext('2d');
  ctx.scale(scale, scale);
  const max = chartDays.reduce((peak, day) => Math.max(peak, day[metric]), 1);
  const order = 10 ** Math.floor(Math.log10(max));
  const step = Math.max(1, Math.ceil(max / order) * order / 4);
  const top = 16, right = width - 12, bottom = height - 31, left = 46;
  ctx.font = '11px Arial';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = bottom - (i / 4) * (bottom - top);
    ctx.strokeStyle = '#eae7ef';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    ctx.fillStyle = '#615b6d';
    ctx.textAlign = 'right';
    ctx.fillText(formatShort.format(Math.round(step * i)), left - 7, y);
  }
  const timeSpan = chartRange.to - chartRange.from;
  const datePosition = ms => timeSpan ? left + (ms - chartRange.from) / timeSpan * (right - left) : left + (right - left) / 2;
  chartPoints = chartDays.map(day => ({
    x: datePosition(dateMs(day.date)),
    y: bottom - day[metric] / (step * 4) * (bottom - top)
  }));
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, metricColour[metric] + '40');
  gradient.addColorStop(1, metricColour[metric] + '00');
  ctx.beginPath();
  chartPoints.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.lineTo(chartPoints.at(-1).x, bottom);
  ctx.lineTo(chartPoints[0].x, bottom);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.beginPath();
  chartPoints.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = metricColour[metric];
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';
  ctx.stroke();
  const ticks = Math.min(timeSpan / dayMs + 1, width < 400 ? 4 : 6);
  for (let i = 0; i < ticks; i++) {
    const ms = ticks === 1 ? chartRange.from : chartRange.from + Math.round(i * timeSpan / dayMs / (ticks - 1)) * dayMs;
    ctx.fillStyle = '#615b6d';
    ctx.textAlign = ticks === 1 ? 'center' : i === 0 ? 'left' : i === ticks - 1 ? 'right' : 'center';
    ctx.fillText(formatDate.format(ms), datePosition(ms), height - 13);
  }
  if (focus >= 0 || chartPoints.length === 1) {
    const { x, y } = chartPoints[Math.max(focus, 0)];
    ctx.fillStyle = metricColour[metric];
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderTrend(rows, from, to) {
  const byDate = new Map();
  for (const row of rows) {
    const day = byDate.get(row.date) ?? { date: row.date, views: 0, signups: 0, preorders: 0, converted: 0 };
    for (const key in labels) day[key] += row[key];
    if (day.converted !== null) day.converted = row.converted_signups === null ? null : day.converted + row.converted_signups;
    byDate.set(row.date, day);
  }
  chartDays = [];
  chartRange = { from, to };
  // Keep the trend and its accessible daily table to the selected dates with data.
  for (const key of Array.from(byDate.keys()).sort()) chartDays.push(byDate.get(key));
  byId('trend-period').textContent = formatDate.format(from) + ' to ' + formatDate.format(to) + ' · Dates with recorded data';
  byId('chart-tooltip').hidden = true;
  chart.setAttribute('aria-label', labels[metric] + ' by day. Numeric values are listed under View daily numbers.');
  byId('daily-rows').replaceChildren(...chartDays.map(day => {
    const tr = element('tr');
    for (const value of [formatDate.format(dateMs(day.date)), fmt(day.views), fmt(day.signups), fmt(day.preorders)]) tr.append(element('td', value));
    return tr;
  }));
  drawChart();
}

function groupChannels(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.channel)) groups.set(row.channel, []);
    groups.get(row.channel).push(row);
  }
  return Array.from(groups, ([channel, records]) => ({ channel, ...stats(records) }));
}

function renderHighlights(rows, total) {
  const top = groupChannels(rows).sort((a, b) => b.preorders - a.preorders)[0];
  const coveredSignups = rows.filter(row => row.converted_signups !== null).reduce((sum, row) => sum + row.signups, 0);
  const coverage = ratio(coveredSignups, total.signups);
  byId('top-channel').textContent = total.preorders ? top.channel : 'No orders recorded';
  byId('top-channel-detail').textContent = total.preorders ? fmt(top.preorders) + ' orders · ' + rate(top.preorders / total.preorders) + ' of selected orders' : 'Orders will appear here once recorded.';
  byId('blended-cost').textContent = total.costPerOrder === null ? 'Unavailable' : formatMoney.format(total.costPerOrder);
  byId('blended-cost-detail').textContent = total.spend === null ? 'Add spend for all selected rows.' : formatMoney.format(total.spend) + ' recorded spend · ' + fmt(total.preorders) + ' orders';
  byId('coverage').textContent = coverage === null ? 'No signups recorded' : rate(coverage) + ' of signups';
  byId('coverage-detail').textContent = coverage === null ? 'Conversion coverage appears after the first signup.' : fmt(coveredSignups) + ' of ' + fmt(total.signups) + ' signups have conversion data';
}

function renderChannels(rows) {
  const entries = groupChannels(rows);
  const maxOrders = entries.reduce((peak, channel) => Math.max(peak, channel.preorders), 1);
  entries.sort((a, b) => {
    const av = a[sorting.key], bv = b[sorting.key];
    if (av === null || bv === null) return av === bv ? 0 : av === null ? 1 : -1;
    const result = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
    return sorting.desc ? -result : result;
  });
  for (const button of document.querySelectorAll('button[data-sort]')) {
    const th = button.closest('th');
    if (button.dataset.sort === sorting.key) th.setAttribute('aria-sort', sorting.desc ? 'descending' : 'ascending');
    else th.removeAttribute('aria-sort');
  }
  byId('channel-rows').replaceChildren(...entries.map(row => {
    const tr = element('tr');
    tr.append(element('td', row.channel, 'channel-name'));
    for (const value of [fmt(row.views), fmt(row.signups), rate(row.signupRate)]) tr.append(element('td', value));
    const cell = element('td');
    const orders = element('span', undefined, 'channel-orders');
    const bar = element('span', undefined, 'order-bar');
    const fill = element('i');
    fill.style.width = rate(row.preorders / maxOrders);
    bar.setAttribute('aria-hidden', 'true');
    bar.append(fill);
    orders.append(bar, element('b', fmt(row.preorders)));
    cell.append(orders);
    tr.append(cell, element('td', rate(row.conversion)), element('td', row.costPerOrder === null ? '–' : formatMoney.format(row.costPerOrder)));
    return tr;
  }));
}

function render() {
  const rows = source === 'example' ? sample : saved;
  buttonState('source', source);
  buttonState('metric', metric);
  channelOptions(rows);
  const goalOrders = stats(rows).preorders;
  byId('goal-count').textContent = fmt(goalOrders);
  byId('goal-progress').value = Math.min(goal, goalOrders);
  byId('goal-caption').textContent = goalOrders < goal ? fmt(goal - goalOrders) + ' to go · All recorded dates' : 'Goal reached · All recorded dates';
  byId('goal-percentage').textContent = rate(goalOrders / goal);
  const allDates = rows.map(row => dateMs(row.date));
  const period = byId('period').value;
  const latest = allDates.length ? allDates.reduce((a, b) => Math.max(a, b)) : null;
  const first = latest === null ? null : period === 'all' ? allDates.reduce((a, b) => Math.min(a, b)) : latest - (Number(period) - 1) * dayMs;
  const filtered = rows.filter(row => !channelPicker.value || row.channel === channelPicker.value);
  selectedRows = filtered.filter(row => dateMs(row.date) >= first);
  const priorFirst = first === null ? null : first - Number(period) * dayMs;
  const prior = period === 'all' ? [] : filtered.filter(row => dateMs(row.date) >= priorFirst && dateMs(row.date) < first);

  byId('data-status').textContent = source === 'example' ? 'Example figures for demonstration. Switch to My data to see your imports.' : 'Saved in this browser. No live connection.';
  byId('dashboard-source').textContent = source === 'example' ? 'Sample data' : 'My data';
  byId('campaign-period').textContent = first === null ? 'Campaign overview' : formatDate.format(first) + ' to ' + formatDate.format(latest) + ' · ' + (channelPicker.value || 'All channels');
  for (const link of document.querySelectorAll('[data-requires-data]')) link.hidden = selectedRows.length === 0;
  byId('empty-state').hidden = selectedRows.length > 0;
  byId('empty-state').querySelector('h2').textContent = rows.length ? 'Nothing recorded for this selection' : 'Add your first campaign numbers';
  byId('empty-state').querySelector('p').textContent = rows.length ? 'Try a wider date range or choose another channel.' : 'Import a daily CSV or add a row for one channel. Your data stays in this browser.';
  for (const id of ['metrics', 'highlights', 'insights', 'channels-panel']) byId(id).hidden = selectedRows.length === 0;
  if (!selectedRows.length) {
    chartDays = [];
    return;
  }
  const current = stats(selectedRows);
  renderTrend(selectedRows, first, latest);
  renderCards(current, prior.length ? stats(prior) : null);
  renderHighlights(selectedRows, current);
  renderFunnel(current);
  renderChannels(selectedRows);
}

function parseCsv(text) {
  const lines = [];
  let row = [], field = '', quoted = false, closed = false;
  const pushField = () => { row.push(field); field = ''; closed = false; };
  const pushRow = () => {
    pushField();
    if (row.some(value => value.trim())) lines.push(row);
    row = [];
  };
  const input = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else field += char;
    } else if (char === ',') pushField();
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i++;
      pushRow();
    } else if (char === '"' && !field && !closed) quoted = true;
    else if (char === '"' || closed) throw new Error('A CSV field has invalid quotation marks.');
    else field += char;
  }
  if (quoted) throw new Error('The CSV ends inside a quoted field.');
  if (field || row.length || closed) pushRow();
  const names = lines.shift()?.map(name => name.trim().toLowerCase()) ?? [];
  if (new Set(names).size !== names.length || !required.every(name => names.includes(name))) {
    throw new Error('The CSV must include date, channel, views, signups and preorders. Download the template for the column headings.');
  }
  if (!lines.length) throw new Error('The CSV has headers but no data rows.');
  return lines.map((values, index) => {
    try {
      if (values.length > names.length || values.length <= Math.max(...required.map(field => names.indexOf(field)))) throw new Error('The row does not match the CSV headings.');
      return validateRow(Object.fromEntries(names.map((name, i) => [name, values[i] ?? ''])));
    } catch (error) {
      throw new Error('Data row ' + (index + 1) + '. ' + error.message);
    }
  });
}

function saveRows(rows) {
  const key = row => row.date + '\n' + row.channel.toLocaleLowerCase('en-GB');
  const merged = new Map(saved.map(row => [key(row), row]));
  const channelNames = new Map(saved.map(row => [row.channel.toLocaleLowerCase('en-GB'), row.channel]));
  for (const row of rows) {
    const lower = row.channel.toLocaleLowerCase('en-GB');
    const channel = channelNames.get(lower) ?? row.channel;
    channelNames.set(lower, channel);
    merged.set(key(row), { ...row, channel });
  }
  const next = Array.from(merged.values()).sort((a, b) => a.date.localeCompare(b.date) || a.channel.localeCompare(b.channel));
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    throw new Error('This browser could not save the data. Check its site storage settings.');
  }
  saved = next;
  source = 'saved';
  channelPicker.value = '';
  byId('export-saved').hidden = false;
  render();
}

function exportCsv(rows, name) {
  const encode = value => {
    const cell = String(value ?? '');
    // Keep imported channel names from being executed as spreadsheet formulas.
    const safe = /^[\s]*[=+@-]/.test(cell) ? "'" + cell : cell;
    return /[",\r\n]/.test(safe) ? '"' + safe.replaceAll('"', '""') + '"' : safe;
  };
  const content = [fields, ...rows.map(row => fields.map(field => row[field]))]
    .map(row => row.map(encode).join(',')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = element('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showMessage(message, error = false) {
  byId('data-message').textContent = message;
  byId('data-message').classList.toggle('error', error);
}

function openData() {
  showMessage('');
  byId('export-saved').hidden = saved.length === 0;
  if (!form.elements.date.value) form.elements.date.value = dateKey(Date.now());
  dialog.showModal();
}

for (const button of document.querySelectorAll('button[data-source]')) {
  button.addEventListener('click', () => { source = button.dataset.source; channelPicker.value = ''; render(); });
}
for (const button of document.querySelectorAll('button[data-metric]')) {
  button.addEventListener('click', () => {
    metric = button.dataset.metric;
    buttonState('metric', metric);
    chart.setAttribute('aria-label', labels[metric] + ' by day. Numeric values are listed under View daily numbers.');
    byId('chart-tooltip').hidden = true;
    drawChart();
    if (!motion.matches) chart.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 240 });
  });
}
for (const button of document.querySelectorAll('button[data-sort]')) {
  button.addEventListener('click', () => {
    const key = button.dataset.sort;
    sorting = { key, desc: sorting.key === key ? !sorting.desc : key !== 'channel' };
    renderChannels(selectedRows);
  });
}
byId('period').addEventListener('change', render);
channelPicker.addEventListener('change', render);
byId('open-data').addEventListener('click', openData);
byId('empty-add').addEventListener('click', openData);
byId('export-data').addEventListener('click', () => exportCsv(selectedRows, 'moonshot-' + source + '-filtered.csv'));
byId('export-saved').addEventListener('click', () => exportCsv(saved, 'moonshot-campaign-data.csv'));
byId('template').addEventListener('click', () => exportCsv([], 'moonshot-csv-template.csv'));
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const row = validateRow(Object.fromEntries(new FormData(form)));
    saveRows([row]);
    showMessage('Saved ' + row.channel + ' for ' + formatDate.format(dateMs(row.date)) + '.');
  } catch (error) { showMessage(error.message, true); }
});
byId('csv-input').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const imported = parseCsv(await file.text());
    saveRows(imported);
    showMessage('Imported ' + fmt(imported.length) + ' rows. The dashboard is now showing My data.');
  } catch (error) { showMessage(error.message, true); }
  event.target.value = '';
});
chart.addEventListener('pointermove', event => {
  if (!chartPoints.length) return;
  const offset = event.clientX - chart.getBoundingClientRect().left;
  let closest = 0;
  for (let i = 1; i < chartPoints.length; i++) {
    if (Math.abs(chartPoints[i].x - offset) < Math.abs(chartPoints[closest].x - offset)) closest = i;
  }
  const day = chartDays[closest];
  const tooltip = byId('chart-tooltip');
  tooltip.textContent = formatDate.format(dateMs(day.date)) + ' · ' + fmt(day[metric]) + ' ' + labels[metric].toLowerCase();
  tooltip.hidden = false;
  drawChart(closest);
});
chart.addEventListener('pointerleave', () => { byId('chart-tooltip').hidden = true; drawChart(); });
new ResizeObserver(() => drawChart()).observe(chart.parentElement);
const sectionLinks = [...document.querySelectorAll('.rail-links a')];
function syncSectionLinks() {
  const active = location.hash || '#overview';
  for (const link of sectionLinks) {
    if (link.hash === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', syncSectionLinks);
syncSectionLinks();
if (saved.length) source = 'saved';
render();
