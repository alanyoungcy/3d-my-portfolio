import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const ScrollExperience = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    let cancelled = false;
    let rafId = 0;
    let dracoLoader = null;

    // Mouse tracking
    const handleMouseMove = (event) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Scene setup
    const scene = new THREE.Scene();

    // Create Star Nest shader background
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const bgVertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const bgFragmentShader = `
      precision highp float;
      uniform vec3 iResolution;
      uniform float iTime;
      varying vec2 vUv;

      #define iterations 17
      #define formuparam 0.53
      #define volsteps 20
      #define stepsize 0.1
      #define zoom   0.800
      #define tile   0.850
      #define speed  0.010
      #define brightness 0.0015
      #define darkmatter 0.300
      #define distfading 0.730
      #define saturation 0.850

      void main()
      {
          vec2 uv=gl_FragCoord.xy/iResolution.xy-.5;
          uv.y*=iResolution.y/iResolution.x;
          vec3 dir=vec3(uv*zoom,1.);
          float time=iTime*speed+.25;

          // Fixed rotation (no mouse)
          float a1=.5;
          float a2=.8;
          mat2 rot1=mat2(cos(a1),sin(a1),-sin(a1),cos(a1));
          mat2 rot2=mat2(cos(a2),sin(a2),-sin(a2),cos(a2));
          dir.xz*=rot1;
          dir.xy*=rot2;
          vec3 from=vec3(1.,.5,0.5);
          from+=vec3(time*2.,time,-2.);
          from.xz*=rot1;
          from.xy*=rot2;

          float s=0.1,fade=1.;
          vec3 v=vec3(0.);
          for (int r=0; r<volsteps; r++) {
              vec3 p=from+s*dir*.5;
              p = abs(vec3(tile)-mod(p,vec3(tile*2.)));
              float pa,a=pa=0.;
              for (int i=0; i<iterations; i++) {
                  p=abs(p)/dot(p,p)-formuparam;
                  a+=abs(length(p)-pa);
                  pa=length(p);
              }
              float dm=max(0.,darkmatter-a*a*.001);
              a*=a*a;
              if (r>6) fade*=1.-dm;
              v+=fade;
              v+=vec3(s,s*s,s*s*s*s)*a*brightness*fade;
              fade*=distfading;
              s+=stepsize;
          }
          v=mix(vec3(length(v)),v,saturation);
          gl_FragColor = vec4(v*.01,1.);
      }
    `;

    const bgUniforms = {
      iTime: { value: 0 },
      iResolution: { value: new THREE.Vector3() },
    };

    const bgMaterial = new THREE.ShaderMaterial({
      vertexShader: bgVertexShader,
      fragmentShader: bgFragmentShader,
      uniforms: bgUniforms,
      depthTest: false,
      depthWrite: false,
    });

    const bgGeometry = new THREE.PlaneGeometry(2, 2);
    const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
    bgScene.add(bgMesh);

    bgUniforms.iResolution.value.set(window.innerWidth, window.innerHeight, 1);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      50, // Narrower FOV for tighter framing
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 6); // Straight on at center

    // Renderer. If a previous effect lost this canvas's WebGL context
    // (Strict Mode remount / HMR), replace the node so getContext is not null.
    let canvas = canvasRef.current;
    const existingGl =
      canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!existingGl || existingGl.isContextLost()) {
      const next = canvas.cloneNode(false);
      canvas.parentNode?.replaceChild(next, canvas);
      canvasRef.current = next;
      canvas = next;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting - DIMMED
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8); // Reduced
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5); // Reduced
    mainLight.position.set(5, 10, 5);
    mainLight.castShadow = true;
    scene.add(mainLight);

    const rimLight = new THREE.DirectionalLight(0xffa500, 1.0); // Reduced
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    // Front fill light
    const frontLight = new THREE.DirectionalLight(0xffffff, 1.2); // Reduced
    frontLight.position.set(0, 0, 10);
    scene.add(frontLight);

    // Add dramatic spotlight on lion
    const spotlight = new THREE.SpotLight(0xffffff, 4); // Reduced from 15
    spotlight.position.set(0, 2, 8);
    spotlight.angle = Math.PI / 3; // Wide cone
    spotlight.penumbra = 0.3; // Softer edge
    spotlight.decay = 1;
    spotlight.distance = 30;
    spotlight.castShadow = true;
    spotlight.shadow.mapSize.width = 2048;
    spotlight.shadow.mapSize.height = 2048;
    scene.add(spotlight);

    // Spotlight target will be set to lion position later
    scene.userData.spotlight = spotlight;

    // Placeholder for tigers (will be replaced when models load)
    let tigerWalk = null;
    let tigerRun = null;
    let tigerLie = null;

    // Load all three tiger GLB models
    Promise.all([
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/loaders/DRACOLoader.js")
    ]).then(([{ GLTFLoader }, { DRACOLoader }]) => {
      if (cancelled) return;

      const loader = new GLTFLoader();

      // Setup Draco decoder
      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
      loader.setDRACOLoader(dracoLoader);

      // Load Walk tiger
      loader.load(
        "/tiger-walk.glb",
        (gltf) => {
          if (cancelled) return;
          console.log("Tiger Walk loaded!", gltf);

          tigerWalk = gltf.scene;
          tigerWalk.scale.set(0.5, 0.5, 0.5);
          tigerWalk.position.set(0, -2, -10);
          tigerWalk.rotation.y = 0;

          // Enable shadows
          tigerWalk.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          // Store and play walk animation
          if (gltf.animations && gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(tigerWalk);
            tigerWalk.userData.mixer = mixer;
            const action = mixer.clipAction(gltf.animations[0]);
            action.play();
            console.log("Tiger walk animation playing:", gltf.animations[0].name);
          }

          scene.add(tigerWalk);
          tigerWalk.visible = false; // Start hidden
          scene.userData.tigerWalk = tigerWalk;
        },
        (progress) => {
          if (progress.total > 0) {
            console.log("Loading tiger walk:", (progress.loaded / progress.total * 100).toFixed(2) + "%");
          }
        },
        (error) => {
          if (cancelled) return;
          console.error("Error loading tiger walk:", error);
        }
      );

      // Load Run tiger
      loader.load(
        "/tiger-run.glb",
        (gltf) => {
          if (cancelled) return;
          console.log("Tiger Run loaded!", gltf);

          tigerRun = gltf.scene;
          tigerRun.scale.set(0.3, 0.3, 0.3);
          tigerRun.position.set(0, -2, -20);
          tigerRun.rotation.y = 0;
          tigerRun.visible = false; // Hidden initially

          // Enable shadows
          tigerRun.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          // Store and play run animation
          if (gltf.animations && gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(tigerRun);
            tigerRun.userData.mixer = mixer;
            const action = mixer.clipAction(gltf.animations[0]);
            action.play();
            console.log("Tiger run animation playing:", gltf.animations[0].name);
          }

          scene.add(tigerRun);
          scene.userData.tigerRun = tigerRun;
        },
        undefined,
        (error) => {
          if (cancelled) return;
          console.error("Error loading tiger run:", error);
        }
      );

      // Load Lie tiger
      loader.load(
        "/tiger-lie.glb",
        (gltf) => {
          if (cancelled) return;
          console.log("Tiger Lie loaded!", gltf);

          tigerLie = gltf.scene;
          tigerLie.scale.set(0.5, 0.5, 0.5);
          tigerLie.position.set(0, -2, 0);
          tigerLie.rotation.y = 0;
          tigerLie.visible = false; // Hidden initially

          // Enable shadows
          tigerLie.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          // Store and play lie animation
          if (gltf.animations && gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(tigerLie);
            tigerLie.userData.mixer = mixer;
            const action = mixer.clipAction(gltf.animations[0]);
            action.play();
            console.log("Tiger lie animation playing:", gltf.animations[0].name);
          }

          scene.add(tigerLie);
          scene.userData.tigerLie = tigerLie;

          setIsLoading(false);
        },
        undefined,
        (error) => {
          if (cancelled) return;
          console.error("Error loading tiger lie:", error);
          setIsLoading(false);
        }
      );
    });

    // Create starfield
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 2000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 200;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;

      const color = new THREE.Color();
      color.setHSL(0.6 + Math.random() * 0.2, 0.8, 0.7);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const starMaterial = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Create empty debris group (removed grey boxes)
    const debrisGroup = new THREE.Group();
    debrisGroup.visible = false; // Keep hidden
    scene.add(debrisGroup);

    // Create better particle system for Scene 2
    const particleCount1 = 350;
    const particleCount2 = 1500;

    const particleGeometry1 = new THREE.BufferGeometry();
    const particleGeometry2 = new THREE.BufferGeometry();

    const positions1 = new Float32Array(particleCount1 * 3);
    const positions2 = new Float32Array(particleCount2 * 3);

    for (let i = 0; i < particleCount1 * 3; i++) {
      positions1[i] = (Math.random() - 0.5) * 50;
    }
    for (let i = 0; i < particleCount2 * 3; i++) {
      positions2[i] = (Math.random() - 0.5) * 50;
    }

    particleGeometry1.setAttribute('position', new THREE.BufferAttribute(positions1, 3));
    particleGeometry2.setAttribute('position', new THREE.BufferAttribute(positions2, 3));

    const particleMaterial1 = new THREE.PointsMaterial({
      size: 0.15,
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });

    const particleMaterial2 = new THREE.PointsMaterial({
      size: 0.1,
      color: 0xccccff,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });

    const particleSystem1 = new THREE.Points(particleGeometry1, particleMaterial1);
    const particleSystem2 = new THREE.Points(particleGeometry2, particleMaterial2);

    particleSystem1.visible = false;
    particleSystem2.visible = false;

    scene.add(particleSystem1);
    scene.add(particleSystem2);

    scene.userData.particleSystem1 = particleSystem1;
    scene.userData.particleSystem2 = particleSystem2;

    // Create portal
    const portalGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(6, 0.15, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      emissive: 0xffaa00,
      emissiveIntensity: 2,
      metalness: 1,
      roughness: 0,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);

    const screenGeo = new THREE.CircleGeometry(5.8, 64);
    const screenMat = new THREE.MeshBasicMaterial({
      color: 0x001144,
      transparent: true,
      opacity: 0.7,
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);

    portalGroup.add(ring);
    portalGroup.add(screen);
    portalGroup.position.set(0, 0, -30);
    portalGroup.visible = false;
    scene.add(portalGroup);

    // Create dust particle cloud system
    const dustCount = 1000;
    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    const dustVelocities = [];

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      // Spread particles in a wide area
      dustPositions[i3] = (Math.random() - 0.5) * 30;
      dustPositions[i3 + 1] = (Math.random() - 0.5) * 20;
      dustPositions[i3 + 2] = (Math.random() - 0.5) * 30;

      // Random velocities for each particle
      dustVelocities.push({
        x: (Math.random() - 0.5) * 0.02,
        y: Math.random() * 0.01 + 0.005,
        z: (Math.random() - 0.5) * 0.02
      });
    }

    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

    const dustMaterial = new THREE.PointsMaterial({
      size: 0.15,
      color: 0xcccccc,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.NormalBlending
    });

    const dustParticles = new THREE.Points(dustGeometry, dustMaterial);
    dustParticles.visible = false;
    scene.add(dustParticles);
    scene.userData.dustParticles = dustParticles;
    scene.userData.dustVelocities = dustVelocities;

    // Animation state
    let scrollProgress = 0;

    // Scroll trigger
    const scrollTrigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      onUpdate: (self) => {
        scrollProgress = self.progress;
      },
    });

    // Animation loop with 30fps limit
    let lastFrameTime = Date.now();
    const targetFrameTime = 1000 / 30; // 30fps = ~33.33ms per frame

    const animate = () => {
      if (cancelled) return;
      rafId = requestAnimationFrame(animate);

      // Throttle to 30fps
      const now = Date.now();
      const elapsed = now - lastFrameTime;
      if (elapsed < targetFrameTime) {
        return; // Skip this frame
      }
      lastFrameTime = now - (elapsed % targetFrameTime);

      // Calculate delta time for smooth animation
      const deltaTime = Math.min(elapsed / 1000, 0.1); // Cap at 0.1s to prevent huge jumps

      // Get tiger references
      const tigerWalk = scene.userData.tigerWalk;
      const tigerRun = scene.userData.tigerRun;
      const tigerLie = scene.userData.tigerLie;

      // HIDE ALL TIGERS FIRST - fresh start each frame
      if (tigerWalk) tigerWalk.visible = false;
      if (tigerRun) tigerRun.visible = false;
      if (tigerLie) tigerLie.visible = false;

      // Scene transitions based on scroll
      // Scene 1: Close-up (0-0.25)
      if (scrollProgress < 0.25) {
        const t = scrollProgress / 0.25;

        if (tigerWalk) {
          tigerWalk.visible = true; // Show walk tiger

          // Only update animation when visible
          if (tigerWalk.userData.mixer) {
            tigerWalk.userData.mixer.update(deltaTime * 0.5);
          }

          // Camera looking straight at tiger
          camera.position.z = 6 - t * 0.5; // Move closer as we scroll
          camera.position.y = 0; // Center level
          camera.position.x = Math.sin(Date.now() * 0.0002) * 0.05; // Subtle camera sway
          camera.lookAt(0, 0, 0); // Look at center

          // Make sure tiger is at correct position
          tigerWalk.position.set(0, 0, -10); // Higher (y=0) and further back (z=-10)
          tigerWalk.scale.set(1.5, 1.5, 1.5); // Larger scale to see it from further away
        }

        starMaterial.opacity = t;
        debrisGroup.visible = false;
        portalGroup.visible = false;

        const dustParticles = scene.userData.dustParticles;
        if (dustParticles) dustParticles.visible = false;
      }
      // Scene 2: Tiger running in space (0.25-0.5)
      else if (scrollProgress < 0.5) {
        const t = (scrollProgress - 0.25) / 0.25;

        if (tigerRun) {
          tigerRun.visible = true; // Show run tiger

          // Only update animation when visible
          if (tigerRun.userData.mixer) {
            tigerRun.userData.mixer.update(deltaTime * 0.5);
          }

          tigerRun.position.z = -20 + t * 25; // Running from far to close (towards camera)
          tigerRun.position.x = 0;
          tigerRun.position.y = 0 - t * 8; // Move from middle (0) to bottom (-8)
          tigerRun.rotation.y = 0; // Face towards camera (forward)
          tigerRun.scale.set(2, 2, 2);
        }

        // Camera pans UP as you scroll
        camera.position.z = 10;
        camera.position.y = 0 + t * 8; // Pan up from 0 to 8
        camera.position.x = 0;
        camera.lookAt(0, 0, 0);

        starMaterial.opacity = 0; // Hide old stars
        debrisGroup.visible = false;

        // Show new particle systems with mouse parallax
        const particleSystem1 = scene.userData.particleSystem1;
        const particleSystem2 = scene.userData.particleSystem2;

        if (particleSystem1 && particleSystem2) {
          particleSystem1.visible = true;
          particleSystem2.visible = true;

          // Mouse parallax effect
          particleSystem1.position.x = mouseRef.current.x * 0.5;
          particleSystem1.position.y = -mouseRef.current.y * 0.5;

          particleSystem2.position.x = mouseRef.current.x * 0.3;
          particleSystem2.position.y = -mouseRef.current.y * 0.3;
        }

        // Hide old dust particles
        const dustParticles = scene.userData.dustParticles;
        if (dustParticles) dustParticles.visible = false;

        portalGroup.visible = false;
      }
      // Scene 3: Running (0.5-0.75)
      else if (scrollProgress < 0.75) {
        const t = (scrollProgress - 0.5) / 0.25;

        if (tigerRun) {
          tigerRun.visible = true; // Show run tiger

          // Only update animation when visible
          if (tigerRun.userData.mixer) {
            tigerRun.userData.mixer.update(deltaTime * 0.5);
          }

          // Tiger stays fixed on the right side
          tigerRun.position.x = 6; // Fixed on right side
          tigerRun.position.y = 0;
          tigerRun.position.z = 0;
          tigerRun.rotation.y = Math.PI / 2; // Face right
          tigerRun.scale.setScalar(1.5);
        }

        // Camera fixed position
        camera.position.set(0, 0, 10);
        camera.lookAt(0, 0, 0);

        debrisGroup.visible = false;

        // Move particle systems FAST to create speed illusion
        const particleSystem1 = scene.userData.particleSystem1;
        const particleSystem2 = scene.userData.particleSystem2;

        if (particleSystem1 && particleSystem2) {
          particleSystem1.visible = true;
          particleSystem2.visible = true;

          // Fast horizontal movement to simulate speed
          const speed = Date.now() * 0.01;
          particleSystem1.position.x = (speed % 100) - 50; // Loop -50 to 50
          particleSystem1.position.y = 0;

          particleSystem2.position.x = ((speed * 0.7) % 100) - 50; // Different speed
          particleSystem2.position.y = 0;
        }

        const dustParticles = scene.userData.dustParticles;
        if (dustParticles) dustParticles.visible = false;

        starMaterial.opacity = 0.5; // Show some stars

        portalGroup.visible = false;
      }
      // Scene 4: Portal (0.75-1)
      else {
        const t = (scrollProgress - 0.75) / 0.25;

        // Only update lie tiger animation in Scene 4
        if (tigerLie && tigerLie.userData.mixer) {
          tigerLie.userData.mixer.update(deltaTime * 0.5);
        }

        portalGroup.visible = true;
        portalGroup.position.z = -10; // Closer to camera
        portalGroup.rotation.y = t * Math.PI * 2;
        portalGroup.scale.setScalar(1.5); // Larger portal

        // Hide other tigers, show lie tiger resting INSIDE the portal
        if (tigerWalk) tigerWalk.visible = false;
        if (tigerRun) tigerRun.visible = false;
        if (tigerLie) {
          tigerLie.position.set(0, 0, 0); // Closer to camera, in front of portal
          tigerLie.scale.setScalar(1.2); // Larger
          tigerLie.rotation.y = THREE.MathUtils.degToRad(279); // Face camera
          tigerLie.visible = true;
        }

        // Camera looking straight at portal and tiger
        camera.position.set(0, 0, 10);
        camera.lookAt(0, 0, -10);

        debrisGroup.visible = false;

        const dustParticles = scene.userData.dustParticles;
        if (dustParticles) dustParticles.visible = false;
      }

      // Update background shader time
      bgUniforms.iTime.value = Date.now() * 0.001;

      // Render background first
      renderer.autoClear = false;
      renderer.clear();
      renderer.render(bgScene, bgCamera);

      // Render main scene on top
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      bgUniforms.iResolution.value.set(window.innerWidth, window.innerHeight, 1);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);

      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);

      scrollTrigger.kill();

      const tigers = [
        scene.userData.tigerWalk,
        scene.userData.tigerRun,
        scene.userData.tigerLie,
      ];
      tigers.forEach((tiger) => {
        if (!tiger) return;
        if (tiger.userData.mixer) {
          tiger.userData.mixer.stopAllAction();
          tiger.userData.mixer.uncacheRoot(tiger);
        }
        scene.remove(tiger);
      });

      const disposeRoot = (root) => {
        root.traverse((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            const materials = Array.isArray(child.material)
              ? child.material
              : [child.material];
            materials.forEach((material) => {
              Object.keys(material).forEach((key) => {
                const value = material[key];
                if (value && value.isTexture) value.dispose();
              });
              material.dispose();
            });
          }
        });
      };
      disposeRoot(scene);
      disposeRoot(bgScene);

      if (dracoLoader) dracoLoader.dispose();
      // Do not forceContextLoss: Strict Mode remounts on the same canvas and
      // a lost context makes the next WebGLRenderer constructor crash
      // (getContext returns null → reading precision of null).
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: "500vh" }}>
      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
          <div className="text-white text-xl">Loading Experience...</div>
        </div>
      )}

      {/* Fixed canvas */}
      <div className="fixed top-0 left-0 w-full h-screen">
        <canvas ref={canvasRef} />
      </div>

      {/* Scroll sections with text */}
      <div className="relative z-10 pointer-events-none">
        {/* Section 1 */}
        <div className="h-screen flex items-center justify-center">
          <div className="text-center text-white px-8">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 drop-shadow-2xl">
              Lead the Future
            </h1>
            <h2 className="text-3xl md:text-5xl font-light mb-8">
              of Innovation
            </h2>
            <p className="text-sm tracking-widest text-white/60 animate-bounce">
              SCROLL TO CONTINUE
            </p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="h-screen flex items-end justify-end p-12 md:p-20">
          <div className="text-right text-white max-w-2xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
              We blend technology,<br />
              action, and design into<br />
              breaking experiences
            </h2>
          </div>
        </div>

        {/* Section 3 */}
        <div className="h-screen flex items-center justify-center">
          <div className="text-center text-white">
            <h2 className="text-4xl md:text-6xl font-bold mb-8">
              Unleash Explosive Bursts<br />
              of Innovation
            </h2>
            <div className="mt-12 inline-flex items-center justify-center w-32 h-32 rounded-full border-2 border-white/40">
              <div className="text-xs text-center leading-tight">
                KEEP ROLLING TO <br />INTERACT
              </div>
            </div>
          </div>
        </div>

        {/* Section 4 */}
        <div className="h-screen"></div>

        {/* Section 5 */}
        <div className="h-screen flex items-center justify-center">
          <div className="text-center text-white">
            <h2 className="text-4xl md:text-6xl font-bold mb-8">
              Expect the Unexpected
            </h2>
            <Link to="/about" className="inline-block mt-8 px-8 py-4 border-2 border-white/50 hover:bg-white hover:text-black transition-all duration-300 pointer-events-auto text-sm tracking-wider">
              READ MORE ABOUT ALAN YOUNG
            </Link>
          </div>
        </div>
      </div>

      {/* Fixed header */}
      <div className="fixed top-8 left-8 z-20 text-white text-xl font-light tracking-widest">
        ALAN YOUNG
      </div>
      <div className="fixed top-8 right-8 z-20">
        <Link to="/contact" className="text-white text-sm tracking-wider hover:text-white/60 transition-colors pointer-events-auto">
          CONTACT
        </Link>
      </div>
    </div>
  );
};

export default ScrollExperience;
