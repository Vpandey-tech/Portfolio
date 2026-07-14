"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { cn } from "@/utils";

/* =========================================================
   RevealWaveImage Component (Optimized)
   - B&W 2-level dithering by default.
   - Animated continuous waves.
   - Mouse-interactive flashlight reveal of original color.
   - Mouse-interactive water ripples.
   - Smooth fading when mouse enters/leaves.
   - Uses CSS object-fit: cover for standard responsive sizing.
   ========================================================= */

const vertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uRevealRadius;
  uniform float uRevealSoftness;
  uniform float uPixelSize;
  uniform float uMouseActive;
  
  uniform float uWaveSpeed;
  uniform float uWaveFrequency;
  uniform float uWaveAmplitude;
  uniform float uMouseRadius;
  uniform vec2 uUvScale;
  
  uniform vec2 uMouseHistory[10];
  uniform float uMouseAge[10];
  
  varying vec2 vUv;
  
  // Bayer 4x4 dithering pattern
  float bayer4x4(vec2 pos) {
    int x = int(mod(pos.x, 4.0));
    int y = int(mod(pos.y, 4.0));
    int index = x + y * 4;
    
    float pattern[16];
    pattern[0] = 0.0;    pattern[1] = 8.0;    pattern[2] = 2.0;    pattern[3] = 10.0;
    pattern[4] = 12.0;   pattern[5] = 4.0;    pattern[6] = 14.0;   pattern[7] = 6.0;
    pattern[8] = 3.0;    pattern[9] = 11.0;   pattern[10] = 1.0;   pattern[11] = 9.0;
    pattern[12] = 15.0;  pattern[13] = 7.0;   pattern[14] = 13.0;  pattern[15] = 5.0;
    
    for (int i = 0; i < 16; i++) {
        if (i == index) return pattern[i] / 16.0;
    }
    return 0.0;
  }
  
  void main() {
    vec2 uv = (vUv - 0.5) * uUvScale + 0.5;
    
    // Wave and Ripple Distortions
    float time = uTime;
    float waveStrength = uWaveAmplitude * 0.1;
    
    // Continuous waves
    float wave1 = sin(uv.y * uWaveFrequency + time * uWaveSpeed) * waveStrength;
    float wave2 = sin(uv.x * uWaveFrequency * 0.7 + time * uWaveSpeed * 0.8) * waveStrength * 0.5;
    
    vec2 distortedUv = uv;
    distortedUv.x += wave1;
    distortedUv.y += wave2;
    
    // Mouse interaction (Ripple Trail)
    float rippleX = 0.0;
    float rippleY = 0.0;
    float revealAmount = 0.0;
    
    for (int i = 0; i < 10; i++) {
        vec2 mPos = uMouseHistory[i];
        float mAge = uMouseAge[i];
        
        if (mAge > 0.01) {
            // Ripple contribution
            float dist = distance(uv, mPos);
            float mouseInfluence = smoothstep(uMouseRadius, 0.0, dist);
            float rippleFreq = uWaveFrequency * 5.0;
            float rippleSpeed = uWaveSpeed * 1.0;
            float rippleStrength = uWaveAmplitude * 0.05;
            
            float ripple = sin(dist * rippleFreq - time * rippleSpeed) * rippleStrength * mouseInfluence * mAge;
            rippleX += ripple;
            rippleY += ripple;
            
            // Flashlight reveal contribution
            float innerRadius = uRevealRadius * (1.0 - uRevealSoftness);
            float outerRadius = uRevealRadius;
            float rev = 1.0 - smoothstep(innerRadius, outerRadius, dist);
            revealAmount = max(revealAmount, rev * mAge);
        }
    }
    
    distortedUv.x += rippleX * uMouseActive;
    distortedUv.y += rippleY * uMouseActive;
    
    // Sampling and Color Logic
    vec4 color = texture2D(uTexture, distortedUv);
    
    // Grayscale conversion
    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    
    // Dithering
    vec2 pixelCoord = floor(gl_FragCoord.xy / uPixelSize);
    float dither = bayer4x4(pixelCoord);
    
    // 2-level quantization
    float quantized;
    float adjusted = gray + (dither - 0.5) * 0.5;
    if (adjusted < 0.33) {
        quantized = 0.0;
    } else if (adjusted < 0.66) {
        quantized = 0.5;
    } else {
        quantized = 1.0;
    }
    vec3 bwColor = vec3(quantized);
    
    // Apply reveal active state
    revealAmount *= uMouseActive;
    
    vec3 finalColor = mix(bwColor, color.rgb, revealAmount);
    
    gl_FragColor = vec4(finalColor, color.a);
  }
