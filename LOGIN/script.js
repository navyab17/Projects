function switchTab(tab) {
    document.getElementById('loginTab').classList.toggle('active', tab === 'login');
    document.getElementById('signupTab').classList.toggle('active', tab === 'signup');
    document.getElementById('loginForm').classList.toggle('active', tab === 'login');
    document.getElementById('signupForm').classList.toggle('active', tab === 'signup');
    document.getElementById('successScreen').classList.remove('show');
    document.getElementById('loginForm').style.display = '';
    document.getElementById('signupForm').style.display = '';
  }

  function togglePw(id, el) {
    const inp = document.getElementById(id);
    if (inp.type === 'password') { inp.type = 'text'; el.textContent = '🙈'; }
    else { inp.type = 'password'; el.textContent = '👁️'; }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function setFieldState(inputId, errId, okId, state, errMsg) {
    const inp = document.getElementById(inputId);
    const err = document.getElementById(errId);
    const ok = okId ? document.getElementById(okId) : null;
    inp.className = state;
    if (err) { err.textContent = errMsg || ''; err.classList.toggle('show', state === 'error'); }
    if (ok) ok.classList.toggle('show', state === 'success');
  }

  function validateEmail(inputId, errId, okId) {
    const val = document.getElementById(inputId).value;
    if (!val) { setFieldState(inputId, errId, okId, '', ''); return false; }
    if (isValidEmail(val)) { setFieldState(inputId, errId, okId, 'success', ''); return true; }
    setFieldState(inputId, errId, okId, 'error', 'Please enter a valid email address.'); return false;
  }

  function validateName() {
    const val = document.getElementById('signupName').value.trim();
    if (!val) return false;
    if (val.length >= 2) { setFieldState('signupName', 'signupNameErr', null, 'success', ''); return true; }
    setFieldState('signupName', 'signupNameErr', null, 'error', 'Name must be at least 2 characters.'); return false;
  }

  function checkStrength() {
    const pw = document.getElementById('signupPassword').value;
    const wrap = document.getElementById('strengthWrap');
    if (!pw) { wrap.classList.remove('show'); return; }
    wrap.classList.add('show');
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const levels = ['', 's-weak', 's-fair', 's-good', 's-strong'];
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    wrap.className = 'strength-wrap show ' + (levels[score] || 's-weak');
    document.getElementById('strengthLabel').textContent = labels[score] || 'Weak';
  }

  function validateConfirm() {
    const pw = document.getElementById('signupPassword').value;
    const conf = document.getElementById('signupConfirm').value;
    if (!conf) { setFieldState('signupConfirm', 'signupConfirmErr', 'signupConfirmOk', '', ''); return false; }
    if (pw === conf) { setFieldState('signupConfirm', 'signupConfirmErr', 'signupConfirmOk', 'success', ''); return true; }
    setFieldState('signupConfirm', 'signupConfirmErr', 'signupConfirmOk', 'error', "Passwords don't match."); return false;
  }

  function showSuccess(icon, title, msg) {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('successIcon').textContent = icon;
    document.getElementById('successTitle').textContent = title;
    document.getElementById('successMsg').textContent = msg;
    document.getElementById('successScreen').classList.add('show');
  }

  function resetForms() {
    document.getElementById('successScreen').classList.remove('show');
    document.getElementById('loginForm').style.display = '';
    document.getElementById('signupForm').style.display = '';
    switchTab('login');
  }

  function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const pw = document.getElementById('loginPassword').value;
    let valid = true;
    if (!isValidEmail(email)) { setFieldState('loginEmail', 'loginEmailErr', null, 'error', 'Please enter a valid email address.'); valid = false; } 
    else { setFieldState('loginEmail', 'loginEmailErr', null, 'success', ''); }
    if (pw.length < 6) { setFieldState('loginPassword', 'loginPassErr', null, 'error', 'Password must be at least 6 characters.'); valid = false; }
    else { setFieldState('loginPassword', 'loginPassErr', null, 'success', ''); }
    if (!valid) return;
    const btn = document.getElementById('loginBtn');
    btn.textContent = 'Signing in...';
    btn.classList.add('loading');
    setTimeout(() => {
      btn.textContent = 'Sign In →';
      btn.classList.remove('loading');
      showSuccess('🎉', 'Welcome back!', `Signed in as ${email}. Have a great session!`);
    }, 1500);
  }

  function handleSignup() {
    const name = document.getElementById('signupName').value.trim();
    const emailOk = validateEmail('signupEmail', 'signupEmailErr', 'signupEmailOk');
    const nameOk = validateName();
    const pw = document.getElementById('signupPassword').value;
    const confirmOk = validateConfirm();
    let valid = nameOk && emailOk && confirmOk;
    if (pw.length < 8) { setFieldState('signupPassword', 'signupPassErr', null, 'error', 'Password must be at least 8 characters.'); valid = false; }
    else { setFieldState('signupPassword', 'signupPassErr', null, 'success', ''); }
    if (!valid) return;
    const btn = document.getElementById('signupBtn');
    btn.textContent = 'Creating account...';
    btn.classList.add('loading');
    setTimeout(() => {
      btn.textContent = 'Create Account →';
      btn.classList.remove('loading');
      showSuccess('🚀', `Welcome, ${name}!`, 'Your account has been created successfully.');
    }, 1800);
  }

  function socialLogin(provider) {
    showSuccess('✅', `Signed in with ${provider}!`, 'Social authentication successful.');
  }

  function showForgot() {
    alert('💌 Password reset link sent!\n(Demo — no actual email is sent)');
  }