const commonPasswords = new Set(['password','password1','123456','123456789','12345678','qwerty','qwerty123','letmein','welcome','admin','iloveyou','abc123','monkey','dragon','passw0rd','sunshine','football','trustno1','master','login','princess','starwars','ashley','bailey','shadow','superman','michael','654321','password123','india123']);
const sequences = ['abcdefghijklmnopqrstuvwxyz','0123456789','qwertyuiop','asdfghjkl','zxcvbnm'];
function hasSequence(value) {
  const normalized = value.toLowerCase();
  return sequences.some((seq) => Array.from({ length: seq.length - 3 }, (_, i) => seq.slice(i, i + 4)).some((run) => normalized.includes(run) || normalized.includes([...run].reverse().join(''))));
}

export function analyzePassword(password) {
  const value = typeof password === 'string' ? password : '';
  const length = [...value].length;
  const upper = /[A-Z]/u.test(value), lower = /[a-z]/u.test(value), number = /\d/u.test(value), symbol = /[^\p{L}\p{N}\s]/u.test(value);
  const repeated = /(.)\1{3,}/u.test(value);
  const repeatedSequence = /(.{2,})\1+/u.test(value);
  const common = commonPasswords.has(value.toLowerCase());
  const sequence = hasSequence(value);
  const categories = [upper, lower, number, symbol].filter(Boolean).length;
  const pool = (upper ? 26 : 0) + (lower ? 26 : 0) + (number ? 10 : 0) + (symbol ? 33 : 0);
  const entropy = length && pool ? Math.round(length * Math.log2(pool)) : 0;
  const checks = [
    { id:'length', label:'At least 12 characters', passed:length >= 12 },
    { id:'uppercase', label:'Uppercase letter', passed:upper },
    { id:'lowercase', label:'Lowercase letter', passed:lower },
    { id:'number', label:'Number', passed:number },
    { id:'symbol', label:'Special character', passed:symbol },
    { id:'unique', label:'Avoids repeated characters', passed:!repeated },
    { id:'pattern', label:'Avoids common sequences', passed:!sequence },
    { id:'common', label:'Not in common password list', passed:!common },
  ];
  if (!value) return { score:0,label:'',checks,recommendations:['Enter a password to see a private, on-device estimate.'],common,predictable:false,entropy,length,categories,upper,lower,number,symbol,repeated,sequence };
  // Entropy is a rough character-pool estimate; predictable structure lowers the score.
  let score = Math.min(82, Math.round(entropy * .75));
  score += Math.max(0, categories - 1) * 6;
  if (common) score = Math.min(score, 8);
  if (sequence) score -= 15;
  if (repeated || repeatedSequence) score -= 12;
  if (/(19|20)\d{2}|(?:password|qwerty|admin)/iu.test(value)) score -= 10;
  score = Math.max(0, Math.min(100, score));
  let label = score >= 82 ? 'Very Strong' : score >= 64 ? 'Strong' : score >= 42 ? 'Medium' : score >= 20 ? 'Weak' : 'Very Weak';
  const recommendations = [];
  if (length < 16) recommendations.push('Use a longer password or passphrase; length is one of the strongest improvements.');
  if (common || sequence) recommendations.push('Avoid familiar passwords, keyboard walks, and predictable sequences.');
  if (repeated || repeatedSequence) recommendations.push('Avoid repeated characters and repeated chunks.');
  if (categories < 3) recommendations.push('Add variety, or use a longer set of unrelated words.');
  if (/(19|20)\d{2}/u.test(value)) recommendations.push('Avoid dates and other personal details that someone could guess.');
  if (!recommendations.length) recommendations.push('Good structure. Use a unique password for this account and store it in a password manager.');
  return { score,label,checks,recommendations,common,predictable:sequence||repeated||repeatedSequence||/(19|20)\d{2}/u.test(value),entropy,length,categories,upper,lower,number,symbol,repeated,sequence };
}
