const toWords = (value) =>
  value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());

const pluralize = (word) => {
  if (/[^aeiou]y$/.test(word)) return `${word.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/.test(word)) return `${word}es`;
  return `${word}s`;
};

const pascal = (words) =>
  words.map((word) => word[0].toUpperCase() + word.slice(1)).join('');
const camel = (words) => {
  const value = pascal(words);
  return value[0].toLowerCase() + value.slice(1);
};

module.exports = {
  params: ({ args }) => {
    if (!args.name) {
      throw new Error('Missing --name (singular, e.g. --name notification)');
    }

    const words = toWords(args.name);
    const pluralWords = args.plural
      ? toWords(args.plural)
      : [...words.slice(0, -1), pluralize(words[words.length - 1])];

    return {
      kebab: words.join('-'),
      kebabPlural: pluralWords.join('-'),
      Pascal: pascal(words),
      PascalPlural: pascal(pluralWords),
      camel: camel(words),
      camelPlural: camel(pluralWords),
      table: pluralWords.join('_'),
      label: words.join(' '),
    };
  },
};
