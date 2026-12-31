/*
  The month code trick for finding the weekday of any date from 1800 to 2199.

    month code + day + year code + century code, less 1 for January or February of a leap year.
    Take away 7s, and what's left is the weekday: 0 is Sunday, 6 is Saturday.
*/
window.Trick = (() => {
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MONTH_CODES = [0, 3, 3, 6, 1, 4, 6, 2, 5, 0, 3, 5];
  const CENTURY_CODES = { 18: 2, 19: 0, 20: 6, 21: 4 };
  const FIRST = 1800, LAST = 2199;

  const isLeap = y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const daysIn = (y, m) => m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;

  // Each number that gets added up. Months count from 1.
  function solve(y, m, d) {
    const two = y % 100, fours = Math.floor(two / 4);
    const parts = { month: MONTH_CODES[m - 1], day: d, year: (two + fours) % 7, century: CENTURY_CODES[Math.floor(y / 100)], leap: isLeap(y) && m < 3 ? 1 : 0 };
    const total = parts.month + parts.day + parts.year + parts.century - parts.leap;
    return { ...parts, two, fours, total, weekday: total % 7 };
  }

  return { DAYS, MONTHS, MONTH_CODES, CENTURY_CODES, FIRST, LAST, isLeap, daysIn, solve };
})();
