import React, { useState } from 'react';
import { eventLogger, type ResearchScenario } from '../../logger/eventLogger';
import { useKioskStore } from '../../store/kioskStore';
import {
  FIXED_VERSION,
  getLogKeys,
  resetLoadCounts,
  setLoadCount,
  setStoredOrder,
  setStoredParticipant,
  storageAvailable,
  type StudyOrderLabel,
} from '../../study/fileStudy';

/**
 * Sekcja panelu badacza dla plików A.html / B.html (bodźce iMotions).
 * Kod uczestnika i kolejność są zapamiętywane w localStorage i obowiązują dla kolejnych wczytań strony.
 */
export const FileStudySection: React.FC = () => {
  const { participantId, studyOrder, activeScenario } = useKioskStore();
  const [participantDraft, setParticipantDraft] = useState(participantId);
  const [copyStatus, setCopyStatus] = useState('');
  const storedEvents = eventLogger.getStoredEvents(participantId);
  const storedTasks = new Set(storedEvents.filter((e) => e.zdarzenie === 'scenariusz_start').map((e) => `${e.wersja}-${e.scenariusz}`));

  // Zmiana uczestnika = nowa sesja od S1; strona wczytuje się ponownie jako S1 nowego uczestnika
  const applyParticipant = (id: string) => {
    const next = id.trim() || 'P01';
    if (next === participantId) return;
    setStoredParticipant(next);
    resetLoadCounts(next);
    window.location.reload();
  };

  const handleNextParticipant = () => {
    const match = participantId.trim().match(/^(.*?)(\d+)$/);
    const next = match
      ? `${match[1]}${String(Number(match[2]) + 1).padStart(match[2].length, '0')}`
      : `${participantId.trim() || 'P'}01`;
    applyParticipant(next);
  };

  const handleOrderChange = (order: StudyOrderLabel) => {
    setStoredOrder(order);
    eventLogger.configure({ participantId, order, version: FIXED_VERSION ?? undefined });
    window.location.reload();
  };

  const handleScenarioChange = (scenario: ResearchScenario) => {
    if (!FIXED_VERSION) return;
    // Korekta etykiety bieżącego zadania; kolejne wczytanie pliku będzie następnym scenariuszem
    eventLogger.relabelScenario(scenario);
    setLoadCount(participantId, FIXED_VERSION, Number(scenario.slice(1)));
    useKioskStore.setState({ activeScenario: scenario });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(eventLogger.getStoredCSV(participantId));
      setCopyStatus('Skopiowano CSV do schowka');
    } catch {
      setCopyStatus('Schowek niedostępny — użyj „Pobierz CSV”');
    }
  };

  const handleClear = () => {
    if (!window.confirm('Usunąć wszystkie zapisane logi ze wszystkich sesji w tej przeglądarce? Tej operacji nie można cofnąć.')) return;
    eventLogger.clearStoredLogs();
    resetLoadCounts(participantId);
    window.location.reload();
  };

  return (
    <>
      <div className="panel-section-title">BADANIE iMOTIONS — PLIK WERSJI {FIXED_VERSION}</div>

      {!storageAvailable() && (
        <div className="dev-scenario-instruction">
          Uwaga: przeglądarka blokuje localStorage — logi nie przetrwają przejścia do kolejnego bodźca. Pobierz CSV po każdym zadaniu.
        </div>
      )}

      <div className="dev-row">
        <label htmlFor="dev-participant-input">Kod uczestnika:</label>
        <input
          id="dev-participant-input"
          type="text"
          value={participantDraft}
          onChange={(e) => setParticipantDraft(e.target.value)}
          onBlur={(e) => applyParticipant(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') applyParticipant(participantDraft); }}
          className="dev-input-field"
        />
      </div>

      <div className="dev-row">
        <label htmlFor="dev-order-select">Kolejność (etykieta w CSV):</label>
        <select id="dev-order-select" value={studyOrder}
          onChange={(e) => handleOrderChange(e.target.value as StudyOrderLabel)} className="dev-select-field">
          <option value="AB">AB</option>
          <option value="BA">BA</option>
        </select>
      </div>

      <div className="dev-row">
        <label htmlFor="dev-scenario-select">Bieżące zadanie:</label>
        <select id="dev-scenario-select" value={activeScenario}
          onChange={(e) => handleScenarioChange(e.target.value as ResearchScenario)} className="dev-select-field">
          <option value="S1">S1</option>
          <option value="S2">S2</option>
          <option value="S3">S3</option>
        </select>
      </div>

      <div className="dev-scenario-instruction">
        Zapisane zadania uczestnika {participantId}: {storedTasks.size ? [...storedTasks].sort().join(', ') : 'brak'}
        {' '}({storedEvents.length} zdarzeń, fragmentów w przeglądarce: {getLogKeys().length})
      </div>

      <div className="quick-nav-buttons">
        <button type="button" onClick={() => eventLogger.downloadStoredCSV(participantId)} className="dev-btn-small">Pobierz CSV (cała sesja)</button>
        <button type="button" onClick={handleCopy} className="dev-btn-small">Kopiuj CSV</button>
        <button type="button" onClick={handleNextParticipant} className="dev-btn-small">Następny uczestnik</button>
        <button type="button" onClick={handleClear} className="dev-btn-small">Wyczyść zapisane logi</button>
      </div>
      {copyStatus && <div className="dev-screen-info">{copyStatus}</div>}
    </>
  );
};
