import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

// The watch face's own layout (a 260 x 260 round display), redrawn as SVG.
// Every bus, time and reading here is made up.
const CX = 130;
const BAND = { x: 20, y: 151, w: 220, h: 40 };
const COLOR = { '12X': '#ff5500', 11: '#00aaff' };
const ROUTES = ['12X', '11'];

// Minutes until the bus leaves, and how long the ride takes.
const BUSES = {
  campus: { '12X': [6, 13], 11: [9, 24] },
  town: { '12X': [5, 14], 11: [12, 25] },
};
const STOP = { campus: 'RLY', town: 'UNI' };

const MODES = [
  { id: 'live', label: 'Live', note: 'A filled bar is a live prediction: minutes to go, then when you arrive.' },
  { id: 'late', label: 'Running late', note: '+4 means four minutes behind the timetable. The ! means there is a service alert.' },
  { id: 'timetable', label: 'Timetable only', note: 'No live prediction yet, so the bar is only outlined. It never passes a timetabled bus off as a live one.' },
  { id: 'old', label: 'Phone out of range', note: 'The bar turns grey and says how old the data is.' },
];

const DAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const hhmm = (d) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

const Text = ({ children, ...rest }) => (
  <text dominantBaseline="central" fontWeight="600" {...rest}>
    {children}
  </text>
);

export default function GarminWatchDemo() {
  const [now, setNow] = useState(() => new Date());
  const [route, setRoute] = useState('12X');
  const [way, setWay] = useState('campus');
  const [mode, setMode] = useState('live');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const nextRoute = () => setRoute(ROUTES[(ROUTES.indexOf(route) + 1) % ROUTES.length]);
  const flip = () => setWay(way === 'campus' ? 'town' : 'campus');
  const pressable = (fn) => ({
    onClick: fn,
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    },
    role: 'button',
    tabIndex: 0,
    style: { cursor: 'pointer' },
  });

  const [wait, ride] = BUSES[way][route];
  const late = mode === 'late' ? 4 : 0;
  const mins = wait + late;
  const arrive = hhmm(new Date(now.getTime() + (mins + ride) * 60000));
  const old = mode === 'old';
  const hollow = mode === 'timetable';
  const band = old ? '#555555' : COLOR[route];
  const ink = old ? '#aaaaaa' : hollow ? '#ffffff' : '#000000';
  const mid = BAND.y + BAND.h / 2;
  const current = MODES.find((m) => m.id === mode);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 140, damping: 18 }}
      className="w-full rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-700/60 shadow-inner p-3 sm:p-4 md:p-5 mt-4"
    >
      <div className="mb-3">
        <p className="text-xs font-semibold tracking-wide text-orange-300/90 uppercase mb-1">
          Watch Face Demo
        </p>
        <h4 className="text-base sm:text-lg font-semibold text-slate-50">
          Press the bus bar to change direction, or its number to change route
        </h4>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-5 lg:gap-7">
        <svg
          viewBox="-22 -22 304 304"
          className="w-60 h-60 sm:w-72 sm:h-72 shrink-0"
          role="group"
          aria-label="Watch face"
          fontFamily="'Roboto Condensed', 'Arial Narrow', Inter, system-ui, sans-serif"
        >
          <circle cx={CX} cy={CX} r="151" fill="#1e293b" />
          <circle cx={CX} cy={CX} r="146" fill="none" stroke="#475569" strokeWidth="2" />
          <circle cx={CX} cy={CX} r="131" fill="#000000" stroke="#0f172a" strokeWidth="3" />

          <Text x={CX - 46} y="50" textAnchor="middle" fontSize="21" fill="#ffffff">
            <tspan fontSize="14" fill="#ff5500">HR </tspan>64
          </Text>
          <Text x={CX + 46} y="50" textAnchor="middle" fontSize="21" fill="#ffffff">
            <tspan fontSize="14" fill="#ff5500">BAT </tspan>82%
          </Text>
          <Text x={CX} y="77" textAnchor="middle" fontSize="18" fill="#aaaaaa">
            {`${DAY[now.getDay()]} ${now.getDate()} ${MONTH[now.getMonth()]}`}
          </Text>
          <Text x={CX} y="118" textAnchor="middle" fontSize="64" fontWeight="700" fill="#ffffff">
            {hhmm(now)}
          </Text>

          <g {...pressable(flip)} aria-label={`Going ${way === 'campus' ? 'to campus' : 'back to town'}. Change direction`}>
            <rect {...{ x: BAND.x, y: BAND.y, width: BAND.w, height: BAND.h }} rx="8" fill={band} />
            {hollow && (
              <rect x={BAND.x + 3} y={BAND.y + 3} width={BAND.w - 6} height={BAND.h - 6} rx="6" fill="#000000" />
            )}
            <Text x={BAND.x + 52} y={mid} fontSize="18" fill={ink}>{STOP[way]}</Text>
            <Text x={BAND.x + 95} y={mid} fontSize="33" fontWeight="700" fill={ink}>{mins}</Text>
            <Text x={BAND.x + 95 + String(mins).length * 18 + 2} y={mid + 7} fontSize="14" fill={ink}>m</Text>
            {late > 0 && (
              <>
                <Text x={BAND.x + 95 + String(mins).length * 18 + 1} y={mid - 8} fontSize="14" fill={ink}>{`+${late}`}</Text>
                <Text x={BAND.x + 95 + String(mins).length * 18 + 20} y={mid} fontSize="25" fontWeight="700" fill={ink}>!</Text>
              </>
            )}
            <Text x={BAND.x + BAND.w - 9} y={mid} textAnchor="end" fontSize={old ? 15 : 18} fill={ink}>
              {old ? 'old 20m' : arrive}
            </Text>
          </g>
          <g {...pressable(nextRoute)} aria-label={`Route ${route}. Change route`}>
            <rect x={BAND.x + 3} y={BAND.y + 3} width="43" height={BAND.h - 6} rx="6" fill={hollow ? band : '#000000'} />
            <Text x={BAND.x + 24.5} y={mid} textAnchor="middle" fontSize="19" fill={old ? '#aaaaaa' : hollow ? '#000000' : band}>
              {route}
            </Text>
          </g>

          <Text x={CX} y="214" textAnchor="middle" fontSize="23" fill="#ff0000">
            <tspan fill="#ff5500">LECTURE </tspan>25'
          </Text>
        </svg>

        <div className="w-full min-w-0">
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={mode === m.id}
                className={`rounded-lg text-[0.7rem] sm:text-xs font-medium px-2.5 py-1.5 border transition-colors ${
                  mode === m.id
                    ? 'bg-orange-400/20 text-orange-200 border-orange-400/60'
                    : 'bg-slate-800/70 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-slate-700/70 bg-slate-900/85 px-3 py-2.5 min-h-[4.5rem] flex items-center">
            <p aria-live="polite" className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {current.note}
            </p>
          </div>
          <p className="text-[0.65rem] sm:text-xs text-slate-400 leading-relaxed mt-3">
            RLY is the rail station and UNI is the university. The bottom line is the next thing in my
            calendar, in red once it is close. All the buses, times and readings here are made up. On the watch you touch and hold instead of
            pressing.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
