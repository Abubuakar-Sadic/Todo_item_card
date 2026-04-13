/*Config*/
const DUE_DATE = new Date('2026-04-24T18:00:00Z');
 
/*Element references*/
const card        = document.querySelector('[data-testid="test-todo-card"]');
const toggle      = document.querySelector('[data-testid="test-todo-complete-toggle"]');
const statusBadge = document.getElementById('status-badge');
const timeEl      = document.getElementById('time-remaining');
const editBtn     = document.querySelector('[data-testid="test-todo-edit-button"]');
const deleteBtn   = document.querySelector('[data-testid="test-todo-delete-button"]');
 
/*Time remaining*/
function getTimeLabel(due) {
  const diff  = due - Date.now();
  const abs   = Math.abs(diff);
  const mins  = Math.floor(abs / 60_000);
  const hours = Math.floor(abs / 3_600_000);
  const days  = Math.floor(abs / 86_400_000);
 
  if (abs < 60_000) return { text: 'Due now!', cls: 'soon' };
 
  if (diff > 0) {
    if (days >= 2)   return { text: `Due in ${days} days`,  cls: '' };
    if (hours >= 24) return { text: 'Due tomorrow',         cls: 'soon' };
    if (hours >= 1)  return { text: `Due in ${hours}h`,     cls: 'soon' };
                     return { text: `Due in ${mins} min`,   cls: 'soon' };
  } else {
    if (days >= 2)   return { text: `Overdue by ${days} days`, cls: 'overdue' };
    if (hours >= 1)  return { text: `Overdue by ${hours}h`,    cls: 'overdue' };
                     return { text: `Overdue by ${mins} min`,  cls: 'overdue' };
  }
}
 
function updateTime() {
  const { text, cls } = getTimeLabel(DUE_DATE);
  timeEl.textContent = text;
  timeEl.className   = cls;
  timeEl.setAttribute('aria-label', 'Time remaining: ' + text);
}
 
/*Checkbox toggle*/
function handleToggle() {
  const done = toggle.checked;
  card.classList.toggle('card-done', done);
 
  statusBadge.className = done ? 'done' : '';
  statusBadge.innerHTML = `<span class="status-dot" aria-hidden="true"></span> ${done ? 'Done' : 'In Progress'}`;
  statusBadge.setAttribute('aria-label', 'Status: ' + (done ? 'Done' : 'In Progress'));
}
 
/*Edit*/
function handleEdit() {
  console.log('edit clicked');
  alert('Edit mode — wire up your editor here!');
}
 
/*Delete*/
function handleDelete() {
  console.log('delete clicked');
  if (confirm('Delete this task?')) {
    card.style.opacity   = '0';
    card.style.transform = 'scale(0.96)';
    setTimeout(() => card.remove(), 300);
  }
}
 
/*Init*/
function init() {
  updateTime();
  setInterval(updateTime, 60_000);
 
  toggle.addEventListener('change', handleToggle);
  editBtn.addEventListener('click', handleEdit);
  deleteBtn.addEventListener('click', handleDelete);
}
 
document.addEventListener('DOMContentLoaded', init);
