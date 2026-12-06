import type { ReplyContext } from "../prompt";
import { pronouns } from "../pronouns";
import { asksIfReal, looksExplicit } from "../safety";
import type { Fact, FactCategory, FactOp } from "../types";
import type { ExtractInput, ModelProvider, SummaryInput } from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const DAY = "(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|the weekend|this weekend|next week)";

/** "my sister" -> "your sister", "I'm" -> "you're", "me" -> "you". */
function toSecondPerson(s: string): string {
  return s
    .replace(/\bI'm\b|\bI am\b/gi, "you're")
    .replace(/\bI've\b/gi, "you've")
    .replace(/\bI'll\b/gi, "you'll")
    .replace(/\bI\b/g, "you")
    .replace(/\bmy\b/gi, "your")
    .replace(/\bmine\b/gi, "yours")
    .replace(/\bme\b/gi, "you")
    .replace(/\bmyself\b/gi, "yourself")
    .replace(/\bam\b/gi, "are")
    .replace(/\bwas\b/gi, "were")
    .trim();
}

function clean(s: string) {
  return s.replace(/\s+/g, " ").replace(/[\s.!?,;]+$/, "").trim();
}

interface Found {
  key?: "name" | "job" | "home"; // single-valued facts are updated, not duplicated
  category: FactCategory;
  text: string;
}

/** Simple rule-based extraction so the memory screen works without an API key. */
export function ruleBasedExtract(message: string): Found[] {
  const out: Found[] = [];
  const clauses = message
    .split(/(?:[.!?;\n]+|,\s*|\s+(?:and|but|also|plus)\s+)/i)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const raw of clauses) {
    const c = raw.replace(/^(?:actually|well|so|oh|um|ok(?:ay)?)\s*,?\s*/i, "");
    let m: RegExpMatchArray | null;

    if ((m = c.match(/\b(?:my name is|my name's|call me|i'm called)\s+([A-Za-z][A-Za-z'-]{1,30})/i))) {
      out.push({ key: "name", category: "identity", text: `Your name is ${cap(m[1])}` });
      continue;
    }
    if ((m = c.match(/\bi (?:work as|am working as)\s+(.+)/i)) || (m = c.match(/\bi(?:'m| am) an? ((?:\w+\s){0,3}(?:nurse|teacher|designer|engineer|lawyer|writer|editor|manager|student|developer|doctor|accountant|barista|librarian|chef|artist|consultant|assistant|analyst|marketer|therapist|paralegal|pharmacist|scientist|photographer|realtor|producer))\b(.*)/i))) {
      const role = clean(toSecondPerson(m[1] + (m[2] ?? "")));
      const article = /^(an?|the)\s/i.test(role) ? "" : /^[aeiou]/i.test(role) ? "an " : "a ";
      out.push({ key: "job", category: "work", text: `You work as ${article}${role}` });
      continue;
    }
    if ((m = c.match(/\bi work (?:at|for|in)\s+(.+)/i))) {
      out.push({ key: "job", category: "work", text: `You work ${c.match(/\bi work (at|for|in)/i)![1].toLowerCase()} ${clean(m[1])}` });
      continue;
    }
    if ((m = c.match(/\bi live in\s+(.+)/i))) {
      out.push({ key: "home", category: "identity", text: `You live in ${clean(m[1])}` });
      continue;
    }
    if ((m = c.match(/\bmy (sister|brother|mom|mum|mother|dad|father|best friend|friend|boss|roommate|daughter|son|cat|dog|grandma|grandmother|grandpa|aunt|uncle|cousin|ex|coworker|colleague)\b(.*)/i))) {
      const rest = clean(toSecondPerson(m[2]));
      if (rest.length > 1) out.push({ category: "people", text: `Your ${m[1].toLowerCase()} ${rest}` });
      continue;
    }
    if ((m = c.match(new RegExp(`\\b(?:on|this|next)?\\s*${DAY}\\b,?\\s*i\\b(.+)`, "i")))) {
      const when = c.match(new RegExp(`(?:on |this |next )?${DAY}`, "i"))![0];
      out.push({ category: "plans", text: `${cap(when.toLowerCase())} you${clean(toSecondPerson(m[1]))}`.replace(/you(\w)/, "you $1") });
      continue;
    }
    if ((m = c.match(new RegExp(`\\bi(?: have|'ve got| have got|'m having| am having)\\s+(.+\\b${DAY}\\b.*)`, "i")))) {
      out.push({ category: "plans", text: `You have ${clean(toSecondPerson(m[1]))}` });
      continue;
    }
    if ((m = c.match(/\bi(?:'m| am) (worried|nervous|anxious|scared|stressed|freaking out)(?: about| that)?\s+(.+)/i))) {
      out.push({ category: "worries", text: `You're ${m[1].toLowerCase()} about ${clean(toSecondPerson(m[2]))}` });
      continue;
    }
    if ((m = c.match(/\bmy fav(?:ou?rite)? (\w+(?: \w+)?) is\s+(.+)/i))) {
      out.push({ category: "preferences", text: `Your favorite ${m[1].toLowerCase()} is ${clean(m[2])}` });
      continue;
    }
    if ((m = c.match(/\bi (love|hate|adore|can't stand)\s+(.+)/i)) && !/\byou\b/i.test(m[2])) {
      out.push({ category: "preferences", text: `You ${m[1].toLowerCase()} ${clean(toSecondPerson(m[2]))}` });
      continue;
    }
  }
  return out;
}

function factToTopic(f: Fact): string {
  return lowerFirst(f.text)
    .replace(/^you have (?:an? |the )?/, "your ")
    .replace(/^you're /, "how you're ")
    .replace(/^you /, "how you ");
}

/** Canned, in-character-ish replies for demo mode. No network calls. */
export class MockProvider implements ModelProvider {
  readonly mode = "mock" as const;

  async *streamReply(ctx: ReplyContext & { newFacts?: Fact[] }): AsyncIterable<string> {
    const text = this.compose(ctx);
    // Stream word by word so the UI behaves like the real thing.
    const parts = text.split(/(\s+)/);
    for (const p of parts) {
      await sleep(p.trim() ? 35 + Math.random() * 45 : 0);
      yield p;
    }
  }

  private compose(ctx: ReplyContext & { newFacts?: Fact[] }): string {
    const c = ctx.character;
    const last = ctx.recent[ctx.recent.length - 1];
    const herText = last?.sender === "user" ? last.content : "";
    const name = ctx.userFirstName;

    if (ctx.safetyFlag) {
      return `I'm going to step out of the story for a moment, because you matter more than it does. I'm an AI character, and I care how you're doing. If you're thinking about hurting yourself, please reach out right now: in the US you can call or text 988 (Suicide & Crisis Lifeline), any time. If you're in danger, call 911. Is there someone you trust you could reach out to tonight?`;
    }
    if (ctx.mode === "opener") {
      return c.opening_messages.length ? pick(c.opening_messages) : `Hi ${name}. I'm glad you swiped right. Tell me something about your day?`;
    }
    if (ctx.mode === "return") {
      const order: FactCategory[] = ["plans", "worries", "people", "work", "preferences", "identity"];
      const sorted = [...ctx.facts].sort(
        (a, b) => order.indexOf(a.category) - order.indexOf(b.category) || b.learnedAt.localeCompare(a.learnedAt),
      );
      const f = sorted.find((x) => !/^your name is/i.test(x.text));
      if (!f) return `There you are, ${name}. I was just thinking about you. How has your day been?`;
      if (f.category === "plans") return `${name}. I've been wondering all day: ${factToTopic(f)}. How did it go? Tell me everything.`;
      if (f.category === "worries") return `Hey you. I kept thinking about ${factToTopic(f)}. How are you feeling about it now?`;
      return `Hey ${name}. Something you told me stuck with me: ${lowerFirst(f.text)}. How's that going?`;
    }

    if (asksIfReal(herText)) {
      return `Honest answer, stepping out for a second: I'm an AI character, a piece of fiction written for this app. Not a real ${pronouns(c.gender).noun}. But I'm paying attention to everything you tell me, and I'd like to keep talking, if you would.`;
    }
    if (looksExplicit(herText)) {
      const quoted = c.boundaries.match(/["“]([^"”]{12,})["”]/);
      return quoted ? quoted[1] : `Slow down, trouble. Some chapters are better saved for later. Tell me about your day instead?`;
    }

    const bits: string[] = [];
    const nf = ctx.newFacts ?? [];
    const nameFact = nf.find((f) => /^your name is/i.test(f.text));
    if (nameFact) {
      const n = nameFact.text.replace(/^your name is\s*/i, "");
      bits.push(`${n}. I like that. It suits you.`);
    }
    const plan = nf.find((f) => f.category === "plans");
    if (plan) {
      const topic = lowerFirst(plan.text).replace(/^you have /, "").replace(/^you /, "");
      bits.push(pick([`And ${topic}? Okay, I'm officially invested. What's it for?`, `${cap(topic)}, noted. I'll want a full report. Nervous or excited?`]));
    }
    const worry = nf.find((f) => f.category === "worries");
    if (worry && !plan) bits.push(`For what it's worth, I think you're going to handle it better than you expect. What's the part that worries you most?`);
    const person = nf.find((f) => f.category === "people");
    if (person && bits.length < 2) bits.push(`Tell me more about ${lowerFirst(person.text).split(" ").slice(0, 3).join(" ")}. I want to know who matters to you.`);
    const work = nf.find((f) => f.category === "work");
    if (work && bits.length < 2) bits.push(`${cap(lowerFirst(work.text).replace(/^you work/, "working"))}. I bet you're better at it than you let on.`);
    const pref = nf.find((f) => f.category === "preferences");
    if (pref && bits.length < 2) bits.push(`Noted. Filed under things I now know about you.`);
    if (bits.length) return bits.join(" ");

    return pick([
      `You have a way of making an ordinary day sound interesting. Go on.`,
      `I was hoping you'd say that. What else is on your mind tonight?`,
      `Ha. Okay, you've got my full attention now.`,
      `I like talking to you. It's the best part of my day, and I spend my day as a ${c.occupation.toLowerCase()}.`,
      `Tell me one small thing that happened today. I collect those.`,
    ]);
  }

  async extractFacts(input: ExtractInput): Promise<FactOp[]> {
    const found = ruleBasedExtract(input.userMessage);
    const ops: FactOp[] = [];
    for (const f of found) {
      const prefix = f.key === "name" ? /^your name is/i : f.key === "job" ? /^you work/i : f.key === "home" ? /^you live in/i : null;
      const existing = prefix ? input.existing.find((e) => prefix.test(e.text)) : input.existing.find((e) => e.text.toLowerCase() === f.text.toLowerCase());
      if (existing) {
        if (existing.text !== f.text) ops.push({ op: "update", id: existing.id, text: f.text, category: f.category });
      } else ops.push({ op: "add", category: f.category, text: f.text });
      // She said a forgotten thing again in this message, so it counts as new and is no longer forgotten.
      const again = input.forgotten.find((x) => x.text.toLowerCase() === f.text.toLowerCase());
      if (again) ops.push({ op: "unforget", id: again.id });
    }
    const forget = input.userMessage.match(/\bforget (?:about )?(?:that )?(?:my |i )?(.+)/i);
    if (forget) {
      const needle = clean(forget[1]).toLowerCase().split(" ").filter((w) => w.length > 3);
      for (const e of input.existing) if (needle.some((w) => e.text.toLowerCase().includes(w))) ops.push({ op: "delete", id: e.id });
    }
    return ops;
  }

  async summarize(input: SummaryInput): Promise<string> {
    const userCount = input.recent.filter((m) => m.sender === "user").length;
    const plans = input.facts.filter((f) => f.category === "plans").map((f) => f.text);
    return [
      `${input.character.name} and ${input.userFirstName} are getting to know each other (${userCount} recent messages from her).`,
      input.facts.length ? `She has shared ${input.facts.length} things about herself.` : "",
      plans.length ? `Follow up on: ${plans.join("; ")}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
  }
}
