export function xmlCdata(xml: string, tag: string): string[] {
  const values: string[] = [];
  const cdata = new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "gi");
  for (const match of xml.matchAll(cdata)) {
    const value = decodeXmlText(match[1] ?? "");
    if (value) values.push(value);
  }
  if (values.length > 0) {
    return values;
  }
  const plain = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "gi");
  for (const match of xml.matchAll(plain)) {
    const value = decodeXmlText(match[1] ?? "");
    if (value) values.push(value);
  }
  return values;
}

export function xmlFirst(xml: string, tag: string): string | null {
  return xmlCdata(xml, tag)[0] ?? null;
}

export function xmlItems(xml: string): string[] {
  return xml.split(/<item\b[^>]*>/i).slice(1).map((chunk) => {
    const end = chunk.search(/<\/item>/i);
    return end >= 0 ? chunk.slice(0, end) : chunk;
  });
}

export function xmlItemFields(chunk: string): Record<string, string> {
  const fields: Record<string, string> = {};
  const tagged = chunk.matchAll(
    /<([A-Za-z0-9_]+)>([\s\S]*?)<\/\1>/g,
  );
  for (const match of tagged) {
    const key = match[1];
    const raw = match[2] ?? "";
    const value = decodeXmlText(raw);
    if (key && value && fields[key] == null) {
      fields[key] = value;
    }
  }
  return fields;
}

export function decodeXmlText(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
