import { Box } from 'lucide-react';

// The way from the plain page to the 3D room. It is left out:
// - on the monitor and laptop inside the room, which show this site in a frame
// - when this site runs on its own, without the room
// - on devices that cannot draw the room
let canDraw;
function hasRoom() {
  if (typeof window === 'undefined') return false;
  if (window.self !== window.top || !window.location.pathname.startsWith('/classic')) return false;
  if (canDraw === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      canDraw = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      canDraw = false;
    }
  }
  return canDraw;
}

// Phones open the plain page first (same rule as src/pages/index.astro), so their link has to ask for the room.
function isPhone() {
  const agent = navigator.userAgent;
  const touch = window.matchMedia('(pointer: coarse)').matches || /Android/i.test(agent);
  const small = Math.min(window.screen.width, window.screen.height, window.innerWidth || 9999) < 600;
  return /iPhone|iPod|Windows Phone/i.test(agent) || (touch && small);
}

export default function RoomLink({ activeTab }) {
  if (!hasRoom()) return null;

  const phone = isPhone();
  const href = phone ? `/?room#${activeTab === 'profile' ? 'entrance' : activeTab}` : `/#${activeTab}`;

  return (
    <a
      href={href}
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      className="group fixed left-4 z-30 inline-flex items-center gap-2 min-h-[48px] pl-4 pr-5 rounded-full bg-white text-gray-900 text-[15px] font-semibold shadow-lg border border-gray-200 hover:bg-primary-700 hover:text-white transition-colors"
    >
      <Box className="w-5 h-5 text-primary-700 group-hover:text-white transition-colors" aria-hidden="true" />
      <span>{phone ? 'See my 3D room' : '3D room'}</span>
    </a>
  );
}
