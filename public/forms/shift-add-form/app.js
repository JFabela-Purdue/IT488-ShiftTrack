'use strict';

const STORAGE_KEY = 'shifttrack.shifts.v1';
const form = document.querySelector('#shift-form');
const startDate = document.querySelector('#start-date');
const startTime = document.querySelector('#start-time');
const endDate = document.querySelector('#end-date');
const endTime = document.querySelector('#end-time');
const description = document.querySelector('#description');
const message = document.querySelector('#message');
const dateError = document.querySelector('#date-error');
const duration = document.querySelector('#duration');
const overnight = document.querySelector('#overnight');

function showMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle('error', error);
  message.hidden = false;
}

function durationText(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} hour${hours === 1 ? '' : 's'}` : '',
    rest ? `${rest} minute${rest === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 minutes';
}

function validateRange() {
  endTime.setCustomValidity('');
  endTime.removeAttribute('aria-invalid');
  dateError.hidden = true;
  overnight.hidden = true;
  duration.textContent = 'Enter dates and times';
  if (![startDate, startTime, endDate, endTime].every(input => input.value)) return null;
  const start = new Date(`${startDate.value}T${startTime.value}`);
  const end = new Date(`${endDate.value}T${endTime.value}`);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
    const text = 'End date and time must be later than start date and time. For an overnight shift, choose the following end date.';
    endTime.setCustomValidity(text);
    endTime.setAttribute('aria-invalid', 'true');
    dateError.textContent = text;
    dateError.hidden = false;
    return null;
  }
  const minutes = Math.round((end - start) / 60000);
  duration.textContent = durationText(minutes);
  overnight.hidden = endDate.value <= startDate.value;
  return { start, end, minutes };
}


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

function renderShifts(shifts) {
  const list = document.querySelector('#shift-list');
  list.replaceChildren();
  document.querySelector('#empty').hidden = shifts.length > 0;
  document.querySelector('#count').textContent = `${shifts.length} shift${shifts.length === 1 ? '' : 's'}`;
  const format = new Intl.DateTimeFormat(undefined, { dateStyle:'medium', timeStyle:'short' });
  [...shifts].sort((a,b) => Date.parse(a.start) - Date.parse(b.start)).forEach(shift => {
    const item = document.createElement('li');
    const heading = document.createElement('p');
    heading.className = 'shift-heading';
    // textContent prevents descriptions being interpreted as executable HTML.
    heading.textContent = shift.description || 'Work shift';
    const details = document.createElement('p');
    details.className = 'shift-details';
    const start = new Date(shift.start), end = new Date(shift.end);
    details.textContent = `${format.format(start)} → ${format.format(end)} · ${durationText(Math.round((end-start)/60000))}`;
    item.append(heading, details);
    list.append(item);
  });
}

form.addEventListener('input', () => {
  message.hidden = true;
  validateRange();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const range = validateRange();
  if (!form.reportValidity() || !range) return;
  const shift = {
    id: globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    start: range.start.toISOString(),
    end: range.end.toISOString(),
    description: description.value.trim()
  };
  try {
    const shifts = readShifts();
    shifts.push(shift);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
    renderShifts(shifts);
    form.reset();
    validateRange();
    showMessage('Shift saved successfully. You can find it in Saved shifts below.');
  } catch (error) {
    showMessage('Your shift was not saved. Browser storage may be unavailable, full, or contain unreadable shift data. Your entries are still in the form.', true);
  }
});

document.querySelector('#cancel').addEventListener('click', () => {
  form.reset();
  validateRange();
  showMessage('Entry cancelled. No shift was saved.');
  startDate.focus();
});

try { renderShifts(readShifts()); }
catch (error) { showMessage('Saved shifts could not be loaded. Browser storage is unavailable or the saved data is unreadable.', true); }
