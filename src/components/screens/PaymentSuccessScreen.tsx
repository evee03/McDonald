import React from 'react';
import { useKioskStore } from '../../store/kioskStore';
import { eventLogger } from '../../logger/eventLogger';
import { useT } from '../../i18n';
import { BottomBar } from '../common/BottomBar';
import { BrandLogo } from '../common/BrandLogo';
import { isFileStudyMode } from '../../study/fileStudy';

export const PaymentSuccessScreen: React.FC = () => {
  const t = useT();
  const { activeScenario, resetAll, setScenario, interfaceVersion, studyPhase } = useKioskStore();
  const isFinalScenario = activeScenario === 'S3';
  // Po S3 pierwszej wersji uczestnik czeka na badacza; po S3 drugiej wersji badanie się kończy
  const isWaitingForSecondPart = !isFileStudyMode && isFinalScenario && studyPhase === 0;
  const isStudyFinished = !isFileStudyMode && isFinalScenario && studyPhase === 1;

  const handleFinishNow = (e: React.MouseEvent) => {
    eventLogger.logTouch('AOI_cel', 'Zakończono zamówienie (Nowe zamówienie)', e, 'payment-success');
    if (activeScenario === 'S1') setScenario('S2');
    if (activeScenario === 'S2') setScenario('S3');
    resetAll();
  };

  return (
    <div className="kiosk-page-view payment-success-page">
      <header className="success-header">
        <BrandLogo variant="standalone" as="div" className="kiosk-neutral-logo" />
      </header>

      <main className="success-body-center">
        <div className="success-green-check-circle">✓</div>

        <h1 className="success-headline">{t('Dziękujemy za zamówienie!')}</h1>
        <p className="success-subheading">{t('Płatność została pomyślnie zrealizowana.')}</p>

        {!isFileStudyMode && !isFinalScenario && (
          <button
            type="button"
            className="btn-success-finish"
            onClick={handleFinishNow}
            data-aoi="AOI_cel"
          >
            {t('Zakończ')}
          </button>
        )}
      </main>

      {/* Wersja B: pasek dostępności także na ekranie potwierdzenia */}
      {interfaceVersion === 'B' && <BottomBar />}

      {/* Tryb pliku badawczego: koniec zadania, kolejny bodziec uruchamia badacz w iMotions */}
      {isFileStudyMode && (
        <div className="kiosk-modal-backdrop">
          <div
            className="scenario-thanks-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-done-title"
          >
            <h2 id="task-done-title">{t('Zadanie zakończone')}</h2>
            <p>{t('Dziękujemy. Poczekaj na prowadzącego badanie.')}</p>
          </div>
        </div>
      )}

      {isWaitingForSecondPart && (
        <div className="kiosk-modal-backdrop">
          <div
            className="scenario-thanks-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="study-break-title"
          >
            <h2 id="study-break-title">{t('Pierwsza część zakończona')}</h2>
            <p>{t('Dziękujemy. Poczekaj na prowadzącego badanie — za chwilę rozpocznie się druga część.')}</p>
          </div>
        </div>
      )}

      {isStudyFinished && (
        <div className="kiosk-modal-backdrop">
          <div
            className="scenario-thanks-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="scenario-thanks-title"
          >
            <h2 id="scenario-thanks-title">{t('Dziękujemy')}</h2>
            <p>{t('Wszystkie scenariusze zostały zakończone.')}</p>
          </div>
        </div>
      )}
    </div>
  );
};
