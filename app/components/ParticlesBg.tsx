export default function ParticlesBg() {
  const particles = Array.from({ length: 20 });

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {particles.map((_, i) => {
        const top = Math.floor(Math.random() * 100); // posisi vertikal (0–100%)
        const left = Math.floor(Math.random() * 100); // posisi horizontal (0–100%)
        const size = Math.floor(Math.random() * 6) + 2; // ukuran 2–7px
        const colors = ['bg-white', 'bg-pink-200', 'bg-rose-300', 'bg-fuchsia-300'];
        const animations = ['animate-ping', 'animate-bounce', 'animate-spin'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        const animation = animations[Math.floor(Math.random() * animations.length)];

        return (
          <div
            key={i}
            className={`absolute ${color} rounded-full ${animation}`}
            style={{
              top: `${top}%`,
              left: `${left}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDuration: `${2 + Math.random() * 3}s`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        );
      })}
    </div>
  );
}
