import React, { useEffect, useState } from 'react';
import { useKioskStore } from '../../store/kioskStore';
import { eventLogger } from '../../logger/eventLogger';
import { useT } from '../../i18n';
import { Icon } from '../common/Icon';

export const DineOptionChangeModal: React.FC = () => {
  const t = useT();
  const { activeModal, closeModal, dineOption, setDineOption, currentScreen } = useKioskStore();

  const currentOption = dineOption || 'na-miejscu';
  // Domyślnie zaznaczona jest AKTUALNIE wybrana opcja, aby nie mylić użytkownika
  const [selectedOption, setSelectedOption] = useState<'na-miejscu' | 'na-wynos'>(currentOption);

  useEffect(() => {
    if (activeModal === 'dine-option-change') {
      setSelectedOption(dineOption || 'na-miejscu');
    }
  }, [activeModal, dineOption]);

  if (activeModal !== 'dine-option-change') return null;

  const targetOptionLabel = selectedOption === 'na-miejscu' ? t('Na Miejscu') : t('Na Wynos');
  const hasChanged = selectedOption !== currentOption;

  const handleCancel = (e: React.MouseEvent) => {
    eventLogger.logTouch('AOI_wstecz', 'Anuluj zmianę formy zamówienia', e, currentScreen);
    closeModal('AOI_wstecz');
  };

  const handleConfirm = (e: React.MouseEvent) => {
    if (hasChanged) {
      eventLogger.logTouch('AOI_cel', `Potwierdź zmianę formy zamówienia na: ${targetOptionLabel}`, e, currentScreen);
      setDineOption(selectedOption);
    } else {
      eventLogger.logTouch('AOI_cel', 'Zamknięcie okna bez zmiany formy zamówienia', e, currentScreen);
    }
    closeModal('AOI_cel');
  };

  return (
    <div className="kiosk-modal-backdrop" onClick={handleCancel}>
      <div
        className="kiosk-restart-dialog dine-change-dialog"
        onClick={(e) => e.stopPropagation()}
        data-aoi="AOI_cel"
      >
        <div className="dine-change-icon-bubble" aria-hidden="true">
          <Icon name="swap" size={26} />
        </div>

        <h2 className="restart-dialog-title">{t('Zmiana formy zamówienia')}</h2>
        <p className="restart-dialog-subtitle">
          {hasChanged
            ? `${t('Czy na pewno chcesz zmienić formę zamówienia na')} ${targetOptionLabel}? ${t('Wszystkie wybrane produkty zostaną zachowane.')}`
            : t('Wybierz formę zamówienia, na którą chcesz zmienić. Wszystkie wybrane produkty zostaną zachowane.')}
        </p>

        <div className="dine-change-cards-row">
          <button
            type="button"
            className={`dine-change-card ${selectedOption === 'na-miejscu' ? 'active' : ''} ${currentOption === 'na-miejscu' ? 'is-current' : ''}`}
            onClick={(e) => {
              eventLogger.logTouch('AOI_cel', 'Wybór w oknie dialogowym: Na Miejscu', e, currentScreen);
              setSelectedOption('na-miejscu');
            }}
            data-aoi="AOI_cel"
          >
            <span className="dine-change-card-icon" aria-hidden="true">
              <Icon name="dine-in" size={38} strokeWidth={1.9} />
            </span>
            <div className="dine-change-card-info">
              <span className="dine-change-card-title">{t('Na Miejscu')}</span>
              {currentOption === 'na-miejscu' && (
                <span className="dine-change-current-tag">{t('Aktualnie')}</span>
              )}
            </div>
            {selectedOption === 'na-miejscu' && (
              <span className="dine-change-check" aria-hidden="true">✓</span>
            )}
          </button>

          <button
            type="button"
            className={`dine-change-card ${selectedOption === 'na-wynos' ? 'active' : ''} ${currentOption === 'na-wynos' ? 'is-current' : ''}`}
            onClick={(e) => {
              eventLogger.logTouch('AOI_cel', 'Wybór w oknie dialogowym: Na Wynos', e, currentScreen);
              setSelectedOption('na-wynos');
            }}
            data-aoi="AOI_cel"
          >
            <span className="dine-change-card-icon" aria-hidden="true">
              <Icon name="takeaway" size={38} strokeWidth={1.9} />
            </span>
            <div className="dine-change-card-info">
              <span className="dine-change-card-title">{t('Na Wynos')}</span>
              {currentOption === 'na-wynos' && (
                <span className="dine-change-current-tag">{t('Aktualnie')}</span>
              )}
            </div>
            {selectedOption === 'na-wynos' && (
              <span className="dine-change-check" aria-hidden="true">✓</span>
            )}
          </button>
        </div>

        <div className="restart-buttons-row">
          <button
            type="button"
            className="btn-restart-cancel"
            onClick={handleCancel}
            data-aoi="AOI_wstecz"
          >
            {t('Anuluj')}
          </button>

          <button
            type="button"
            className="btn-restart-confirm"
            onClick={handleConfirm}
            data-aoi="AOI_cel"
          >
            {hasChanged ? t('Potwierdź zmianę') : t('Potwierdź')}
          </button>
        </div>
      </div>
    </div>
  );
};
