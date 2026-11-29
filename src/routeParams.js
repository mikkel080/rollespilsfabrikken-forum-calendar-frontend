// vue-router 4 gives '' for a missing optional param (/forum against /forum/:forum?);
// vue-router 3 gave undefined, and the code reading it relies on that.
export default function optionalParam(value) {
  return value === '' ? undefined : value;
}
