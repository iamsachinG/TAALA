const sets = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
};

const similar = /[O0Il1]/g;

// Rejection sampling avoids the modulo bias caused by byte % alphabet.length.
function secureIndex(max) {
  const range = 0x1_0000_0000;
  const limit = Math.floor(range / max) * max;
  const sample = new Uint32Array(1);
  do crypto.getRandomValues(sample); while (sample[0] >= limit);
  return sample[0] % max;
}

export function getCharacterPool(options) {
  const custom = options.customCharacters?.trim();
  let pool = custom || Object.entries(sets).filter(([key]) => options[key]).map(([, chars]) => chars).join('');
  if (options.excludeSimilar && !custom) pool = pool.replace(similar, '');
  return [...new Set(pool)].join('');
}

export function entropyBits(length, poolSize) {
  return poolSize > 1 ? length * Math.log2(poolSize) : 0;
}

export function generatePassword(options) {
  const pool = getCharacterPool(options);
  if (pool.length < 2) throw new Error('Choose at least one character category with two or more available characters.');
  let output = '';
  for (let i = 0; i < options.length; i += 1) output += pool[secureIndex(pool.length)];
  return output;
}

export function minimumLengthForEntropy(target, poolSize) {
  return poolSize > 1 ? Math.ceil(target / Math.log2(poolSize)) : Infinity;
}
