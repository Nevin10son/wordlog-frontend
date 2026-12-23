import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut, Moon, Plus, Search, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import useTheme from '../../hooks/useTheme';
import { useWordIndex } from '../../hooks/queries';
import CommandPalette from '../CommandPalette';
import AddDayModal from '../days/AddDayModal';
import QuickAddModal from '../words/QuickAddModal';
import Brand from './Brand';
import TabRail, { TabBar } from './TabRail';

const isTyping = (el) =>
  el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

// The search box in the masthead doesn't search by itself — it opens the
// palette, which already knows how to search words, days and commands.
function SearchBar({ count, onOpen, inputRef }) {
  return (
    <button
      type="button"
      ref={inputRef}
      onClick={onOpen}
      className="field flex w-full items-center gap-3 text-left sm:max-w-sm lg:max-w-md"
      aria-label="Search your words"
    >
      <Search className="size-[18px] shrink-0" />
      <span className="flex-1 truncate font-normal text-faint">
        Search your {count || ''} {count === 1 ? 'word' : 'words'}…
      </span>
      <kbd className="hidden shrink-0 rounded-md border-2 border-edge px-1.5 py-px font-mono text-[11px] font-bold sm:block">
        /
      </kbd>
    </button>
  );
}

function AccountMenu({ dark, toggleTheme }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="icon-btn-hard bg-pop-yellow font-extrabold text-[#17171b]"
        aria-label="Your account"
        aria-expanded={open}
      >
        {user?.name?.[0]?.toUpperCase() || '?'}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="hard absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl bg-sheet"
          >
            <div className="border-b-2 border-edge px-4 py-3">
              <p className="truncate text-sm font-extrabold">{user?.name}</p>
              <p className="truncate font-mono text-[11px] text-soft">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-sm font-bold transition hover:bg-pop-yellow hover:text-[#17171b]"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {dark ? 'Daylight' : 'Lights out'}
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-3 border-t-2 border-edge px-4 py-3 text-sm font-bold transition hover:bg-pop-red hover:text-[#17171b]"
            >
              <LogOut className="size-4" /> Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AppLayout() {
  const { dark, toggle } = useTheme();
  const { setPaletteOpen, setQuickAddOpen, quickAddOpen, addDayOpen } = useUI();
  const { data: index = [] } = useWordIndex();
  const location = useLocation();
  const searchRef = useRef(null);

  // Ctrl/Cmd+K or "/" open the palette; "N" starts a new word.
  useEffect(() => {
    const onKey = (e) => {
      const typing = isTyping(e.target);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
        if (!quickAddOpen && !addDayOpen && !document.querySelector('[role="dialog"]')) {
          e.preventDefault();
          setQuickAddOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaletteOpen, setQuickAddOpen, quickAddOpen, addDayOpen]);

  return (
    <div className="min-h-dvh bg-linen p-2.5 pb-16 sm:p-5 lg:p-7 lg:pb-7">
      <div className="mx-auto flex max-w-[1560px] items-stretch">
        <div className="sheet ruled min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
          {/* masthead */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 lg:mb-10">
            <Brand />
            <div className="flex flex-1 items-center justify-end gap-2.5">
              <SearchBar count={index.length} onOpen={() => setPaletteOpen(true)} inputRef={searchRef} />
              <button
                type="button"
                onClick={() => setQuickAddOpen(true)}
                className="icon-btn-hard bg-pop-red text-[#17171b] sm:hidden"
                aria-label="Add a word"
              >
                <Plus className="size-5" />
              </button>
              <AccountMenu dark={dark} toggleTheme={toggle} />
            </div>
          </header>

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </div>

        <TabRail />
      </div>

      <TabBar />
      <CommandPalette dark={dark} toggleTheme={toggle} />
      <QuickAddModal />
      <AddDayModal />
    </div>
  );
}

export { Brand };
