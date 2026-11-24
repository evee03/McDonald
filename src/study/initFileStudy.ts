import { eventLogger } from '../logger/eventLogger';
import { useKioskStore } from '../store/kioskStore';
import {
  FIXED_VERSION,
  getStoredOrder,
  getStoredParticipant,
  isFileStudyMode,
  resolveScenarioForThisLoad,
} from './fileStudy';

/**
 * Start strony w trybie pliku badawczego (A.html / B.html).
 * Wywoływane raz, przed pierwszym renderem:
 * - wersja z pliku, kod uczestnika i kolejność z localStorage,
 * - scenariusz: kolejne wczytanie pliku tej wersji (S1 → S2 → S3) albo #S1/#S2/#S3 w adresie,
 * - logi bieżącego wczytania zapisywane w localStorage.
 */
export const initFileStudy = () => {
  if (!isFileStudyMode || !FIXED_VERSION) return;

  const participantId = getStoredParticipant();
  const order = getStoredOrder();
  const scenario = resolveScenarioForThisLoad(participantId, FIXED_VERSION);

  eventLogger.configure({ participantId, order, version: FIXED_VERSION });
  eventLogger.enablePersistence();
  eventLogger.setScenario(scenario);

  useKioskStore.setState({
    interfaceVersion: FIXED_VERSION,
    participantId,
    studyOrder: order,
    activeScenario: scenario,
  });
};

/** Start pomiaru zadania po pierwszym wyrenderowaniu ekranu powitalnego (bez okna „Zadanie N”). */
export const startFileStudyTask = () => {
  if (!isFileStudyMode) return;
  eventLogger.startTask();
};
