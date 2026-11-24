import type { ResearchScenario, ResearchVersion } from '../logger/eventLogger';

/**
 * Tryb pliku badawczego (A.html / B.html dla iMotions).
 * Wersja jest wpisywana na stałe podczas budowania (`npm run build:imotions`),
 * w trybie deweloperskim i zwykłym buildzie stała ma wartość null.
 */
declare const __KIOSK_FIXED_VERSION__: ResearchVersion | null;

export const FIXED_VERSION: ResearchVersion | null =
  typeof __KIOSK_FIXED_VERSION__ === 'undefined' ? null : __KIOSK_FIXED_VERSION__;

/** true = strona działa jako bodziec iMotions: jedno wczytanie strony = jedno zadanie. */
export const isFileStudyMode = FIXED_VERSION !== null;

export type StudyOrderLabel = 'AB' | 'BA';

const KEY_PARTICIPANT = 'kiosk.participant';
const KEY_ORDER = 'kiosk.order';
const KEY_LOAD_COUNT = 'kiosk.loadCount';
export const LOG_KEY_PREFIX = 'kiosk.log.';

/* localStorage może być niedostępny (tryb prywatny, zablokowane dane) — wszystkie odczyty i zapisy są zabezpieczone. */
const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // brak miejsca lub zablokowany zapis — logi pozostają w pamięci strony
  }
};

const remove = (key: string) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignorujemy
  }
};

export const storageAvailable = (): boolean => {
  try {
    const probe = '__kiosk_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
};

export const getStoredParticipant = () => read(KEY_PARTICIPANT) || 'P01';
export const setStoredParticipant = (id: string) => write(KEY_PARTICIPANT, id.trim() || 'P01');

export const getStoredOrder = (): StudyOrderLabel => (read(KEY_ORDER) === 'BA' ? 'BA' : 'AB');
export const setStoredOrder = (order: StudyOrderLabel) => write(KEY_ORDER, order);

const loadCountKey = (participant: string, version: ResearchVersion) => `${KEY_LOAD_COUNT}.${participant}.${version}`;

/** Ile razy wczytano plik danej wersji dla uczestnika (= numer bieżącego scenariusza). */
export const setLoadCount = (participant: string, version: ResearchVersion, count: number) =>
  write(loadCountKey(participant, version), String(count));

export const resetLoadCounts = (participant: string) => {
  remove(loadCountKey(participant, 'A'));
  remove(loadCountKey(participant, 'B'));
};

const scenarioFromHash = (): ResearchScenario | null => {
  const match = window.location.hash.match(/^#?(S[123])$/i);
  return match ? (match[1].toUpperCase() as ResearchScenario) : null;
};

/**
 * Scenariusz dla bieżącego wczytania strony:
 * - adres z końcówką #S1 / #S2 / #S3 wymusza scenariusz,
 * - w przeciwnym razie kolejne wczytania pliku tej wersji to S1, S2, S3.
 */
export const resolveScenarioForThisLoad = (participant: string, version: ResearchVersion): ResearchScenario => {
  const fromHash = scenarioFromHash();
  const previous = Number(read(loadCountKey(participant, version))) || 0;
  const current = fromHash ? Number(fromHash.slice(1)) : Math.min(previous + 1, 3);
  setLoadCount(participant, version, current);
  return `S${current}` as ResearchScenario;
};

/** Wszystkie klucze z zapisanymi fragmentami logu (jeden fragment = jedno wczytanie strony). */
export const getLogKeys = (): string[] => {
  try {
    return Object.keys(window.localStorage).filter((key) => key.startsWith(LOG_KEY_PREFIX));
  } catch {
    return [];
  }
};

export const readLogChunk = <T>(key: string): T[] => {
  try {
    const parsed = JSON.parse(read(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const writeLogChunk = (key: string, events: unknown[]) => write(key, JSON.stringify(events));

export const clearAllLogs = () => getLogKeys().forEach(remove);
