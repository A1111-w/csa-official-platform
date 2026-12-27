import DOMPurify from "dompurify"

const allowedTags = [
  "a",
  "b",
  "blockquote",
  "br",
  "code",
  "em",
  "h1",
  "h2",
  "h3",
  "i",
  "li",
  "ol",
  "p",
  "pre",
  "strong",
  "u",
  "ul",
]

const richTextPolicy = {
  ALLOWED_TAGS: allowedTags,
  ALLOWED_ATTR: ["href", "target", "rel"],
  FORBID_TAGS: ["script", "style", "iframe", "object", "embed"],
  FORBID_ATTR: ["style"],
}

export function sanitizeHtml(value?: string | null) {
  const html = value?.trim()

  if (!html) {
    return ""
  }

  return DOMPurify.sanitize(html, richTextPolicy)
}

export function sanitizeIntroductionHtml(value: string) {
  const template = document.createElement("template")
  const fragment = DOMPurify.sanitize(value, {
    ...richTextPolicy,
    ADD_TAGS: ["img"],
    ADD_ATTR: ["src", "alt"],
    RETURN_DOM_FRAGMENT: true,
  })
  // Editor and reader live at different route depths but serve the same public content.
  const base = new URL(import.meta.env.BASE_URL, window.location.origin)
  for (const image of fragment.querySelectorAll("img")) {
    const src = image.getAttribute("src")?.trim()
    if (src) {
      try {
        const url = new URL(src, base)
        if (url.protocol === "http:" || url.protocol === "https:") {
          image.setAttribute("src", url.origin === base.origin ? url.pathname + url.search + url.hash : url.href)
          continue
        }
      } catch { /* Remove unresolvable image URLs. */ }
    }
    image.remove()
  }
  if (!fragment.textContent?.trim() && !fragment.querySelector("img")) return ""
  template.content.append(fragment)
  return template.innerHTML
}
