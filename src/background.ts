import { normalizeQuery } from './lib/validation';

// Service Worker: Kontextmenü (US-04), Hotkey (US-05), Extension-Symbol -> Homepage.
// Der markierte Text geht über chrome.storage.session ans Side Panel (siehe sidepanel/SidePanel.tsx).

const MENU_ID = 'context-ai-explain';
const COMMAND = 'explain-selection';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    // Nur bei markiertem Text. Auf chrome://-Seiten und im Web Store zeigt Chrome den Eintrag nicht.
    chrome.contextMenus.create({ id: MENU_ID, title: 'Mit context.ai erklären', contexts: ['selection'] });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab) return;
  // sidePanel.open muss direkt in der Nutzeraktion laufen, also vor jedem await.
  openPanel(tab.windowId);
  void sendQuery(info.selectionText ?? '');
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== COMMAND || !tab) return;
  openPanel(tab.windowId);
  // Nichts markiert -> leerer Text -> Side Panel mit leerem Suchfeld.
  void readSelection(tab.id).then(sendQuery);
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('home.html') });
});

function openPanel(windowId: number) {
  chrome.sidePanel.open({ windowId }).catch((err) => console.warn('[context.ai] Side Panel:', err));
}

function sendQuery(text: string) {
  // `at` sorgt dafür, dass auch derselbe Begriff ein zweites Mal als Änderung ankommt.
  return chrome.storage.session.set({ pendingQuery: { text: normalizeQuery(text), at: Date.now() } });
}

async function readSelection(tabId: number | undefined): Promise<string> {
  if (tabId === undefined) return '';
  try {
    const results = await chrome.scripting
      .executeScript({ target: { tabId, allFrames: true }, func: getPageSelection })
      .catch(() => chrome.scripting.executeScript({ target: { tabId }, func: getPageSelection }));
    const texts = results.map((r) => r.result).filter((t): t is string => typeof t === 'string');
    return texts.find((t) => t.trim()) ?? '';
  } catch {
    // Seiten ohne Zugriff (chrome://, Web Store, PDF-Viewer)
    return '';
  }
}

// Läuft im Kontext der Webseite, darf daher nichts von außen verwenden.
function getPageSelection(): string {
  const el = document.activeElement;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const { selectionStart: start, selectionEnd: end } = el;
    if (start !== null && end !== null && end > start) return el.value.slice(start, end);
  }
  return window.getSelection()?.toString() ?? '';
}
