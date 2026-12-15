// Regression tests for route guards (login page crashed for logged-out visitors when the company announcement
// was mounted in PublicRoute). Renders the real guards server-side with a mocked auth hook; no browser needed.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.localStorage = { getItem: () => null, setItem() {} }; // announcement not yet dismissed
let vite, mod;
before(async () => {
  vite = await createServer({
    root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false },
    resolve: { alias: [{ find: /^@\/auth\/hooks\/useAuth$/, replacement: path.join(root, 'tests/mockUseAuth.js') }, { find: /^@\//, replacement: path.join(root, 'src') + '/' }] },
  });
  mod = await vite.ssrLoadModule('/src/app/routes/ProtectedRoute.jsx');
});
after(async () => { await vite?.close(); });

const render = (auth, url, routes) => {
  globalThis.__auth = auth;
  return renderToString(React.createElement(MemoryRouter, { initialEntries: [url] }, React.createElement(Routes, null, ...routes)));
};
const guards = () => mod;
const loginRoute = () => React.createElement(Route, { path: '/login', element: React.createElement(guards().PublicRoute, null, React.createElement('div', null, 'LOGIN-FORM')), key: 'l' });
const studentRoute = (roles) => React.createElement(Route, { path: '/student/*', element: React.createElement(guards().ProtectedRoute, { allowedRoles: roles }, React.createElement('div', null, 'STUDENT-HOME')), key: 's' });
const homeRoutes = [React.createElement(Route, { path: '/student/*', element: React.createElement('div', null, 'REDIRECTED-STUDENT'), key: 'a' }), React.createElement(Route, { path: '/teacher/*', element: React.createElement('div', null, 'REDIRECTED-TEACHER'), key: 'b' })];

const student = { _id: 's1', role: 'student', rollNumber: '1', passingYear: 2027, section: 'A', tenantKind: 'college' };

test('logged-out visitor sees the login form (no crash)', () => {
  assert.match(render({ user: null, loading: false }, '/login', [loginRoute()]), /LOGIN-FORM/);
});
test('loading state renders the loading screen, not a crash', () => {
  assert.match(render({ user: null, loading: true }, '/login', [loginRoute()]), /Loading platform/);
});
test('logged-out visitor on a protected route is redirected away (no crash, no content)', () => {
  const html = render({ user: null, loading: false }, '/student', [studentRoute(['student']), React.createElement(Route, { path: '/login', element: React.createElement('div', null, 'LOGIN-REDIRECT'), key: 'x' })]);
  assert.doesNotMatch(html, /STUDENT-HOME/);
});
test('authenticated student reaches the protected page', () => {
  assert.match(render({ user: student, loading: false }, '/student', [studentRoute(['student'])]), /STUDENT-HOME/);
});
test('company announcement shows for a student only on safe pages', () => {
  const on = render({ user: student, loading: false }, '/student', [studentRoute(['student'])]);
  assert.match(on, /company-announce-title/);
  const off = render({ user: student, loading: false }, '/student/exam/123', [studentRoute(['student'])]);
  assert.doesNotMatch(off, /company-announce-title/);
});
test('teachers never see the student announcement and are redirected from student routes', () => {
  const teacher = { _id: 't1', role: 'teacher' };
  const html = render({ user: teacher, loading: false }, '/student', [studentRoute(['student']), ...homeRoutes.slice(1)]);
  assert.doesNotMatch(html, /company-announce-title|STUDENT-HOME/);
});
test('authenticated user on the login page is sent to their home, not shown the form', () => {
  const html = render({ user: student, loading: false }, '/login', [loginRoute(), homeRoutes[0]]);
  assert.doesNotMatch(html, /LOGIN-FORM/);
});
