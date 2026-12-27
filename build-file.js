#!/usr/bin/env node
/* Crea la versione in un file solo, da aprire con un doppio clic dal PC:
     node build-file.js [destinazione]   (predefinita: gestionale-prova.html)
     ANT_START=1000 node build-file.js …   cash ad Anversa di partenza (la cifra vera non va nel repository)
   I dati restano nel browser: per non perderli il file nuovo deve avere lo
   stesso nome e la stessa cartella di quello vecchio. */
'use strict';
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const icon = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'icon-192.png')).toString('base64');

let html = read('index.html')
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\s*/, '')
  .replace(/href="icon-192\.png"/g, () => `href="${icon}"`)
  .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g, (m, f) => `<style>\n${read(f)}</style>`)
  .replace(/<script src="([\w-]+\.js)"><\/script>/g, (m, f) => {
    const js = read(f);
    if (/<\/script/i.test(js)) throw new Error(`${f} contiene «</script»: non si può incorporare`);
    return `<script>\n${js}</script>`;
  });

if (process.env.ANT_START) {
  const v = Number(process.env.ANT_START);
  if (!(v >= 0)) throw new Error('ANT_START non è una cifra');
  html = html.replace('</head>', `<script>window.ANT_START = ${v};</script>\n</head>`);
}

const left = html.match(/<(?:script|link)[^>]+(?:src|href)="(?!https:|data:)[^"]+"/g);
if (left) throw new Error('Rimangono file esterni: ' + left.join(', '));
const out = process.argv[2] || 'gestionale-prova.html';
fs.writeFileSync(out, html);
console.log(`${out}: ${Math.round(html.length / 1024)} KB`);
