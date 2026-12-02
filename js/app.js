// UI wiring for CPP & OAS Timing.
import { $, money, pct, readForm, onInput, kpis, table, ready } from './ui.js';
import { lineChart } from './chart.js';
import { analyze } from './calc.js';

const form = $('#inputs');

/** Age in years to "70 years 3 months". */
function ageText(x) {
  const m = Math.round(x * 12);
  const y = Math.floor(m / 12), r = m % 12;
  return `${y} years${r ? ` ${r} months` : ''}`;
}

function render() {
  const r = analyze(readForm(form));
  const [a60, a65, a70, custom] = r.options;
  const best = r.options.reduce((b, o) => (o.total > b.total ? o : b));

  kpis($('#kpis'), [
    { label: 'CPP at 60, per month', value: money(a60.monthly) },
    { label: 'CPP at 65, per month', value: money(a65.monthly) },
    { label: 'CPP at 70, per month', value: money(a70.monthly), tone: 'main' },
    { label: `Best lifetime total to ${r.lifeExp}`, value: money(best.total, 0), tone: 'good' },
  ]);

  const be = r.breakEvens[1];
  $('#verdict').textContent = `Up to age ${r.lifeExp}, starting CPP at ${best.age} pays the most in total. ` +
    (be.age === null
      ? 'Waiting from 65 to 70 never catches up before age 110.'
      : `Waiting from 65 to 70 breaks even at age ${ageText(be.age)}, so it pays only if you live past that.`);

  table($('#table'), ['Start age', 'CPP per month', 'Change vs 65', 'OAS per month'],
    r.table.map((x) => [String(x.age), money(x.cpp), pct(x.change, 1), x.oas === null ? '-' : money(x.oas)]),
    { num: [1, 2, 3] });

  table($('#totals'), ['Option', 'CPP per month', 'Total to planning age'],
    [a60, a65, a70, custom].map((o) => [o.label, money(o.monthly), money(o.total, 0)]),
    { num: [1, 2], highlight: [r.options.indexOf(best)] });

  table($('#breaks'), ['Compare CPP start', 'Later start catches up at'],
    r.breakEvens.map((b) => [`${b.early} vs ${b.late}`, b.age === null ? 'not before 110' : ageText(b.age)]),
    { num: [1] });

  lineChart($('#chart'), {
    labels: r.labels,
    series: r.series,
    y: (v) => money(v, 0),
  });
}

onInput(form, render);
render();
ready();
