import confetti from 'canvas-confetti';

export function triggerConfetti(type: 'milestone-7' | 'milestone-30' | 'milestone-100' | 'success' = 'success') {
  const duration = type.startsWith('milestone') ? 3000 : 2000;
  const particleCount = type === 'milestone-100' ? 150 : type === 'milestone-30' ? 100 : 50;

  const end = Date.now() + duration;

  const colors = type === 'milestone-100' 
    ? ['#FFD700', '#FFA500', '#FF6347'] 
    : type === 'milestone-30'
    ? ['#FF6347', '#FF4500', '#FF8C00']
    : ['#00CED1', '#1E90FF', '#9370DB'];

  (function frame() {
    confetti({
      particleCount: particleCount / 10,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });

    confetti({
      particleCount: particleCount / 10,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

export function triggerSingleBurst() {
  confetti({
    particleCount: 30,
    spread: 70,
    origin: { y: 0.6 },
  });
}
