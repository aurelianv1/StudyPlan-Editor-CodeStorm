import type { Section } from "./types";

export interface SectionEdit {
  title: string;
  content: string;
}

const OPEN_TAG = /\[\[\s*SEC[TȚ]IUNE\s*:\s*([^\]\n]+?)\s*\]\]/gi;
const CLOSE_TAG = /\[\[\s*\/\s*SEC[TȚ]IUNE\s*\]\]/gi;
const EDIT_BLOCK =
  /\[\[\s*SEC[TȚ]IUNE\s*:\s*([^\]\n]+?)\s*\]\]([\s\S]*?)\[\[\s*\/\s*SEC[TȚ]IUNE\s*\]\]/gi;

export function normalizeTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/^\s*\d+(\.\d+)*\.?\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseSectionEdits(answer: string): SectionEdit[] {
  return Array.from(answer.matchAll(EDIT_BLOCK), ([, title, content]) => ({
    title: title.trim(),
    content: content.trim(),
  }));
}

export function applySectionEdits(
  sections: Section[],
  edits: SectionEdit[],
): { sections: Section[]; changedIds: string[] } {
  const result = sections.map((section) => ({ ...section }));
  const changedIds: string[] = [];

  for (const edit of edits) {
    const wanted = normalizeTitle(edit.title);
    let target = result.find((section) => normalizeTitle(section.title) === wanted);
    if (!target) {
      target = { id: nextId(result), title: edit.title, content: "" };
      result.push(target);
    }
    target.content = edit.content;
    changedIds.push(target.id);
  }
  return { sections: result, changedIds };
}

function nextId(sections: Section[]): string {
  const ids = new Set(sections.map((section) => section.id));
  let candidate = sections.length + 1;
  while (ids.has(String(candidate))) candidate += 1;
  return String(candidate);
}

export function formatAssistantText(answer: string): string {
  return answer
    .replace(OPEN_TAG, "✏️ $1")
    .replace(CLOSE_TAG, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function sectionsToText(sections: Section[]): string {
  return sections.map((section) => `## ${section.title}\n${section.content}`).join("\n\n");
}
