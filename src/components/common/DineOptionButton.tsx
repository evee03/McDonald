import React from 'react';
import { useKioskStore } from '../../store/kioskStore';
import { eventLogger } from '../../logger/eventLogger';
import { useT } from '../../i18n';
import { Icon } from './Icon';

interface DineOptionButtonProps {
  className?: string;
  sourceScreen?: string;
}

export const DineOptionButton: React.FC<DineOptionButtonProps> = ({
  className = '',
  sourceScreen = 'menu',
}) => {
  const { dineOption, interfaceVersion, openModal } = useKioskStore();
  const t = useT();

  if (interfaceVersion !== 'B') return null;

  const currentOption = dineOption || 'na-miejscu';
  const isDineIn = currentOption === 'na-miejscu';

  return (
    <button
      type="button"
      className={`dine-option-indicator ${isDineIn ? 'dine-in' : 'takeaway'} ${className}`}
      onClick={(e) => {
        eventLogger.logTouch('AOI_cel', `Kliknięcie wskaźnika formy zamówienia: ${currentOption}`, e, sourceScreen);
        openModal('dine-option-change');
      }}
      data-aoi="AOI_cel"
      title={t('Zmień formę zamówienia')}
      aria-label={`${t('Forma zamówienia')}: ${isDineIn ? t('Na Miejscu') : t('Na Wynos')}. ${t('Kliknij, aby zmienić.')}`}
    >
      <span className="dine-indicator-icon" aria-hidden="true">
        {isDineIn ? (
          <Icon name="dine-in" />
        ) : (
          <Icon name="takeaway" />
        )}
      </span>
      <span className="dine-indicator-label">
        {isDineIn ? t('Na Miejscu') : t('Na Wynos')}
      </span>
      <span className="dine-indicator-change" aria-hidden="true">
        <Icon name="chevron-down" size={12} strokeWidth={2.5} />
      </span>
    </button>
  );
};
