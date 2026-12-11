import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const OverlayContext = createContext({
  modalCount: 0,
  openModal: () => {},
  closeModal: () => {},
});

export function OverlayProvider({ children }) {
  const [modalCount, setModalCount] = useState(0);

  const openModal = useCallback(() => {
    setModalCount((n) => n + 1);
  }, []);

  const closeModal = useCallback(() => {
    setModalCount((n) => Math.max(0, n - 1));
  }, []);

  const value = useMemo(
    () => ({ modalCount, openModal, closeModal, isModalOpen: modalCount > 0 }),
    [modalCount, openModal, closeModal]
  );

  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
}

export function useOverlay() {
  return useContext(OverlayContext);
}
