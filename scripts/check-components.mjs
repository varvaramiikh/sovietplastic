import { build } from 'esbuild';
import { writeFileSync, unlinkSync, readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
const outfile = new URL('./.components-check.mjs', import.meta.url);
const source = `
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LikeButton from './src/features/collection/ui/like-button/like-button.tsx';
import CheckButton from './src/features/collection/ui/check-button/check-button.tsx';
import Button from './src/shared/ui/button/button.tsx';
import FigureCard from './src/entities/figurine/ui/figure-card/figure-card.tsx';
import { paginationItems } from './src/shared/ui/pagination/pagination.logic';
import SiteHeaderLogic from './src/widgets/site-header/site-header.logic.ts';
import PurchasePlanFields from './src/features/collection/ui/purchase-plan-fields/purchase-plan-fields.tsx';
import Modal from './src/shared/ui/modal/modal.tsx';
function native(element) { while(typeof element.type === 'function') element = element.type(element.props); return element; }
for(let count = 1; count <= 100; count++) for(let page = 1; page <= count; page++) {
 const items = paginationItems(page, count), numbers = items.filter(n => typeof n === 'number');
 assert.ok(items.length <= 7, 'Compact pagination');
 assert.ok(numbers.includes(1) && numbers.includes(count) && numbers.includes(page));
 if(page > 1) assert.ok(numbers.includes(page - 1));
 if(page < count) assert.ok(numbers.includes(page + 1));
 assert.equal(new Set(numbers).size, numbers.length);
 assert.deepEqual(numbers, [...numbers].sort((a,b)=>a-b));
}
let wants = 0, haves = 0;
const want = () => wants++, have = () => haves++;
for(const [C, callback] of [[LikeButton, want], [CheckButton, have]]) {
 const button = native(React.createElement(C, { pressed: true, className: 'isSelected', onClick: callback }));
 assert.equal(button.type, 'button'); assert.equal(button.props['aria-pressed'], true);
 button.props.onClick({}); assert.equal(button.props.type, 'button');
}
assert.equal(wants, 1); assert.equal(haves, 1);
assert.equal(native(React.createElement(Button, { type: 'submit', disabled: true })).props.type, 'submit');
assert.equal(native(React.createElement(Button, { disabled: true })).props.disabled, true);
const item = { title: 'Балерина', img: '/images/placeholder-ballerina.svg', scale: 72, category: 'Статуэтки', mainTag: 'СССР', wantPressed: 'true', havePressed: 'false', toggleWant: want, toggleHave: have, planOn: true, setNote: () => {}, setPrice: () => {}, note: 'Магазин', price: '2500', cur: '₽' };
const markup = renderToStaticMarkup(React.createElement(FigureCard, { item }));
assert.equal((markup.match(/<article/g) || []).length, 1);
assert.equal((markup.match(/<button/g) || []).length, 2);
for(const text of ['Балерина', 'Магазин', '2500', 'figureCardFigureImage', 'aria-pressed="true"', 'aria-pressed="false"']) assert.ok(markup.includes(text), text);
assert.ok(markup.includes('/images/icons/ui.svg#bookmark'));
assert.ok(!markup.includes('style='));
for (const text of ['Статуэтки', 'СССР', 'figureCardMeta']) assert.ok(!markup.includes(text), text);
const plain = renderToStaticMarkup(React.createElement(FigureCard, { item: { ...item, planOn: false }, href: '#top' }));
assert.ok(!plain.includes('<input')); assert.ok(plain.includes('href="#top"'));
const noteChange = () => {}, priceChange = () => {};
const fields = PurchasePlanFields({ item: { setNote: noteChange, setPrice: priceChange } });
function controls(element, result = []) {
 if(!element || typeof element !== 'object') return result;
 if(typeof element.type === 'function') return controls(element.type(element.props), result);
 if(element.type === 'input') result.push(element);
 React.Children.forEach(element.props?.children, child => controls(child, result)); return result;
}
const inputs = controls(fields); assert.equal(inputs[0].props.onChange, noteChange); assert.equal(inputs[1].props.onChange, priceChange);
const modal = renderToStaticMarkup(React.createElement(Modal, { titleId: 'test-title', children: React.createElement('h2', { id: 'test-title' }, 'Заголовок') }));
assert.ok(modal.includes('role="dialog"')); assert.ok(modal.includes('aria-labelledby="test-title"')); assert.equal((modal.match(/<button/g)||[]).length, 2);
globalThis.window = { localStorage: { getItem(key) { return key === 'sp-auth' ? '1' : JSON.stringify({ isAdmin: true }); } } };
const header = new SiteHeaderLogic({});
header.setState = patch => Object.assign(header.state, patch);
header.spRead(); assert.equal(header.renderVals().isAdmin, true);
window.localStorage.getItem = key => key === 'sp-auth' ? '1' : JSON.stringify({ isAdmin: false });
header.spRead(); assert.equal(header.renderVals().isAdmin, false);
window.localStorage.getItem = key => key === 'sp-auth' ? null : JSON.stringify({ isAdmin: true });
header.spRead(); assert.equal(header.renderVals().isAdmin, false);
delete globalThis.window;
console.log('OK: action callbacks, pressed states, card composition, plan fields, modal and native button behavior.');
`;
try {
 const result = await build({ stdin: { contents: source, resolveDir: process.cwd(), loader: 'js' }, tsconfig: 'tsconfig.app.json', define: { 'import.meta.env': JSON.stringify({ BASE_URL: '/', VITE_STATIC_DEMO: 'false' }) }, bundle: true, jsx: 'automatic', resolveExtensions: ['.ts', '.tsx', '.js', '.jsx', '.json'], platform: 'node', format: 'esm', packages: 'external', loader: { '.css': 'empty', '.module.css': 'empty' }, write: false });
 writeFileSync(outfile, result.outputFiles[0].contents);
 await import(outfile.href);
 const srcRoot = new URL('../src/', import.meta.url);
 function checkMarkup(file) {
   const source = ts.createSourceFile(file.pathname, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
   function visit(node) {
     const forbiddenAttribute = ts.isJsxAttribute(node) && node.name.getText(source) === 'style';
     const forbiddenTag = (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
       ['svg', 'path', 'style'].includes(node.tagName.getText(source));
     if (forbiddenAttribute || forbiddenTag) {
       const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
       throw new Error(`Inline SVG or styles in ${file.href.slice(srcRoot.href.length)}:${line + 1}`);
     }
     ts.forEachChild(node, visit);
   }
   visit(source);
 }

 function checkBlock(directory, name, required = false) {
   const entries = readdirSync(directory, { withFileTypes: true });
   const files = entries.filter(entry => entry.isFile()).map(entry => entry.name);
   if (required || files.includes(name + '.tsx')) {
     const expected = [name + '.tsx', name + '.module.css', name + '.logic.ts'];
     if (!/^[a-z]+(?:-[a-z0-9]+)*$/.test(name) || !expected.every(file => files.includes(file))) {
       throw new Error('Invalid component folder: ' + directory.pathname);
     }
   }
   for (const file of files.filter(file => file.endsWith('.tsx'))) {
     checkMarkup(new URL(file, directory));
   }
   for (const entry of entries.filter(entry => entry.isDirectory())) {
     checkBlock(new URL(entry.name + '/', directory), entry.name);
   }
 }
 for (const group of ['shared/ui', 'features/collection/ui', 'entities/figurine/ui', 'entities/material/ui', 'widgets', 'pages/AdminPage/sections']) {
   const root = new URL('../src/' + group + '/', import.meta.url);
   for (const name of readdirSync(root)) checkBlock(new URL(name + '/', root), name, true);
 }
 checkBlock(srcRoot, 'src');
 console.log('OK: component folders have TSX, CSS modules and logic files. TSX has no inline SVG or styles.');
} finally { try { unlinkSync(outfile); } catch {} }
