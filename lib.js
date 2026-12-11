// Amer Karim Statistics Toolkit - centre, spread, quartiles, outliers, correlation and regression (no DOM)
(function (root) {
  'use strict';

  function numbers(list, name) {
    if (!Array.isArray(list) || list.length === 0) throw new Error('لازم تدخل ' + (name || 'قيم') + ' واحدة على الأقل');
    return list.map(function (v, i) {
      var n = Number(v);
      if (!isFinite(n)) throw new Error('القيمة رقم ' + (i + 1) + ' مش رقم');
      return n;
    });
  }
  function sorted(list) { return numbers(list).slice().sort(function (a, b) { return a - b; }); }

  function mean(list) {
    var a = numbers(list);
    return a.reduce(function (s, x) { return s + x; }, 0) / a.length;
  }

  function median(list) {
    var a = sorted(list);
    var mid = Math.floor(a.length / 2);
    return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
  }

  // Every value that occurs most often, so a tie is reported as a tie
  function mode(list) {
    var a = numbers(list);
    var counts = {}, best = 0;
    a.forEach(function (x) { counts[x] = (counts[x] || 0) + 1; if (counts[x] > best) best = counts[x]; });
    if (best === 1) return { modes: [], frequency: 1, noMode: true };
    var modes = Object.keys(counts).filter(function (k) { return counts[k] === best; }).map(Number).sort(function (x, y) { return x - y; });
    return { modes: modes, frequency: best, noMode: false };
  }

  function range(list) {
    var a = sorted(list);
    return a[a.length - 1] - a[0];
  }

  // Quartiles by the halves method the course uses: the median splits the data, then each half is split again
  function quartiles(list) {
    var a = sorted(list);
    var q2 = median(a);
    var mid = Math.floor(a.length / 2);
    var lower = a.length % 2 ? a.slice(0, mid) : a.slice(0, mid);
    var upper = a.length % 2 ? a.slice(mid + 1) : a.slice(mid);
    if (!lower.length || !upper.length) throw new Error('محتاج قيمتين على الأقل لحساب الأرباع');
    return { q1: median(lower), q2: q2, q3: median(upper), iqr: median(upper) - median(lower) };
  }

  function variance(list, sample) {
    var a = numbers(list);
    var m = mean(a);
    var ss = a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0);
    var denom = sample === false ? a.length : a.length - 1;
    if (denom <= 0) throw new Error('التباين بالعينة محتاج قيمتين على الأقل');
    return ss / denom;
  }
  function standardDeviation(list, sample) { return Math.sqrt(variance(list, sample)); }

  // How many standard deviations a value sits from the mean
  function zScore(value, list) {
    var m = mean(list), s = standardDeviation(list);
    if (!(s > 0)) throw new Error('الانحراف المعياري صفر، فمفيش z');
    return (Number(value) - m) / s;
  }

  // Values outside 1.5 IQR of the quartiles, which is the usual check for an outlier
  function outliers(list) {
    var a = sorted(list);
    var q = quartiles(a);
    var low = q.q1 - 1.5 * q.iqr, high = q.q3 + 1.5 * q.iqr;
    return { low: low, high: high, values: a.filter(function (x) { return x < low || x > high; }) };
  }

  function correlation(xs, ys) {
    var x = numbers(xs, 'x'), y = numbers(ys, 'y');
    if (x.length !== y.length) throw new Error('عدد قيم x لازم يساوي عدد قيم y');
    if (x.length < 2) throw new Error('الارتباط محتاج قيمتين على الأقل');
    var mx = mean(x), my = mean(y);
    var sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < x.length; i++) {
      sxy += (x[i] - mx) * (y[i] - my);
      sxx += (x[i] - mx) * (x[i] - mx);
      syy += (y[i] - my) * (y[i] - my);
    }
    if (sxx === 0 || syy === 0) throw new Error('مفيش تغير في القيم، فمفيش ارتباط');
    return sxy / Math.sqrt(sxx * syy);
  }

  // The least squares line y = a + b x
  function regression(xs, ys) {
    var x = numbers(xs, 'x'), y = numbers(ys, 'y');
    if (x.length !== y.length) throw new Error('عدد قيم x لازم يساوي عدد قيم y');
    if (x.length < 2) throw new Error('الانحدار محتاج قيمتين على الأقل');
    var mx = mean(x), my = mean(y);
    var sxy = 0, sxx = 0;
    for (var i = 0; i < x.length; i++) {
      sxy += (x[i] - mx) * (y[i] - my);
      sxx += (x[i] - mx) * (x[i] - mx);
    }
    if (sxx === 0) throw new Error('قيم x كلها زي بعضها، فمفيش خط انحدار');
    var slope = sxy / sxx;
    return { slope: slope, intercept: my - slope * mx };
  }
  function predict(line, x) {
    if (!line || typeof line.slope !== 'number') throw new Error('محتاج خط انحدار الأول');
    return line.intercept + line.slope * Number(x);
  }

  // Everything the page shows for one set of readings
  function summary(list) {
    var a = numbers(list);
    var m = mode(a);
    return {
      count: a.length,
      mean: mean(a),
      median: median(a),
      mode: m,
      range: range(a),
      variance: a.length > 1 ? variance(a) : null,
      sd: a.length > 1 ? standardDeviation(a) : null,
      quartiles: a.length >= 4 ? quartiles(a) : null
    };
  }

  var api = {
    mean: mean,
    median: median,
    mode: mode,
    range: range,
    quartiles: quartiles,
    variance: variance,
    standardDeviation: standardDeviation,
    zScore: zScore,
    outliers: outliers,
    correlation: correlation,
    regression: regression,
    predict: predict,
    summary: summary
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Stats = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);