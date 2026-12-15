// Digital Engine Workshop - interactive behavior
(function () {
  'use strict';

  // ---------- Navigation ----------
  const pages = Array.from(document.querySelectorAll('.page'));
  const navItems = Array.from(document.querySelectorAll('.nav-item[data-target]'));
  const gotoButtons = Array.from(document.querySelectorAll('[data-goto]'));

  function showPage(id) {
    pages.forEach(p => p.classList.toggle('active', p.id === 'page-' + id));
    navItems.forEach(n => n.classList.toggle('active', n.dataset.target === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // if module has subtabs, keep current active subtab
  }

  navItems.forEach(btn => btn.addEventListener('click', () => showPage(btn.dataset.target)));
  gotoButtons.forEach(btn => btn.addEventListener('click', () => showPage(btn.dataset.goto)));

  // Home gear cards clickable
  document.querySelectorAll('.gear-card[data-goto]').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button,a')) return;
      showPage(card.dataset.goto);
    });
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') showPage(card.dataset.goto); });
  });

  // ---------- Subtabs ----------
  const subnavBtns = Array.from(document.querySelectorAll('.subnav-btn[data-subtab]'));
  function showSubtab(tabId) {
    const tab = document.getElementById(tabId);
    if (!tab) return;
    const parentPage = tab.closest('.page');
    parentPage.querySelectorAll('.subtab').forEach(t => t.classList.toggle('active', t.id === tabId));
    parentPage.querySelectorAll('.subnav-btn[data-subtab]').forEach(b => b.classList.toggle('active', b.dataset.subtab === tabId));
    // scroll to subnav area a bit
    const header = parentPage.querySelector('.subnav');
    if (header) {
      const top = header.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }
  subnavBtns.forEach(btn => btn.addEventListener('click', () => showSubtab(btn.dataset.subtab)));
  document.querySelectorAll('[data-subtab-jump]').forEach(btn => {
    btn.addEventListener('click', () => showSubtab(btn.dataset.subtabJump));
  });

  // ---------- Top bar buttons ----------
  document.getElementById('btnHome').addEventListener('click', () => showPage('home'));
  document.getElementById('btnPrint').addEventListener('click', () => window.print());

  const fontBtn = document.getElementById('btnFont');
  const fontStates = ['', 'big-text', 'bigger-text'];
  const fontLabels = ['A+ Bigger', 'A++ Bigger', 'A Normal'];
  let fontIndex = 0;
  fontBtn.addEventListener('click', () => {
    document.body.classList.remove('big-text', 'bigger-text');
    fontIndex = (fontIndex + 1) % fontStates.length;
    if (fontStates[fontIndex]) document.body.classList.add(fontStates[fontIndex]);
    fontBtn.textContent = fontLabels[fontIndex];
  });

  // ---------- Timer ----------
  let timerSeconds = 0;
  let timerInterval = null;
  const timerDisplay = document.getElementById('timerDisplay');

  function renderTimer() {
    const m = Math.floor(timerSeconds / 60);
    const s = timerSeconds % 60;
    timerDisplay.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => { timerSeconds++; renderTimer(); }, 1000);
    timerDisplay.classList.add('running');
  }
  function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerDisplay.classList.remove('running');
  }
  function resetTimer() {
    pauseTimer();
    timerSeconds = 0;
    renderTimer();
  }
  document.getElementById('timerStart').addEventListener('click', startTimer);
  document.getElementById('timerPause').addEventListener('click', pauseTimer);
  document.getElementById('timerReset').addEventListener('click', resetTimer);
  renderTimer();

  // ---------- Module 1: Prompt Builder ----------
  const pbWho = document.getElementById('pbWho');
  const pbWork = document.getElementById('pbWork');
  const pbFormat = document.getElementById('pbFormat');
  const pbCheck = document.getElementById('pbCheck');
  const strongPromptBox = document.getElementById('strongPromptBox');

  function buildPrompt() {
    const who = pbWho.value.trim();
    const work = pbWork.value.trim();
    const format = pbFormat.value.trim();
    const check = pbCheck.value.trim();
    const parts = [];
    if (who) parts.push(who);
    if (work) parts.push(work);
    if (format) parts.push(format);
    if (check) parts.push(check);
    strongPromptBox.textContent = parts.length ? parts.join('\n\n') : 'Please fill in the boxes above.';
  }
  document.getElementById('btnBuildPrompt').addEventListener('click', buildPrompt);
  document.getElementById('btnPromptExample').addEventListener('click', () => {
    pbWho.value = 'You are a senior quality engineer.';
    pbWork.value = 'Look at this pump rejection data and tell me the month with the highest rejection and the total rejected pieces.';
    pbFormat.value = 'Give me a small table and 3 bullet points for a monthly report.';
    pbCheck.value = 'Do not add new numbers. If something is missing or unclear, say so clearly.';
    buildPrompt();
  });
  buildPrompt();

  // ---------- Module 1: Dummy Excel table ----------
  const tableBody = document.getElementById('dataTableBody');
  const defaultRows = [
    ['January','P-100',120,6], ['February','P-100',140,9], ['March','P-100',130,15],
    ['April','P-200',150,7], ['May','P-200',160,12], ['June','P-200',155,5]
  ];

  function getTableData() {
    return Array.from(tableBody.querySelectorAll('tr')).map(tr => {
      const tds = tr.querySelectorAll('td');
      const month = tds[0].textContent.trim();
      const model = tds[1].textContent.trim();
      const produced = parseFloat(tr.querySelector('[data-col="produced"]').value) || 0;
      const rejected = parseFloat(tr.querySelector('[data-col="rejected"]').value) || 0;
      return { month, model, produced, rejected };
    });
  }

  function recalcTable() {
    let totalP = 0, totalR = 0;
    Array.from(tableBody.querySelectorAll('tr')).forEach(tr => {
      const produced = parseFloat(tr.querySelector('[data-col="produced"]').value) || 0;
      const rejected = parseFloat(tr.querySelector('[data-col="rejected"]').value) || 0;
      totalP += produced;
      totalR += rejected;
      const pct = produced > 0 ? ((rejected / produced) * 100).toFixed(1) : '0.0';
      tr.querySelector('.pct-cell').textContent = pct + '%';
    });
    document.getElementById('totalProduced').textContent = totalP;
    document.getElementById('totalRejected').textContent = totalR;
    document.getElementById('totalPct').textContent = (totalP > 0 ? ((totalR / totalP) * 100).toFixed(1) : '0.0') + '%';
    document.getElementById('tableNote').textContent = 'Totals updated. You can change numbers and recalculate again.';
  }

  function resetTable() {
    tableBody.innerHTML = '';
    defaultRows.forEach(r => {
      const pct = ((r[3] / r[2]) * 100).toFixed(1);
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + r[0] + '</td><td>' + r[1] + '</td>' +
        '<td><input class="cell-input" data-col="produced" value="' + r[2] + '"></td>' +
        '<td><input class="cell-input" data-col="rejected" value="' + r[3] + '"></td>' +
        '<td class="pct-cell">' + pct + '%</td>';
      tableBody.appendChild(tr);
    });
    recalcTable();
    document.getElementById('weakResponse').innerHTML = '<p><em>Click "Show AI Answers" to see the response.</em></p>';
    document.getElementById('strongResponse').innerHTML = '<p><em>Click "Show AI Answers" to see the response.</em></p>';
    document.getElementById('mistakeBox').style.display = 'none';
    document.getElementById('tableNote').textContent = 'Table reset to original dummy data.';
  }

  document.getElementById('btnRecalc').addEventListener('click', recalcTable);
  document.getElementById('btnResetTable').addEventListener('click', resetTable);
  tableBody.addEventListener('input', (e) => { if (e.target.classList.contains('cell-input')) recalcTable(); });

  // ---------- Module 1: Simulated AI answers ----------
  function showAIAnswers() {
    const data = getTableData();
    let totalP = 0, totalR = 0, maxMonth = data[0], minMonth = data[0];
    data.forEach(d => {
      totalP += d.produced; totalR += d.rejected;
      if (d.rejected > maxMonth.rejected) maxMonth = d;
      if (d.rejected < minMonth.rejected) minMonth = d;
    });
    const avgPct = totalP > 0 ? ((totalR / totalP) * 100).toFixed(1) : '0.0';

    // Weak answer (intentionally flawed, based on original/default expectations but still illustrative)
    document.getElementById('weakResponse').innerHTML =
      '<p><strong>AI Response:</strong></p>' +
      '<p>The data shows that April had the highest rejection. Total rejected is 60. The rejection is mainly because of machine overheating and needs maintenance.</p>' +
      '<p>Overall production quality is poor and should be improved immediately.</p>';

    // Strong answer (computed from actual table)
    let tableRows = data.map(d => {
      const pct = d.produced > 0 ? ((d.rejected / d.produced) * 100).toFixed(1) : '0.0';
      const mark = d.month === maxMonth.month ? ' <strong>(Highest)</strong>' : (d.month === minMonth.month ? ' (Lowest)' : '');
      return '<tr><td>' + d.month + '</td><td>' + d.model + '</td><td>' + d.produced + '</td><td>' + d.rejected + '</td><td>' + pct + '% ' + mark + '</td></tr>';
    }).join('');

    document.getElementById('strongResponse').innerHTML =
      '<p><strong>Role:</strong> Senior Quality Engineer (as requested)</p>' +
      '<p><strong>Summary table (from your data):</strong></p>' +
      '<table><thead><tr><th>Month</th><th>Model</th><th>Produced</th><th>Rejected</th><th>Rejection %</th></tr></thead>' +
      '<tbody>' + tableRows + '</tbody></table>' +
      '<p><strong>Report points:</strong></p>' +
      '<ul>' +
      '<li><strong>Highest rejection:</strong> ' + maxMonth.month + ' (' + maxMonth.model + ') with ' + maxMonth.rejected + ' rejected pieces out of ' + maxMonth.produced + '.</li>' +
      '<li><strong>Lowest rejection:</strong> ' + minMonth.month + ' (' + minMonth.model + ') with ' + minMonth.rejected + ' rejected pieces.</li>' +
      '<li><strong>Total (from given data):</strong> ' + totalR + ' rejected out of ' + totalP + ' produced (' + avgPct + '% overall rejection).</li>' +
      '</ul>' +
      '<p><em>Note: I used only the numbers you provided. I did not guess the reason for rejection because the data does not include causes.</em></p>';
  }
  document.getElementById('btnShowAI').addEventListener('click', showAIAnswers);
  document.getElementById('btnShowMistakes').addEventListener('click', () => {
    document.getElementById('mistakeBox').style.display = 'block';
    document.getElementById('mistakeBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  // ---------- Quiz handler ----------
  function setupQuiz() {
    document.querySelectorAll('.quiz-check').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.quiz;
        const answer = btn.dataset.answer;
        const explain = btn.dataset.explain;
        const selected = document.querySelector('input[name="' + name + '"]:checked');
        const feedback = document.getElementById(name + '-feedback');
        // clear styles
        document.querySelectorAll('input[name="' + name + '"]').forEach(inp => {
          inp.closest('.quiz-option').classList.remove('correct', 'wrong');
        });
        if (!selected) {
          feedback.className = 'quiz-feedback show bad';
          feedback.textContent = 'Please select an answer first.';
          return;
        }
        const chosen = selected.value;
        const correctInput = document.querySelector('input[name="' + name + '"][value="' + answer + '"]');
        if (correctInput) correctInput.closest('.quiz-option').classList.add('correct');
        if (chosen === answer) {
          feedback.className = 'quiz-feedback show good';
          feedback.textContent = '✅ ' + explain;
        } else {
          selected.closest('.quiz-option').classList.add('wrong');
          feedback.className = 'quiz-feedback show bad';
          feedback.textContent = '❌ Not quite. ' + explain;
        }
      });
    });
  }
  setupQuiz();

  // Score for module 1
  document.getElementById('btnScore1').addEventListener('click', () => {
    let score = 0;
    ['q1','q2','q3','q4'].forEach(name => {
      const selected = document.querySelector('input[name="' + name + '"]:checked');
      const btn = document.querySelector('.quiz-check[data-quiz="' + name + '"]');
      if (selected && btn && selected.value === btn.dataset.answer) score++;
    });
    const text = document.getElementById('scoreText1');
    if (score === 4) text.textContent = 'Score: 4 / 4 — Excellent! You are ready to be an AI Inspector.';
    else if (score === 3) text.textContent = 'Score: 3 / 4 — Very good! Just one more check.';
    else if (score === 2) text.textContent = 'Score: 2 / 4 — Good. Review the answers and try again.';
    else text.textContent = 'Score: ' + score + ' / 4 — Good try. Review the answers and try again.';
  });

  // ---------- Module 2: Policy save ----------
  const policyText = document.getElementById('policyText');
  const policyKey = 'dew_policy_notes';
  const defaultPolicy = policyText.value;
  function loadPolicy() {
    try {
      const saved = localStorage.getItem(policyKey);
      if (saved) { policyText.value = saved; document.getElementById('policySaveNote').textContent = 'Loaded saved notes from this browser.'; }
    } catch (e) { /* ignore */ }
  }
  document.getElementById('btnSavePolicy').addEventListener('click', () => {
    try {
      localStorage.setItem(policyKey, policyText.value);
      document.getElementById('policySaveNote').textContent = 'Saved in this browser.';
    } catch (e) {
      document.getElementById('policySaveNote').textContent = 'Could not save (browser storage blocked). You can still copy the text.';
    }
  });
  document.getElementById('btnResetPolicy').addEventListener('click', () => {
    policyText.value = defaultPolicy;
    try { localStorage.removeItem(policyKey); } catch(e) {}
    document.getElementById('policySaveNote').textContent = 'Reset to draft.';
  });
  loadPolicy();

  // ---------- Module 2: Classify game ----------
  const classifyItems = [
    { text: 'A public product brochure from BHEL website.', answer: 'green', why: 'Public information — generally safe, but still do not mix with confidential details.' },
    { text: 'A customer drawing with drawing number and project details.', answer: 'red', why: 'Confidential/restricted. Never upload to outside AI tools.' },
    { text: 'An internal meeting note (no customer secrets, but for office use only).', answer: 'yellow', why: 'Internal use. Do not put in outside AI tools.' },
    { text: 'Vendor quotation with prices and supplier name.', answer: 'red', why: 'Confidential commercial information.' },
    { text: 'A published annual report available on the public website.', answer: 'green', why: 'Public document.' },
    { text: 'Employee salary sheet with names and employee IDs.', answer: 'red', why: 'Personal/confidential data.' },
    { text: 'A generic checklist for daily machine inspection (no real data).', answer: 'yellow', why: 'Internal process document. Better to use approved tools; safe as a blank template only if policy allows.' },
    { text: 'Password or login details written on a note.', answer: 'red', why: 'Secret/credential. Never share.' },
    { text: 'A photo of a whiteboard with only a training agenda.', answer: 'green', why: 'General training info, no sensitive data.' },
    { text: 'Internal production plan with customer order numbers.', answer: 'red', why: 'Contains internal and customer-sensitive details.' },
    { text: 'A dummy Excel sheet created for training practice.', answer: 'green', why: 'Dummy data is safe for practice.' },
    { text: 'An email draft containing a customer complaint and contact number.', answer: 'red', why: 'Contains customer personal/confidential information. Anonymise before any practice use.' }
  ];

  const gameContainer = document.getElementById('classifyGame');
  function renderClassifyGame() {
    gameContainer.innerHTML = '';
    classifyItems.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.dataset.index = idx;
      card.innerHTML =
        '<div class="gc-text">' + (idx + 1) + '. ' + item.text + '</div>' +
        '<div class="gc-buttons">' +
          '<button class="gc-btn" data-choice="green">Green</button>' +
          '<button class="gc-btn" data-choice="yellow">Yellow</button>' +
          '<button class="gc-btn" data-choice="red">Red</button>' +
        '</div>' +
        '<div class="gc-result" id="gc-result-' + idx + '"></div>';
      gameContainer.appendChild(card);
    });
    gameContainer.querySelectorAll('.gc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.game-card');
        card.dataset.selected = btn.dataset.choice;
        card.querySelectorAll('.gc-btn').forEach(b => b.classList.remove('selected-green','selected-yellow','selected-red'));
        btn.classList.add('selected-' + btn.dataset.choice);
      });
    });
  }
  renderClassifyGame();

  document.getElementById('btnCheckClassify').addEventListener('click', () => {
    let correct = 0;
    classifyItems.forEach((item, idx) => {
      const card = gameContainer.querySelector('.game-card[data-index="' + idx + '"]');
      const result = document.getElementById('gc-result-' + idx);
      const selected = card.dataset.selected;
      card.classList.remove('reveal-correct','reveal-wrong');
      if (!selected) {
        result.className = 'gc-result no';
        result.textContent = 'Choose an answer.';
        return;
      }
      if (selected === item.answer) {
        correct++;
        card.classList.add('reveal-correct');
        result.className = 'gc-result ok';
        result.textContent = '✅ Correct. ' + item.why;
      } else {
        card.classList.add('reveal-wrong');
        result.className = 'gc-result no';
        result.textContent = '❌ Correct answer: ' + item.answer.toUpperCase() + '. ' + item.why;
      }
    });
    document.getElementById('classifyScore').textContent = 'Score: ' + correct + ' / ' + classifyItems.length;
  });
  document.getElementById('btnResetClassify').addEventListener('click', () => {
    renderClassifyGame();
    document.getElementById('classifyScore').textContent = '';
  });

  // ---------- Module 2: Anonymise ----------
  const anonOriginal = document.getElementById('anonInput').value;
  document.getElementById('btnAnonymise').addEventListener('click', () => {
    let t = document.getElementById('anonInput').value;
    const replacements = [
      [/Mr\.\s*R\.\s*Kumar/gi, '[Employee Name removed]'],
      [/Emp\s*ID\s*\d+/gi, '[Employee ID removed]'],
      [/Order\s*#?[A-Z0-9-]+/gi, '[Order Number removed]'],
      [/Customer\s+[A-Z]+\s*Ltd\.?/gi, '[Customer Name removed]'],
      [/Rs\.?\s*[0-9,]+/gi, '[Price removed]'],
      [/Drawing\s*No\.?\s*[A-Z0-9-]+/gi, '[Drawing Number removed]']
    ];
    replacements.forEach(([pattern, rep]) => { t = t.replace(pattern, rep); });
    document.getElementById('anonOutput').textContent = t;
  });
  document.getElementById('btnResetAnon').addEventListener('click', () => {
    document.getElementById('anonInput').value = anonOriginal;
    document.getElementById('anonOutput').textContent = 'Click "Anonymise the Note" to see the safer version.';
  });
  // ---------- Module 3: Canvas ----------
  const canvasFields = {
    problem: 'ucProblem', who: 'ucWho', input: 'ucInput', output: 'ucOutput',
    check: 'ucCheck', time: 'ucTime', prompt: 'ucPrompt'
  };
  const canvasPreviewMap = {
    problem: 'cpProblem', who: 'cpWho', input: 'cpInput', output: 'cpOutput',
    check: 'cpCheck', time: 'cpTime', prompt: 'cpPrompt'
  };

  function updateCanvasPreview() {
    Object.keys(canvasFields).forEach(k => {
      const val = document.getElementById(canvasFields[k]).value.trim();
      document.getElementById(canvasPreviewMap[k]).textContent = val || '—';
    });
    document.getElementById('canvasNote').textContent = 'Preview updated.';
  }
  document.getElementById('btnPreviewCanvas').addEventListener('click', () => {
    updateCanvasPreview();
    document.getElementById('canvasPreviewCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function setCanvasValues(vals) {
    Object.keys(canvasFields).forEach(k => { document.getElementById(canvasFields[k]).value = vals[k] || ''; });
    updateCanvasPreview();
  }
  document.getElementById('btnClearCanvas').addEventListener('click', () => {
    setCanvasValues({ problem:'', who:'', input:'', output:'', check:'', time:'', prompt:'' });
    document.getElementById('canvasNote').textContent = 'Canvas cleared.';
  });
  document.getElementById('btnExampleCanvas').addEventListener('click', () => {
    setCanvasValues({
      problem: 'Weekly breakdown summary takes too long to prepare manually.',
      who: 'Maintenance engineer and department supervisor.',
      input: 'Dummy breakdown log (date, machine type, stop hours, shift). No real machine IDs or confidential data.',
      output: 'A simple table and 5-bullet weekly summary for review meeting.',
      check: 'I will verify totals, dates, and top breakdown machine against the original sheet before sharing.',
      time: 'Around 30-45 minutes saved per week.',
      prompt: 'You are a maintenance engineer. Summarise this dummy breakdown log into a weekly report. Give a table and 5 bullet points. Do not add new reasons. If data is missing, say so clearly.'
    });
    document.getElementById('canvasNote').textContent = 'Example loaded. You can edit it.';
  });

  // Print only canvas area by opening a print window
  document.getElementById('btnPrintCanvas').addEventListener('click', () => {
    updateCanvasPreview();
    const area = document.getElementById('canvasPrintArea').outerHTML;
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) { window.print(); return; }
    win.document.write('<!DOCTYPE html><html><head><title>Use-Case Canvas</title>');
    win.document.write('<style>body{font-family:Arial,sans-serif;padding:20px;color:#1f2d36;} .canvas-print{border:2px solid #6f93a6;border-radius:10px;overflow:hidden;} .canvas-print-header{background:#2B6B84;color:#fff;padding:16px 20px;} .canvas-print-header h3{margin:0 0 4px 0;} .canvas-print-header p{margin:0;} .canvas-print-grid{display:grid;grid-template-columns:1fr 1fr;} .cp-item{padding:16px;border-bottom:1px solid #ccdbe4;border-right:1px solid #ccdbe4;min-height:100px;vertical-align:top;} .cp-item:nth-child(even){border-right:none;} .cp-full{grid-column:1/-1;border-right:none;} .cp-label{font-size:11px;font-weight:bold;color:#4b6b7c;text-transform:uppercase;margin-bottom:8px;} .cp-value{font-size:14px;line-height:1.6;white-space:pre-wrap;} .canvas-print-footer{padding:14px 20px;display:flex;justify-content:space-between;gap:20px;font-size:13px;background:#f7fafc;} @media print{body{padding:0;}}</style>');
    win.document.write('</head><body>' + area + '<script>window.onload=function(){window.print();};<\/script></body></html>');
    win.document.close();
  });

  // ---------- Module 4: Inspection game ----------
  const reportLines = Array.from(document.querySelectorAll('.report-line'));
  reportLines.forEach(line => {
    line.addEventListener('click', () => {
      if (line.dataset.issue === 'none') {
        line.classList.toggle('revealed-ok');
        line.classList.remove('marked');
      } else {
        line.classList.toggle('marked');
      }
    });
  });
  document.getElementById('btnRevealReport').addEventListener('click', () => {
    reportLines.forEach(line => {
      line.classList.remove('marked','revealed-ok');
      if (line.dataset.issue !== 'none') line.classList.add('revealed-bad');
      else line.classList.add('revealed-ok');
    });
    document.getElementById('reportMistakes').style.display = 'block';
  });
  document.getElementById('btnResetReport').addEventListener('click', () => {
    reportLines.forEach(line => line.classList.remove('marked','revealed-bad','revealed-ok'));
    document.getElementById('reportMistakes').style.display = 'none';
  });

  // Responsible checklist
  const respChecks = Array.from(document.querySelectorAll('.resp-check'));
  function updateChecklist() {
    const done = respChecks.filter(c => c.checked).length;
    const total = respChecks.length;
    respChecks.forEach(c => c.closest('.checklist-item').classList.toggle('done', c.checked));
    const status = document.getElementById('checklistStatus');
    if (done === total) {
      status.className = 'checklist-status all-done';
      status.textContent = '✅ All checks complete. You are ready to use this answer responsibly.';
    } else {
      status.className = 'checklist-status';
      status.textContent = done + ' of ' + total + ' checks completed.';
    }
  }
  respChecks.forEach(c => c.addEventListener('change', updateChecklist));
  updateChecklist();

  // ---------- Module 4: Collaboration wall ----------
  const wallKey = 'dew_wall_cards';
  let wallCards = [];
  function loadWall() {
    try { wallCards = JSON.parse(localStorage.getItem(wallKey) || '[]'); } catch(e) { wallCards = []; }
    renderWall();
  }
  function saveWall() {
    try { localStorage.setItem(wallKey, JSON.stringify(wallCards)); } catch(e) {}
  }
  function renderWall() {
    const container = document.getElementById('wallCards');
    container.innerHTML = '';
    if (!wallCards.length) {
      container.innerHTML = '<div class="wall-empty" id="wallEmpty">No cards yet. Add the first good practice.</div>';
      return;
    }
    wallCards.forEach(card => {
      const el = document.createElement('div');
      el.className = 'wall-card';
      el.innerHTML = '<div class="wall-name">' + escapeHtml(card.name || 'Team') + '</div>' +
        '<p class="wall-text">' + escapeHtml(card.text) + '</p>';
      container.appendChild(el);
    });
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  document.getElementById('btnAddWall').addEventListener('click', () => {
    const name = document.getElementById('wallName').value.trim();
    const text = document.getElementById('wallText').value.trim();
    if (!text) { alert('Please type a good prompt or learning first.'); return; }
    wallCards.push({ name: name || 'Team', text });
    saveWall();
    renderWall();
    document.getElementById('wallText').value = '';
  });
  document.getElementById('btnClearWall').addEventListener('click', () => {
    if (!confirm('Clear all wall cards?')) return;
    wallCards = [];
    saveWall();
    renderWall();
  });
  loadWall();

  // ---------- Closing: Rapid fire ----------
  document.querySelectorAll('.rapid-item').forEach(item => {
    const correct = item.dataset.correct;
    const feedback = item.querySelector('.rapid-feedback');
    item.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.classList.contains('btn-safe') ? 'safe' : 'unsafe';
        if (choice === correct) {
          feedback.className = 'rapid-feedback ok';
          feedback.textContent = '✅ Correct. This is ' + correct + '.';
        } else {
          feedback.className = 'rapid-feedback no';
          feedback.textContent = '❌ Not quite. The right answer is: ' + correct.toUpperCase() + '.';
        }
      });
    });
  });

  // ---------- Closing: Commitment print ----------
  document.getElementById('btnPrintCommit').addEventListener('click', () => {
    const t = document.getElementById('commitTry').value.trim() || '—';
    const n = document.getElementById('commitNever').value.trim() || '—';
    document.getElementById('cpTry').textContent = t;
    document.getElementById('cpNever').textContent = n;
    const area = document.getElementById('commitPrintArea').outerHTML;
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) { window.print(); return; }
    win.document.write('<!DOCTYPE html><html><head><title>My AI Commitment Card</title>');
    win.document.write('<style>body{font-family:Arial,sans-serif;padding:30px;color:#1f2d36;} .commit-print{border:2px solid #7ea0b3;border-radius:12px;padding:28px;max-width:700px;} h3{color:#1f4d60;margin-top:0;} p{font-size:16px;line-height:1.7;margin-bottom:14px;} </style>');
    win.document.write('</head><body>' + area + '<script>window.onload=function(){window.print();};<\/script></body></html>');
    win.document.close();
  });

  // ---------- Default: set up initial prompt ----------
  buildPrompt();
})();

