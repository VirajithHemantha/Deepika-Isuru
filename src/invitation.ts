/** Couple names shared by the invitation and the /admin link generator. */
export const brideName = "Deepika";
export const groomName = "Isuru";

/**
 * `code` travels in the link (?t=mr) so the invitation can rebuild the display name.
 * "Dear" has no code: the greeting already starts with "Dear", so the name is used as is.
 */
export const prefixes = [
  { label: "Mr.", code: "mr", format: (name: string) => `Mr. ${name}` },
  { label: "Mrs.", code: "mrs", format: (name: string) => `Mrs. ${name}` },
  { label: "Miss", code: "miss", format: (name: string) => `Miss ${name}` },
  { label: "Mr. & Mrs.", code: "couple", format: (name: string) => `Mr. & Mrs. ${name}` },
  { label: "Family", code: "family", format: (name: string) => `${name} and Family` },
  { label: "Dear", code: "", format: (name: string) => name },
] as const;

export type PrefixLabel = (typeof prefixes)[number]["label"];

const MAX_NAME_LENGTH = 80;

export const cleanName = (name: string) => name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH).trim();

const findPrefix = (label: PrefixLabel) => prefixes.find((p) => p.label === label)!;

export const getDisplayName = (label: PrefixLabel, name: string) => findPrefix(label).format(cleanName(name));

export const getGreeting = (displayName: string) => `Dear ${displayName} ❤️`;

/** encodeURIComponent leaves . ! ' ( ) * alone, and chat apps often drop them from the end of a link. */
const encodeName = (name: string) =>
  encodeURIComponent(name).replace(/[.!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

export function buildGuestLink(baseUrl: string, label: PrefixLabel, name: string) {
  const { code } = findPrefix(label);
  return `${baseUrl}/${encodeName(cleanName(name))}${code ? `?t=${code}` : ""}`;
}

/** Guest display name from the current URL, or "" for the general invitation. */
export function readGuestName({ pathname, search }: { pathname: string; search: string }) {
  let name: string;
  try {
    name = cleanName(decodeURIComponent(pathname.replace(/^\/+|\/+$/g, "")));
  } catch {
    return "";
  }
  if (!name || name.toLowerCase() === "index.html") return "";
  const code = new URLSearchParams(search).get("t");
  const prefix = code ? prefixes.find((p) => p.code === code) : undefined;
  return prefix ? prefix.format(name) : name;
}

export const buildMessage = (displayName: string, link: string) => `${getGreeting(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${groomName} & ${brideName}`;
