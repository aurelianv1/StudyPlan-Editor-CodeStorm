export function createSseParser() {
  let buffer = "";

  return {
    push(chunk: string): string[] {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      return lines
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice("data:".length).trim());
    },
  };
}

export const SSE_DONE = "[DONE]";
