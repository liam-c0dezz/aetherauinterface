"use client";

import { useRef, useEffect, useMemo, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";
import {
  WebGLErrorBoundary,
  WebGLFallback,
} from "@/components/ui/animated-gradient-utils/webgl-error-boundary";

type PatternShape = "Checks" | "Stripes" | "Edge";

const PatternShapes: Record<PatternShape, number> = {
  Checks: 0,
  Stripes: 1,
  Edge: 2,
};

interface PresetParams {
  color1: string;
  color2: string;
  color3: string;
  rotation: number;
  proportion: number;
  scale: number;
  speed: number;
  distortion: number;
  swirl: number;
  swirlIterations: number;
  softness: number;
  offset: number;
  shape: PatternShape;
  shapeSize: number;
}

const presets: Record<PresetName, PresetParams> = {
  Aurora: {
    color1: "#0a001a",
    color2: "#1a0b2e",
    color3: "#f20089",
    rotation: -45,
    proportion: 60,
    scale: 0.6,
    speed: 15,
    distortion: 40,
    swirl: 80,
    swirlIterations: 10,
    softness: 100,
    offset: 200,
    shape: "Edge",
    shapeSize: 50,
  },
  Oceanic: {
    color1: "#000814",
    color2: "#001d3d",
    color3: "#00b4d8",
    rotation: 0,
    proportion: 70,
    scale: 0.4,
    speed: 10,
    distortion: 15,
    swirl: 50,
    swirlIterations: 12,
    softness: 80,
    offset: 150,
    shape: "Checks",
    shapeSize: 30,
  },
  Amber: {
    color1: "#140c00",
    color2: "#4a2500",
    color3: "#f57c00",
    rotation: 120,
    proportion: 80,
    scale: 0.8,
    speed: 20,
    distortion: 25,
    swirl: 60,
    swirlIterations: 8,
    softness: 90,
    offset: 500,
    shape: "Stripes",
    shapeSize: 40,
  },
  Toxic: {
    color1: "#050d05",
    color2: "#0a240a",
    color3: "#39ff14",
    rotation: -90,
    proportion: 55,
    scale: 0.5,
    speed: 25,
    distortion: 60,
    swirl: 100,
    swirlIterations: 15,
    softness: 70,
    offset: -100,
    shape: "Edge",
    shapeSize: 20,
  },
  Ghost: {
    color1: "#0a0a0a",
    color2: "#1c1c1c",
    color3: "#a3a3a3",
    rotation: 45,
    proportion: 50,
    scale: 0.3,
    speed: 8,
    distortion: 10,
    swirl: 30,
    swirlIterations: 5,
    softness: 100,
    offset: 0,
    shape: "Checks",
    shapeSize: 60,
  },
};

type PresetName = "Aurora" | "Oceanic" | "Amber" | "Toxic" | "Ghost";

export interface CustomConfig {
  preset: "custom";
  color1: string;
  color2: string;
  color3: string;
  rotation?: number;
  proportion?: number;
  scale?: number;
  speed?: number;
  distortion?: number;
  swirl?: number;
  swirlIterations?: number;
  softness?: number;
  offset?: number;
  shape?: PatternShape;
  shapeSize?: number;
}

export interface PresetConfig {
  preset: PresetName;
  speed?: number;
}

export type GradientConfig = CustomConfig | PresetConfig;

export interface NoiseConfig {
  opacity: number;
  scale?: number;
}

export interface AnimatedGradientProps {
  config?: GradientConfig;
  noise?: NoiseConfig;
  radius?: string;
  style?: CSSProperties;
  className?: string;
}

export function AnimatedGradient({
  config = { preset: "Aurora" },
  noise,
  radius = "0px",
  style,
  className,
}: AnimatedGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const frameIdRef = useRef<number | undefined>(undefined);

  const [isMounted, setIsMounted] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  const params = useMemo((): PresetParams => {
    if (config.preset === "custom") {
      return {
        color1: config.color1,
        color2: config.color2,
        color3: config.color3,
        rotation: config.rotation ?? 0,
        proportion: config.proportion ?? 35,
        scale: config.scale ?? 1,
        speed: config.speed ?? 25,
        distortion: config.distortion ?? 12,
        swirl: config.swirl ?? 80,
        swirlIterations: config.swirlIterations ?? 10,
        softness: config.softness ?? 100,
        offset: config.offset ?? 0,
        shape: config.shape ?? "Checks",
        shapeSize: config.shapeSize ?? 10,
      };
    }
    const preset = presets[config.preset] || presets.Aurora;
    return {
      ...preset,
      speed: config.speed ?? preset.speed,
    };
  }, [config]);

  // The render loop reads its targets from a ref so that changing a parameter
  // never tears down the WebGL program or restarts the animation clock.
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    if (hasWebGLError) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !isMounted) return;

    try {
      const gl = canvas.getContext("webgl2", {
        premultipliedAlpha: true,
        alpha: true,
        antialias: true,
      });
      if (!gl) {
        setHasWebGLError(true);
        return;
      }

      const vertexShaderSource = `#version 300 es
    in vec4 a_position;
    void main() {
      gl_Position = a_position;
    }`;

      const vertexShader = gl.createShader(gl.VERTEX_SHADER)!;
      gl.shaderSource(vertexShader, vertexShaderSource);
      gl.compileShader(vertexShader);
      if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
        gl.deleteShader(vertexShader);
        setHasWebGLError(true);
        return;
      }

      const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)!;
      gl.shaderSource(fragmentShader, FRAGMENT_SHADER);
      gl.compileShader(fragmentShader);
      if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        setHasWebGLError(true);
        return;
      }

      const program = gl.createProgram()!;
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        setHasWebGLError(true);
        return;
      }
      gl.useProgram(program);

      const positionBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );

      const positionLocation = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      const uniforms = {
        u_time: gl.getUniformLocation(program, "u_time"),
        u_resolution: gl.getUniformLocation(program, "u_resolution"),
        u_pixelRatio: gl.getUniformLocation(program, "u_pixelRatio"),
        u_scale: gl.getUniformLocation(program, "u_scale"),
        u_rotation: gl.getUniformLocation(program, "u_rotation"),
        u_color1: gl.getUniformLocation(program, "u_color1"),
        u_color2: gl.getUniformLocation(program, "u_color2"),
        u_color3: gl.getUniformLocation(program, "u_color3"),
        u_proportion: gl.getUniformLocation(program, "u_proportion"),
        u_softness: gl.getUniformLocation(program, "u_softness"),
        u_shape: gl.getUniformLocation(program, "u_shape"),
        u_shapeScale: gl.getUniformLocation(program, "u_shapeScale"),
        u_distortion: gl.getUniformLocation(program, "u_distortion"),
        u_swirl: gl.getUniformLocation(program, "u_swirl"),
        u_swirlIterations: gl.getUniformLocation(program, "u_swirlIterations"),
      };

      let pixelRatio = 1;
      const resize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(width * pixelRatio));
        canvas.height = Math.max(1, Math.round(height * pixelRatio));
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        gl.viewport(0, 0, canvas.width, canvas.height);
      };

      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Live values ease toward their targets, so slider drags and mood
      // changes glide instead of snapping.
      const initial = paramsRef.current;
      const live = {
        scale: initial.scale,
        rotation: initial.rotation,
        proportion: initial.proportion,
        softness: initial.softness,
        shapeSize: initial.shapeSize,
        distortion: initial.distortion,
        swirl: initial.swirl,
        speed: initial.speed,
        c1: hexToRgba(initial.color1),
        c2: hexToRgba(initial.color2),
        c3: hexToRgba(initial.color3),
      };
      const NUMERIC = [
        "scale",
        "rotation",
        "proportion",
        "softness",
        "shapeSize",
        "distortion",
        "swirl",
        "speed",
      ] as const;

      // Phase is integrated frame by frame, so changing speed alters the rate
      // of drift without jumping the pattern to a different point in time.
      let phase = 0;
      let last = performance.now();
      let visible = true;
      let running = false;

      const draw = (time: number) => {
        const target = paramsRef.current;
        const dt = Math.min((time - last) / 1000, 0.1);
        last = time;
        const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 6);

        for (const key of NUMERIC) {
          live[key] += (target[key] - live[key]) * k;
        }
        const targets = [
          hexToRgba(target.color1),
          hexToRgba(target.color2),
          hexToRgba(target.color3),
        ];
        [live.c1, live.c2, live.c3].forEach((color, index) => {
          for (let channel = 0; channel < 4; channel++) {
            color[channel] += (targets[index][channel] - color[channel]) * k;
          }
        });

        if (!reduceMotion) phase += dt * (live.speed / 100) * 5;

        gl.uniform1f(uniforms.u_time, phase + target.offset * 0.01);
        gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.u_pixelRatio, pixelRatio);
        gl.uniform1f(uniforms.u_scale, live.scale);
        gl.uniform1f(uniforms.u_rotation, (live.rotation * Math.PI) / 180);
        gl.uniform4f(uniforms.u_color1, live.c1[0], live.c1[1], live.c1[2], live.c1[3]);
        gl.uniform4f(uniforms.u_color2, live.c2[0], live.c2[1], live.c2[2], live.c2[3]);
        gl.uniform4f(uniforms.u_color3, live.c3[0], live.c3[1], live.c3[2], live.c3[3]);
        gl.uniform1f(uniforms.u_proportion, live.proportion / 100);
        gl.uniform1f(uniforms.u_softness, live.softness / 100);
        gl.uniform1f(uniforms.u_shape, PatternShapes[target.shape]);
        gl.uniform1f(uniforms.u_shapeScale, live.shapeSize / 100);
        gl.uniform1f(uniforms.u_distortion, live.distortion / 50);
        gl.uniform1f(uniforms.u_swirl, live.swirl / 100);
        gl.uniform1f(uniforms.u_swirlIterations, live.swirl < 0.01 ? 0 : target.swirlIterations);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };

      const animate = (time: number) => {
        if (!running) return;
        draw(time);
        frameIdRef.current = requestAnimationFrame(animate);
      };

      // Only burn GPU time while the canvas is actually on screen.
      const sync = () => {
        const shouldRun = visible && !document.hidden;
        if (shouldRun && !running) {
          running = true;
          last = performance.now();
          frameIdRef.current = requestAnimationFrame(animate);
        } else if (!shouldRun && running) {
          running = false;
          if (frameIdRef.current !== undefined) cancelAnimationFrame(frameIdRef.current);
        }
      };

      const visibilityObserver =
        typeof IntersectionObserver === "undefined"
          ? null
          : new IntersectionObserver((entries) => {
              visible = entries[entries.length - 1]?.isIntersecting ?? true;
              sync();
            });
      visibilityObserver?.observe(container);
      document.addEventListener("visibilitychange", sync);
      sync();

      return () => {
        running = false;
        if (frameIdRef.current !== undefined) {
          cancelAnimationFrame(frameIdRef.current);
        }
        visibilityObserver?.disconnect();
        document.removeEventListener("visibilitychange", sync);
        resizeObserver.disconnect();
        gl.deleteProgram(program);
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        gl.deleteBuffer(positionBuffer);
      };
    } catch {
      setHasWebGLError(true);
      return;
    }
  }, [hasWebGLError, isMounted]);

  if (hasWebGLError) {
    return <WebGLFallback className={cn("absolute inset-0 overflow-hidden", className)} />;
  }

  return (
    <WebGLErrorBoundary
      fallback={<WebGLFallback className={cn("absolute inset-0 overflow-hidden", className)} />}
    >
      <div
        ref={containerRef}
        className={cn("absolute inset-0 overflow-hidden", className)}
        style={
          {
            borderRadius: radius,
            ...style,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
          } as any
        }
      >
        <canvas
          ref={canvasRef}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
          }}
        />
        {noise && noise.opacity > 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwBAMAAAClLOS0AAAAElBMVEUAAAAAAAAAAAAAAAAAAAAAAADgKxmiAAAABnRSTlMCCgkGBAVJOAVJAAAASklEQVQ4y2NgGAWjYBSMglEwCgY/YGRgZBQUYmJiZGQEkYwMjIyMgoKCjIyMIJKBgRFIMjIyAklGRkYGRkFBYEcwMDIyMjAOUQAA1I4HwVwZAkYAAAAASUVORK5CYII=")`,
              backgroundSize: (noise.scale ?? 1) * 200,
              backgroundRepeat: "repeat",
              opacity: noise.opacity / 2,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    </WebGLErrorBoundary>
  );
}

