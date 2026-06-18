export default function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") //    "how to fix" → "how-to-fix"
    .replace(/[^\w\-]+/g, "")//"how-to-fix?" → "how-to-fix"
    .replace(/\-\-+/g, "-");
}
