import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const CloudContactBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: false, // Disable antialiasing for performance
      alpha: false,
      powerPreference: 'high-performance',
    });

    // Device-aware resolution scaling
    const isMobile = window.innerWidth < 768;
    const resolutionScale = isMobile ? 0.4 : 0.5; // Lower resolution for better performance
    const width = window.innerWidth * resolutionScale;
    const height = window.innerHeight * resolutionScale;
    renderer.setSize(width, height);
    canvasRef.current.style.width = '100%';
    canvasRef.current.style.height = '100%';

    // Vertex shader
    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    // Fragment shader - Protean clouds
    const fragmentShader = `
      precision highp float;
      uniform vec3 iResolution;
      uniform float iTime;
      uniform vec4 iMouse;
      varying vec2 vUv;

      mat2 rot(in float a){float c = cos(a), s = sin(a);return mat2(c,s,-s,c);}
      const mat3 m3 = mat3(0.33338, 0.56034, -0.71817, -0.87887, 0.32651, -0.15323, 0.15162, 0.69596, 0.61339)*1.93;
      float mag2(vec2 p){return dot(p,p);}
      float linstep(in float mn, in float mx, in float x){ return clamp((x - mn)/(mx - mn), 0., 1.); }
      float prm1 = 0.;
      vec2 bsMo = vec2(0);

      vec2 disp(float t){ return vec2(sin(t*0.22)*1., cos(t*0.175)*1.)*2.; }

      vec2 map(vec3 p)
      {
          vec3 p2 = p;
          p2.xy -= disp(p.z).xy;
          p.xy *= rot(sin(p.z+iTime)*(0.1 + prm1*0.05) + iTime*0.09);
          float cl = mag2(p2.xy);
          float d = 0.;
          p *= .61;
          float z = 1.;
          float trk = 1.;
          float dspAmp = 0.1 + prm1*0.2;
          for(int i = 0; i < 5; i++)
          {
              p += sin(p.zxy*0.75*trk + iTime*trk*.8)*dspAmp;
              d -= abs(dot(cos(p), sin(p.yzx))*z);
              z *= 0.57;
              trk *= 1.4;
              p = p*m3;
          }
          d = abs(d + prm1*3.)+ prm1*.3 - 2.5 + bsMo.y;
          return vec2(d + cl*.2 + 0.25, cl);
      }

      vec4 render( in vec3 ro, in vec3 rd, float time )
      {
          vec4 rez = vec4(0);
          const float ldst = 8.;
          vec3 lpos = vec3(disp(time + ldst)*0.5, time + ldst);
          float t = 1.5;
          float fogT = 0.;
          for(int i=0; i<35; i++)  // Reduced iterations for better performance
          {
              if(rez.a > 0.99)break;

              vec3 pos = ro + t*rd;
              vec2 mpv = map(pos);
              float den = clamp(mpv.x-0.3,0.,1.)*1.12;
              float dn = clamp((mpv.x + 2.),0.,3.);

              vec4 col = vec4(0);
              if (mpv.x > 0.6)
              {
                  col = vec4(sin(vec3(5.,0.4,0.2) + mpv.y*0.1 +sin(pos.z*0.4)*0.5 + 1.8)*0.5 + 0.5,0.08);
                  col *= den*den*den;
                  col.rgb *= linstep(4.,-2.5, mpv.x)*2.3;
                  float dif =  clamp((den - map(pos+.8).x)/9., 0.001, 1. );
                  dif += clamp((den - map(pos+.35).x)/2.5, 0.001, 1. );
                  col.xyz *= den*(vec3(0.005,.045,.075) + 1.5*vec3(0.033,0.07,0.03)*dif);
              }

              float fogC = exp(t*0.2 - 2.2);
              col.rgba += vec4(0.06,0.11,0.11, 0.1)*clamp(fogC-fogT, 0., 1.);
              fogT = fogC;
              rez = rez + col*(1. - rez.a);
              t += clamp(0.5 - dn*dn*.05, 0.09, 0.3);
          }
          return clamp(rez, 0.0, 1.0);
      }

      float getsat(vec3 c)
      {
          float mi = min(min(c.x, c.y), c.z);
          float ma = max(max(c.x, c.y), c.z);
          return (ma - mi)/(ma+ 1e-7);
      }

      vec3 iLerp(in vec3 a, in vec3 b, in float x)
      {
          vec3 ic = mix(a, b, x) + vec3(1e-6,0.,0.);
          float sd = abs(getsat(ic) - mix(getsat(a), getsat(b), x));
          vec3 dir = normalize(vec3(2.*ic.x - ic.y - ic.z, 2.*ic.y - ic.x - ic.z, 2.*ic.z - ic.y - ic.x));
          float lgt = dot(vec3(1.0), ic);
          float ff = dot(dir, normalize(ic));
          ic += 1.5*dir*sd*ff*lgt;
          return clamp(ic,0.,1.);
      }

      void main()
      {
          vec2 q = gl_FragCoord.xy/iResolution.xy;
          vec2 p = (gl_FragCoord.xy - 0.5*iResolution.xy)/iResolution.y;
          bsMo = vec2(0); // No mouse interaction

          float time = iTime*3.;
          vec3 ro = vec3(0,0,time);

          ro += vec3(sin(iTime)*0.5,sin(iTime*1.)*0.,0);

          float dspAmp = .85;
          ro.xy += disp(ro.z)*dspAmp;
          float tgtDst = 3.5;

          vec3 target = normalize(ro - vec3(disp(time + tgtDst)*dspAmp, time + tgtDst));
          vec3 rightdir = normalize(cross(target, vec3(0,1,0)));
          vec3 updir = normalize(cross(rightdir, target));
          rightdir = normalize(cross(updir, target));
          vec3 rd=normalize((p.x*rightdir + p.y*updir)*1. - target);
          rd.xy *= rot(-disp(time + 3.5).x*0.2);
          prm1 = smoothstep(-0.4, 0.4,sin(iTime*0.3));
          vec4 scn = render(ro, rd, time);

          vec3 col = scn.rgb;
          col = iLerp(col.bgr, col.rgb, clamp(1.-prm1,0.05,1.));

          col = pow(col, vec3(.55,0.65,0.6))*vec3(1.,.97,.9);

          col *= pow( 16.0*q.x*q.y*(1.0-q.x)*(1.0-q.y), 0.12)*0.7+0.3;

          gl_FragColor = vec4( col, 1.0 );
      }
    `;

    // Shader uniforms
    const uniforms = {
      iTime: { value: 0 },
      iResolution: { value: new THREE.Vector3(width, height, 1) },
      iMouse: { value: new THREE.Vector4(0, 0, 0, 0) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Resize handler
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      const resolutionScale = isMobile ? 0.4 : 0.5;
      const width = window.innerWidth * resolutionScale;
      const height = window.innerHeight * resolutionScale;
      renderer.setSize(width, height);
      uniforms.iResolution.value.set(width, height, 1);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop with device-aware fps limiting
    let startTime = Date.now();
    let lastFrameTime = Date.now();
    const targetFPS = isMobile ? 20 : 24; // Lower FPS on mobile
    const targetFrameTime = 1000 / targetFPS;
    let isVisible = true;

    // Pause rendering when tab is hidden
    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const animate = () => {
      requestAnimationFrame(animate);

      // Skip rendering if tab is hidden
      if (!isVisible) return;

      // Throttle to target fps
      const now = Date.now();
      const elapsed = now - lastFrameTime;
      if (elapsed < targetFrameTime) {
        return; // Skip this frame
      }
      lastFrameTime = now - (elapsed % targetFrameTime);

      const currentTime = Date.now();
      uniforms.iTime.value = (currentTime - startTime) * 0.001;

      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full"
      style={{
        display: 'block',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  );
};

export default CloudContactBackground;
