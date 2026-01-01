import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const LOG_ENTRIES = [];
const FILENAME = 'ai_conversation_log.md';

export async function appendLog(entry) {
  const now = entry.timestamp || new Date().toISOString();
  LOG_ENTRIES.push({ ...entry, timestamp: now });
}

function productBlock(product) {
  if (!product) return '';
  try {
    return `\n\n**Product (JSON):**\n\n\`\`\`json\n${JSON.stringify(product, null, 2)}\n\`\`\`\n`;
  } catch (e) {
    return `\n\n**Product:** ${String(product)}\n`;
  }
}

function rawBlock(raw) {
  if (!raw) return '';
  try {
    return `\n\n**Raw AI Response:**\n\n\`\`\`\n${raw}\n\`\`\`\n`;
  } catch (e) {
    return `\n\n**Raw AI Response:**\n\n${String(raw)}\n`;
  }
}

function buildMarkdown() {
  const header = `# AI Conversation Log\n\nExported: ${new Date().toISOString()}\n\n`;
  const body = LOG_ENTRIES
    .map((e) => {
      const role = (e.role || 'unknown').toUpperCase();
      const time = e.timestamp || new Date().toISOString();
      const text = e.text ? `${e.text}\n` : '';
      const prod = productBlock(e.product);
      const raw = rawBlock(e.raw);
      return `**${role}** — ${time}\n\n${text}${prod}${raw}\n---\n`;
    })
    .join('\n');
  return header + body;
}

export async function exportLog() {
  const md = buildMarkdown();
  const path = FileSystem.documentDirectory + FILENAME;
  await FileSystem.writeAsStringAsync(path, md, { encoding: FileSystem.EncodingType.UTF8 });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing not available on this device/environment.');
  }
  await Sharing.shareAsync(path, { mimeType: 'text/markdown' });
}
