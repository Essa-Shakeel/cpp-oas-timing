# CPP & OAS Timing

Take CPP at 60, 65 or 70? Break-even ages and lifetime totals, side by side.

**Live demo: [essa-shakeel.github.io/cpp-oas-timing/](https://essa-shakeel.github.io/cpp-oas-timing/)**

[![CPP & OAS Timing screenshot](assets/preview.png)](https://essa-shakeel.github.io/cpp-oas-timing/)

[![tests](https://github.com/Essa-Shakeel/cpp-oas-timing/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/cpp-oas-timing/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #61 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Canadian Tax & Accounts.

## Features

- Monthly CPP at 60, 65, 70 or any age, with the 0.6% and 0.7% monthly adjustments
- OAS deferral from 65 to 70 at 0.6% per month
- Cumulative income chart by age for each start option
- Break-even age where a later CPP start catches up
- Optional indexation and discount rate

## How it works

CPP starting at age `a` pays `CPP65 x (1 - 0.006 x months early)` before 65 or `CPP65 x (1 + 0.007 x months late)` after 65. OAS deferral pays `OAS65 x (1 + 0.006 x months late)`. The lifetime total sums each monthly payment to the planning age, and the break-even is the first month where the later start's running total reaches the earlier one's.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/cpp-oas-timing.git
cd cpp-oas-timing
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
