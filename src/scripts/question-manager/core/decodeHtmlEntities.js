const named = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', emsp: ' ', thinsp: ' ',
  rsquo: '’', oplus: '⊕', cup: '∪', times: '×', lfloor: '⌊', rfloor: '⌋',
  hellip: '…', plusmn: '±', frasl: '⁄', radic: '√', infin: '∞', rarr: '→', minus: '−',
};

const decodeHtmlEntities = (value) => String(value).replace(/&(#(?:x[0-9a-f]+|\d+)|[a-z]+);/gi, (entity, name) => {
  if (name[0] !== '#') return named[name.toLowerCase()] ?? entity;
  const hex = name[1].toLowerCase() === 'x';
  const codePoint = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
  return codePoint > 0 && codePoint <= 0x10ffff && !(codePoint >= 0xd800 && codePoint <= 0xdfff)
    ? String.fromCodePoint(codePoint) : entity;
});

module.exports = { decodeHtmlEntities };
