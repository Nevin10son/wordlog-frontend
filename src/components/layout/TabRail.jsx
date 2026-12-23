import { NavLink } from 'react-router';
import { cn } from '../../lib/utils';

// The tabs down the right edge of the sheet, like the tabs of a physical
// journal. The one you are on is the colour of the sheet and merges with it;
// the others stand off in their own colour.
export const TABS = [
  { to: '/', label: 'Today', end: true, idle: 'bg-pop-red text-[#17171b]' },
  { to: '/words', label: 'Archive', idle: 'bg-pop-blue text-[#fbf9f3]' },
  { to: '/days', label: 'Days', idle: 'bg-pop-mint text-[#17171b]' },
  { to: '/sources', label: 'Sources', idle: 'bg-pop-pink text-[#17171b]' },
];

export default function TabRail() {
  return (
    <nav
      aria-label="Sections"
      className="sticky top-6 z-20 hidden shrink-0 flex-col items-start gap-2 self-start pt-24 lg:flex"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center justify-center rounded-r-2xl border-2 border-l-0 border-edge py-5 pr-2.5 pl-1.5 transition-[padding] duration-200',
              isActive ? 'z-10 -ml-[2px] bg-sheet pr-3.5' : cn(tab.idle, 'hover:pr-3.5')
            )
          }
        >
          {({ isActive }) => (
            <>
              <span className="text-[13px] font-extrabold [writing-mode:vertical-rl]">{tab.label}</span>
              {/* hides the sheet's own border behind the active tab so the two merge */}
              {isActive && <span className="absolute -left-[3px] inset-y-[2px] w-[5px] bg-sheet" aria-hidden="true" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

// Narrow screens get the same four sections as a bar along the bottom.
export function TabBar() {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-edge bg-sheet lg:hidden"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            cn(
              'flex-1 border-r-2 border-edge py-3 text-center text-[13px] font-extrabold last:border-r-0',
              isActive ? tab.idle : 'text-soft'
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