function hexToRgba(hex: string): [number, number, number, number] {
  let r = 0,
    g = 0,
    b = 0,
    a = 1;

  if (hex.startsWith("rgba(")) {
    const parts = hex.slice(5, -1).split(",");
    r = parseInt(parts[0] ?? "0") / 255;
    g = parseInt(parts[1] ?? "0") / 255;
    b = parseInt(parts[2] ?? "0") / 255;
    a = parseFloat(parts[3] ?? "1");
  } else if (hex.startsWith("rgb(")) {
    const parts = hex.slice(4, -1).split(",");
    r = parseInt(parts[0] ?? "0") / 255;
    g = parseInt(parts[1] ?? "0") / 255;
    b = parseInt(parts[2] ?? "0") / 255;
  } else if (hex.startsWith("hsla(") || hex.startsWith("hsl(")) {
    const isHsla = hex.startsWith("hsla(");
    const parts = hex.slice(isHsla ? 5 : 4, -1).split(",");
    const h = parseFloat(parts[0] ?? "0") / 360;
    const s = parseFloat(parts[1] ?? "0") / 100;
    const l = parseFloat(parts[2] ?? "0") / 100;
    a = isHsla ? parseFloat(parts[3] ?? "1") : 1;
    [r, g, b] = hslToRgb(h, s, l);
  } else if (hex.startsWith("#")) {
    const c = hex.slice(1);
    if (c.length === 3) {
      r = parseInt(c.charAt(0) + c.charAt(0), 16) / 255;
      g = parseInt(c.charAt(1) + c.charAt(1), 16) / 255;
      b = parseInt(c.charAt(2) + c.charAt(2), 16) / 255;
    } else if (c.length >= 6) {
      r = parseInt(c.slice(0, 2), 16) / 255;
      g = parseInt(c.slice(2, 4), 16) / 255;
      b = parseInt(c.slice(4, 6), 16) / 255;
      if (c.length === 8) {
        a = parseInt(c.slice(6, 8), 16) / 255;
      }
    }
  }

  return [r, g, b, a];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return [r, g, b];
}

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform float u_time;
uniform float u_pixelRatio;
uniform vec2 u_resolution;

