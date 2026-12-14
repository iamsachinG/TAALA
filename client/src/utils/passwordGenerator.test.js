import test from 'node:test';
import assert from 'node:assert/strict';
import { entropyBits, generatePassword, getCharacterPool, minimumLengthForEntropy } from './passwordGenerator.js';

test('generation uses selected categories and requested length', () => {
  const options = { length:48, uppercase:true, lowercase:false, numbers:true, symbols:false, excludeSimilar:false };
  const result = generatePassword(options);
  assert.equal(result.length,48);
  assert.match(result,/^[A-Z0-9]+$/u);
});

test('similar characters are excluded and custom sets are honored', () => {
  const options = { length:128, uppercase:true, lowercase:true, numbers:true, symbols:true, excludeSimilar:true };
  assert.doesNotMatch(getCharacterPool(options),/[O0Il1]/u);
  const custom = { ...options, customCharacters:'abcXYZ' };
  assert.equal(getCharacterPool(custom),'abcXYZ');
  assert.match(generatePassword(custom),/^[abcXYZ]+$/u);
});

test('entropy and minimum-length calculations use log base two', () => {
  assert.equal(entropyBits(10,16),40);
  assert.equal(minimumLengthForEntropy(40,16),10);
});
