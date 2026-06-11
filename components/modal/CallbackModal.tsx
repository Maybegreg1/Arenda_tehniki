'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CallbackForm } from '@/components/forms/CallbackForm';

type CallbackModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

/**
 * Модалка «Заказать звонок» на нативном <dialog> (LEAD-02, D-02).
 *
 * showModal() — встроенный focus-trap, блокировка скролла фона, aria-modal (RESEARCH Ошибка 4).
 * Закрытие: Escape (нативное), клик по оверлею, кнопка ×.
 * Клик внутри карточки — НЕ закрывает.
 * Первый фокус на поле имени при открытии (a11y).
 * Анимация появления через @keyframes в globals.css (отключается при prefers-reduced-motion).
 */
export function CallbackModal({ isOpen, onClose }: CallbackModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Открытие/закрытие через нативный dialog API
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  // Фокус на поле имени при открытии (a11y — первый фокус в форме)
  useEffect(() => {
    if (!isOpen) return;
    // Небольшая задержка, чтобы showModal() успел применить focus-trap
    const timer = setTimeout(() => {
      const nameInput = dialogRef.current?.querySelector<HTMLInputElement>(
        'input[name="name"]',
      );
      nameInput?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Закрытие по клику на оверлей (клик по самому <dialog>, не по контенту)
  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleDialogClick}
      aria-modal="true"
      aria-labelledby="callback-modal-title"
      className="callback-modal"
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '8px',
        padding: '0',
        border: 'none',
        width: 'min(480px, calc(100vw - 32px))',
        maxHeight: '90dvh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(15, 42, 71, 0.25)',
        margin: 'auto',
      }}
    >
      {/* Внутренний контейнер с padding — не сам dialog, чтобы overlay click работал */}
      <div
        style={{
          padding: '32px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок модалки */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
          }}
        >
          <h2
            id="callback-modal-title"
            style={{
              fontSize: '24px',
              fontWeight: 700,
              lineHeight: '1.25',
              color: '#0F2A47',
              margin: 0,
            }}
          >
            Заказать звонок
          </h2>

          {/* Кнопка закрытия — 44×44px, WCAG 2.5.5 */}
          <button
            type="button"
            aria-label="Закрыть окно"
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px',
              height: '44px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              flexShrink: 0,
              outline: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F4F6F9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #F26522';
              e.currentTarget.style.outlineOffset = '2px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}
          >
            <X size={20} color="#5A6B7B" aria-hidden="true" />
          </button>
        </div>

        {/* Компактная форма обратного звонка.
            key на isOpen → форма пересоздаётся при каждом открытии, чтобы повторное
            открытие после успешной отправки не показывало старый success-экран (WR-07). */}
        <CallbackForm key={isOpen ? 'open' : 'closed'} />
      </div>
    </dialog>
  );
}
