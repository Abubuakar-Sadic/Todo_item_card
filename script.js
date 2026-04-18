'use strict';

/* STATE */
const state = {
  title:       'Complete The Stage Zero of The HNG Internship Assignment',
  description: 'Make sure to complete the stage zero of the HNG internship assignment and pass all the requirements listed in the assignment.Also have to provide Github pages and vercel or netlify links when submitting.',
  priority:    'High',
  status:      'In Progress',
  dueDate:     new Date('2026-04-24T18:00:00Z'),
  isDone:      false,
  isExpanded:  false,
  timerID:     null,
};

/* Snapshot saved when entering edit mode (for Cancel) */
let savedState = null;

/* ELEMENT REFS */
const card              = document.getElementById('todo-card');
const viewMode          = document.getElementById('view-mode');
const editForm          = document.getElementById('edit-form');

const titleEl           = document.querySelector('[data-testid="test-todo-title"]');
const descriptionEl     = document.querySelector('[data-testid="test-todo-description"]');
const priorityBadge     = document.getElementById('priority-badge');
const statusBadge       = document.getElementById('status-badge');
const priorityIndicator = document.getElementById('priority-indicator');
const overdueIndicator  = document.getElementById('overdue-indicator');
const dueDateDisplay    = document.getElementById('due-date-display');
const timeRemaining     = document.getElementById('time-remaining');

const toggle            = document.querySelector('[data-testid="test-todo-complete-toggle"]');
const statusControl     = document.getElementById('status-control');
const expandToggle      = document.getElementById('expand-toggle');
const expandLabel       = expandToggle.querySelector('.expand-label');
const collapsibleSection = document.getElementById('collapsible-section');

const editButton        = document.getElementById('edit-button');
const deleteButton      = document.getElementById('delete-button');
const saveButton        = document.getElementById('save-button');
const cancelButton      = document.getElementById('cancel-button');

const editTitleInput    = document.getElementById('edit-title-input');
const editDescInput     = document.getElementById('edit-description-input');
const editPrioritySelect = document.getElementById('edit-priority-select');
const editDueDateInput  = document.getElementById('edit-due-date-input');

/* HELPERS */
const COLLAPSE_THRESHOLD = 180; // chars

function formatDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function toInputDateValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTimeLabel(due) {
  const diff  = due - Date.now();
  const abs   = Math.abs(diff);
  const mins  = Math.floor(abs / 60_000);
  const hours = Math.floor(abs / 3_600_000);
  const days  = Math.floor(abs / 86_400_000);

  if (abs < 60_000)  return { text: 'Due now!',               cls: 'soon',    overdue: false };
  if (diff > 0) {
    if (days >= 2)   return { text: `Due in ${days} days`,    cls: '',        overdue: false };
    if (hours >= 24) return { text: 'Due tomorrow',            cls: 'soon',    overdue: false };
    if (hours >= 1)  return { text: `Due in ${hours} hour${hours > 1 ? 's' : ''}`, cls: 'soon', overdue: false };
                     return { text: `Due in ${mins} minute${mins !== 1 ? 's' : ''}`, cls: 'soon', overdue: false };
  } else {
    if (days >= 2)   return { text: `Overdue by ${days} days`,  cls: 'overdue', overdue: true };
    if (hours >= 1)  return { text: `Overdue by ${hours} hour${hours > 1 ? 's' : ''}`, cls: 'overdue', overdue: true };
                     return { text: `Overdue by ${mins} minute${mins !== 1 ? 's' : ''}`, cls: 'overdue', overdue: true };
  }
}

/* RENDER — keep DOM in sync with state */
function render() {
  const { title, description, priority, status, dueDate, isDone, isExpanded } = state;

  /* Title */
  titleEl.textContent = title;

  /* Description */
  descriptionEl.textContent = description;

  /* Priority badge */
  const pClass = priority.toLowerCase();
  const pEmoji = { high: '🔴', medium: '🟡', low: '🟢' }[pClass];
  priorityBadge.textContent = `${pEmoji}\u00A0${priority}`;
  priorityBadge.className   = `badge badge-priority ${pClass}`;
  priorityBadge.setAttribute('aria-label', `Priority: ${priority}`);

  /* Priority indicator bar */
  card.className = `priority-${pClass}`;

  /* Status badge */
  const sClass = status === 'In Progress' ? 'in-progress' : status.toLowerCase();
  const sDot   = '<span class="status-dot" aria-hidden="true"></span>';
  statusBadge.innerHTML = `${sDot} ${status}`;
  statusBadge.className = `badge badge-status ${sClass}`;
  statusBadge.setAttribute('aria-label', `Status: ${status}`);

  /* Status control */
  statusControl.value = status;

  /* Checkbox */
  toggle.checked = isDone;

  /* Done state */
  card.classList.toggle('card-done', isDone);

  /* Due date display */
  const dateStr = formatDate(dueDate);
  dueDateDisplay.textContent = `Due ${dateStr}`;
  dueDateDisplay.setAttribute('datetime', dueDate.toISOString());
  dueDateDisplay.setAttribute('aria-label', `Due date: ${dateStr}`);

  /* Time remaining */
  renderTimeRemaining();

  /* Expand/collapse */
  const needsToggle = description.length > COLLAPSE_THRESHOLD;
  expandToggle.style.display = needsToggle ? 'inline-flex' : 'none';

  if (needsToggle) {
    collapsibleSection.classList.toggle('collapsed', !isExpanded);
    collapsibleSection.classList.toggle('expanded', isExpanded);
    expandToggle.setAttribute('aria-expanded', String(isExpanded));
    expandLabel.textContent = isExpanded ? 'Show less' : 'Show more';
  } else {
    collapsibleSection.classList.remove('collapsed');
    collapsibleSection.classList.add('expanded');
  }
}

