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

// The id of the shift currently open in the edit form (null = none).
// Only one shift can be edited at a time.
let editingId = null;
// What the user has typed into the edit form so far, so their changes
// survive if the list is redrawn (for example after changing another
// shift's status). null = use the saved shift's values.
let editDraft = null;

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

// Turns a date into "HH:MM" in local time for a time input.
function toTimeInputValue(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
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
    // Keep the shift being edited on screen even if a filter would hide it.
    if (shift.id === editingId) return true;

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

  // If the shift being edited was deleted (for example in another tab), close the edit.
  if (editingId && !allShifts.some(shift => shift.id === editingId)) {
    editingId = null;
    editDraft = null;
  }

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

    // If this is the shift being edited, show the edit form instead.
    if (shift.id === editingId) {
      item.className = 'editing';
      item.append(buildEditForm(shift));
      list.append(item);
      return;
    }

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

    // Right side: status dropdown, edit button and delete button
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

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'secondary';
    editButton.textContent = 'Edit';
    editButton.dataset.editId = shift.id;
    editButton.setAttribute('aria-label', `Edit ${shift.description || 'Work shift'} on ${format.format(new Date(shift.start))}`);
    editButton.addEventListener('click', () => startEdit(shift.id));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete ${shift.description || 'Work shift'} on ${format.format(new Date(shift.start))}`);
    deleteButton.addEventListener('click', () => deleteShift(shift.id));

    actions.append(label, select, editButton, deleteButton);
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
    // Log the real error so it can be found in the browser console (F12).
    console.error('ShiftTrack: could not load shifts.', error);
    showMessage(`Saved shifts could not be loaded. Browser storage is unavailable or the saved data is unreadable. (Details: ${error.message})`, true);
  }
}

// ---------- Editing shifts ----------

// Builds the edit form shown in place of a shift in the list.
function buildEditForm(shift) {
  const start = new Date(shift.start);
  const end = new Date(shift.end);
  const values = editDraft || {
    startDate: toDateInputValue(start),
    startTime: toTimeInputValue(start),
    endDate: toDateInputValue(end),
    endTime: toTimeInputValue(end),
    description: shift.description
  };

  const form = document.createElement('form');
  form.className = 'edit-form';
  form.setAttribute('aria-label', `Edit ${shift.description || 'Work shift'}`);
  // Only fixed markup goes in innerHTML. The user's saved text is put in
  // with .value below, so it can never run as HTML.
  form.innerHTML = `
    <p class="edit-title">Edit shift</p>
    <div class="fields">
      <div><label for="edit-start-date">Start date</label><input id="edit-start-date" name="startDate" type="date" required></div>
      <div><label for="edit-start-time">Start time</label><input id="edit-start-time" name="startTime" type="time" required></div>
      <div><label for="edit-end-date">End date</label><input id="edit-end-date" name="endDate" type="date" required></div>
      <div><label for="edit-end-time">End time</label><input id="edit-end-time" name="endTime" type="time" aria-describedby="edit-error" required></div>
    </div>
    <p id="edit-error" class="error" aria-live="polite" hidden></p>
    <label for="edit-description">Description <span class="optional">(optional)</span></label>
    <textarea id="edit-description" name="description" rows="2" maxlength="500"></textarea>
    <p class="duration" aria-live="polite"><strong>Shift duration:</strong> <span class="edit-duration"></span></p>
    <div class="buttons">
      <button type="button" class="secondary edit-cancel">Cancel</button>
      <button type="submit" class="primary">Save changes</button>
    </div>`;

  form.elements.startDate.value = values.startDate;
  form.elements.startTime.value = values.startTime;
  form.elements.endDate.value = values.endDate;
  form.elements.endTime.value = values.endTime;
  form.elements.description.value = values.description;
  validateEditRange(form);

  // Remember what the user types and re-check the times as they go.
  form.addEventListener('input', () => {
    message.hidden = true;
    editDraft = {
      startDate: form.elements.startDate.value,
      startTime: form.elements.startTime.value,
      endDate: form.elements.endDate.value,
      endTime: form.elements.endTime.value,
      description: form.elements.description.value
    };
    validateEditRange(form);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const range = validateEditRange(form);
    if (!form.reportValidity() || !range) return;
    saveEdit(shift.id, range, form.elements.description.value.trim());
  });

  form.querySelector('.edit-cancel').addEventListener('click', () => cancelEdit(shift.id));

  // Escape closes the edit form without saving.
  form.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancelEdit(shift.id);
  });

  return form;
}

// Same rule as the Add Work Shift form: the end must be after the start.
// Returns { start, end } when valid, otherwise null.
function validateEditRange(form) {
  const { startDate, startTime, endDate, endTime } = form.elements;
  const error = form.querySelector('#edit-error');
  const durationOutput = form.querySelector('.edit-duration');

  endTime.setCustomValidity('');
  endTime.removeAttribute('aria-invalid');
  error.hidden = true;
  durationOutput.textContent = 'Enter dates and times';

  if (![startDate, startTime, endDate, endTime].every(input => input.value)) return null;

  const start = new Date(`${startDate.value}T${startTime.value}`);
  const end = new Date(`${endDate.value}T${endTime.value}`);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
    const text = 'End date and time must be later than start date and time. For an overnight shift, choose the following end date.';
    endTime.setCustomValidity(text);
    endTime.setAttribute('aria-invalid', 'true');
    error.textContent = text;
    error.hidden = false;
    return null;
  }

  durationOutput.textContent = durationText(Math.round((end - start) / 60000));
  return { start, end };
}

// Opens the edit form for one shift.
function startEdit(id) {
  editingId = id;
  editDraft = null;
  message.hidden = true;
  refresh();
  document.querySelector('#edit-start-date')?.focus();
}

// Closes the edit form without saving.
function cancelEdit(id) {
  editingId = null;
  editDraft = null;
  refresh();
  focusEditButton(id);
  showMessage('Edit cancelled. No changes were saved.');
}

// Saves the new times and description. The status is kept as it was.
function saveEdit(id, range, description) {
  try {
    const shifts = readShifts();
    const shift = shifts.find(s => s.id === id);
    if (!shift) {
      editingId = null;
      editDraft = null;
      renderShifts(shifts);
      showMessage('This shift no longer exists. It may have been deleted in another tab.', true);
      return;
    }
    shift.start = range.start.toISOString();
    shift.end = range.end.toISOString();
    shift.description = description;
    saveShifts(shifts);

    editingId = null;
    editDraft = null;
    renderShifts(shifts);
    focusEditButton(id);
    showMessage(`"${shift.description || 'Work shift'}" updated.`);
  } catch (error) {
    showMessage('Your changes were not saved. Browser storage may be unavailable or full. Your edits are still in the form.', true);
  }
}

// After closing the form, put keyboard focus back on that shift's Edit button.
function focusEditButton(id) {
  const button = [...list.querySelectorAll('button[data-edit-id]')].find(b => b.dataset.editId === id);
  if (button) button.focus();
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
// (Skipped while a shift is being edited so typed changes are not lost.)
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY && !editingId) refresh();
});

// FIX: the "storage" event above only fires for OTHER open tabs.
// When the user goes Tracker -> Add shift -> Back, the browser can
// restore this page from its back/forward cache without running the
// script again, so the list still shows the old shifts.
// "pageshow" fires every time the page is shown, including from that cache.
window.addEventListener('pageshow', event => {
  if (event.persisted && !editingId) refresh();
});

// Also re-read storage when the user switches back to this tab.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !editingId) refresh();
});

// ---------- Show shifts when the page opens ----------

refresh();
