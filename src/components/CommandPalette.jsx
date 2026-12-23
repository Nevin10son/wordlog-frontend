import { Command } from 'cmdk';
import { useNavigate } from 'react-router';
import { CalendarPlus, CornerDownLeft, Moon, Plus, Search, Sun } from 'lucide-react';
import { useUI } from '../context/UIContext';
import { useDays, useWordIndex } from '../hooks/queries';
import { HUES, POS_HUE } from '../lib/constants';
import { formatLong, formatShort, relativeLabel } from '../lib/dates';
import { cn } from '../lib/utils';
import { TABS } from './layout/TabRail';

function Item({ onSelect, icon: Icon, swatch, children, hint, value }) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-bold"
    >
      {swatch ? (
        <span className={cn('size-3.5 shrink-0 rounded-[4px] border-2 border-edge', swatch)} aria-hidden="true" />
      ) : (
        Icon && <Icon className="size-4 shrink-0" />
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="cmdk-hint shrink-0 font-mono text-[11px] text-soft">{hint}</span>}
    </Command.Item>
  );
}

const groupClass =
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-soft [&_[cmdk-group-heading]]:uppercase';

export default function CommandPalette({ dark, toggleTheme }) {
  const { paletteOpen, setPaletteOpen, setQuickAddOpen, setAddDayOpen } = useUI();
  const navigate = useNavigate();
  const { data: words = [] } = useWordIndex();
  const { data: days = [] } = useDays();

  const run = (fn) => () => {
    setPaletteOpen(false);
    fn();
  };

  return (
    <Command.Dialog
      open={paletteOpen}
      onOpenChange={setPaletteOpen}
      label="Search and commands"
      overlayClassName="fixed inset-0 z-50 bg-[#17171b]/55"
      contentClassName="fixed top-[10vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden hard-xl rounded-3xl bg-sheet"
    >
      <div className="flex items-center gap-3 border-b-2 border-edge px-4">
        <Search className="size-[18px] shrink-0" />
        <Command.Input
          placeholder="Search a word, a day, or type a command…"
          className="w-full bg-transparent py-4 text-base font-medium outline-none placeholder:font-normal placeholder:text-faint"
        />
      </div>
      <Command.List className="max-h-[56vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-10 text-center font-bold text-soft">Nothing by that name.</Command.Empty>

        <Command.Group heading="Do" className={groupClass}>
          <Item icon={Plus} value="add word new log" onSelect={run(() => setQuickAddOpen(true))} hint="N">
            Log a word for today
          </Item>
          <Item icon={CalendarPlus} value="add day new page open" onSelect={run(() => setAddDayOpen(true))}>
            Open a page for a day
          </Item>
          <Item
            icon={dark ? Sun : Moon}
            value="toggle theme dark light mode"
            onSelect={run(toggleTheme)}
          >
            {dark ? 'Daylight' : 'Lights out'}
          </Item>
        </Command.Group>

        <Command.Group heading="Go" className={groupClass}>
          {TABS.map((tab) => (
            <Item
              key={tab.to}
              value={`go ${tab.label}`}
              swatch={tab.idle.split(' ')[0]}
              onSelect={run(() => navigate(tab.to))}
            >
              {tab.label}
            </Item>
          ))}
        </Command.Group>

        {words.length > 0 && (
          <Command.Group heading="Words" className={groupClass}>
            {words.map((w) => (
              <Item
                key={w._id}
                value={`word ${w.word} ${w._id}`}
                swatch={HUES[POS_HUE[w.partOfSpeech] || 'chalk'].dot}
                onSelect={run(() => navigate(`/words/${w._id}`))}
                hint={w.date ? formatShort(w.date) : ''}
              >
                {w.word}
              </Item>
            ))}
          </Command.Group>
        )}

        {days.length > 0 && (
          <Command.Group heading="Days" className={groupClass}>
            {days.map((d) => (
              <Item
                key={d._id}
                value={`day ${d.date} ${formatLong(d.date)} ${relativeLabel(d.date)}`}
                icon={CornerDownLeft}
                onSelect={run(() => navigate(`/days/${d._id}`))}
                hint={`${d.wordCount} words`}
              >
                {formatLong(d.date)}
              </Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
    </Command.Dialog>
  );
}
