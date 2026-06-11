'use client';

import { useState } from 'react';
import { FloatingCallButton } from './FloatingCallButton';
import { CallbackModal } from './CallbackModal';

/**
 * Клиентская обёртка, монтирующая FloatingCallButton и CallbackModal (LEAD-02, D-02).
 *
 * Это 'use client' граница — аналогично тому, как Header клиентский компонент в серверном layout.
 * app/layout.tsx остаётся RSC и рендерит <ModalRoot /> после <Footer />.
 * Таким образом плавающая кнопка и модалка доступны на каждой странице.
 */
export function ModalRoot() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <FloatingCallButton onOpen={() => setOpen(true)} />
      <CallbackModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}