`;

interface ImagePlaneProps {
  src: string;
  aspectRatio: number;
  revealRadius: number;
  revealSoftness: number;
  pixelSize: number;
  waveSpeed: number;
  waveFrequency: number;
  waveAmplitude: number;
  mouseRadius: number;
  isMouseInCanvas: boolean;
}

function ImagePlane({
  src,
  aspectRatio,
  revealRadius,
  revealSoftness,
  pixelSize,
  waveSpeed,
  waveFrequency,
  waveAmplitude,
  mouseRadius,
  isMouseInCanvas,
}: ImagePlaneProps) {
  const texture = useTexture(src);
  const meshRef = useRef<THREE.Mesh>(null);
  const { pointer, viewport } = useThree();
  const mouseActiveRef = useRef(0);
  const hasEnteredRef = useRef(false);

  // Store mouse trail history
  const historyRef = useRef<{ pos: THREE.Vector2; age: number }[]>(
    Array.from({ length: 10 }, () => ({
      pos: new THREE.Vector2(-10, -10),
      age: 0,
    }))
  );

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uTime: { value: 0 },
      uRevealRadius: { value: revealRadius },
      uRevealSoftness: { value: revealSoftness },
      uPixelSize: { value: pixelSize },
      uMouseActive: { value: 0 },
      uWaveSpeed: { value: waveSpeed },
      uWaveFrequency: { value: waveFrequency },
      uWaveAmplitude: { value: waveAmplitude },
      uMouseRadius: { value: mouseRadius },
      uUvScale: { value: new THREE.Vector2(1, 1) },
      uMouseHistory: {
        value: Array.from({ length: 10 }, () => new THREE.Vector2(-10, -10)),
      },
      uMouseAge: {
        value: Array.from({ length: 10 }, () => 0.0),
      },
    }),
    [
      texture,
      revealRadius,
      revealSoftness,
      pixelSize,
      waveSpeed,
      waveFrequency,
      waveAmplitude,
      mouseRadius,
    ]
  );

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;

      // Update object-fit cover uvScale dynamically
      const viewportRatio = viewport.width / viewport.height;
      const imageRatio = aspectRatio;
      let x = 1;
      let y = 1;
      if (viewportRatio > imageRatio) {
        y = imageRatio / viewportRatio;
      } else {
        x = viewportRatio / imageRatio;
      }
      material.uniforms.uUvScale.value.set(x, y);

      if (isMouseInCanvas) {
        hasEnteredRef.current = true;
      }

      const targetActive = isMouseInCanvas ? 1 : 0;
      const easingSpeed = 0.08;
      mouseActiveRef.current +=
        (targetActive - mouseActiveRef.current) * easingSpeed;
      material.uniforms.uMouseActive.value = mouseActiveRef.current;

      // Decay age of trail points
      const history = historyRef.current;
      for (let i = 0; i < history.length; i++) {
        history[i].age -= 0.02;
        if (history[i].age < 0) history[i].age = 0;
      }

      if (hasEnteredRef.current && isMouseInCanvas) {
        const currentPos = new THREE.Vector2(
          (pointer.x + 1) / 2,
          (pointer.y + 1) / 2
        );

        // Find the youngest point
        let youngest = history[0];
        for (let i = 1; i < history.length; i++) {
          if (history[i].age > youngest.age) {
            youngest = history[i];
          }
        }

        // If the mouse has moved or trail is empty, register new trail point
        const dist = youngest.pos.distanceTo(currentPos);
        if (dist > 0.015 || youngest.age === 0) {
          // Find the oldest/deadest point to replace
          let oldestIdx = 0;
          for (let i = 1; i < history.length; i++) {
            if (history[i].age < history[oldestIdx].age) {
              oldestIdx = i;
            }
          }
          history[oldestIdx].pos.copy(currentPos);
          history[oldestIdx].age = 1.0;
        }
      }

      // Sync history to shader uniforms
      const uMouseHistory = material.uniforms.uMouseHistory.value as THREE.Vector2[];
      const uMouseAge = material.uniforms.uMouseAge.value as number[];

      for (let i = 0; i < history.length; i++) {
        uMouseHistory[i].copy(history[i].pos);
        uMouseAge[i] = history[i].age;
      }
    }
  });

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

interface RevealWaveImageProps {
  src: string;
  revealRadius?: number;
  revealSoftness?: number;
  pixelSize?: number;
  waveSpeed?: number;
  waveFrequency?: number;
  waveAmplitude?: number;
  mouseRadius?: number;
  className?: string;
}

export const RevealWaveImage = ({
  src,
  revealRadius = 0.2,
  revealSoftness = 0.5,
  pixelSize = 3,
  waveSpeed = 0.5,
  waveFrequency = 3.0,
  waveAmplitude = 0.2,
  mouseRadius = 0.2,
  className = "h-full w-full",
}: RevealWaveImageProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMouseInCanvas, setIsMouseInCanvas] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    const handleLoad = () => {
      if (active) {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
      }
    };
    img.onload = handleLoad;
    img.src = src;
    if (img.complete) {
      handleLoad();
    }
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-hidden", className)}
      onMouseEnter={() => setIsMouseInCanvas(true)}
      onMouseLeave={() => setIsMouseInCanvas(false)}
      onMouseMove={() => {
        if (!isMouseInCanvas) setIsMouseInCanvas(true);
      }}
    >
      {aspectRatio !== null && (
        <Canvas
          eventSource={containerRef}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
          }}
          gl={{ antialias: false }}
          camera={{ position: [0, 0, 1] }}
        >
          <ImagePlane
            src={src}
            aspectRatio={aspectRatio}
            revealRadius={revealRadius}
            revealSoftness={revealSoftness}
            pixelSize={pixelSize}
            waveSpeed={waveSpeed}
            waveFrequency={waveFrequency}
            waveAmplitude={waveAmplitude}
            mouseRadius={mouseRadius}
            isMouseInCanvas={isMouseInCanvas}
          />
        </Canvas>
      )}
    </div>
  );
}
