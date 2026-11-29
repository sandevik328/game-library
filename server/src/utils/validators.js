import { GENRES, PLATFORMS, STATUSES } from '../constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function result(errors, value) {
  return { errors: Object.keys(errors).length > 0 ? errors : null, value };
}

function asString(input) {
  return typeof input === 'string' ? input.trim() : '';
}

function asNumber(input) {
  if (typeof input === 'number') return input;
  if (typeof input === 'string' && input.trim() !== '') return Number(input);
  return NaN;
}

export function validateRegister(body = {}) {
  const errors = {};
  const name = asString(body.name);
  const email = asString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2 || name.length > 30) {
    errors.name = 'Name must be between 2 and 30 characters';
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.password = 'Password is too long';
  } else if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number';
  }

  return result(errors, { name, email, password });
}

export function validateLogin(body = {}) {
  const errors = {};
  const email = asString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) errors.email = 'Email is required';
  if (!password) errors.password = 'Password is required';

  return result(errors, { email, password });
}

export function validateGame(body = {}) {
  const errors = {};
  const title = asString(body.title);
  const coverUrl = asString(body.coverUrl);
  const genre = asString(body.genre);
  const platform = asString(body.platform);
  const status = asString(body.status);
  const releaseYear = asNumber(body.releaseYear);
  const maxYear = new Date().getFullYear() + 2;

  if (title.length < 1 || title.length > 100) {
    errors.title = 'Title is required (up to 100 characters)';
  }

  if (coverUrl) {
    if (coverUrl.length > 500 || !isHttpUrl(coverUrl)) {
      errors.coverUrl = 'Cover must be a valid http or https link';
    }
  }

  if (!GENRES.includes(genre)) {
    errors.genre = 'Please choose a genre from the list';
  }

  if (!PLATFORMS.includes(platform)) {
    errors.platform = 'Please choose a platform from the list';
  }

  if (!STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${STATUSES.join(', ')}`;
  }

  if (!Number.isInteger(releaseYear) || releaseYear < 1970 || releaseYear > maxYear) {
    errors.releaseYear = `Release year must be between 1970 and ${maxYear}`;
  }

  let rating = null;
  const hasRating = body.rating !== undefined && body.rating !== null && body.rating !== '';
  if (hasRating) {
    rating = asNumber(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      errors.rating = 'Rating must be a whole number from 1 to 10';
    }
  }

  return result(errors, { title, coverUrl, genre, platform, status, releaseYear, rating });
}

function isHttpUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
