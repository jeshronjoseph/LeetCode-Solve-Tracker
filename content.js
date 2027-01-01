(function () {
  'use strict';

  const TITLE = 'LeetCode Solve Tracker';
  const PAGE_SIZE = 20;
  const DELAY_MS = 900;
  const FIRST_YEAR = 2015;

  if (document.getElementById('lc-tracker')) return;

  const LOGO = 'data:image/svg+xml,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      <circle cx="48" cy="48" r="46" fill="#1a1a1a" stroke="#3c3c3c" stroke-width="2"/>
      <rect x="22" y="25" width="52" height="50" rx="8" fill="none" stroke="#ffa116" stroke-width="3.5"/>
      <path d="M22 40H74" stroke="#ffa116" stroke-width="3.5"/>
      <path d="M35 19V31M61 19V31" stroke="#ffa116" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 48h7v7h-7zM44.5 48h7v7h-7zM57 48h7v7h-7zM32 60h7v7h-7zM44.5 60h7v7h-7zM57 60h7v7h-7z" fill="#ffa116"/>
    </svg>
  `);

  const STYLES = `
    #lc-tracker, #lc-tracker-icon {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 99999;
    }
    #lc-tracker {
      width: 290px;
      padding: 14px 16px;
      background: #1e1e1e;
      color: #f5f5f5;
      border: 1px solid #3c3c3c;
      border-radius: 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      font: 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #lc-tracker-icon {
      width: 48px;
      height: 48px;
      padding: 0;
      border: none;
      background: transparent;
      cursor: pointer;
    }
    #lc-tracker-icon img { display: block; width: 100%; height: 100%; }
    #lc-tracker header, #lc-tracker .dates { display: flex; gap: 8px; margin-bottom: 10px; }
    #lc-tracker header { justify-content: space-between; color: #ffa116; font-size: 14px; }
    #lc-tracker button { border: none; cursor: pointer; }
    #lc-tracker #lc-close { background: none; color: #aaa; font-size: 16px; }
    #lc-tracker label { flex: 1; color: #aaa; font-size: 11px; }
    #lc-tracker input {
      width: 100%;
      margin-top: 3px;
      padding: 4px 6px;
      background: #2c2c2c;
      color: #fff;
      border: 1px solid #444;
      border-radius: 5px;
      font-size: 12px;
      cursor: pointer;
    }
    #lc-tracker #lc-run {
      width: 100%;
      padding: 7px;
      background: #ffa116;
      color: #111;
      border-radius: 6px;
      font-weight: 600;
    }
    #lc-tracker #lc-run:disabled { opacity: 0.6; }
    #lc-calendar { margin-bottom: 10px; }
    #lc-calendar .nav { display: flex; gap: 6px; margin-bottom: 6px; }
    #lc-calendar select {
      flex: 1;
      background: #2c2c2c;
      color: #fff;
      border: 1px solid #444;
      border-radius: 5px;
    }
    #lc-calendar .grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
      text-align: center;
    }
    #lc-tracker #lc-calendar .grid button {
      padding: 4px 0;
      background: #2c2c2c;
      color: #fff;
      border-radius: 4px;
    }
    #lc-tracker #lc-calendar .grid button.selected { background: #ffa116; color: #111; }
    #lc-tracker #lc-calendar .grid button:disabled { color: #666; cursor: default; }
    #lc-status { margin-top: 10px; color: #ccc; font-size: 12px; }
    #lc-status.error { color: #ff6b6b; }
    #lc-status strong { color: #2cbb5d; font-size: 15px; }
    #lc-spinner {
      display: inline-block;
      width: 10px;
      height: 10px;
      margin-right: 6px;
      border: 2px solid #444;
      border-top-color: #ffa116;
      border-radius: 50%;
    }
    #lc-list { max-height: 160px; margin-top: 8px; overflow-y: auto; }
    #lc-list a {
      display: block;
      padding: 2px 0;
      color: #61dafb;
      text-decoration: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `;

  const QUERY = `
    query submissionList($offset: Int!, $limit: Int!) {
      submissionList(offset: $offset, limit: $limit) {
        hasNext
        submissions { title titleSlug statusDisplay timestamp }
      }
    }
  `;

  const style = document.createElement('style');
  style.textContent = STYLES;
  document.head.appendChild(style);

  const widget = document.createElement('div');
  widget.id = 'lc-tracker';
  widget.hidden = true;
  widget.innerHTML = `
    <header>
      <strong>${TITLE}</strong>
      <button id="lc-close">−</button>
    </header>
    <div class="dates">
      <label>From <input type="text" id="lc-start" readonly></label>
      <label>To <input type="text" id="lc-end" readonly></label>
    </div>
    <div id="lc-calendar" hidden></div>
    <button id="lc-run">Count Unique Solved</button>
    <div id="lc-status"></div>
    <div id="lc-list"></div>
  `;

  const icon = document.createElement('button');
  icon.id = 'lc-tracker-icon';
  icon.title = TITLE;
  const logo = document.createElement('img');
  logo.src = LOGO;
  logo.alt = TITLE;
  icon.appendChild(logo);

  document.body.append(widget, icon);

  const byId = (id) => document.getElementById(id);
  const startInput = byId('lc-start');
  const endInput = byId('lc-end');
  const calendar = byId('lc-calendar');
  const runButton = byId('lc-run');
  const statusEl = byId('lc-status');
  const listEl = byId('lc-list');

  let activeInput;
  let viewYear;
  let viewMonth;

  const toDateValue = (date) => date.toLocaleDateString('en-GB').replaceAll('/', '-');

  function initDateInput(input, key, daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    input.value = toDateValue(date);

    try {
      input.value = localStorage.getItem(key) || input.value;
    } catch {
      // Storage unavailable: keep the default date
    }

    input.addEventListener('change', () => {
      try {
        localStorage.setItem(key, input.value);
      } catch {
        // Storage unavailable: the date is not remembered
      }
    });
  }

  function createSelect(options, selected, onChange) {
    const select = document.createElement('select');
    for (const [value, label] of options) {
      select.add(new Option(label, value, false, value === selected));
    }
    select.addEventListener('change', () => onChange(Number(select.value)));
    return select;
  }

    function changeMonth(year, month) {
    const today = new Date();
    const [day] = activeInput.value.split('-').map(Number);
    viewYear = year;
    viewMonth = year === today.getFullYear() ? Math.min(month, today.getMonth()) : month;

    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const date = new Date(viewYear, viewMonth, Math.min(day, lastDay));
    activeInput.value = toDateValue(date > today ? today : date);
    activeInput.dispatchEvent(new Event('change'));
    renderCalendar();
  }

  function renderCalendar() {
    const today = new Date();
    const isCurrentYear = viewYear === today.getFullYear();
    if (isCurrentYear) viewMonth = Math.min(viewMonth, today.getMonth());

    const months = Array.from({ length: isCurrentYear ? today.getMonth() + 1 : 12 }, (_, i) =>
      [i, new Date(2000, i).toLocaleDateString('en-GB', { month: 'long' })]);
    const years = [];
    for (let y = today.getFullYear(); y >= FIRST_YEAR; y--) years.push([y, y]);

    const nav = document.createElement('div');
    nav.className = 'nav';
    nav.append(
      createSelect(months, viewMonth, (month) => changeMonth(viewYear, month)),
      createSelect(years, viewYear, (year) => changeMonth(year, viewMonth))
    );

    const grid = document.createElement('div');
    grid.className = 'grid';
    for (const name of ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']) {
      const heading = document.createElement('span');
      heading.textContent = name;
      grid.appendChild(heading);
    }

    const blanks = new Date(viewYear, viewMonth, 1).getDay();
    for (let i = 0; i < blanks; i++) grid.appendChild(document.createElement('span'));

    const dayCount = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let day = 1; day <= dayCount; day++) {
      const date = new Date(viewYear, viewMonth, day);
      const value = toDateValue(date);
      const button = document.createElement('button');
      button.textContent = day;
      button.disabled = date > today;
      button.classList.toggle('selected', value === activeInput.value);
      button.addEventListener('click', () => {
        activeInput.value = value;
        activeInput.dispatchEvent(new Event('change'));
        calendar.hidden = true;
      });
      grid.appendChild(button);
    }

    calendar.replaceChildren(nav, grid);
  }

  function toggleCalendar(input) {
    if (!calendar.hidden && activeInput === input) {
      calendar.hidden = true;
      return;
    }
    activeInput = input;
    const [, month, year] = input.value.split('-').map(Number);
    viewYear = year;
    viewMonth = month - 1;
    calendar.hidden = false;
    renderCalendar();
  }

  function setOpen(open) {
    widget.hidden = !open;
    icon.hidden = open;
  }

  function showError(message) {
    statusEl.className = 'error';
    statusEl.textContent = message;
  }

  function showLoading() {
    statusEl.className = '';
    statusEl.innerHTML = '<span id="lc-spinner"></span><span>Loading...</span>';
    statusEl.firstChild.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
      { duration: 800, iterations: Infinity }
    );
    return statusEl.lastChild;
  }

  async function fetchPage(offset) {
    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: QUERY, variables: { offset, limit: PAGE_SIZE } })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const data = json.data?.submissionList;
    if (json.errors) throw new Error(json.errors[0].message);
    if (!data?.submissions) {
      throw new Error('You are not logged in. Kindly log in and try again.');
    }
    return data;
  }

  async function findSolved(startTs, endTs, progressEl) {
    const solved = new Map();

    for (let offset = 0; ; offset += PAGE_SIZE) {
      const { submissions, hasNext } = await fetchPage(offset);
      if (!submissions.length) return solved;

      for (const sub of submissions) {
        const ts = Number(sub.timestamp);
        if (ts < startTs) return solved;
        if (ts <= endTs && sub.statusDisplay === 'Accepted') {
          solved.set(sub.titleSlug, sub.title);
        }
      }

      const oldest = new Date(Number(submissions[submissions.length - 1].timestamp) * 1000);
      const oldestText = oldest.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      progressEl.textContent = `Searched back to ${oldestText} (${solved.size} found)`;

      if (!hasNext) return solved;
      await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    }
  }

  function showResults(solved) {
    statusEl.innerHTML = `Unique Solved: <strong>${solved.size}</strong>`;

    for (const [slug, title] of solved) {
      const link = document.createElement('a');
      link.href = `https://leetcode.com/problems/${slug}/`;
      link.target = '_blank';
      link.textContent = `• ${title}`;
      listEl.appendChild(link);
    }
  }

  async function handleRun() {
    listEl.replaceChildren();
    calendar.hidden = true;

    const toIso = (value) => value.split('-').reverse().join('-');
    const startTs = new Date(`${toIso(startInput.value)}T00:00:00`).getTime() / 1000;
    const endTs = new Date(`${toIso(endInput.value)}T23:59:59`).getTime() / 1000;
    if (startTs > endTs) return showError('Start date must be before end date.');

    runButton.disabled = true;
    try {
      showResults(await findSolved(startTs, endTs, showLoading()));
    } catch (err) {
      showError(err.message);
    } finally {
      runButton.disabled = false;
    }
  }

  initDateInput(startInput, 'lc-start-date', 30);
  initDateInput(endInput, 'lc-end-date', 0);
  startInput.addEventListener('click', () => toggleCalendar(startInput));
  endInput.addEventListener('click', () => toggleCalendar(endInput));
  icon.addEventListener('click', () => setOpen(true));
  byId('lc-close').addEventListener('click', () => setOpen(false));
  runButton.addEventListener('click', handleRun);
})();