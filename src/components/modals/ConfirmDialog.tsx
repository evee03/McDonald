import React from 'react';
import { Icon } from '../common/Icon';
import { formatPLN } from '../../utils/formatPrice';

interface ConfirmDialogPreview {
  visual: React.ReactNode;
  name: string;
  price: number;
}

interface ConfirmDialogProps {
  title: string;
  message: string;
  /** Podgląd pozycji, której dotyczy decyzja (np. usuwany produkt). */
  preview?: ConfirmDialogPreview;
  cancelLabel: string;
  confirmLabel: string;
  /** `viaBackdrop` = zamknięcie dotknięciem tła (do logowania). */
  onCancel: (e: React.MouseEvent, viaBackdrop: boolean) => void;
  onConfirm: (e: React.MouseEvent) => void;
}

/**
 * Okno potwierdzenia akcji destrukcyjnej (wersja B).
 * Teksty przekazywane są już przetłumaczone; logowanie dotknięć zostaje po stronie wywołującego.
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  message,
  preview,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}) => (
  <div className="kiosk-modal-backdrop" onClick={(e) => onCancel(e, true)}>
    <div
      className="kiosk-remove-item-dialog animated-pop"
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => e.stopPropagation()}
      data-aoi="AOI_cel"
    >
      <div className="remove-item-icon-bubble" aria-hidden="true">
        <Icon name="trash-detailed" size={28} color="#dc2626" />
      </div>

      <h2 className="remove-dialog-title">{title}</h2>
      <p className="remove-dialog-subtitle">{message}</p>

      {preview && (
        <div className="remove-dialog-item-preview">
          <div className="remove-item-visual">{preview.visual}</div>
          <div className="remove-item-info">
            <span className="remove-item-name">{preview.name}</span>
            <span className="remove-item-price">{formatPLN(preview.price)}</span>
          </div>
        </div>
      )}

      <div className="remove-dialog-buttons">
        <button
          type="button"
          className="btn-remove-cancel"
          onClick={(e) => onCancel(e, false)}
          data-aoi="AOI_wstecz"
        >
          {cancelLabel}
        </button>

        <button
          type="button"
          className="btn-remove-confirm"
          onClick={onConfirm}
          data-aoi="AOI_cel"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);
