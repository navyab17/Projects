  let current = '0';
  let operator = null;
  let operand1 = null;
  let justCalc = false;
  let history = [];

  function updateDisplay(val) {
    const disp = document.getElementById('mainDisplay');
    let str = String(val);
    if (str.length > 10) str = parseFloat(parseFloat(val).toPrecision(9)).toString();
    disp.innerHTML = str + '<span class="cursor"></span>';
    disp.className = 'main-display' + (str.length > 9 ? ' small' : '');
  }

  function inputNum(n) {
    if (justCalc) { current = n; justCalc = false; }
    else { current = current === '0' ? n : current + n; }
    if (current.length > 12) return;
    updateDisplay(current);
  }

  function inputDot() {
    if (justCalc) { current = '0.'; justCalc = false; }
    else if (!current.includes('.')) current += '.';
    updateDisplay(current);
  }

  function inputOp(op) {
    const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    if (operator && !justCalc) {
      const result = compute(parseFloat(operand1), parseFloat(current), operator);
      operand1 = result;
      current = String(result);
      updateDisplay(current);
    } else {
      operand1 = current;
    }
    operator = op;
    justCalc = true;
    document.getElementById('historyDisplay').textContent = formatNum(operand1) + ' ' + opSymbols[op];
  }

  function compute(a, b, op) {
    switch(op) {
      case '+': return roundResult(a + b);
      case '-': return roundResult(a - b);
      case '*': return roundResult(a * b);
      case '/': return b === 0 ? 'Error' : roundResult(a / b);
    }
  }

  function roundResult(n) {
    return parseFloat(n.toPrecision(12));
  }

  function formatNum(n) {
    if (String(n).length > 8) return parseFloat(parseFloat(n).toPrecision(6));
    return n;
  }

  function calculate() {
    if (!operator || operand1 === null) return;
    const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    const a = parseFloat(operand1);
    const b = parseFloat(current);
    const result = compute(a, b, operator);
    const expr = `${formatNum(a)} ${opSymbols[operator]} ${formatNum(b)}`;
    document.getElementById('historyDisplay').textContent = expr + ' =';
    addHistory(expr, result);
    current = String(result);
    updateDisplay(current);
    operator = null;
    operand1 = null;
    justCalc = true;
  }

  function clearAll() {
    current = '0';
    operator = null;
    operand1 = null;
    justCalc = false;
    document.getElementById('historyDisplay').textContent = '';
    updateDisplay('0');
  }

  function toggleSign() {
    current = String(parseFloat(current) * -1);
    updateDisplay(current);
  }

  function percentage() {
    current = String(parseFloat(current) / 100);
    updateDisplay(current);
  }

  function addHistory(expr, result) {
    history.unshift({ expr, result });
    if (history.length > 10) history.pop();
    renderHistory();
  }

  function renderHistory() {
    const list = document.getElementById('histList');
    if (history.length === 0) { list.innerHTML = '<div class="no-history">No calculations yet</div>'; return; }
    list.innerHTML = history.map(h => `
      <div class="hist-item" onclick="recallHistory('${h.result}')">
        <span>${h.expr}</span>
        <span class="result">= ${formatNum(h.result)}</span>
      </div>
    `).join('');
  }

  function recallHistory(val) {
    current = String(val);
    justCalc = false;
    updateDisplay(current);
  }

  // Keyboard support
  document.addEventListener('keydown', e => {
    const key = e.key;
    if (key >= '0' && key <= '9') inputNum(key);
    else if (key === '.') inputDot();
    else if (key === '+') inputOp('+');
    else if (key === '-') inputOp('-');
    else if (key === '*') inputOp('*');
    else if (key === '/') { e.preventDefault(); inputOp('/'); }
    else if (key === 'Enter' || key === '=') calculate();
    else if (key === 'Escape') clearAll();
    else if (key === 'Backspace') {
      if (current.length > 1) current = current.slice(0,-1);
      else current = '0';
      updateDisplay(current);
    }
  });

  updateDisplay('0');