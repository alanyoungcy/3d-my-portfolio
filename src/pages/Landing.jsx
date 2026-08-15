import { useState, useEffect } from "react";
import { ScrollExperience } from "../experiences/ScrollExperience";
import * as THREE from "three";

const Landing = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isPreloading, setIsPreloading] = useState(false);

  const handleBegin = () => {
    setIsPreloading(true);

    // Preload all three tiger GLB models
    const files = [
      "/tiger-walk.glb",
      "/tiger-run.glb",
      "/tiger-lie.glb"
    ];

    let totalLoaded = 0;
    const totalFiles = files.length;

    const loadFile = (url) => {
      return fetch(url)
        .then((response) => {
          const reader = response.body.getReader();
          const contentLength = +response.headers.get('Content-Length');
          let receivedLength = 0;

          return new ReadableStream({
            async start(controller) {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                receivedLength += value.length;

                // Calculate overall progress
                const fileProgress = (receivedLength / contentLength);
                const overallProgress = ((totalLoaded + fileProgress) / totalFiles) * 100;
                setLoadingProgress(overallProgress);

                controller.enqueue(value);
              }
              controller.close();
              totalLoaded++;
            }
          });
        });
    };

    Promise.all(files.map(loadFile))
      .then(() => {
        setTimeout(() => {
          setHasStarted(true);
        }, 300);
      })
      .catch((err) => {
        console.error("Preload error:", err);
        setHasStarted(true); // Start anyway
      });
  };

  if (hasStarted) {
    return <ScrollExperience />;
  }

  if (isPreloading) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <h1 className="absolute top-12 text-white text-2xl font-light tracking-widest">
          ALAN YOUNG
        </h1>

        <div className="text-center text-white">
          <div className="text-lg font-light tracking-widest mb-4">LOADING</div>
          <div className="w-64 h-1 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${loadingProgress}%` }}
            ></div>
          </div>
          <div className="text-sm font-light tracking-wider mt-2">{Math.round(loadingProgress)}%</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-black flex items-center justify-center relative overflow-hidden">
      {/* Title at top */}
      <h1 className="absolute top-12 text-white text-2xl font-light tracking-widest">
        ALAN YOUNG
      </h1>

      {/* Begin Experience Button */}
      <button
        onClick={handleBegin}
        className="group relative w-48 h-48 rounded-full border-2 border-white/30 hover:border-white/60 transition-all duration-500 flex items-center justify-center backdrop-blur-sm hover:scale-110">
        <div className="text-white text-center">
          <div className="text-sm font-light tracking-wider">BEGIN</div>
          <div className="text-xs font-light tracking-widest mt-1">EXPERIENCE</div>
        </div>

        {/* Animated ring */}
        <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping opacity-75"></div>
      </button>

      {/* Bottom text */}
      <p className="absolute bottom-12 text-white/60 text-xs tracking-widest">
        BETTER WITH SPEAKERS ON
      </p>

      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-radial from-blue-900/10 to-transparent pointer-events-none"></div>
    </div>
  );
};

export default Landing;
