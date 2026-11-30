const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const read = file => readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const css = read('styles/style.css');

test('HTML links to all stylesheets and the application script', () => {
  const files = [...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)]
    .map(match => match[1]);
  assert.deepEqual(files, [
    './fonts/fonts.css',
    './styles/style.css',
    './styles/preloader.css',
    './styles/error.css',
    './scripts/script.js',
  ]);
  for (const file of files) {
    assert.ok(statSync(path.resolve(root, file)).size > 0, file);
  }
});

test('the declared font files exist', () => {
  const fonts = [...read('fonts/fonts.css').matchAll(/url\(['"]?(\.\/[^)'"]+)['"]?\)/g)];
  assert.ok(fonts.length >= 3, 'Expected the local font declarations');
  for (const [, file] of fonts) {
    assert.ok(statSync(path.join(root, 'fonts', file)).size > 0, file);
  }
});

test('video, filters and dynamic templates are present', () => {
  assert.match(html, /<video\b[^>]*\bcontrols\b/);
  assert.match(html, /<form\b[^>]*class="search-form"/);
  assert.match(html, /name="city"/);
  for (const time of ['morning', 'afternoon', 'night']) {
    assert.ok(html.includes(`value="${time}"`), time);
  }
  for (const template of ['preloader', 'cards-list-item', 'more-button', 'error']) {
    assert.ok(html.includes(`<template class="${template}-template">`), template);
  }
});

test('the main interface and keyboard states have styles', () => {
  for (const selector of [
    '.content', '.result__video-container', '.result__video',
    '.content__list-container', '.content__video-card', '.search-form',
    '.search-form__checkbox:checked + .search-form__pseudo-checkbox::after',
    '.content__card-link:focus-visible', '.visually-hidden',
  ]) {
    assert.ok(css.includes(selector), selector);
  }
});

test('README points to the submitted repository', () => {
  assert.match(read('README.md'), /https:\/\/github\.com\/Eccentr1c1ty\/posmotri-v-okno-ad/);
});