uniform float u_scale;
uniform float u_rotation;
uniform vec4 u_color1;
uniform vec4 u_color2;
uniform vec4 u_color3;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shape;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;

out vec4 fragColor;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));

  vec2 u = f * f * (3.0 - 2.0 * f);

  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

vec4 blend_colors(vec4 c1, vec4 c2, vec4 c3, float mixer, float edgesWidth, float edge_blur) {
    vec3 color1 = c1.rgb * c1.a;
    vec3 color2 = c2.rgb * c2.a;
    vec3 color3 = c3.rgb * c3.a;

    float r1 = smoothstep(.0 + .35 * edgesWidth, .7 - .35 * edgesWidth + .5 * edge_blur, mixer);
    float r2 = smoothstep(.3 + .35 * edgesWidth, 1. - .35 * edgesWidth + edge_blur, mixer);

    vec3 blended_color_2 = mix(color1, color2, r1);
    float blended_opacity_2 = mix(c1.a, c2.a, r1);

    vec3 c = mix(blended_color_2, color3, r2);
    float o = mix(blended_opacity_2, c3.a, r2);
    return vec4(c, o);
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;

    float t = .5 * u_time;

    float noise_scale = .0005 + .006 * u_scale;

    uv -= .5;
    uv *= (noise_scale * u_resolution);
    uv = rotate(uv, u_rotation * .5 * PI);
    uv /= u_pixelRatio;
    uv += .5;

    float n1 = noise(uv * 1. + t);
    float n2 = noise(uv * 2. - t);
    float angle = n1 * TWO_PI;
    uv.x += 4. * u_distortion * n2 * cos(angle);
    uv.y += 4. * u_distortion * n2 * sin(angle);

    float iterations_number = ceil(clamp(u_swirlIterations, 1., 30.));
    for (float i = 1.; i <= iterations_number; i++) {
        uv.x += clamp(u_swirl, 0., 2.) / i * cos(t + i * 1.5 * uv.y);
        uv.y += clamp(u_swirl, 0., 2.) / i * cos(t + i * 1. * uv.x);
    }

    float proportion = clamp(u_proportion, 0., 1.);

    float shape = 0.;
    float mixer = 0.;
    if (u_shape < .5) {
      vec2 checks_shape_uv = uv * (.5 + 3.5 * u_shapeScale);
      shape = .5 + .5 * sin(checks_shape_uv.x) * cos(checks_shape_uv.y);
      mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
    } else if (u_shape < 1.5) {
      vec2 stripes_shape_uv = uv * (.25 + 3. * u_shapeScale);
      float f = fract(stripes_shape_uv.y);
      shape = smoothstep(.0, .55, f) * smoothstep(1., .45, f);
      mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
    } else {
      float sh = 1. - uv.y;
      sh -= .5;
      sh /= (noise_scale * u_resolution.y);
      sh += .5;
      float shape_scaling = .2 * (1. - u_shapeScale);
      shape = smoothstep(.45 - shape_scaling, .55 + shape_scaling, sh + .3 * (proportion - .5));
      mixer = shape;
    }

    vec4 color_mix = blend_colors(u_color1, u_color2, u_color3, mixer, 1. - clamp(u_softness, 0., 1.), .01 + .01 * u_scale);

    fragColor = vec4(color_mix.rgb, color_mix.a);
}
`;

export default AnimatedGradient;
