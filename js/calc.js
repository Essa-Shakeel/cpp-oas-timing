// CPP and OAS timing math. Pure functions with no DOM access, unit-tested in Node.
import { clamp } from './fin.js';

/**
 * Government figures for the benefit rules. Verify for the current year before publishing.
 * Functions take `rates` as a parameter so tests can pass their own values.
 */
export const RATES = {
  asOf: 2026,
  cppMinAge: 60,
  cppMaxAge: 70,
  cppEarlyPerMonth: 0.006, // reduction per month before 65
  cppLatePerMonth: 0.007, // increase per month after 65
  oasMinAge: 65,
  oasMaxAge: 70,
  oasDeferPerMonth: 0.006, // increase per month deferred past 65
  valueAge: 65, // present values are stated at this age
};

/** Monthly CPP starting at startAge, from the full pension (cpp65) payable at 65. */
export function cppAt(cpp65, startAge, rates = RATES) {
  const age = clamp(Number(startAge) || 0, rates.cppMinAge, rates.cppMaxAge);
  const months = Math.round((age - 65) * 12);
  const factor = months < 0 ? 1 - rates.cppEarlyPerMonth * -months : 1 + rates.cppLatePerMonth * months;
  return Math.max(0, Number(cpp65) || 0) * factor;
}

/** Monthly OAS starting at startAge (65 to 70). Deferral adds a fixed amount per month. */
export function oasAt(oas65, startAge, rates = RATES) {
  const age = clamp(Number(startAge) || 0, rates.oasMinAge, rates.oasMaxAge);
  return Math.max(0, Number(oas65) || 0) * (1 + rates.oasDeferPerMonth * Math.round((age - 65) * 12));
}

/**
 * Total of monthly payments from startAge up to toAge (ages in years, capped at 110).
 * growth and discount are yearly fractions. With a discount the total is a present value at rates.valueAge.
 */
export function totalTo(monthly, startAge, toAge, growth = 0, discount = 0, rates = RATES) {
  const m0 = Math.round(startAge * 12);
  const m1 = Math.round(Math.min(toAge, 110) * 12);
  let total = 0;
  for (let m = m0; m < m1; m++) {
    const amt = monthly * (1 + growth) ** Math.floor((m - m0) / 12);
    total += discount ? amt * (1 + discount) ** (-((m + 0.5) / 12 - rates.valueAge)) : amt;
  }
  return total;
}

/**
 * Age at which the later CPP start catches up with the earlier one on cumulative totals.
 * Returns null when it never happens before age 110.
 */
export function breakEven(earlyMonthly, earlyAge, lateMonthly, lateAge, growth = 0, discount = 0) {
  if (!(lateMonthly > 0)) return null;
  for (let m = Math.round(lateAge * 12) + 1; m <= 110 * 12; m++) {
    const x = m / 12;
    if (totalTo(lateMonthly, lateAge, x, growth, discount) >= totalTo(earlyMonthly, earlyAge, x, growth, discount)) return x;
  }
  return null;
}

/**
 * Full comparison. Inputs use UI units: cpp65 and oas65 are monthly amounts, ages are years,
 * indexation and discount are percents (5 means 5%).
 */
export function analyze(inputs, rates = RATES) {
  const i = inputs || {};
  const g = (Number(i.indexation) || 0) / 100;
  const d = (Number(i.discount) || 0) / 100;
  const cpp65 = Math.max(0, Number(i.cpp65) || 0);
  const oas65 = Math.max(0, Number(i.oas65) || 0);
  const life = clamp(Number(i.lifeExp) || 0, 60, 110);
  const oasAge = clamp(Number(i.oasAge) || 65, rates.oasMinAge, rates.oasMaxAge);
  const custom = clamp(Number(i.customAge) || 65, rates.cppMinAge, rates.cppMaxAge);
  const oasTo = (x) => totalTo(oasAt(oas65, oasAge, rates), oasAge, x, g, d, rates);

  const options = [
    { label: 'Start at 60', age: 60 },
    { label: 'Start at 65', age: 65 },
    { label: 'Start at 70', age: 70 },
    { label: `Start at ${custom}`, age: custom },
  ].map((o) => {
    const monthly = cppAt(cpp65, o.age, rates);
    return { ...o, monthly, total: totalTo(monthly, o.age, life, g, d, rates) + oasTo(life) };
  });

  const labels = [];
  for (let a = 60; a <= life; a++) labels.push(a);
  const series = options.map((o) => ({
    name: o.label,
    data: labels.map((a) => totalTo(o.monthly, o.age, a, g, d, rates) + oasTo(a)),
  }));

  // Break-even compares CPP alone: OAS is paid the same way under every CPP choice.
  const breakEvens = [[0, 1], [1, 2], [0, 2]].map(([a, b]) => ({
    early: options[a].age,
    late: options[b].age,
    age: breakEven(options[a].monthly, options[a].age, options[b].monthly, options[b].age, g, d),
  }));

  const table = [];
  for (let a = 60; a <= 70; a++) {
    const cpp = cppAt(cpp65, a, rates);
    const oas = a >= rates.oasMinAge && a <= rates.oasMaxAge ? oasAt(oas65, a, rates) : null;
    table.push({ age: a, cpp, change: cpp65 > 0 ? cpp / cpp65 - 1 : 0, oas });
  }
  return { options, labels, series, breakEvens, table, lifeExp: life, oasAge };
}