function renderTimeRemaining() {
  if (state.isDone) {
    timeRemaining.textContent = 'Completed ✓';
    timeRemaining.className   = 'done-state';
    timeRemaining.setAttribute('aria-label', 'Task completed');
    overdueIndicator.classList.add('hidden');
    card.classList.remove('card-overdue');
    return;
  }

  const { text, cls, overdue } = getTimeLabel(state.dueDate);
  timeRemaining.textContent = text;
  timeRemaining.className   = cls;
  timeRemaining.setAttribute('aria-label', 'Time remaining: ' + text);
  timeRemaining.setAttribute('datetime', state.dueDate.toISOString());

  overdueIndicator.classList.toggle('hidden', !overdue);
  card.classList.toggle('card-overdue', overdue);
}

/* STATUS SYNC HELPER */
function applyStatus(newStatus) {
  state.status = newStatus;
  state.isDone = newStatus === 'Done';
  render();
}

/* EXPAND / COLLAPSE */
function handleExpandToggle() {
  state.isExpanded = !state.isExpanded;
  render();
}

/* EDIT MODE */
function openEditMode() {
  /* Save snapshot for Cancel */
  savedState = {
    title:       state.title,
    description: state.description,
    priority:    state.priority,
    dueDate:     new Date(state.dueDate),
  };

  /* Pre-fill form */
  editTitleInput.value         = state.title;
  editDescInput.value          = state.description;
  editPrioritySelect.value     = state.priority;
  editDueDateInput.value       = toInputDateValue(state.dueDate);

  /* Show edit form, hide view */
  viewMode.classList.add('hidden');
  editForm.classList.remove('hidden');

  /* Focus first field */
  editTitleInput.focus();
}

function closeEditMode(restoreSnapshot) {
  if (restoreSnapshot && savedState) {
    state.title       = savedState.title;
    state.description = savedState.description;
    state.priority    = savedState.priority;
    state.dueDate     = savedState.dueDate;
  }

  editForm.classList.add('hidden');
  viewMode.classList.remove('hidden');
  render();

  /* Return focus to edit button */
  editButton.focus();
}

function handleSave() {
  const newTitle = editTitleInput.value.trim();
  if (!newTitle) {
    editTitleInput.focus();
    editTitleInput.setAttribute('aria-invalid', 'true');
    return;
  }
  editTitleInput.removeAttribute('aria-invalid');

  const rawDate = editDueDateInput.value;
  if (rawDate) {
    const parsed = new Date(rawDate + 'T12:00:00');
    if (!isNaN(parsed)) state.dueDate = parsed;
  }

  state.title       = newTitle;
  state.description = editDescInput.value.trim() || state.description;
  state.priority    = editPrioritySelect.value;

  closeEditMode(false);

  /* Restart timer with potentially new date */
  startTimer();
}

function handleCancel() {
  closeEditMode(true);
}

/* KEYBOARD TRAP (edit form) Keeps Tab inside the form fields + Save/Cancel*/
function trapFocus(e) {
  if (e.key !== 'Tab') return;

  const focusable = [...editForm.querySelectorAll(
    'input, textarea, select, button, [tabindex]:not([tabindex="-1"])'
  )].filter(el => !el.disabled);

  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault(); last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault(); first.focus();
  }
}

/* DELETE */
function handleDelete() {
  console.log('delete clicked');
  if (confirm('Delete this task?')) {
    card.style.opacity   = '0';
    card.style.transform = 'scale(0.96)';
    setTimeout(() => card.remove(), 300);
  }
}

/* TIMER */
function startTimer() {
  if (state.timerID) clearInterval(state.timerID);
  if (!state.isDone) {
    state.timerID = setInterval(renderTimeRemaining, 30_000);
  }
}

/* EVENT LISTENERS */
toggle.addEventListener('change', () => {
  applyStatus(toggle.checked ? 'Done' : 'Pending');
});

statusControl.addEventListener('change', () => {
  applyStatus(statusControl.value);
});

expandToggle.addEventListener('click', handleExpandToggle);

editButton.addEventListener('click', openEditMode);
saveButton.addEventListener('click', handleSave);
cancelButton.addEventListener('click', handleCancel);
deleteButton.addEventListener('click', handleDelete);

editForm.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') handleCancel();
  trapFocus(e);
});

/* INIT */
function init() {
  render();
  startTimer();
}

document.addEventListener('DOMContentLoaded', init);
