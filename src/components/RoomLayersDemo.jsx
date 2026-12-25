import { useState } from 'react';

const wires = '/images/room-wireframe.webp';
const done = '/images/room-finished.webp';

// The same view of the room twice: only its triangles, and finished.
export default function RoomLayersDemo() {
  const [at, setAt] = useState(50);
  const framed = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white aspect-[16/10]">
        <img src={done} alt="The finished room: trophies on the shelves above the desk" className="absolute inset-0 w-full h-full object-cover" />
        <img
          src={wires}
          alt="The same view as a wireframe of thin lines"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
        />
        <div className="absolute inset-y-0 w-0.5 bg-primary-700 pointer-events-none" style={{ left: `${at}%` }} aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-11 h-11 rounded-full bg-primary-700 text-white text-lg shadow-lg">
            ↔
          </span>
        </div>
        <span className="absolute left-3 top-3 px-3 py-1 rounded-full bg-gray-900 text-white text-sm font-semibold pointer-events-none">Triangles</span>
        <span className="absolute right-3 top-3 px-3 py-1 rounded-full bg-gray-900 text-white text-sm font-semibold pointer-events-none">Finished</span>
        <input
          type="range"
          min="0"
          max="100"
          value={at}
          onChange={(e) => setAt(Number(e.target.value))}
          aria-label="Compare the triangles with the finished room"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
      {framed ? (
        <p className="text-sm text-gray-600">You are standing in it now. Close this and look around.</p>
      ) : (
        <p className="text-sm text-gray-600">Best on a laptop or tablet. On a phone, press “See my 3D room” to go in.</p>
      )}
    </div>
  );
}
