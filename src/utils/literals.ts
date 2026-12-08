export function jsString(text: string, quote: "'" | '"' = "'"): string {
  const json = JSON.stringify(text)
  return quote === '"' ? json : `'${json.slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'")}'`
}

// A JSX string has no escapes, decodes `&…;` entities, and Babel's JSX transform folds its line
// breaks, so any text that could change is written as an expression instead.
export function jsxAttribute(text: string): string {
  return /["\p{Cc}\u2028\u2029\p{Cs}]|&[#\w]+;/u.test(text) ? `{${jsString(text)}}` : `"${text}"`
}

// In an object literal a `__proto__` key sets the prototype instead of a property, so it is
// written as a computed key.
export function jsData(value: unknown): string {
  return JSON.stringify(value).replace(/([{,])"__proto__":/g, '$1["__proto__"]:')
}

export function commentText(text: string): string {
  return text.replaceAll('*/', '*\\/')
}
