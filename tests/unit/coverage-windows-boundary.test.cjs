'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const { outsideWindowsDirectory: outside } = require('../../scripts/audit/maintenance/coverage-preload.cjs');
test('Windows application source is inside the audit workspace', () => assert.equal(outside('D:\\Riovoley\\riovoley', 'D:\\Riovoley\\riovoley\\src\\App.js'), false));
test('different path capitalization is the same Windows directory', () => assert.equal(outside('D:\\Riovoley\\riovoley', 'd:\\riovoley\\RIOVOLEY\\src\\App.js'), false));
test('prefix-sharing sibling is outside', () => assert.equal(outside('D:\\Riovoley\\riovoley', 'D:\\Riovoley\\riovoley-other\\App.js'), true));
test('parent traversal is outside', () => assert.equal(outside('D:\\Riovoley\\riovoley', '..\\private\\App.js'), true));
test('another drive is outside', () => assert.equal(outside('D:\\Riovoley\\riovoley', 'C:\\private\\App.js'), true));
test('relative source path is inside', () => assert.equal(outside('D:\\Riovoley\\riovoley', 'src\\App.js'), false));
