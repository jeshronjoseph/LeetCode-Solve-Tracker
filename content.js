(function () {
  'use strict';

  if (document.getElementById('lc-range-counter-widget')) return;

  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);
  const formatDate = (d) => d.toLocaleDateString('en-CA');

  const widget = document.createElement('div');
  widget.id = 'lc-range-counter-widget';
  widget.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 99999;
    background: #1e1e1e;
    color: #f5f5f5;
    border: 1px solid #3c3c3c;
    border-radius: 10px;
    padding: 14px 16px;
    width: 290px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.45);
  `;

  widget.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <strong style="font-size:14px; color:#ffa116;">LeetCode Solve Tracker</strong>
      <button id="lc-rc-toggle" style="background:none; border:none; color:#aaa; cursor:pointer; font-size:16px; line-height:1;">−</button>
    </div>
    <div id="lc-rc-body">
      <div style="display:flex; gap:8px; margin-bottom:10px;">
        <div style="flex:1;">
          <label style="display:block; font-size:11px; color:#aaa; margin-bottom:3px;">From</label>
          <input type="date" id="lc-rc-start" value="${formatDate(thirtyDaysAgo)}" style="width:100%; background:#2c2c2c; color:#fff; border:1px solid #444; border-radius:5px; padding:4px 6px; font-size:12px;">
        </div>
        <div style="flex:1;">
          <label style="display:block; font-size:11px; color:#aaa; margin-bottom:3px;">To</label>
          <input type="date" id="lc-rc-end" value="${formatDate(today)}" style="width:100%; background:#2c2c2c; color:#fff; border:1px solid #444; border-radius:5px; padding:4px 6px; font-size:12px;">
        </div>
      </div>
      <button id="lc-rc-run" style="width:100%; background:#ffa116; color:#111; font-weight:600; border:none; border-radius:6px; padding:7px; cursor:pointer; font-size:13px;">
        Count Unique Solved
      </button>
      <div id="lc-rc-status" style="margin-top:10px; font-size:12px; color:#ccc;"></div>
      <div id="lc-rc-list" style="margin-top:8px; max-height:160px; overflow-y:auto; display:none; border-top:1px solid #333; padding-top:6px;"></div>
    </div>
  `;

  document.body.appendChild(widget);
      for (const id of ['lc-rc-start', 'lc-rc-end']) {
    const input = document.getElementById(id);
    try {
      const saved = localStorage.getItem(id);
      if (saved) input.value = saved;
    } catch {}
    input.addEventListener('change', () => {
      try {
        localStorage.setItem(id, input.value);
      } catch {}
    });
  }

  const icon = document.createElement('button');
   const LOGO = 'data:image/svg+xml,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      <circle cx="48" cy="48" r="46" fill="#1a1a1a" stroke="#3c3c3c" stroke-width="2"/>
      <rect x="22" y="25" width="52" height="50" rx="8" fill="none" stroke="#ffa116" stroke-width="3.5"/>
      <path d="M22 40H74" stroke="#ffa116" stroke-width="3.5"/>
      <path d="M35 19V31M61 19V31" stroke="#ffa116" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 48h7v7h-7zM44.5 48h7v7h-7zM57 48h7v7h-7zM32 60h7v7h-7zM44.5 60h7v7h-7zM57 60h7v7h-7z" fill="#ffa116"/>
    </svg>
  `);
  const img = document.createElement('img');
  img.src = LOGO;
  img.alt = '📅';
  img.style.cssText = 'width:100%; height:100%; border-radius:50%; object-fit:cover; display:block;padding:0';
  icon.appendChild(img);
  icon.title = 'LeetCode Solve Tracker';
  icon.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 99999;
    width: 48px;
    height: 48px;
    padding: 0;
    border: none;
    background: transparent;
    box-shadow: none;
    cursor: pointer;
  `;
  document.body.appendChild(icon);

  const setOpen = (open) => {
    widget.style.display = open ? 'block' : 'none';
    icon.style.display = open ? 'none' : 'block';
  };

  document.getElementById('lc-rc-toggle').addEventListener('click', () => setOpen(false));
  icon.addEventListener('click', () => setOpen(true));
  setOpen(false);

  document.getElementById('lc-rc-run').addEventListener('click', async () => {
    const startVal = document.getElementById('lc-rc-start').value;
    const endVal = document.getElementById('lc-rc-end').value;
    const statusEl = document.getElementById('lc-rc-status');
    const listEl = document.getElementById('lc-rc-list');
    const runBtn = document.getElementById('lc-rc-run');

    const fields = [['From', 'lc-rc-start', startVal], ['To', 'lc-rc-end', endVal]];
    const errors = [];
    for (const [label, id, value] of fields) {
      if (document.getElementById(id).validity.badInput) {
        errors.push(`Invalid or incomplete "${label}" date.`);
      } else if (!value) {
        errors.push(`Please pick a "${label}" date.`);
      }
    }
    if (errors.length) {
      statusEl.innerHTML = `<span style="color:#ff6b6b;">${errors.join('<br>')}</span>`;
      listEl.style.display = 'none';
      return;
    }

    const startTs = Math.floor(new Date(startVal + 'T00:00:00').getTime() / 1000);
    const endTs = Math.floor(new Date(endVal + 'T23:59:59').getTime() / 1000);

    if (startTs > endTs) {
      statusEl.innerHTML = `<span style="color:#ff6b6b;">Start date must be before end date.</span>`;
      return;
    }

    runBtn.disabled = true;
    runBtn.style.opacity = '0.6';
    listEl.style.display = 'none';
    listEl.innerHTML = '';

    const uniqueProblems = new Map();
    let offset = 0;
    const limit = 20;

          statusEl.innerHTML = `<span id="lc-rc-spin" style="display:inline-block; width:10px; height:10px; border:2px solid #444; border-top-color:#ffa116; border-radius:50%; margin-right:6px;"></span><span id="lc-rc-progress">Loading...</span>`;
    document.getElementById('lc-rc-spin').animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
      { duration: 800, iterations: Infinity }
    );
    const progressEl = document.getElementById('lc-rc-progress');
    try {
      while (true) {

        const res = await fetch('/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: `query submissionList($offset: Int!, $limit: Int!) {
              submissionList(offset: $offset, limit: $limit) {
                hasNext
                submissions {
                  title
                  titleSlug
                  statusDisplay
                  timestamp
                }
              }
            }`,
            variables: { offset, limit }
          })
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const data = json?.data?.submissionList;
        if (json.errors || !data) {
          throw new Error(JSON.stringify(json.errors || 'No data - are you logged in?'));
        }

        if (!data.submissions || data.submissions.length === 0) {
          break;
        }

        let reachedStart = false;
        for (const sub of data.submissions) {
          const ts = Number(sub.timestamp);
          if (ts < startTs) {
            reachedStart = true;
            break;
          }
          if (ts <= endTs && sub.statusDisplay === 'Accepted') {
            if (!uniqueProblems.has(sub.titleSlug)) {
              uniqueProblems.set(sub.titleSlug, sub.title);
            }
          }
        }

         const oldest = new Date(Number(data.submissions[data.submissions.length - 1].timestamp) * 1000);
        const oldestText = oldest.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        progressEl.textContent = `Searched back to ${oldestText} (${uniqueProblems.size} found)`;
        if (reachedStart || !data.hasNext) break;
        offset += limit;
        await new Promise((r) => setTimeout(r, 900));
      }

      statusEl.innerHTML = `Unique Solved: <strong style="color:#2cbb5d; font-size:15px;">${uniqueProblems.size}</strong>`;

      if (uniqueProblems.size > 0) {
        listEl.style.display = 'block';
        uniqueProblems.forEach((title, slug) => {
          const a = document.createElement('a');
          a.href = `https://leetcode.com/problems/${slug}/`;
          a.target = '_blank';
          a.textContent = `• ${title}`;
          a.style.cssText = 'display:block; color:#61dafb; text-decoration:none; padding:2px 0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;';
          listEl.appendChild(a);
        });
      }
    } catch (err) {
      statusEl.innerHTML = `<span style="color:#ff6b6b;">Error: ${err.message}</span>`;
      console.error(err);
    } finally {
      runBtn.disabled = false;
      runBtn.style.opacity = '1';
    }
  });
})();
