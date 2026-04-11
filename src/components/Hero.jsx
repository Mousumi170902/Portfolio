import { useEffect } from "react";

export default function Hero() {

  useEffect(() => {
    const container = document.querySelector(".stars");

   for (let i = 0; i < 300; i++) {
  const star = document.createElement("div");
  star.className = "star";

  star.style.top = Math.random() * 100 + "%";
  star.style.left = Math.random() * 100 + "%";

  // 🔥 RANDOM SIZE (real feel)
  const size = Math.random() * 2; 
  star.style.width = size + "px";
  star.style.height = size + "px";

  // 🔥 RANDOM BRIGHTNESS
  star.style.opacity = Math.random();

  // 🔥 RANDOM SPEED
  star.style.animationDuration = Math.random() * 3 + 2 + "s";

  container.appendChild(star);
}
  }, []);

  return (
    <div className="hero">

      {/* ⭐ Stars */}
      <div className="stars"></div>

      {/* 🌈 Aurora */}
      <div className="aurora"></div>

      {/* 🌠 Shooting */}
      <div className="shooting"></div>

      {/* TEXT */}
      <div className="content">
        <h1>
          Hi, I'm <span>Mousumi</span>
        </h1>
        <h2>Full Stack Developer_</h2>
      </div>

      {/* 🪐 Saturn */}
      <div className="saturn">
        <div className="ring back"></div>
        <div className="planet"></div>
        <div className="ring front"></div>
      </div>

    </div>
  );
}