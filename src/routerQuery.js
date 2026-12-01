/*
 * Query-string handling copied from vue-router 3.0.6 (MIT, Evan You), which the Vue 2 app used.
 * vue-router 4 encodes differently (e.g. leaves ':' unescaped and writes spaces as '+'), so
 * without these the address bar would show different URLs for the same page.
 * Passing a custom stringifyQuery also makes vue-router 4 keep the query values as given on
 * in-app navigation (numbers stay numbers), as vue-router 3 did.
 */
const encodeReserveRE = /[!'()*]/g;
const encodeReserveReplacer = (c) => `%${c.charCodeAt(0).toString(16)}`;
const commaRE = /%2C/g;

// fixed encodeURIComponent which is more conformant to RFC3986:
// - escapes [!'()*]
// - preserve commas
const encode = (str) => encodeURIComponent(str)
  .replace(encodeReserveRE, encodeReserveReplacer)
  .replace(commaRE, ',');

const decode = decodeURIComponent;

function parseQueryV3(query) {
  const res = {};

  const trimmed = query.trim().replace(/^(\?|#|&)/, '');

  if (!trimmed) {
    return res;
  }

  trimmed.split('&').forEach((param) => {
    const parts = param.replace(/\+/g, ' ').split('=');
    const key = decode(parts.shift());
    const val = parts.length > 0
      ? decode(parts.join('='))
      : null;

    if (res[key] === undefined) {
      res[key] = val;
    } else if (Array.isArray(res[key])) {
      res[key].push(val);
    } else {
      res[key] = [res[key], val];
    }
  });

  return res;
}

// vue-router 3 ignored a malformed query (resolveQuery caught the URIError) instead of failing.
export function parseQuery(query) {
  try {
    return parseQueryV3(query);
  } catch (e) {
    return {};
  }
}

// Same as vue-router 3's stringifyQuery, minus the leading '?' (vue-router 4 adds it).
export function stringifyQuery(obj) {
  const res = obj ? Object.keys(obj).map((key) => {
    const val = obj[key];

    if (val === undefined) {
      return '';
    }

    if (val === null) {
      return encode(key);
    }

    if (Array.isArray(val)) {
      const result = [];
      val.forEach((val2) => {
        if (val2 === undefined) {
          return;
        }
        if (val2 === null) {
          result.push(encode(key));
        } else {
          result.push(`${encode(key)}=${encode(val2)}`);
        }
      });
      return result.join('&');
    }

    return `${encode(key)}=${encode(val)}`;
  }).filter((x) => x.length > 0).join('&') : null;
  return res || '';
}
