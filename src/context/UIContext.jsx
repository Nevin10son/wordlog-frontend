import { createContext, useContext, useMemo, useState } from 'react';

// App-wide overlays that can be opened from anywhere (sidebar, palette, shortcuts).
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [addDayOpen, setAddDayOpen] = useState(false);

  const value = useMemo(
    () => ({
      paletteOpen, setPaletteOpen,
      quickAddOpen, setQuickAddOpen,
      addDayOpen, setAddDayOpen,
    }),
    [paletteOpen, quickAddOpen, addDayOpen]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
