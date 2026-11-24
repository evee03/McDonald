import React, { useEffect } from 'react';
import { useKioskStore } from '../../store/kioskStore';
import { eventLogger } from '../../logger/eventLogger';
import { Header } from '../common/Header';
import { VisualIcon } from '../common/VisualIcon';
import { useT } from '../../i18n';
import { formatPLN } from '../../utils/formatPrice';
import { BottomBar } from '../common/BottomBar';
import { buttonLike } from '../../utils/buttonLike';

export const ComboPromptScreen: React.FC = () => {
  const t = useT();
  const {
    selectedProduct,
    pendingComboQuantity,
    startComboBuilder,
    addProductToCart,
    navigateTo,
    toggleAccessibility,
    isAccessibilityMode,
    interfaceVersion,
  } = useKioskStore();

  const isVersionB = interfaceVersion === 'B';

  // Nawigacja jako efekt, a nie w trakcie renderowania
  useEffect(() => {
    if (!selectedProduct) navigateTo('menu');
  }, [selectedProduct, navigateTo]);

  if (!selectedProduct) {
    return null;
  }

  const handleSelectCombo = (e: React.MouseEvent) => {
    eventLogger.logTouch('AOI_cel', `Wybór: Tak, chcę zamówić Zestaw (${selectedProduct.name})`, e, 'combo-prompt');
    startComboBuilder(selectedProduct, undefined, pendingComboQuantity);
  };

  const handleSelectOnlyProduct = (e: React.MouseEvent) => {
    eventLogger.logTouch('AOI_cel', `Wybór: Chcę tylko ten produkt (${selectedProduct.name})`, e, 'combo-prompt');
    addProductToCart(selectedProduct, pendingComboQuantity);
  };

  const handleCancel = (e: React.MouseEvent) => {
    eventLogger.logTouch('AOI_wstecz', 'Anuluj wybór zestawu', e, 'combo-prompt');
    navigateTo('menu', 'AOI_wstecz', 'Powrót do menu');
  };

  const handleAccessibility = (e: React.MouseEvent) => {
    eventLogger.logTouch(
      'AOI_dostepnosc',
      `Przycisk Dostępność (${isAccessibilityMode ? 'wyłącz' : 'włącz'})`,
      e,
      'combo-prompt'
    );
    toggleAccessibility();
  };

  const handleLanguageSelection = (e: React.MouseEvent) => {
    eventLogger.logTouch('AOI_cel', 'Otwarcie ekranu dostępnych języków', e, 'combo-prompt');
    navigateTo('language-select', 'AOI_cel', 'Dostępne języki');
  };

  return (
    <div className="kiosk-page-view combo-prompt-page">
      <Header title={selectedProduct.name} />

      <main className="combo-prompt-body">
        <h1 className="prompt-headline">{t('A może z dodatkami jako Zestaw?')}</h1>

        <div className="prompt-choice-cards">
          {/* Opcja 1: Zestaw */}
          <div {...buttonLike(isVersionB)}
            className="prompt-card combo-yes-card"
            onClick={handleSelectCombo}
            data-aoi="AOI_cel"
          >
            <div className="prompt-card-visual">
              <VisualIcon kind="meal" label="Zestaw" />
            </div>
            <h2 className="prompt-card-label">{t('Tak, chcę zamówić Zestaw')}</h2>
          </div>

          {/* Opcja 2: Tylko ten produkt */}
          <div {...buttonLike(isVersionB)}
            className="prompt-card combo-no-card"
            onClick={handleSelectOnlyProduct}
            data-aoi="AOI_cel"
          >
            <div className="prompt-card-visual">
              <span className="single-icon-big"><VisualIcon kind={selectedProduct.image} label={selectedProduct.name} photoKey={selectedProduct.id} /></span>
            </div>
            <h2 className="prompt-card-label">{t('Chcę tylko ten produkt')}</h2>
            <div className="prompt-card-single-price">{formatPLN(selectedProduct.price * pendingComboQuantity)}</div>
          </div>
        </div>

        <div className="prompt-footer-bar">
          <button
            type="button"
            className="btn-prompt-cancel"
            onClick={handleCancel}
            data-aoi="AOI_wstecz"
          >
            {t(isVersionB ? 'Wróć' : 'Anuluj')}
          </button>
        </div>
      </main>

      {isVersionB ? (
        <BottomBar />
      ) : (
        <footer className="prompt-screen-utilities">
          <button
            type="button"
            className={`utility-action-btn accessibility-btn ${isAccessibilityMode ? 'active' : ''}`}
            onClick={handleAccessibility}
            data-aoi="AOI_dostepnosc"
          >
            <span className="a11y-icon"><VisualIcon kind="accessibility" label="Dostępność" /></span>
            <span>{t('Dostępność')}</span>
          </button>

          <button
            type="button"
            className="utility-action-btn prompt-language-btn"
            onClick={handleLanguageSelection}
            data-aoi="AOI_cel"
            aria-label={t('Dostępne języki')}
            title={t('Dostępne języki')}
          >
            <span className="welcome-language-code" aria-hidden="true">文</span>
            <span>{t('Języki')}</span>
          </button>
        </footer>
      )}
    </div>
  );
};
