const FloatingParticles = () => {
  const particles = [
    { size: 'w-2 h-2', top: '10%', left: '5%', delay: '0s', duration: '6s', animation: 'float-particle' },
    { size: 'w-3 h-3', top: '20%', left: '15%', delay: '1s', duration: '8s', animation: 'float-particle-slow' },
    { size: 'w-1.5 h-1.5', top: '15%', left: '80%', delay: '2s', duration: '7s', animation: 'float-particle-reverse' },
    { size: 'w-2.5 h-2.5', top: '40%', left: '90%', delay: '0.5s', duration: '9s', animation: 'float-particle' },
    { size: 'w-2 h-2', top: '60%', left: '8%', delay: '3s', duration: '6s', animation: 'float-particle-slow' },
    { size: 'w-1.5 h-1.5', top: '70%', left: '25%', delay: '1.5s', duration: '8s', animation: 'float-particle' },
    { size: 'w-3 h-3', top: '30%', left: '70%', delay: '2.5s', duration: '7s', animation: 'float-particle-reverse' },
    { size: 'w-2 h-2', top: '80%', left: '85%', delay: '0s', duration: '9s', animation: 'float-particle-slow' },
    { size: 'w-1.5 h-1.5', top: '50%', left: '50%', delay: '4s', duration: '6s', animation: 'float-particle' },
    { size: 'w-2.5 h-2.5', top: '25%', left: '40%', delay: '1s', duration: '8s', animation: 'float-particle-reverse' },
    { size: 'w-2 h-2', top: '85%', left: '35%', delay: '2s', duration: '7s', animation: 'float-particle-slow' },
    { size: 'w-1.5 h-1.5', top: '45%', left: '95%', delay: '3.5s', duration: '9s', animation: 'float-particle' },
    { size: 'w-3 h-3', top: '5%', left: '60%', delay: '0.5s', duration: '6s', animation: 'float-particle-reverse' },
    { size: 'w-2 h-2', top: '90%', left: '60%', delay: '2.5s', duration: '8s', animation: 'float-particle' },
    { size: 'w-2.5 h-2.5', top: '35%', left: '3%', delay: '1.5s', duration: '7s', animation: 'float-particle-slow' },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((particle, index) => (
        <div
          key={index}
          className={`absolute ${particle.size} rounded-full bg-primary`}
          style={{
            top: particle.top,
            left: particle.left,
            animationName: particle.animation,
            animationDuration: particle.duration,
            animationDelay: particle.delay,
            animationIterationCount: 'infinite',
            animationTimingFunction: 'ease-in-out',
          }}
        />
      ))}
    </div>
  );
};

export default FloatingParticles;
