/* calculator.js
 * Makes the existing .calculator markup functional (no HTML/CSS changes needed).
 * Features: + - × ÷ %, decimal, backspace, clear, operator chaining,
 * divide-by-zero handling, keyboard support, and a saved history panel.
 */
(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const calc = document.querySelector('.calculator');
    if (!calc) return;

    const displayBox = calc.querySelector('.display');
    const display = displayBox.querySelector('span');

    // Your CSS positions the number with left:390px, so long numbers run off the
    // display. Right-align it instead.
    display.style.left = 'auto';
    display.style.right = '24px';
    display.style.whiteSpace = 'nowrap';

    /* ---------- State ---------- */
    const MAX_DIGITS = 12;
    const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

    let current = '0';      // what is shown on the display
    let previous = null;    // left-hand operand
    let operator = null;    // '+', '-', '*', '/'
    let overwrite = false;  // next digit starts a new number
    let history = loadHistory();

    /* ---------- Helpers ---------- */
    function fmt(n) {
      if (!isFinite(n)) return 'Error';
      let s = String(parseFloat(n.toPrecision(12)));
      if (s.length > 13) s = Number(n).toExponential(5);
      return s;
    }

    function compute(a, b, op) {
      switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b === 0 ? NaN : a / b;
        default:  return b;
      }
    }

    function setError() {
      current = 'Error';
      previous = null;
      operator = null;
      overwrite = true;
    }

    function updateDisplay() {
      display.textContent = current;
      const len = current.length;
      const size = len <= 7 ? 70 : len <= 9 ? 56 : len <= 11 ? 46 : 38;
      display.style.fontSize = size + 'px';
      display.style.top = (-8 + (70 - size) / 2) + 'px';
    }

    /* ---------- Actions ---------- */
    function inputDigit(d) {
      if (overwrite || current === 'Error') {
        current = d;
        overwrite = false;
      } else if (current === '0') {
        current = d;
      } else if (current.replace(/[-.]/g, '').length < MAX_DIGITS) {
        current += d;
      }
      updateDisplay();
    }

    function inputDecimal() {
      if (overwrite || current === 'Error') {
        current = '0.';
        overwrite = false;
      } else if (!current.includes('.')) {
        current += '.';
      }
      updateDisplay();
    }

    function chooseOperator(op) {
      if (current === 'Error') return;
      if (operator && !overwrite) {
        // chain: 5 + 3 × ... evaluates 5 + 3 first
        const result = compute(previous, parseFloat(current), operator);
        if (Number.isNaN(result)) { setError(); updateDisplay(); return; }
        previous = result;
        current = fmt(result);
      } else {
        previous = parseFloat(current);
      }
      operator = op;
      overwrite = true;
      updateDisplay();
    }

    function equals() {
      if (!operator || current === 'Error') return;
      const a = previous;
      const b = parseFloat(current);
      const result = compute(a, b, operator);
      if (Number.isNaN(result)) {
        addHistory(`${fmt(a)} ${SYMBOLS[operator]} ${fmt(b)}`, 'Error');
        setError();
      } else {
        addHistory(`${fmt(a)} ${SYMBOLS[operator]} ${fmt(b)}`, fmt(result));
        current = fmt(result);
        previous = null;
        operator = null;
        overwrite = true;
      }
      updateDisplay();
    }

    function percent() {
      if (current === 'Error') return;
      current = fmt(parseFloat(current) / 100);
      overwrite = true;
      updateDisplay();
    }

    function backspace() {
      if (current === 'Error') return clearAll();
      if (overwrite) return; // don't edit a finished result
      current = current.slice(0, -1);
      if (current === '' || current === '-') current = '0';
      updateDisplay();
    }

    function clearAll() {
      current = '0';
      previous = null;
      operator = null;
      overwrite = false;
      updateDisplay();
    }

    /* ---------- History ---------- */
    function loadHistory() {
      try {
        const saved = JSON.parse(localStorage.getItem('calcHistory'));
        return Array.isArray(saved) ? saved : [];
      } catch (e) {
        return [];
      }
    }

    function saveHistory() {
      try { localStorage.setItem('calcHistory', JSON.stringify(history)); } catch (e) { /* ignore */ }
    }

    function addHistory(expr, result) {
      history.unshift({ expr, result });
      history = history.slice(0, 50);
      saveHistory();
      renderHistory();
    }

    const panel = document.createElement('div');
    Object.assign(panel.style, {
      display: 'none',
      position: 'absolute',
      top: '100px',
      left: '16px',
      width: '28rem',
      height: '420px',
      boxSizing: 'border-box',
      overflowY: 'auto',
      padding: '14px 18px',
      background: '#fff',
      border: '2px solid #000',
      borderRadius: '1.5rem',
      fontFamily: 'cursive',
      fontSize: '20px',
      zIndex: '20'
    });
    calc.appendChild(panel);

    function renderHistory() {
      panel.textContent = '';

      const title = document.createElement('div');
      title.textContent = 'History';
      Object.assign(title.style, { fontSize: '26px', fontWeight: 'bold', marginBottom: '8px' });
      panel.appendChild(title);

      if (history.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'No calculations yet';
        empty.style.color = '#777';
        panel.appendChild(empty);
        return;
      }

      history.forEach(item => {
        const row = document.createElement('div');
        row.title = 'Click to use this result';
        Object.assign(row.style, {
          padding: '6px 0',
          borderBottom: '1px solid #ddd',
          cursor: 'pointer'
        });

        const expr = document.createElement('div');
        expr.textContent = item.expr + ' =';
        expr.style.color = '#555';

        const res = document.createElement('div');
        res.textContent = item.result;
        res.style.fontWeight = 'bold';

        row.append(expr, res);
        row.addEventListener('click', () => {
          if (item.result === 'Error') return;
          current = item.result;
          previous = null;
          operator = null;
          overwrite = true;
          updateDisplay();
          panel.style.display = 'none';
        });
        panel.appendChild(row);
      });

      const clear = document.createElement('div');
      clear.textContent = 'Clear history';
      Object.assign(clear.style, {
        marginTop: '10px',
        color: '#c00',
        textDecoration: 'underline',
        cursor: 'pointer'
      });
      clear.addEventListener('click', () => {
        history = [];
        saveHistory();
        renderHistory();
      });
      panel.appendChild(clear);
    }

    function toggleHistory() {
      const open = panel.style.display === 'none';
      if (open) renderHistory();
      panel.style.display = open ? 'block' : 'none';
    }

    /* ---------- Button clicks (event delegation) ---------- */
    const DIGITS = {
      zero: '0', one: '1', two: '2', three: '3', four: '4',
      five: '5', six: '6', seven: '7', eight: '8', nine: '9'
    };
    const OPERATORS = { divide1: '/', mul: '*', sub: '-', Add: '+' };

    calc.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !calc.contains(btn)) return;

      for (const cls of btn.classList) {
        if (cls in DIGITS)    { inputDigit(DIGITS[cls]); break; }
        if (cls in OPERATORS) { chooseOperator(OPERATORS[cls]); break; }
        if (cls === 'decimal') { inputDecimal(); break; }
        if (cls === 'equal')   { equals(); break; }
        if (cls === 'per')     { percent(); break; }
        if (cls === 'erase')   { backspace(); break; }
        if (cls === 'clear')   { clearAll(); break; }
        if (cls === 'his')     { toggleHistory(); break; }
      }
      btn.blur(); // so pressing Enter later doesn't re-trigger this button
    });

    /* ---------- Keyboard support ---------- */
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key;
      if (/^[0-9]$/.test(k))              inputDigit(k);
      else if (k === '.')                 inputDecimal();
      else if ('+-*/'.includes(k))        { e.preventDefault(); chooseOperator(k); }
      else if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); }
      else if (k === 'Backspace')         backspace();
      else if (k === 'Escape' || k === 'Delete') clearAll();
      else if (k === '%')                 percent();
    });

    updateDisplay();
  });
})();