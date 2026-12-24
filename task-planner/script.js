const form = document.getElementById('form');
const input = document.getElementById('input');
const list = document.getElementById('list');

let tasks = load();       // all tasks
let filter = 'all';       // which tasks to show
let editingId = null;     // task being edited

// Show today's date
document.getElementById('date').textContent = new Date().toDateString();

// Read saved tasks from the browser
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('tasks'));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// Save tasks in the browser, then redraw
function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  render();
}

// Make one button
function makeButton(label, color, onClick) {
  const button = document.createElement('button');
  button.textContent = label;
  button.className = 'btn btn-sm btn-' + color;
  button.onclick = onClick;
  return button;
}

// Draw the list on the screen
function render() {
  list.innerHTML = '';
  const left = tasks.filter(task => !task.completed).length;
  document.getElementById('count').textContent =
    'Total: ' + tasks.length + ' | Pending: ' + left;

  const shown = tasks.filter(task =>
    filter === 'all' || (filter === 'completed') === task.completed);

  shown.forEach(task => {
    const item = document.createElement('li');
    item.className = 'list-group-item d-flex align-items-center gap-2';

    if (task.id === editingId) {
      const box = document.createElement('input');
      box.className = 'form-control';
      box.value = task.title;

      const saveEdit = () => {
        if (!box.value.trim()) return alert('Task cannot be empty');
        task.title = box.value.trim();
        editingId = null;
        save();
      };
      box.onkeydown = event => { if (event.key === 'Enter') saveEdit(); };

      item.append(box,
        makeButton('Save', 'success', saveEdit),
        makeButton('Cancel', 'secondary', () => { editingId = null; render(); }));
    } else {
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = task.completed;
      check.onchange = () => { task.completed = check.checked; save(); };

      const text = document.createElement('span');
      text.textContent = task.title;
      text.className = task.completed ? 'task-text done' : 'task-text';

      item.append(check, text,
        makeButton('Edit', 'warning', () => { editingId = task.id; render(); }),
        makeButton('Delete', 'danger', () => {
          tasks = tasks.filter(t => t.id !== task.id);
          save();
        }));
    }
    list.append(item);
  });
}

// Add a new task
form.onsubmit = event => {
  event.preventDefault();               // stop page reload
  const title = input.value.trim();
  if (!title) return alert('Please enter a task');
  tasks.push({ id: Date.now(), title: title, completed: false });
  input.value = '';
  save();
};

// Filter buttons
document.querySelectorAll('.filter').forEach(button => {
  button.onclick = () => {
    document.querySelector('.filter.active').classList.remove('active');
    button.classList.add('active');
    filter = button.dataset.filter;
    render();
  };
});

render();
