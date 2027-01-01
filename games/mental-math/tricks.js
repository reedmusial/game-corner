/*
  The tricks for doing math in your head.

  A problem is { op, a, b }, where op is "+", "-", "×", "÷", "%" (a% of b) or "off" (a% off a price of b).

  Each trick has
    example   the problem on its tile, which is also worked through in its lesson
    how       how to do it
    why       why it works
    fits      whether it works for a problem
    steps     the working for a problem it fits, one line at a time. The last number is always the answer.
    make      a new problem to practice on
*/
window.MathTricks = (() => {
  const { between, pick } = Tips;
  const tidy = n => Math.round(n * 1e6) / 1e6;   // 0.1 + 0.2 is 0.3 here
  const say = n => { const t = tidy(n); return Math.abs(t) >= 10000 ? t.toLocaleString("en-US", { maximumFractionDigits: 6 }) : String(t); };
  const upTo = (n, size) => Math.ceil(n / size) * size;
  const last = n => n % 10;
  const plus = list => `${list.map(say).join(" + ")} = ${say(list.reduce((a, b) => a + b, 0))}`;
  // 347 is 300, 40 and 7
  const places = n => [...String(n)].map((d, i, all) => d * 10 ** (all.length - 1 - i)).filter(Boolean);
  const listed = list => list.length < 2 ? say(list[0]) : `${list.slice(0, -1).map(say).join(", ")} and ${say(list.at(-1))}`;
  const other = (p, n) => p.a === n ? p.b : p.a;
  const has = (p, n) => p.op === "×" && (p.a === n || p.b === n);
  const flip = (a, b) => Math.random() < 0.5 ? [a, b] : [b, a];
  // A whole number from `a` to `b` that passes the test.
  const pickFrom = (a, b, ok = () => true) => { let n; do n = between(a, b); while (!ok(n)); return n; };

  const TOPICS = { add: "Add and subtract", times: "Multiply and divide", percent: "Percents" };

  const TRICKS = [
    // ---------- add and subtract ----------
    {
      id: "tens", topic: "add", name: "Tens first", example: { op: "+", a: 54, b: 38 },
      how: "Forget carrying the 1. Add the tens first, then the ones, and keep a running total as you go.",
      why: "You only ever hold one number in your head, and you start with the part that matters most.",
      fits: p => p.op === "+" && p.a > 9 && p.b > 9 && places(p.b).length > 1,
      steps({ a, b }) {
        const parts = places(b), lines = [`Split ${say(b)} into ${listed(parts)}.`];
        let total = a;
        for (const n of parts) { lines.push(`${say(total)} + ${say(n)} = ${say(total + n)}`); total += n; }
        return lines;
      },
      make: () => ({ op: "+", a: pickFrom(23, 88, n => last(n)), b: pickFrom(21, 76, n => last(n) && last(n) < 7) })
    },
    {
      id: "round", topic: "add", name: "Round, then fix", example: { op: "+", a: 47, b: 29 },
      how: "When a number is just under a ten, round it up. Add the easy number, then take back what you added.",
      why: "47 + 30 is much easier than 47 + 29, and you’re only ever 1, 2 or 3 off.",
      fits: p => p.op === "+" && p.a > 9 && p.b > 9 && (last(p.a) > 6 || last(p.b) > 6),
      steps({ a, b }) {
        if (last(b) < 7 || (last(a) > last(b))) [a, b] = [b, a];
        const up = upTo(b, 10), extra = up - b;
        return [`${say(b)} is ${extra} less than ${say(up)}.`, `${say(a)} + ${say(up)} = ${say(a + up)}`, `Take back the ${extra}: ${say(a + up)} − ${extra} = ${say(a + b)}`];
      },
      make() { const [a, b] = flip(pickFrom(14, 96, n => last(n) && last(n) < 8), 10 * between(1, 8) + between(7, 9)); return { op: "+", a, b }; }
    },
    {
      id: "up", topic: "add", name: "Count up", example: { op: "-", a: 83, b: 47 },
      how: "Don’t take away. Start at the smaller number and count up to the bigger one, stopping at the next ten.",
      why: "The answer is just how far apart the two numbers are. It’s how a cashier counts out change.",
      fits: p => p.op === "-" && p.a > p.b && p.b > 0,
      steps({ a, b }) {
        const stop = [1000, 100, 10].map(size => upTo(b, size)).find(n => n <= a && n !== b);
        if (!stop || stop === a) return [`From ${say(b)} up to ${say(a)} is ${say(a - b)}.`, `${say(a)} − ${say(b)} = ${say(a - b)}`];
        return [`From ${say(b)} up to ${say(stop)} is ${say(stop - b)}.`, `From ${say(stop)} up to ${say(a)} is ${say(a - stop)}.`, plus([stop - b, a - stop])];
      },
      make() { const b = pickFrom(13, 68, n => last(n) > 3); return { op: "-", a: pickFrom(b + 8, 97, n => last(n) && last(n) < last(b)), b }; }
    },

    // ---------- multiply and divide ----------
    {
      id: "split", topic: "times", name: "Split it up", example: { op: "×", a: 7, b: 46 },
      how: "Break the bigger number into tens and ones. Multiply each part, then add them.",
      why: "46 sevens is the same as 40 sevens and 6 more sevens.",
      fits: p => p.op === "×" && p.a > 1 && p.b > 1 && Math.min(p.a, p.b) < 100 && (Math.min(p.a, p.b) > 10 ? places(Math.min(p.a, p.b)).length > 1 : places(Math.max(p.a, p.b)).length > 1),
      steps({ a, b }) {
        const small = Math.min(a, b), big = Math.max(a, b);
        // 7 × 46 splits the 46, and 23 × 47 splits the 23.
        const [whole, parts] = small > 10 ? [big, places(small)] : [small, places(big)];
        return [`Split ${say(small > 10 ? small : big)} into ${listed(parts)}.`, ...parts.map(n => `${say(whole)} × ${say(n)} = ${say(whole * n)}`), plus(parts.map(n => whole * n))];
      },
      make() { const [a, b] = flip(pickFrom(3, 8, n => n !== 5), pickFrom(13, 89, n => last(n) > 1)); return { op: "×", a, b }; }
    },
    {
      id: "double", topic: "times", name: "Double and halve", example: { op: "×", a: 16, b: 35 },
      how: "Halve one number and double the other. The answer stays the same, and the problem gets easier.",
      why: "It works best when doubling gives you a round number. 35 becomes 70, and 8 × 70 is easy.",
      fits: p => p.op === "×" && [[p.a, p.b], [p.b, p.a]].some(([even, five]) => even % 2 === 0 && even > 2 && last(five) === 5 && five > 5),
      steps({ a, b }) {
        if (a % 2 || last(b) !== 5) [a, b] = [b, a];
        return [`Half of ${say(a)} is ${say(a / 2)}.`, `Double ${say(b)} is ${say(b * 2)}.`, `${say(a / 2)} × ${say(b * 2)} = ${say(a * b)}`];
      },
      make() { const [a, b] = flip(2 * between(3, 12), pick([15, 35, 45, 55])); return { op: "×", a, b }; }
    },
    {
      id: "five", topic: "times", name: "Times 5", example: { op: "×", a: 48, b: 5 },
      how: "Halve the number, then multiply by 10.",
      why: "5 is half of 10. An odd number leaves a half, which is fine: half of 37 is 18.5, and 10 of those is 185.",
      fits: p => has(p, 5) && other(p, 5) > 9,
      steps(p) { const n = other(p, 5); return [`Half of ${say(n)} is ${say(n / 2)}.`, `${say(n / 2)} × 10 = ${say(n * 5)}`]; },
      make() { const [a, b] = flip(pickFrom(12, 98, n => last(n)), 5); return { op: "×", a, b }; }
    },
    {
      id: "nine", topic: "times", name: "Times 9", example: { op: "×", a: 47, b: 9 },
      how: "Multiply by 10, then take away the number once.",
      why: "Ten 47s less one 47 leaves nine of them.",
      fits: p => has(p, 9) && other(p, 9) > 9,
      steps(p) { const n = other(p, 9); return [`${say(n)} × 10 = ${say(n * 10)}`, `Take away one ${say(n)}: ${say(n * 10)} − ${say(n)} = ${say(n * 9)}`]; },
      make() { const [a, b] = flip(pickFrom(12, 89, n => last(n)), 9); return { op: "×", a, b }; }
    },
    {
      id: "eleven", topic: "times", name: "Times 11", example: { op: "×", a: 63, b: 11 },
      how: "Pull the two digits apart, and put their sum in the middle. If the sum is 10 or more, carry the 1 to the front.",
      why: "63 × 11 is 630 + 63. Line them up and the digits in the middle are 3 and 6.",
      fits: p => has(p, 11) && other(p, 11) > 9 && other(p, 11) < 100,
      steps(p) {
        const n = other(p, 11), tens = Math.floor(n / 10), ones = last(n), middle = tens + ones;
        if (middle < 10) return [`Add the digits: ${tens} + ${ones} = ${middle}`, `Put the ${middle} between the ${tens} and the ${ones}: ${n * 11}`];
        return [`Add the digits: ${tens} + ${ones} = ${middle}`, `Keep the ${last(middle)} for the middle and carry the 1: ${tens} + 1 = ${tens + 1}`, `Put ${tens + 1}, ${last(middle)} and ${ones} together: ${n * 11}`];
      },
      make() { const [a, b] = flip(pickFrom(12, 98, n => last(n)), 11); return { op: "×", a, b }; }
    },
    {
      id: "quarter", topic: "times", name: "Times 25", example: { op: "×", a: 36, b: 25 },
      how: "Divide by 4, then multiply by 100. To divide by 4, halve it twice.",
      why: "25 is a quarter of 100. Think of it as quarters: 36 quarters make 9 dollars.",
      fits: p => has(p, 25) && other(p, 25) > 3,
      steps(p) { const n = other(p, 25); return [`Half of ${say(n)} is ${say(n / 2)}.`, `Half of ${say(n / 2)} is ${say(n / 4)}.`, `${say(n / 4)} × 100 = ${say(n * 25)}`]; },
      make() { const [a, b] = flip(4 * between(3, 24), 25); return { op: "×", a, b }; }
    },
    {
      id: "square", topic: "times", name: "Squares that end in 5", example: { op: "×", a: 65, b: 65 },
      how: "Drop the 5. Multiply what’s left by the next number up. Then put 25 on the end.",
      why: "65 × 65 is the same as 60 × 70 with 25 more.",
      fits: p => p.op === "×" && p.a === p.b && last(p.a) === 5 && p.a > 5,
      steps({ a }) { const n = (a - 5) / 10; return [`Drop the 5, which leaves ${n}.`, `${n} × ${n + 1} = ${say(n * (n + 1))}`, `Put 25 on the end: ${say(a * a)}`]; },
      make() { const n = 10 * between(1, 11) + 5; return { op: "×", a: n, b: n }; }
    },
    {
      id: "middle", topic: "times", name: "Meet in the middle", example: { op: "×", a: 19, b: 21 },
      how: "Find the round number halfway between the two. Square it, then take away the square of how far each one is from it.",
      why: "18 × 22 is always a little less than 20 × 20, and the gap is 2 × 2.",
      fits: p => p.op === "×" && p.a !== p.b && (p.a + p.b) % 20 === 0 && Math.abs(p.a - p.b) < 19 && Math.min(p.a, p.b) > 10,
      steps({ a, b }) {
        const middle = (a + b) / 2, away = Math.abs(a - b) / 2;
        return [`Both are ${away} away from ${say(middle)}.`, `${say(middle)} × ${say(middle)} = ${say(middle * middle)}`, `${away} × ${away} = ${away * away}`, `${say(middle * middle)} − ${away * away} = ${say(a * b)}`];
      },
      make() { const middle = 10 * between(2, 9), away = between(1, 4), [a, b] = flip(middle - away, middle + away); return { op: "×", a, b }; }
    },
    {
      id: "fifth", topic: "times", name: "Divide by 5", example: { op: "÷", a: 135, b: 5 },
      how: "Double it, then divide by 10.",
      why: "There are two 5s in every 10. Dividing by 10 just moves the decimal point.",
      fits: p => p.op === "÷" && p.b === 5,
      steps({ a }) { return [`Double ${say(a)} is ${say(a * 2)}.`, `${say(a * 2)} ÷ 10 = ${say(a / 5)}`]; },
      make: () => ({ op: "÷", a: 5 * pickFrom(13, 96, n => last(n)), b: 5 })
    },

    // ---------- percents ----------
    {
      id: "ten", topic: "percent", name: "Start with 10%", example: { op: "%", a: 15, b: 80 },
      how: "For 10%, move the decimal point one place left. Then build what you need: 5% is half of that, and 20% is double.",
      why: "This one is for restaurants. A 15% tip is 10% plus half of it again.",
      fits: p => p.op === "%" && Number.isInteger(p.a) && p.a > 0 && p.a <= 100,
      steps({ a, b }) {
        if (a === 100) return [`100% is all of it: ${say(b)}`];
        const tens = Math.floor(a / 10), five = a % 10 >= 5, ones = a % 5, parts = [];
        const lines = ones && !tens && !five ? [] : [`10% of ${say(b)} is ${say(b / 10)}.`];
        if (tens) { parts.push(tens * b / 10); if (tens > 1) lines.push(`${tens}0% is ${tens} of those: ${say(b / 10)} × ${tens} = ${say(tens * b / 10)}`); }
        if (five) { parts.push(b / 20); lines.push(`5% is half of 10%: ${say(b / 20)}`); }
        if (ones) { parts.push(ones * b / 100); lines.push(`1% of ${say(b)} is ${say(b / 100)}${ones > 1 ? `, so ${ones}% is ${say(ones * b / 100)}` : ""}.`); }
        if (parts.length > 1) lines.push(plus(parts));
        return lines;
      },
      make: () => ({ op: "%", a: pick([5, 15, 15, 20, 20, 30, 40, 60]), b: 20 * pickFrom(1, 12, n => n !== 5) })
    },
    {
      id: "flip", topic: "percent", name: "Flip it", example: { op: "%", a: 16, b: 25 },
      how: "Swap the two numbers. 16% of 25 is the same as 25% of 16, and that’s just a quarter of 16.",
      why: "Both ways, you’re multiplying the same two numbers and dividing by 100.",
      fits: p => p.op === "%" && [10, 20, 25, 50].includes(p.b) && p.a !== p.b && p.a > 0,
      steps({ a, b }) {
        const share = { 10: "a tenth", 20: "a fifth", 25: "a quarter", 50: "half" }[b];
        return [`${say(a)}% of ${b} is the same as ${b}% of ${say(a)}.`, `${b}% is ${share}.`, `${share[0].toUpperCase()}${share.slice(1)} of ${say(a)} is ${say(a * b / 100)}.`];
      },
      make() { const b = pick([25, 50]); return { op: "%", a: b === 25 ? 4 * pickFrom(2, 22, n => n % 5) : 2 * pickFrom(4, 47, n => n % 5), b }; }
    },
    {
      id: "off", topic: "percent", name: "Percent off", example: { op: "off", a: 30, b: 60 },
      how: "Work out what you still pay instead of what you save. 30% off means you pay 70%.",
      why: "It saves a step, because you don’t have to subtract at the end.",
      fits: p => p.op === "off" && p.a > 0 && p.a < 100 && p.a % 5 === 0,
      steps({ a, b }) {
        const pay = 100 - a;
        return [`${a}% off means you pay ${pay}%.`, `10% of ${say(b)} is ${say(b / 10)}.`, `${say(b / 10)} × ${say(pay / 10)} = ${say(b * pay / 100)}`];
      },
      make: () => ({ op: "off", a: pick([10, 20, 30, 40, 60, 70]), b: 10 * pickFrom(2, 15, n => n !== 10) })
    }
  ];

  const answer = ({ op, a, b }) => tidy({ "+": a + b, "-": a - b, "×": a * b, "÷": a / b, "%": a * b / 100, off: b - a * b / 100 }[op]);

  function show({ op, a, b }) {
    if (op === "%") return `${say(a)}% of ${say(b)}`;
    if (op === "off") return `${say(a)}% off $${say(b)}`;
    if (op === "×" && a === b) return `${say(a)}²`;
    return `${say(a)} ${op === "-" ? "−" : op} ${say(b)}`;
  }

  // Reads a typed problem, such as "48 x 5", "15% of 80", "30% off $60" or "65 squared". Returns null if it isn't one.
  function read(text) {
    const t = text.toLowerCase().replace(/,(?=\d{3}\b)/g, "").replace(/[$=?]/g, " ").replace(/\s+/g, " ").trim(), n = "(\\d+(?:\\.\\d+)?)";
    const match = shape => t.match(new RegExp(`^${shape}$`));
    let m;
    if ((m = match(`${n} ?(?:²|\\^ ?2|squared)`))) return { op: "×", a: +m[1], b: +m[1] };
    if ((m = match(`${n} ?(?:%|percent) ?off(?: of)? ?${n}`))) return { op: "off", a: +m[1], b: +m[2] };
    if ((m = match(`${n} ?(?:%|percent) ?(?:of|x|×|\\*) ?${n}`))) return { op: "%", a: +m[1], b: +m[2] };
    if ((m = match(`${n} ?(\\+|plus|-|−|–|minus|x|×|\\*|times|÷|/|divided by|over) ?${n}`))) {
      const op = { "+": "+", plus: "+", "-": "-", "−": "-", "–": "-", minus: "-", "÷": "÷", "/": "÷", "divided by": "÷", over: "÷" }[m[2]] || "×";
      return { op, a: +m[1], b: +m[3] };
    }
    return null;
  }

  // The tricks that fit a problem, the quickest first. The everyday ones come last, since they fit nearly everything.
  const QUICKEST = ["square", "middle", "eleven", "quarter", "five", "nine", "double", "flip", "round", "off", "fifth", "ten", "up", "tens", "split"];
  function tricksFor(p) {
    const whole = Number.isInteger(p.a) && Number.isInteger(p.b);
    return QUICKEST.map(id => TRICKS.find(t => t.id === id)).filter(t => (whole || t.topic === "percent" || t.id === "fifth") && t.fits(p));
  }

  return { TOPICS, TRICKS, answer, show, read, say, tricksFor };
})();
