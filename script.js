(() => {
    const STORAGE_KEY = 'todos-v1';
    const THEME_KEY = 'theme-preference';
    let todos = [];

    const form = document.getElementById('todoForm');
    const input = document.getElementById('todoInput');
    const list = document.getElementById('todoList');
    const counter = document.getElementById('counter');
    const clearBtn = document.getElementById('clearCompleted');
    const themeToggle = document.getElementById('themeToggle');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let currentFilter = 'all';

    const uid = () =>
      (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random().toString(16).slice(2);

    function load() {
      try {
        const data = localStorage.getItem(STORAGE_KEY);
        todos = data ? JSON.parse(data) : [];
      } catch {
        todos = [];
      }
    }

    function save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }

    function getThemePreference() {
      return localStorage.getItem(THEME_KEY) || 'auto';
    }

    function setThemePreference(theme) {
      localStorage.setItem(THEME_KEY, theme);
    }

    function applyTheme() {
      const preference = getThemePreference();
      const isDark = preference === 'dark' || 
        (preference === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      themeToggle.textContent = isDark ? '☀️' : '🌙';
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    function toggleTheme() {
      const current = getThemePreference();
      let next;
      
      if (current === 'auto') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        next = isDark ? 'light' : 'dark';
      } else {
        next = current === 'dark' ? 'light' : 'dark';
      }
      
      setThemePreference(next);
      applyTheme();
    }

    function updateCounter() {
      const total = todos.length;
      const remaining = todos.filter(t => !t.completed).length;
      const completed = total - remaining;
      counter.textContent = `${remaining}/${total} remaining`;
      clearBtn.disabled = completed === 0;
    }

    function getFilteredTodos() {
      switch (currentFilter) {
        case 'active':
          return todos.filter(t => !t.completed);
        case 'completed':
          return todos.filter(t => t.completed);
        default:
          return todos;
      }
    }

    function render() {
      list.innerHTML = '';
      const filteredTodos = getFilteredTodos();

      if (!todos.length) {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = 'No tasks yet — add one above.';
        list.appendChild(li);
        updateCounter();
        return;
      }

      if (!filteredTodos.length) {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = currentFilter === 'active' ? 'No active tasks!' : 
                        currentFilter === 'completed' ? 'No completed tasks!' : 
                        'No tasks match the current filter.';
        list.appendChild(li);
        updateCounter();
        return;
      }

      for (const t of filteredTodos) {
        const li = document.createElement('li');
        li.className = 'todo';
        li.dataset.id = t.id;
        if (t.completed) li.classList.add('completed');

        const label = document.createElement('label');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'toggle';
        checkbox.checked = t.completed;
        checkbox.setAttribute(
          'aria-label',
          t.completed ? `Mark "${t.text}" as not completed` : `Mark "${t.text}" as completed`
        );

        const span = document.createElement('span');
        span.className = 'text';
        span.textContent = t.text;

        label.appendChild(checkbox);
        label.appendChild(span);

        const del = document.createElement('button');
        del.className = 'delete';
        del.setAttribute('aria-label', `Delete "${t.text}"`);
        del.title = 'Delete task';
        del.textContent = '✕';

        li.appendChild(label);
        li.appendChild(del);

        list.appendChild(li);
      }

      updateCounter();
    }

    function addTodo(text) {
      const todo = { id: uid(), text, completed: false };
      todos.push(todo);
      save();
      render();
    }

    function toggleTodo(id, completed) {
      const t = todos.find(item => item.id === id);
      if (t) {
        t.completed = completed;
        save();
        render();
      }
    }

    function deleteTodo(id) {
      todos = todos.filter(t => t.id !== id);
      save();
      render();
    }

    function clearCompleted() {
      todos = todos.filter(t => !t.completed);
      save();
      render();
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      addTodo(text);
      input.value = '';
      input.focus();
    });

    list.addEventListener('change', e => {
      if (e.target.classList.contains('toggle')) {
        const li = e.target.closest('li.todo');
        if (!li) return;
        toggleTodo(li.dataset.id, e.target.checked);
      }
    });

    list.addEventListener('click', e => {
      if (e.target.classList.contains('delete')) {
        const li = e.target.closest('li.todo');
        if (!li) return;
        deleteTodo(li.dataset.id);
      }
    });

    function setFilter(filter) {
      currentFilter = filter;
      
      // Update button states
      filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
      });
      
      render();
    }

    clearBtn.addEventListener('click', clearCompleted);
    themeToggle.addEventListener('click', toggleTheme);

    // Add filter event listeners
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
      });
    });

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getThemePreference() === 'auto') {
        applyTheme();
      }
    });

    load();
    render();
    applyTheme();
  })();