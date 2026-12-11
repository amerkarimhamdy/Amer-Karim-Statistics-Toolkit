# Amer Karim - Statistics Toolkit

The statistics the Thanawiya maths paper and any lab report need, as a working page: the mean, the
median, the mode (with ties reported), the range, the quartiles and the interquartile range, the sample
and population variance, the standard deviation, z scores, outliers by the 1.5 IQR rule, the correlation
of two sets of readings and the least squares line through them.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **Centre**: mean, median (odd and even counts), and every mode when there is a tie, with "no mode"
  said plainly when every value is different.
- **Spread**: range, sample variance (dividing by n-1), population variance (dividing by n), and the
  standard deviation.
- **Quartiles** by the halves method the course uses, the interquartile range, and the outlier fences at
  1.5 IQR with the values outside them listed.
- **z score** for one reading against the set, refusing a set with no spread.
- **Correlation and regression**: Pearson r, the slope and intercept of the least squares line, and a
  prediction at a chosen x.
- Refusals: an empty list, a value that is not a number, two lists of different lengths, a set where x
  never changes and a single reading where a spread is needed all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/stats.test.mjs` - the suite.

## License

MIT, Amer Karim.