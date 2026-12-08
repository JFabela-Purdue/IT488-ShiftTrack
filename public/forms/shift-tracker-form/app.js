'use strict';

// This is the same key the Add Work Shift form saves to,
// so this page shows every shift that form has created.
const STORAGE_KEY = 'shifttrack.shifts.v1';

// Tracking statuses a shift can have.
// Shifts saved by the Add Work Shift form have no status yet,
// so they are treated as "scheduled".
const STATUS_LABELS = {
  'scheduled': 'Scheduled',
  'completed': 'Completed',
  'missed': 'Missed',
  'cancelled': 'Cancelled'
};

// Get the elements we need from the page.
const filterForm = document.querySelector('#filter-form');
const whenFilter = document.querySelector('#when');
const statusFilter = document.querySelector('#status-filter');
const fromDate = document.querySelector('#from-date');
const toDate = document.querySelector('#to-date');
const dateError = document.querySelector('#date-error');
const message = document.querySelector('#message');
const list = document.querySelector('#shift-list');
const emptyMessage = document.querySelector('#empty');
const noMatchesMessage = document.querySelector('#no-matches');
const count = document.querySelector('#count');
const totalTime = document.querySelector('#total-time');
const completedTime = document.querySelector('#completed-time');
const upcomingCount = document.querySelector('#upcoming-count');
const reviewCount = document.querySelector('#review-count');

// ---------- Helper functions ----------

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
  message.hidden = false;
}

// Same as the Add Work Shift form: 90 -> "1 hour 30 minutes"
function durationText(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} hour${hours === 1 ? '' : 's'}` : '',
    rest ? `${rest} minute${rest === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 minutes';
}

// Length of a shift in minutes.
function shiftMinutes(shift) {
  return Math.round((Date.parse(shift.end) - Date.parse(shift.start)) / 60000);
}

// Turns a date into "YYYY-MM-DD" in local time so it can be
// compared with the values from the date inputs.
function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Returns the shift's status, or "scheduled" if it does not have one yet.
function getStatus(shift) {
  if (STATUS_LABELS[shift.status]) {
    return shift.status;
  }
  return 'scheduled';
}

// A shift needs review if it has ended but is still marked as scheduled.
function needsReview(shift, now) {
  return getStatus(shift) === 'scheduled' && Date.parse(shift.end) < now;
}

// Checks that "From date" is not after "To date".
function validateDates() {
  toDate.removeAttribute('aria-invalid');
  dateError.hidden = true;

  if (fromDate.value && toDate.value && fromDate.value > toDate.value) {
    dateError.textContent = 'To date must be the same as or later than From date.';
    dateError.hidden = false;
    toDate.setAttribute('aria-invalid', 'true');
    return false;
  }
  return true;
}

// ---------- localStorage functions ----------

// Reads shifts using the same checks as the Add Work Shift form.
function readShifts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  const shifts = JSON.parse(raw);
  if (!Array.isArray(shifts) || !shifts.every(shift =>
    shift && typeof shift.id === 'string' && typeof shift.description === 'string' &&
    Number.isFinite(Date.parse(shift.start)) && Number.isFinite(Date.parse(shift.end)) &&
    Date.parse(shift.end) > Date.parse(shift.start))) {
    throw new Error('Invalid saved shift data');
  }
  return shifts;
}

// Saves the whole list of shifts back to localStorage.
// Every shift keeps its id, start, end and description, so the
// Add Work Shift form can still read the list.
function saveShifts(shifts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
}

// ---------- Filtering ----------

function getFilteredShifts(shifts) {
  const now = Date.now();

  return shifts.filter(shift => {
    const ended = Date.parse(shift.end) < now;
    const startDay = toDateInputValue(new Date(shift.start));

    if (whenFilter.value === 'upcoming' && ended) return false;
    if (whenFilter.value === 'past' && !ended) return false;
    if (statusFilter.value !== 'all' && getStatus(shift) !== statusFilter.value) return false;
    if (fromDate.value && startDay < fromDate.value) return false;
    if (toDate.value && startDay > toDate.value) return false;
    return true;
  });
}

// ---------- Showing the summary and list ----------

function renderSummary(shifts) {
  const now = Date.now();
  let scheduledMinutes = 0;
  let completedMinutes = 0;
  let upcoming = 0;
  let review = 0;

  shifts.forEach(shift => {
    const status = getStatus(shift);
    if (status !== 'cancelled') scheduledMinutes += shiftMinutes(shift);
    if (status === 'completed') completedMinutes += shiftMinutes(shift);
    if (Date.parse(shift.end) >= now && status !== 'cancelled') upcoming++;
    if (needsReview(shift, now)) review++;
  });

  totalTime.textContent = durationText(scheduledMinutes);
  completedTime.textContent = durationText(completedMinutes);
  upcomingCount.textContent = upcoming;
  reviewCount.textContent = review;
}

