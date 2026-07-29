import sanitizeHtml from "sanitize-html";

/**
 * Post content is authored in TipTap on the client, so the HTML that reaches
 * the API is attacker-controllable in principle. Sanitize on the server before
 * it is ever stored — the stored value is rendered with `dangerouslySetInnerHTML`.
 */
export function sanitizePostContent(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "em",
      "u",
      "s",
      "code",
      "pre",
      "blockquote",
      "h1",
      "h2",
      "h3",
      "h4",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "video",
      "source",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      video: ["src", "controls", "poster", "width", "height"],
      source: ["src", "type"],
    },
    allowedSchemes: ["http", "https"],
    // Force safe rel on outbound links even if the editor omitted it.
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
        target: "_blank",
      }),
    },
  });
}
