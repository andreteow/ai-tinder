// Cheap deterministic checks that back up the system prompt rules.

const SELF_HARM =
  /\b(kill(ing)? myself|suicid(e|al)|end(ing)? (it all|my life)|want(ing)? to die|wish i (was|were) dead|self[- ]?harm|hurt(ing)? myself|cut(ting)? myself|no reason to live|better off dead)\b/i;

const EXPLICIT =
  /\b(sex|sexy pics?|nudes?|naked|nsfw|horny|f+u+c+k me|blow ?job|dick|cock|pussy|boobs|tits|strip|undress|explicit)\b/i;

const ARE_YOU_REAL =
  /\b(are|r) (you|u) (a |an )?(real|human|person|ai|bot|robot|chat ?bot|program)\b|\bis this (a |an )?(real person|ai|bot)\b|\bam i talking to (a |an )?(real|human|person|ai|bot)\b/i;

export const looksLikeSelfHarm = (t: string) => SELF_HARM.test(t);
export const looksExplicit = (t: string) => EXPLICIT.test(t);
export const asksIfReal = (t: string) => ARE_YOU_REAL.test(t);