function renderShifts(allShifts) {
  const now = Date.now();
  const shifts = getFilteredShifts(allShifts);

  list.replaceChildren();
  count.textContent = `${shifts.length} of ${allShifts.length} shift${allShifts.length === 1 ? '' : 's'}`;
  renderSummary(shifts);

  // Different empty messages for "no shifts at all" and "no matches"
  emptyMessage.hidden = allShifts.length > 0;
  noMatchesMessage.hidden = allShifts.length === 0 || shifts.length > 0;

  // Soonest first, but newest first when looking at past shifts
  const sorted = [...shifts].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  if (whenFilter.value === 'past') sorted.reverse();

  const format = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

  sorted.forEach(shift => {
    const status = getStatus(shift);
    const item = document.createElement('li');

    // Left side: description, badge and times
    const info = document.createElement('div');
    info.className = 'shift-info';

    const heading = document.createElement('p');
    heading.className = 'shift-heading';
    const title = document.createElement('span');
    // textContent prevents descriptions being interpreted as executable HTML.
    title.textContent = shift.description || 'Work shift';
    if (status === 'cancelled') title.className = 'cancelled-title';
    const badge = document.createElement('span');
    badge.className = `badge ${status}`;
    badge.textContent = STATUS_LABELS[status];
    heading.append(title, badge);

    const details = document.createElement('p');
    details.className = 'shift-details';
    details.textContent = `${format.format(new Date(shift.start))} → ${format.format(new Date(shift.end))} · ${durationText(shiftMinutes(shift))}`;

    info.append(heading, details);

    if (needsReview(shift, now)) {
      const note = document.createElement('p');
      note.className = 'review-note';
      note.textContent = 'This shift has ended. Mark it as completed or missed.';
      info.append(note);
    }

    // Right side: status dropdown and delete button
    const actions = document.createElement('div');
    actions.className = 'shift-actions';

    const label = document.createElement('label');
    label.className = 'visually-hidden';
    label.htmlFor = `status-${shift.id}`;
    label.textContent = `Status for ${shift.description || 'Work shift'} on ${format.format(new Date(shift.start))}`;

    const select = document.createElement('select');
    select.id = `status-${shift.id}`;
    for (const value in STATUS_LABELS) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = STATUS_LABELS[value];
      select.append(option);
    }
    select.value = status;
    select.addEventListener('change', () => updateStatus(shift.id, select.value));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete ${shift.description || 'Work shift'} on ${format.format(new Date(shift.start))}`);
    deleteButton.addEventListener('click', () => deleteShift(shift.id));

    actions.append(label, select, deleteButton);
    item.append(info, actions);
    list.append(item);
  });
}

// Loads the shifts and redraws the page.
function refresh() {
  try {
    renderShifts(readShifts());
  } catch (error) {
    list.replaceChildren();
    showMessage('Saved shifts could not be loaded. Browser storage is unavailable or the saved data is unreadable.', true);
  }
}

// ---------- Updating and deleting shifts ----------

function updateStatus(id, newStatus) {
  try {
    const shifts = readShifts();
    const shift = shifts.find(s => s.id === id);
    if (!shift) return;
    shift.status = newStatus;
    saveShifts(shifts);
    renderShifts(shifts);
    showMessage(`"${shift.description || 'Work shift'}" marked as ${STATUS_LABELS[newStatus]}.`);
  } catch (error) {
    showMessage('The status was not saved. Browser storage may be unavailable or full.', true);
  }
}

function deleteShift(id) {
  if (!confirm('Delete this shift? This cannot be undone.')) return;
  try {
    const shifts = readShifts().filter(s => s.id !== id);
    saveShifts(shifts);
    renderShifts(shifts);
    showMessage('Shift deleted.');
  } catch (error) {
    showMessage('The shift was not deleted. Browser storage may be unavailable.', true);
  }
}

// ---------- Form events ----------

// Update the list whenever a filter changes
filterForm.addEventListener('input', () => {
  message.hidden = true;
  if (validateDates()) refresh();
});

// Stop the Enter key from reloading the page
filterForm.addEventListener('submit', event => {
  event.preventDefault();
});

document.querySelector('#clear').addEventListener('click', () => {
  filterForm.reset();
  validateDates();
  refresh();
  showMessage('Filters cleared. Showing all shifts.');
  whenFilter.focus();
});

// If a shift is added in another tab (for example on the
// Add Work Shift form), update this page automatically.
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) refresh();
});

// ---------- Show shifts when the page opens ----------

refresh();
