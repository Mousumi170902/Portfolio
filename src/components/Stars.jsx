import { useEffect, useRef } from "react";

export default function Stars() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let stars = [];
    let shootingStars = [];
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener("resize", resize);

    // ⭐ CREATE STARS (DEPTH)
    for (let i = 0; i < 2000; i++) {
      const layer = Math.random();

      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: layer * 1.5 + 0.2,
        speed: layer * 0.5 + 0.05,
        opacity: Math.random(),
        twinkle: Math.random() * 0.02 + 0.003,
      });
    }

    // ☄️ SHOOTING STAR
    function createShootingStar() {
      shootingStars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.5,
        length: Math.random() * 100 + 50,
        speed: Math.random() * 10 + 6,
        opacity: 1,
      });
    }

    setInterval(() => {
      if (Math.random() > 0.5) {
        createShootingStar();
      }
    }, 2000);

    // 🌌 AURORA
    function drawAurora() {
      const width = canvas.width;
      const height = canvas.height;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.filter = "blur(70px)";

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();

        for (let x = 0; x <= width; x += 10) {
          const y =
            Math.sin(x * 0.002 + time + i) * 80 +
            Math.sin(x * 0.001 + time * 0.6) * 40 +
            height * (0.2 + i * 0.18);

          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, 0, width, height);

        gradient.addColorStop(0, "rgba(140, 0, 255, 0.18)");
        gradient.addColorStop(0.5, "rgba(0, 255, 180, 0.18)");
        gradient.addColorStop(1, "rgba(0, 120, 255, 0.18)");

        ctx.fillStyle = gradient;
        ctx.fill();
      }

      ctx.restore();
    }

    // ⭐ DRAW STARS
    function drawStars() {
      stars.forEach((star) => {
        // movement (galaxy drift)
        star.x -= star.speed * 0.3;
        star.y += star.speed;

        if (star.y > canvas.height) star.y = 0;
        if (star.x < 0) star.x = canvas.width;

        // twinkle
        star.opacity += star.twinkle;
        if (star.opacity >= 1 || star.opacity <= 0.2) {
          star.twinkle *= -1;
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${star.opacity})`;
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // ☄️ DRAW SHOOTING STARS
    function drawShootingStars() {
      shootingStars.forEach((s, i) => {
        ctx.beginPath();

        const gradient = ctx.createLinearGradient(
          s.x,
          s.y,
          s.x - s.length,
          s.y - s.length
        );

        gradient.addColorStop(0, "white");
        gradient.addColorStop(1, "transparent");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;

        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.length, s.y - s.length);
        ctx.stroke();

        s.x += s.speed;
        s.y += s.speed;
        s.opacity -= 0.02;

        if (s.opacity <= 0) {
          shootingStars.splice(i, 1);
        }
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawAurora();        // 🌌 background glow
      drawStars();         // ⭐ stars
      drawShootingStars(); // ☄️ shooting stars

      time += 0.03;

      requestAnimationFrame(animate);
    }

    animate();

    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none"
    />
  );
}