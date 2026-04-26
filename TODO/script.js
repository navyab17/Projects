let tasks = JSON.parse(localStorage.getItem('taskflow_tasks') || '[]');
  let filter = 'all';
  let nextId = tasks.length ? Math.max(...tasks.map(t=>t.id)) + 1 : 1;

  function save() {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
  }

  function formatTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }) + ' · ' + d.toLocaleDateString('en-IN', { day:'numeric', month:'short' });
  }

  function addTask() {
    const text = document.getElementById('taskInput').value.trim();
    if (!text) { document.getElementById('taskInput').focus(); return; }
    const priority = document.getElementById('prioritySelect').value;
    const category = document.getElementById('categorySelect').value;
    tasks.unshift({ id: nextId++, text, priority, category, done: false, createdAt: Date.now() });
    document.getElementById('taskInput').value = '';
    save();
    render();
  }

  function toggleDone(id) {
    const t = tasks.find(x => x.id === id);
    if (t) { t.done = !t.done; save(); render(); }
  }

  function deleteTask(id) {
    tasks = tasks.filter(x => x.id !== id);
    save();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter(t => !t.done);
    save();
    render();
  }

  function setFilter(f, el) {
    filter = f;
    document.querySelectorAll('.ftab').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    render();
  }

  function getFiltered() {
    return tasks.filter(t => {
      if (filter === 'all') return true;
      if (filter === 'pending') return !t.done;
      if (filter === 'done') return t.done;
      if (filter === 'high') return t.priority === 'high';
      return t.category === filter;
    });
  }

  function render() {
    const done = tasks.filter(t => t.done).length;
    document.getElementById('statTotal').textContent = tasks.length;
    document.getElementById('statDone').textContent = done;
    document.getElementById('statPending').textContent = tasks.length - done;

    const list = getFiltered();
    const container = document.getElementById('taskList');

    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state">
        <div class="empty-icon">${filter==='done' ? '🎉' : '📝'}</div>
        <h3>${filter==='done' ? 'Nothing completed yet!' : 'No tasks here!'}</h3>
        <p>${filter==='all' || filter==='pending' ? 'Add your first task above.' : 'Try a different filter.'}</p>
      </div>`;
      return;
    }

    container.innerHTML = list.map(t => `
      <div class="task-item ${t.done ? 'done' : ''}">
        <div class="task-check ${t.done ? 'checked' : ''}" onclick="toggleDone(${t.id})"></div>
        <div class="task-body">
          <div class="task-text">${escHtml(t.text)}</div>
          <div class="task-meta">
            <span class="priority-badge p-${t.priority}">${t.priority}</span>
            <span class="cat-badge">${t.category}</span>
            <span class="task-time">${formatTime(t.createdAt)}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="action-btn del-btn" onclick="deleteTask(${t.id})" title="Delete">🗑</button>
        </div>
      </div>
    `).join('');
  }

  function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  document.getElementById('taskInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });

  // Seed data if empty
  if (tasks.length === 0) {
    const seeds = [
      { id:1, text:'Complete frontend project portfolio', priority:'high', category:'Study', done:false, createdAt:Date.now()-86400000 },
      { id:2, text:'Buy groceries for the week', priority:'medium', category:'Shopping', done:true, createdAt:Date.now()-3600000 },
      { id:3, text:'Morning run – 30 mins', priority:'low', category:'Health', done:false, createdAt:Date.now()-7200000 },
    ];
    tasks = seeds;
    nextId = 4;
    save();
  }

  render();