// ===== Expanded content interactions & animations =====
(function () {
  'use strict';

  // --- Reveal-on-scroll animation ---
  const revealCards = Array.from(document.querySelectorAll('.reveal-card'));
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealCards.forEach(c => obs.observe(c));
  } else {
    revealCards.forEach(c => c.classList.add('visible'));
  }

  // --- Module 2: Rewrite safety check ---
  const btnRewrite = document.getElementById('btnRewriteCheck');
  if (btnRewrite) {
    btnRewrite.addEventListener('click', () => {
      const text = document.getElementById('rewriteInput').value.trim();
      const feedback = document.getElementById('rewriteFeedback');
      if (!text) {
        feedback.className = 'quiz-feedback show bad';
        feedback.textContent = 'Please type your safer version first.';
        return;
      }
      const risky = [
        { re: /\b[A-Z]\.\s*[A-Z]\./, label: 'a person name/initials' },
        { re: /Emp(?:loyee)?\s*(?:ID|No\.?)?\s*\d+/i, label: 'an employee ID' },
        { re: /Vendor\s+[A-Z]/i, label: 'a vendor name' },
        { re: /\b(?:PO|Order)\s*(?:No\.?\s*)?#?\d+/i, label: 'an order/PO number' },
        { re: /Rs\.?\s*[0-9,]+/i, label: 'a price' },
        { re: /\b9\d{9}\b|\b98[0-9xX]{5,}\b/, label: 'a mobile number' }
      ];
      const found = risky.filter(r => r.re.test(text)).map(r => r.label);
      if (found.length) {
        feedback.className = 'quiz-feedback show bad';
        feedback.textContent = '❌ Still present: ' + found.join(', ') + '. Please remove these and try again.';
      } else if (text.length < 30) {
        feedback.className = 'quiz-feedback show bad';
        feedback.textContent = '❌ Your rewrite is too short. Keep the work problem (delay at Receipt Gate 2) while removing sensitive details.';
      } else {
        feedback.className = 'quiz-feedback show good';
        feedback.textContent = '✅ Good rewrite. Names, IDs, vendor, PO number, price, and mobile number are gone, and the work problem is still clear.';
      }
    });
  }

  // --- Module 3: Prompt clinic check ---
  const btnClinic = document.getElementById('btnClinicCheck');
  if (btnClinic) {
    btnClinic.addEventListener('click', () => {
      const text = document.getElementById('clinicInput').value.trim();
      const feedback = document.getElementById('clinicFeedback');
      if (!text) {
        feedback.className = 'quiz-feedback show bad';
        feedback.textContent = 'Please type your improved prompt first.';
        return;
      }
      const t = text.toLowerCase();
      const hasWho = /(you are|act as|role:|as a )/.test(t);
      const hasWork = /(summari|list|create|write|compare|make|prepare|check|find)/.test(t);
      const hasFormat = /(table|bullet|point|checklist|line|paragraph|format)/.test(t);
      const hasCheck = /(do not|don't|verify|check|dummy|anonym|no new|if .*missing)/.test(t);
      const score = [hasWho, hasWork, hasFormat, hasCheck].filter(Boolean).length;
      const missing = [];
      if (!hasWho) missing.push('Who (a role)');
      if (!hasWork) missing.push('Work (clear task)');
      if (!hasFormat) missing.push('Format (table/bullets)');
      if (!hasCheck) missing.push('Check (safety/verification)');
      if (score === 4) {
        feedback.className = 'quiz-feedback show good';
        feedback.textContent = '✅ Excellent! Your prompt has all four parts: Who, Work, Format, and Check.';
      } else {
        feedback.className = 'quiz-feedback show bad';
        feedback.textContent = 'Your prompt has ' + score + ' of 4 parts. Add: ' + missing.join(', ') + '.';
      }
    });
  }

  // --- Presenter keyboard shortcuts (only when not typing) ---
  const order = ['home','m0','m1','m2','m3','m4','closing'];
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const current = order.find(id => document.getElementById('page-' + id) && document.getElementById('page-' + id).classList.contains('active'));
    if (!current) return;
    let idx = order.indexOf(current) + (e.key === 'ArrowRight' ? 1 : -1);
    if (idx < 0 || idx >= order.length) return;
    const target = document.querySelector('.nav-item[data-target="' + order[idx] + '"]');
    if (target) { target.click(); e.preventDefault(); }
  });

  // --- Reveal first visible cards immediately ---
  revealCards.forEach(c => {
    const r = c.getBoundingClientRect();
    if (r.top < window.innerHeight) c.classList.add('visible');
  });
})();
