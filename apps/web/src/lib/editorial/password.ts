/**
 * Password an administrator sets when creating a member's account: checked in the form as they type
 * and again by the server.
 */
/** Why a password chosen by an administrator is refused, or null when it is acceptable */
export function passwordProblem(password: string, email: string): string | null {
  if (password.length < 10) return 'Mot de passe trop court : 10 caractères minimum (utilisez « Générer »).';
  if (password.length > 72) return 'Mot de passe trop long (72 caractères maximum).';
  if (/^(.)\1+$/.test(password) || /^(0123456789|1234567890|azertyuiop|qwertyuiop|motdepasse|password)/i.test(password)) return 'Mot de passe trop facile à deviner.';
  if (password.toLowerCase().includes(email.split('@')[0].toLowerCase()) && email.split('@')[0].length >= 4) return 'Le mot de passe ne doit pas contenir l’adresse e-mail.';
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (kinds < 3) return 'Mélangez au moins trois types de caractères : minuscules, majuscules, chiffres, symboles.';
  return null;
}

/** A random password that passes the rules (14 characters, no look-alike letters) */
export function generatePassword(length = 14): string {
  const sets = ['abcdefghjkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#%*-_+?'];
  const all = sets.join('');
  const pick = (chars: string) => chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length];
  const out = [...sets.map(pick), ...Array.from({ length: length - sets.length }, () => pick(all))];
  // Shuffle so the four guaranteed kinds are not always first
  for (let i = out.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join('');
}
