function get<T>(key: string): T | null {
  const unparsed = localStorage.getItem(key);
  if (unparsed) return JSON.parse(unparsed);
  else return null;
}

function set<T>(key: string, value: T) {
  const valueString = typeof value === "string" ? value : JSON.stringify(value);
  localStorage.setItem(key, valueString);
}

export default {
  get,
  set,
};
