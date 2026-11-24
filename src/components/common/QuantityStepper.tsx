import React from 'react';
import { useT } from '../../i18n';

interface QuantityStepperClassNames {
  root: string;
  button: string;
  minus?: string;
  plus?: string;
  value: string;
}

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onDecrease: (e: React.MouseEvent) => void;
  onIncrease: (e: React.MouseEvent) => void;
  /** Pełne etykiety dla czytnika ekranu, np. „Zmniejsz ilość”. Teksty źródłowe — tłumaczone tutaj. */
  decreaseLabel: string;
  increaseLabel: string;
  /** Doklejane do aria-label (np. nazwa składnika), już przetłumaczone. */
  labelSuffix?: string;
  /** Klasy CSS poszczególnych elementów — zachowują dotychczasowe style ekranu. */
  classNames: QuantityStepperClassNames;
  ariaLabel?: string;
}

/**
 * Wspólny przełącznik ilości (wersja B): przycisk − / wartość / przycisk +
 * z widocznymi podpisami „Zmniejsz” i „Zwiększ”.
 */
export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  min = 1,
  max,
  onDecrease,
  onIncrease,
  decreaseLabel,
  increaseLabel,
  labelSuffix,
  classNames,
  ariaLabel,
}) => {
  const t = useT();
  const withSuffix = (label: string) => (labelSuffix ? `${t(label)}: ${labelSuffix}` : t(label));

  return (
    <div className={classNames.root} role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className={[classNames.button, classNames.minus].filter(Boolean).join(' ')}
        disabled={value <= min}
        onClick={onDecrease}
        data-aoi="AOI_cel"
        aria-label={withSuffix(decreaseLabel)}
        title={t(decreaseLabel)}
      >
        <span className="qty-symbol" aria-hidden="true">−</span>
        <span className="qty-text-label">{t('Zmniejsz')}</span>
      </button>

      <span className={classNames.value} aria-live="polite">{value}</span>

      <button
        type="button"
        className={[classNames.button, classNames.plus].filter(Boolean).join(' ')}
        disabled={max !== undefined && value >= max}
        onClick={onIncrease}
        data-aoi="AOI_cel"
        aria-label={withSuffix(increaseLabel)}
        title={t(increaseLabel)}
      >
        <span className="qty-symbol" aria-hidden="true">+</span>
        <span className="qty-text-label">{t('Zwiększ')}</span>
      </button>
    </div>
  );
};
