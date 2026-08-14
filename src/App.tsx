/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Drill, Fuel, Package, DollarSign, X, Wrench, Home, Trash2, Music, Play, Pause, Volume2, VolumeX, AlertTriangle, RotateCw, Terminal, Cpu, Maximize2, Minimize2, MapPin, Zap, Save, Shield, Settings, Gamepad2, Sliders } from 'lucide-react';
import { TelemetryHUD } from './components/TelemetryHUD';

export const MINERALS: Record<number, { name: string, price: number, rarity: string, bg: string, gemColor: string, desc: string, depthInfo: string }> = {
  2: { name: 'Carbonite-B', price: 5, rarity: 'Common', bg: 'bg-stone-700', gemColor: '#44403c', desc: 'Refined synthetic carbon residue.', depthInfo: '0m to -1500m' },
  3: { name: 'Industrial Ferrochrome', price: 10, rarity: 'Common', bg: 'bg-zinc-500', gemColor: '#71717a', desc: 'Basic raw metal of modern megacorporations.', depthInfo: '-200m to -2500m' },
  4: { name: 'Residual Silicon', price: 15, rarity: 'Common', bg: 'bg-emerald-600', gemColor: '#059669', desc: 'Harvested from recycled server landfills.', depthInfo: '-400m to -3000m' },
  5: { name: 'High-Purity Copper', price: 40, rarity: 'Uncommon', bg: 'bg-orange-500', gemColor: '#f97316', desc: 'Essential for regional electric grid conduits.', depthInfo: '-900m to -3500m' },
  6: { name: 'Military-Grade Aluminum', price: 60, rarity: 'Uncommon', bg: 'bg-slate-400', gemColor: '#94a3b8', desc: 'Recycled from deactivated surveillance drones.', depthInfo: '-1200m to -4500m' },
  7: { name: 'Lithium-X Polymer', price: 100, rarity: 'Uncommon', bg: 'bg-cyan-500', gemColor: '#06b6d4', desc: 'Powers state-of-the-art military exoskeletons.', depthInfo: '-2200m to -5500m' },
  8: { name: 'Synthetic Obsidian', price: 250, rarity: 'Rare', bg: 'bg-violet-900', gemColor: '#4c1d95', desc: 'Subelectronic matrix used for high-fidelity propaganda screens.', depthInfo: '-3000m to -7000m' },
  9: { name: 'Purple Cobalt', price: 400, rarity: 'Rare', bg: 'bg-purple-600', gemColor: '#9333ea', desc: 'Crucial for cryogenic cooling in core quantum mainframes.', depthInfo: '-4000m to -8000m' },
  10: { name: 'Magnetic Bronze', price: 700, rarity: 'Rare', bg: 'bg-yellow-600', gemColor: '#ca8a04', desc: 'Superconductive properties enable low-scale levitation.', depthInfo: '-4800m to -9000m' },
  11: { name: 'Datacore Crystal', price: 2000, rarity: 'Epic', bg: 'bg-fuchsia-500', gemColor: '#d946ef', desc: 'Pristine ancient hardware that intercepts encrypted feeds.', depthInfo: '-6200m to -11000m' },
  12: { name: 'Glacial Titanium', price: 5000, rarity: 'Epic', bg: 'bg-sky-300', gemColor: '#7dd3fc', desc: 'Indestructible dense compound used for deep-space shields.', depthInfo: '-8000m to -13000m' },
  15: { name: 'Blue Cobalt', price: 12000, rarity: 'Legendary', bg: 'bg-blue-600', gemColor: '#2563eb', desc: 'A fragmented piece of dimensional blue matter.', depthInfo: '-10000m to -14000m' },
  13: { name: "Earth's Soul", price: 50000, rarity: 'Legendary', bg: 'bg-rose-500', gemColor: '#e11d48', desc: 'A hyper-dense, highly unstable localized fission core.', depthInfo: '-12500m to -14341m' },
  14: { name: "Volatile Geode", price: 1500, rarity: 'Rare', bg: 'bg-orange-950', gemColor: '#854d0e', desc: 'An unstable gas-filled rock pocket. Explodes side blocks and damages pod for 25 HP on breach.', depthInfo: 'Below -1300m' }
};

export interface UndergroundZone {
  id: number;
  nameEn: string;
  nameEs: string;
  startMeters: number;
  endMeters: number;
  startRow: number;
  endRow: number;
  bgColor: string;
  earthColor: string;
  ambientGlow: string;
}

export const UNDERGROUND_ZONES: UndergroundZone[] = [
  {
    id: 1,
    nameEn: "Excavation Outpost",
    nameEs: "Puesto de Excavación",
    startMeters: 0,
    endMeters: -1000,
    startRow: 5,
    endRow: 88,
    bgColor: "#090514", // Deep cosmic void
    earthColor: "#1e1b29", // Ash-dark asteroid charcoal
    ambientGlow: "rgba(109, 40, 217, 0.08)"
  },
  {
    id: 2,
    nameEn: "Drone Territory",
    nameEs: "Territorio de Drones",
    startMeters: -1000,
    endMeters: -2052,
    startRow: 88,
    endRow: 175,
    bgColor: "#140402", // Burning hell cavity
    earthColor: "#541209", // Molten igneous red-brown rock
    ambientGlow: "rgba(220, 38, 38, 0.12)"
  }
];

export const getZoneByRow = (y: number): UndergroundZone => {
  if (y < UNDERGROUND_ZONES[0].startRow) {
    return UNDERGROUND_ZONES[0];
  }
  for (const zone of UNDERGROUND_ZONES) {
    if (y >= zone.startRow && y < zone.endRow) {
      return zone;
    }
  }
  return UNDERGROUND_ZONES[UNDERGROUND_ZONES.length - 1];
};

export const BLOCK_SIZE = 60; // 60px size
export const WORLD_COLS = 60; // 3600px width
export const WORLD_ROWS = 175; // ~2100px depth

// Configuración del Atlas de Texturas
// blocks_v3.png es una grilla de 5 columnas x 3 filas.
export const ATLAS_GRID = { cols: 5, rows: 3 };

// Mapea a posiciones exactas en píxeles
export const ATLAS_MAP: Record<string, { sx: number, sy: number, w: number, h: number }> = {
  // Superficie y profundidades
  GRASS: { sx: 45, sy: 20, w: 115, h: 115 },
  DIRT:  { sx: 163, sy: 20, w: 115, h: 115 },
  
  // Metales / Gemas (id coincide con MINERALS)
  2: { sx: 280, sy: 20, w: 115, h: 115 },   // Carbonite
  3: { sx: 400, sy: 20, w: 115, h: 115 },   // Ferrochrome
  4: { sx: 518, sy: 20, w: 115, h: 115 },   // Silicon

  5: { sx: 45, sy: 135, w: 115, h: 115 },   // Copper
  6: { sx: 160, sy: 135, w: 115, h: 115 },  // Aluminum
  7: { sx: 280, sy: 135, w: 115, h: 115 },  // Lithium
  8: { sx: 398, sy: 135, w: 115, h: 115 },  // Obsidian
  9: { sx: 519, sy: 136, w: 115, h: 115 },  // Purple Cobalt

  15: { sx: 45, sy: 253, w: 115, h: 115 },  // Blue Cobalt
  10: { sx: 160, sy: 253, w: 115, h: 115 }, // Bronze
  11: { sx: 281, sy: 253, w: 115, h: 115 }, // Datacore
  12: { sx: 400, sy: 253, w: 115, h: 115 }, // Titanium
  13: { sx: 516, sy: 253, w: 115, h: 115 }, // Earth's Soul

  14: { sx: 161, sy: 20, w: 115, h: 115 }   // Volatile Geode (looks like DIRT)
};

export interface MineralCurve {
  type: number;
  start: number;
  peak: number;
  end: number;
  max_chance: number;
}

export const SPAWN_CURVES: MineralCurve[] = [
  { type: 2, start: 0, peak: -400, end: -1500, max_chance: 0.30 },       // carbonita
  { type: 3, start: -200, peak: -700, end: -2500, max_chance: 0.25 },     // ferrocromo
  { type: 4, start: -400, peak: -1000, end: -3000, max_chance: 0.25 },    // silicio
  { type: 5, start: -900, peak: -1500, end: -3500, max_chance: 0.20 },    // cobre
  { type: 6, start: -1200, peak: -2000, end: -4500, max_chance: 0.18 },   // aluminio
  { type: 7, start: -2200, peak: -3200, end: -5500, max_chance: 0.15 },   // litio_x
  { type: 8, start: -3000, peak: -4000, end: -7000, max_chance: 0.12 },   // obsidiana
  { type: 9, start: -4000, peak: -5000, end: -8000, max_chance: 0.10 },   // cobalto
  { type: 10, start: -4800, peak: -6000, end: -9000, max_chance: 0.10 },  // bronce
  { type: 11, start: -6200, peak: -7500, end: -11000, max_chance: 0.07 }, // datacore
  { type: 12, start: -8000, peak: -9500, end: -13000, max_chance: 0.05 }, // titanio
  { type: 15, start: -10000, peak: -12000, end: -14000, max_chance: 0.08 }, // fragmento cuantico
  { type: 13, start: -12500, peak: -13800, end: -14341, max_chance: 0.15 } // alma_tierra
];

export function getMineralWeights(depthMeters: number): { type: number; weight: number }[] {
  const result: { type: number; weight: number }[] = [];
  for (const curve of SPAWN_CURVES) {
    let weight = 0;
    const { start, peak, end, max_chance } = curve;
    if (depthMeters <= start && depthMeters >= end) {
      if (depthMeters >= peak) {
        // Entre start y peak
        const denom = peak - start;
        const frac = denom !== 0 ? (depthMeters - start) / denom : 1;
        weight = frac * max_chance;
      } else {
        // Entre peak y end
        const denom = peak - end;
        const frac = denom !== 0 ? (depthMeters - end) / denom : 1;
        weight = frac * max_chance;
      }
    }
    if (weight > 0) {
      result.push({ type: curve.type, weight });
    }
  }
  return result;
}

const MineralIcon = ({ id, minMapped, sizeClass, overrideSize, useCustomAssets = true }: { id: number, minMapped: any, sizeClass: string, overrideSize?: number, useCustomAssets?: boolean }) => {
  const MAP_INDEX: Record<number, number> = {
    2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6,
    9: 7, 10: 8, 11: 9, 12: 10, 15: 11, 13: 12
  };
  const index = MAP_INDEX[id];
  const pxSize = overrideSize || (sizeClass.includes('w-16') ? 64 : sizeClass.includes('w-10') ? 40 : 32);

  if (index === undefined) {
    return (
      <div className={`${sizeClass} rounded shadow-sm flex items-center justify-center shrink-0 ${minMapped.bg}`}>
        <span className="text-white font-bold text-center leading-tight drop-shadow-md px-1" style={{fontSize: pxSize > 40 ? '12px' : '9px'}}>{minMapped.name.split(' ')[0]}</span>
      </div>
    );
  }

  const col = index % 7;
  const row = Math.floor(index / 7);
  
  const posX = col * (100 / 6);
  const posY = row * 100;

  if (!useCustomAssets) {
    return (
      <div className={`${sizeClass} rounded shadow-sm overflow-hidden border border-slate-700/50 flex shrink-0 items-center justify-center relative bg-slate-950`} style={{ borderColor: minMapped.gemColor + '40' }}>
        <div 
          className="w-[45%] h-[45%] rotate-45 border"
          style={{
            borderColor: minMapped.gemColor,
            backgroundColor: minMapped.gemColor + '50',
            boxShadow: `0 0 10px ${minMapped.gemColor}`,
          }}
        />
      </div>
    );
  }

  return (
    <div className={`${sizeClass} rounded shadow-sm overflow-hidden border border-slate-700/50 flex shrink-0 items-center justify-center`} style={{ backgroundColor: minMapped.gemColor + '20' }}>
      <div 
        style={{
          width: '100%', 
          height: '100%',
          backgroundImage: 'url(/Minerals_soil_sheet.png)',
          backgroundPosition: `${posX}% ${posY}%`,
          backgroundSize: `700% 200%`,
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as any;
      const isFull = !!(doc.fullscreenElement || 
                        doc.webkitFullscreenElement || 
                        doc.mozFullScreenElement || 
                        doc.msFullscreenElement);
      setIsFullscreen(isFull);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    const doc = document as any;
    const fullscreenElement = doc.fullscreenElement || 
                              doc.webkitFullscreenElement || 
                              doc.mozFullScreenElement || 
                              doc.msFullscreenElement;

    if (!fullscreenElement) {
      const docEl = document.documentElement as any;
      const requestMethod = docEl.requestFullscreen || 
                            docEl.webkitRequestFullscreen || 
                            docEl.mozRequestFullScreen || 
                            docEl.msRequestFullscreen;
      if (requestMethod) {
        requestMethod.call(docEl).catch((err: any) => {
          console.warn('Fullscreen entry failed or denied:', err);
          setFullscreenError(
            language === 'es' 
              ? 'El navegador bloqueó la pantalla completa dentro de este recuadro del editor. Abre el juego en una pestaña nueva usando el botón superior derecho ↗️ para jugar en pantalla completa.' 
              : 'Fullscreen was blocked by the browser frame. Try opening the game in a new tab using the top-right button ↗️ to play in fullscreen.'
          );
          setTimeout(() => setFullscreenError(null), 8500);
        });
      } else {
        setFullscreenError(
          language === 'es' 
            ? 'Tu navegador o dispositivo actual no admite pantalla completa nativa.' 
            : 'Your current browser or device does not support native fullscreen.'
        );
        setTimeout(() => setFullscreenError(null), 6000);
      }
    } else {
      const exitMethod = doc.exitFullscreen || 
                         doc.webkitExitFullscreen || 
                         doc.mozCancelFullScreen || 
                         doc.msExitFullscreen;
      if (exitMethod) {
        exitMethod.call(doc).catch((err: any) => {
          console.warn('Fullscreen exit failed:', err);
        });
      }
    }
  };

  const [isDevMode, setIsDevMode] = useState(false);
  const [gameLogs, setGameLogs] = useState<{ id: number; text: string; color: string }[]>([]);
  const isDevModeRef = useRef(false);
  const [devInfiniteMoney, setDevInfiniteMoney] = useState(false);
  const devInfiniteMoneyRef = useRef(false);
  const [isDevMenuOpen, setIsDevMenuOpen] = useState(false);
  const [gymMode, setGymMode] = useState<'none' | 'character' | 'stage' | 'global'>('none');
  const gymModeRef = useRef<'none' | 'character' | 'stage' | 'global'>('none');
  const gymOffsetsRef = useRef({
    refinery: { x: 0, y: 0 },
    gasStation: { x: 0, y: 0 },
    store: { x: 0, y: 0 },
    research: { x: 0, y: 0 },
    drill: { x: 0, y: 0 },
    atlas: ATLAS_MAP as any,
    atlasSettings: {
      showGrid: false,
      gridColor: '#00ff00',
      gridThickness: 1,
      gridOpacity: 0.5
    }
  });
  const [savedPositions, setSavedPositions] = useState<{x: number, y: number}[]>([]);
  
  useEffect(() => {
    gymModeRef.current = gymMode;
  }, [gymMode]);

  const toggleDevMode = () => {
    const next = !isDevMode;
    setIsDevMode(next);
    isDevModeRef.current = next;
    if (gameAPIRef.current) {
      if (next) {
        if (language === 'es') {
          gameAPIRef.current.addCustomLog('¡MODO OVERDRIVE ACTIVADO: Inmunidad a daños y sin muerte por falta de combustible!', '#34d399');
        } else {
          gameAPIRef.current.addCustomLog('OVERDRIVE MODE ACTIVE: Damage immunity and out-of-fuel protection!', '#34d399');
        }
      } else {
        if (language === 'es') {
          gameAPIRef.current.addCustomLog('Modo Overdrive de Capas Desactivado. Volviendo a la simulación normal.', '#94a3b8');
        } else {
          gameAPIRef.current.addCustomLog('Overdrive Layers Deactivated. Resuming normal simulation.', '#94a3b8');
        }
      }
      setShopStats(gameAPIRef.current.getStats());
    }
  };
  
  const touchKeysRef = useRef({
    ArrowUp: false,
    ArrowLeft: false,
    ArrowRight: false,
    ArrowDown: false,
    Mine: false,
    Space: false,
  });

  const [joystick, setJoystick] = useState({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      const isTouch = window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window);
      setIsTouchDevice(isTouch);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const handleJoystickTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    updateJoystickPosition(e.touches[0]);
  };

  const handleJoystickTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    updateJoystickPosition(e.touches[0]);
  };

  const handleJoystickTouchEnd = () => {
    setJoystick({ x: 0, y: 0 });
    touchKeysRef.current.ArrowLeft = false;
    touchKeysRef.current.ArrowRight = false;
    touchKeysRef.current.ArrowUp = false;
    touchKeysRef.current.ArrowDown = false;
  };

  const updateJoystickPosition = (touch: React.Touch) => {
    const joystickEl = document.getElementById('virtual-joystick-outer');
    if (!joystickEl) return;
    const rect = joystickEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = touch.clientX - cx;
    const dy = touch.clientY - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = rect.width / 2;

    let kx = dx;
    let ky = dy;
    if (distance > maxRadius) {
      kx = (dx / distance) * maxRadius;
      ky = (dy / distance) * maxRadius;
    }

    setJoystick({ x: kx, y: ky });

    const normalizedX = kx / maxRadius;
    const normalizedY = ky / maxRadius;

    touchKeysRef.current.ArrowLeft = normalizedX < -0.3;
    touchKeysRef.current.ArrowRight = normalizedX > 0.3;
    touchKeysRef.current.ArrowUp = normalizedY < -0.3;
    touchKeysRef.current.ArrowDown = normalizedY > 0.3;
  };
  
  const [isTitleScreen, setIsTitleScreen] = useState(true);
  const isTitleScreenRef = useRef(true);

  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);
  const togglePause = () => {
    setIsPaused(prev => {
      isPausedRef.current = !prev;
      return !prev;
    });
  };

  const [isIntroStoryOpen, setIsIntroStoryOpen] = useState(false);
  const [introStoryStep, setIntroStoryStep] = useState(0);
  const [isCharacterSelectOpen, setIsCharacterSelectOpen] = useState(false);
  const [selectedMinerGender, setSelectedMinerGender] = useState<'male' | 'female'>('male');

  const [isTitleSettingsOpen, setIsTitleSettingsOpen] = useState(false);
  const [isTitleQuitOpen, setIsTitleQuitOpen] = useState(false);
  const [isTitleLanguageOpen, setIsTitleLanguageOpen] = useState(false);
  const [language, setLanguage] = useState<'es' | 'en'>('en');
  const languageRef = useRef<'es' | 'en'>('en');
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const [useCustomAssets, setUseCustomAssets] = useState<boolean>(() => {
    const saved = localStorage.getItem('minersim_use_custom_assets');
    return saved !== 'false';
  });
  const useCustomAssetsRef = useRef<boolean>(true);
  useEffect(() => {
    useCustomAssetsRef.current = useCustomAssets;
    localStorage.setItem('minersim_use_custom_assets', useCustomAssets.toString());
  }, [useCustomAssets]);

  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  useEffect(() => {
    const checkOrientation = () => {
      const isTouch = window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window);
      const isPort = window.innerHeight > window.innerWidth;
      setIsPortraitMobile(isTouch && isPort);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  const getMineralUI = (id: number, lang: 'es' | 'en') => {
    const min = MINERALS[id];
    if (!min) return null;
    if (lang === 'en') return min;
    const esMappings: Record<number, { name: string; rarity: string; desc: string; depthInfo: string }> = {
      2: { name: 'Carbonita-B', rarity: 'Común', desc: 'Residuo de carbono sintético refinado.', depthInfo: '0m a -1500m' },
      3: { name: 'Ferrocromo Industrial', rarity: 'Común', desc: 'Metal crudo básico de las megacorporaciones modernas.', depthInfo: '-200m a -2500m' },
      4: { name: 'Silicio Residual', rarity: 'Común', desc: 'Cosechado de vertederos de servidores reciclados.', depthInfo: '-400m a -3000m' },
      5: { name: 'Cobre de Alta Pureza', rarity: 'Poco Común', desc: 'Esencial para conductos de la red eléctrica regional.', depthInfo: '-900m a -3500m' },
      6: { name: 'Aluminio de Grado Militar', rarity: 'Poco Común', desc: 'Reciclado de drones de vigilancia desactivados.', depthInfo: '-1200m a -4500m' },
      7: { name: 'Polímero de Litio-X', rarity: 'Poco Común', desc: 'Alimenta exoesqueletos militares de última generación.', depthInfo: '-2200m a -5500m' },
      8: { name: 'Obsidiana Sintética', rarity: 'Raro', desc: 'Matriz subelectrónica usada para pantallas de propaganda de alta fidelidad.', depthInfo: '-3000m a -7000m' },
      9: { name: 'Cobalto Púrpura', rarity: 'Raro', desc: 'Crucial para el el enfriamiento criogénico en computadoras cuánticas centrales.', depthInfo: '-4000m a -8000m' },
      10: { name: 'Bronce Magnético', rarity: 'Raro', desc: 'Las propiedades superconductoras permiten levitación a pequeña escala.', depthInfo: '-4800m a -9000m' },
      11: { name: 'Cristal de Núcleo de Datos', rarity: 'Épico', desc: 'Antiguo hardware prístino que intercepta transmisiones encriptadas.', depthInfo: '-6200m a -11000m' },
      12: { name: 'Titanio Glacial', rarity: 'Épico', desc: 'Compuesto denso e indestructible usado para escudos del espacio profundo.', depthInfo: '-8000m a -13000m' },
      15: { name: 'Cobalto Azul', rarity: 'Legendario', desc: 'Una pieza fragmentada de materia dimensional azul.', depthInfo: '-10000m a -14000m' },
      13: { name: "Alma de la Tierra", rarity: 'Legendario', desc: 'Un núcleo de fisión localizado hiperdenso y altamente inestable.', depthInfo: '-12500m a -14341m' },
      14: { name: "Geoda Volátil", rarity: 'Raro', desc: 'Bolsillo de roca inestable lleno de gas. Explota bloques laterales y daña 25 HP al romperse.', depthInfo: 'Bajo -1300m' }
    };
    const mapped = esMappings[id];
    if (!mapped) return min;
    return {
      ...min,
      name: mapped.name,
      rarity: mapped.rarity,
      desc: mapped.desc,
      depthInfo: mapped.depthInfo
    };
  };

  const getDrillNameUI = (level: number, lang: 'es' | 'en') => {
    const drillNamesEN = ["Iron Drill", "Steel Drill", "Titanium Drill", "Laser Drill", "Plasma Drill", "Cosmic Drill", "Quantum Zero Drill"];
    const drillNamesES = ["Taladro de Hierro", "Taladro de Acero", "Taladro de Titanio", "Taladro Láser", "Taladro de Plasma", "Taladro Cósmico", "Taladro Cuántico Zero"];
    const nameArray = lang === 'es' ? drillNamesES : drillNamesEN;
    return nameArray[Math.min(level - 1, 6)] || nameArray[0];
  };
  const [selectedTitleOption, setSelectedTitleOption] = useState<number>(0);

  const [isLoadingGame, setIsLoadingGame] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const handleStartMision = (isNewGame: boolean = false) => {
    setIsLoadingGame(true);
    setLoadingProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          setIsLoadingGame(false);
          if (isNewGame) {
             setIsIntroStoryOpen(true);
          } else {
             setIsTitleScreen(false);
             isTitleScreenRef.current = false;
          }

          // Request fullscreen and screen orientation lock in landscape mode for a true locked mobile experience
          try {
            const docEl = document.documentElement as any;
            const requestFullscreen = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullscreen || docEl.msRequestFullscreen;
            const orient = (screen as any).orientation;
            if (requestFullscreen) {
              requestFullscreen.call(docEl).then(() => {
                if (orient && orient.lock) {
                  orient.lock('landscape').catch((e: any) => {
                    console.log("Landscape lock rejected after fullscreen:", e);
                  });
                }
              }).catch((err: any) => {
                console.warn("Fullscreen deferred or blocked:", err);
                if (orient && orient.lock) {
                  orient.lock('landscape').catch((e: any) => {
                    console.log("Fallback landscape lock failed:", e);
                  });
                }
              });
            } else {
              if (orient && orient.lock) {
                orient.lock('landscape').catch((e: any) => {
                  console.log("Direct landscape lock failed:", e);
                });
              }
            }
          } catch (e) {
            console.warn("Screen orientation lock implementation warning:", e);
          }

          // Activate music on user gesture
          if (audioRef.current && audioRef.current.paused && !isMusicMuted) {
            audioRef.current.play().catch(err => {
              console.warn("Could not play ambient music on title end:", err);
            });
          }
        }, 500);
      }
      setLoadingProgress(progress);
    }, 150);
  };

  const handleSelectCharacterAndStart = (gender: 'male' | 'female') => {
    if (gameAPIRef.current) {
      gameAPIRef.current.setGender(gender);
    }
    setSelectedMinerGender(gender);
    setIsCharacterSelectOpen(false);
    handleStartMision(true);
  };

  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isResearchOpen, setIsResearchOpen] = useState(false);
  const [isRefineryOpen, setIsRefineryOpen] = useState(false);
  const [isFuelStationOpen, setIsFuelStationOpen] = useState(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);
  const [isNoFuelOpen, setIsNoFuelOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.32);
  const [vfxVolume, setVfxVolume] = useState(0.8);
  const vfxVolumeRef = useRef(0.8);
  const [isGameplaySettingsOpen, setIsGameplaySettingsOpen] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<'system' | 'controls'>('system');
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const isMusicMutedRef = useRef(false);

  useEffect(() => {
    isMusicMutedRef.current = isMusicMuted;
  }, [isMusicMuted]);

  useEffect(() => {
    vfxVolumeRef.current = vfxVolume;
  }, [vfxVolume]);
  const isResearchOpenRef = useRef(false);
  const isRefineryOpenRef = useRef(false);
  const isFuelStationOpenRef = useRef(false);
  const isGameOverOpenRef = useRef(false);
  const isDeadDelayingRef = useRef(false);
  const isNoFuelOpenRef = useRef(false);
  const openResearchFn = useRef<() => void>(null);
  const openRefineryFn = useRef<() => void>(null);
  const openFuelStationFn = useRef<() => void>(null);
  const openGameOverFn = useRef<() => void>(null);
  const openNoFuelFn = useRef<() => void>(null);
  const closeAllStationsFn = useRef<() => void>(null);

  const [isSaveStationOpen, setIsSaveStationOpen] = useState(false);
  const isSaveStationOpenRef = useRef(false);
  const openSaveStationFn = useRef<() => void>(null);

  const [discoveredMinerals, setDiscoveredMinerals] = useState<Set<number>>(new Set());
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const isInventoryOpenRef = useRef(false);
  const [inventoryState, setInventoryState] = useState<number[]>([]);
  const [rewardPopup, setRewardPopup] = useState<{ amount: number, ms: string } | null>(null);
  const isShopOpenRef = useRef(false);
  const openShopFn = useRef<() => void>(null);
  const [shopStats, setShopStats] = useState<any>(null);

  const gameAPIRef = useRef<{
    saveGame: () => number;
    getStats: () => any;
    buyDrill: () => boolean;
    buyFuel: () => boolean;
    buyCargo: () => boolean;
    buyHull: () => boolean;
    buyShield: () => boolean;
    getCargo: () => number[];
    removeCargoItem: (index: number) => void;
    sellCargo: () => void;
    getDiscoveredMinerals: () => Set<number>;
    resetPod: () => void;
    hardResetGame: () => void;
    distressRescue: () => void;
    loadGameFromState: () => boolean;
    buyFuelLiters: (liters: number) => boolean;
    buyFuelFull: () => boolean;
    repairDamage: (hp: number) => boolean;
    repairDamageFull: () => boolean;
    addCustomLog: (text: string, color: string) => void;
    clearColumnToDepth: () => void;
    teleportTo: (x: number, y: number, labelEn: string, labelEs: string) => void;
    savePosition: () => void;
    resetGymOffsets: () => void;
    spawnDrone: () => void;
    spawnWormPeaceful: () => void;
    spawnWormOffensive: () => void;
    triggerEarthquake: () => void;
    setGender: (g: 'male' | 'female') => void;
    getGender: () => 'male' | 'female';
  } | null>(null);

  const handleToggleShop = () => {
    setIsShopOpen((prev) => {
      const next = !prev;
      isShopOpenRef.current = next;
      if (next && gameAPIRef.current) {
        setShopStats(gameAPIRef.current.getStats());
      }
      return next;
    });
  };

  const handleBuy = (type: 'Drill' | 'Fuel' | 'Cargo' | 'Hull' | 'Shield') => {
    if (gameAPIRef.current) {
      let success = false;
      if (type === 'Drill') success = gameAPIRef.current.buyDrill();
      if (type === 'Fuel') success = gameAPIRef.current.buyFuel();
      if (type === 'Cargo') success = gameAPIRef.current.buyCargo();
      if (type === 'Hull') success = gameAPIRef.current.buyHull();
      if (type === 'Shield') success = gameAPIRef.current.buyShield();

      if (success) {
        setShopStats(gameAPIRef.current.getStats());
      }
    }
  };

  const handleToggleResearch = () => {
    if (gameAPIRef.current && !isResearchOpenRef.current) {
      setDiscoveredMinerals(new Set(gameAPIRef.current.getDiscoveredMinerals()));
    }
    setIsResearchOpen((prev) => {
      const next = !prev;
      isResearchOpenRef.current = next;
      return next;
    });
  };

  const handleToggleRefinery = () => {
    if (!isRefineryOpenRef.current && gameAPIRef.current) {
      setInventoryState([...gameAPIRef.current.getCargo()]);
      setShopStats(gameAPIRef.current.getStats());
    }
    setIsRefineryOpen((prev) => {
      const next = !prev;
      isRefineryOpenRef.current = next;
      return next;
    });
  };

  const handleToggleGameOver = () => {
    setIsGameOverOpen((prev) => {
      const next = !prev;
      isGameOverOpenRef.current = next;
      return next;
    });
  };

  const handleToggleNoFuel = () => {
    if (!isNoFuelOpenRef.current && gameAPIRef.current) {
      setShopStats(gameAPIRef.current.getStats());
    }
    setIsNoFuelOpen((prev) => {
      const next = !prev;
      isNoFuelOpenRef.current = next;
      return next;
    });
  };

  const handleToggleFuelStation = () => {
    if (!isFuelStationOpenRef.current && gameAPIRef.current) {
      setShopStats(gameAPIRef.current.getStats());
    }
    setIsFuelStationOpen((prev) => {
      const next = !prev;
      isFuelStationOpenRef.current = next;
      return next;
    });
  };

  const handleToggleSaveStation = () => {
    setIsSaveStationOpen((prev) => {
      const next = !prev;
      isSaveStationOpenRef.current = next;
      return next;
    });
  };

  const handleCloseAllStations = useCallback(() => {
    if (isShopOpenRef.current) {
        setIsShopOpen(false);
        isShopOpenRef.current = false;
    }
    if (isRefineryOpenRef.current) {
        setIsRefineryOpen(false);
        isRefineryOpenRef.current = false;
    }
    if (isFuelStationOpenRef.current) {
        setIsFuelStationOpen(false);
        isFuelStationOpenRef.current = false;
    }
    if (isSaveStationOpenRef.current) {
        setIsSaveStationOpen(false);
        isSaveStationOpenRef.current = false;
    }
    if (isResearchOpenRef.current) {
        setIsResearchOpen(false);
        isResearchOpenRef.current = false;
    }
  }, []);

  useEffect(() => {
    openShopFn.current = handleToggleShop;
    openResearchFn.current = handleToggleResearch;
    openRefineryFn.current = handleToggleRefinery;
    openFuelStationFn.current = handleToggleFuelStation;
    openSaveStationFn.current = handleToggleSaveStation;
    openGameOverFn.current = handleToggleGameOver;
    openNoFuelFn.current = handleToggleNoFuel;
    closeAllStationsFn.current = handleCloseAllStations;
  }, [handleToggleShop, handleToggleResearch, handleToggleRefinery, handleToggleFuelStation, handleToggleSaveStation, handleToggleGameOver, handleToggleNoFuel, handleCloseAllStations]);

  useEffect(() => {
    const audio = new Audio('/Cosmic Depths.mp3');
    audio.loop = true;
    audio.volume = isMusicMutedRef.current ? 0 : musicVolume;
    audioRef.current = audio;

    const handlePlay = () => setIsMusicPlaying(true);
    const handlePause = () => setIsMusicPlaying(false);
    
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    // Initial play attempt (may fail unless already interacted or trusted)
    audio.play().catch(err => {
      console.log("Autoplay blocked. Will trigger on first user interaction.", err);
    });

    const startOnInteraction = () => {
      if (audioRef.current && audioRef.current.paused && !isMusicMutedRef.current) {
        audioRef.current.play().then(() => {
          cleanupInteraction();
        }).catch(err => {
          console.warn("Failed to play audio on interaction:", err);
        });
      } else {
        cleanupInteraction();
      }
    };

    const cleanupInteraction = () => {
      window.removeEventListener('click', startOnInteraction);
      window.removeEventListener('keydown', startOnInteraction);
      window.removeEventListener('touchstart', startOnInteraction);
    };

    window.addEventListener('click', startOnInteraction, { passive: true });
    window.addEventListener('keydown', startOnInteraction, { passive: true });
    window.addEventListener('touchstart', startOnInteraction, { passive: true });

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      cleanupInteraction();
      audio.pause();
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMusicMuted ? 0 : musicVolume;
    }
  }, [musicVolume, isMusicMuted]);

  const toggleMute = () => {
    if (!audioRef.current) return;
    
    const targetMuted = !isMusicMuted;
    setIsMusicMuted(targetMuted);
    
    if (!targetMuted) {
      audioRef.current.play().catch(err => {
        console.warn("Could not start audio playback:", err);
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ajustar el canvas al tamaño de la pantalla
    
    const screenW = 960;
    const screenH = 720;
    const resizeCanvas = () => {
      const containerW = window.innerWidth;
      const containerH = window.innerHeight;
      
      const targetRatio = 4 / 3;
      const currentRatio = containerW / containerH;

      let styleW, styleH;
      if (currentRatio > targetRatio) {
        // Ventana más ancha que 4:3 - se limita por el alto
        styleH = containerH;
        styleW = containerH * targetRatio;
      } else {
        // Ventana más alta que 4:3 - se limita por el ancho
        styleW = containerW;
        styleH = containerW / targetRatio;
      }

      const dpr = window.devicePixelRatio || 1;
      canvas.width = screenW * dpr;
      canvas.height = screenH * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      if (gameContainerRef.current) {
        gameContainerRef.current.style.width = `${styleW}px`;
        gameContainerRef.current.style.height = `${styleH}px`;
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Configuración del Mundo (Usando constantes globales)

    const isBlockUnderStructure = (x: number, y: number): boolean => {
      if (y !== 5) return false;
      // Refinery (columns 2 to 6)
      if (x >= 2 && x <= 6) return true;
      // Gas Station (columns 12 to 16)
      if (x >= 12 && x <= 16) return true;
      // Upgrade Shop (columns 27 to 31)
      if (x >= 27 && x <= 31) return true;
      // Research Lab (columns 54 to 58)
      if (x >= 54 && x <= 58) return true;
      return false;
    };

    // Generar la cuadrícula (Terreno con Minerales)
    const grid: number[][] = [];
    for (let y = 0; y < WORLD_ROWS; y++) {
      const row = [];
      for (let x = 0; x < WORLD_COLS; x++) {
        if (y < 5) {
          if (isBlockUnderStructure(x, y)) {
            row.push(1); // Bloque sólido base para la estación orbital
          } else {
            row.push(0); // 0 = Cielo
          }
        } else if (y >= WORLD_ROWS - 2) {
          row.push(16); // Bedrock indestructible (not a mineral, just unbreakable wall if they try)
        } else {
          // Tipos: 1=Tierra, 2 a 13 = Minerales
          let type = 1; 
          const blockMeters = (y - 4) * -12;
          if (isBlockUnderStructure(x, y)) {
            type = 1; // Always plain solid soil (to be drawn as indestructible steel base)
          } else if (y === 5) {
            type = 1; // Surface is always grass/dirt, never a mineral
          } else if (Math.random() < 0.15) { // 15% de bloques son minerales
            const weights = getMineralWeights(blockMeters);
            if (weights.length > 0) {
              const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
              let rand = Math.random() * totalWeight;
              for (const item of weights) {
                rand -= item.weight;
                if (rand <= 0) {
                  type = item.type;
                  break;
                }
              }
            } else {
              // Fallback si no hay ningún mineral con curva en esta profundidad (transición)
              type = blockMeters > -1500 ? 2 : 4;
            }
          }

          // Geoda Volátil: Se ubica desde los -1300 msnm, se ve como tierra común, pero es un mineral oculto
          if (type === 1 && blockMeters <= -1300 && Math.random() < 0.06) {
            type = 14; 
          }

          row.push(type);
        }
      }
      grid.push(row);
    }

    // -- Generar Cuevas (Espacios vacíos aleatorios) --
    const numCaves = 400; // Más cantidad de cuevas pequeñas
    for (let i = 0; i < numCaves; i++) {
       let caveX = Math.floor(Math.random() * WORLD_COLS);
       let caveY = 15 + Math.floor(Math.random() * (WORLD_ROWS - 20)); // Empezar debajo de la capa 15 para proteger superficie
       
       // Factor de profundidad (0.0 cerca a la superficie, 1.0 en lo más profundo)
       const depthRatio = (caveY - 15) / (WORLD_ROWS - 15);
       
       // El tamaño máximo en bloques permitidos según su profundidad.
       // Superficie: máx 2-3 bloques. Profundidades bajas: hasta 12 bloques.
       const maxAllowedAtDepth = Math.max(1, Math.floor(depthRatio * 11) + 2); // 2 a 12
       
       // Tamaño objetivo final de la cueva (aleatorio entre 1 y maxAllowedAtDepth)
       const targetSize = 1 + Math.floor(Math.random() * Math.min(12, maxAllowedAtDepth));
       
       let currentSize = 0;
       
       // Usamos una lista de "bordes" para hacer crecer la cueva de forma orgánica 
       let edges = [{x: caveX, y: caveY}];
       const currentCaveBlocks = new Set<string>();
       
       while (edges.length > 0 && currentSize < targetSize) {
           // Seleccionar un borde al azar para crecer
           const index = Math.floor(Math.random() * edges.length);
           const p = edges.splice(index, 1)[0];
           
           if (p.y >= 8 && p.y < WORLD_ROWS - 2 && p.x >= 0 && p.x < WORLD_COLS) {
               if (grid[p.y][p.x] > 0) { // Si hay bloque, lo evaluamos
                   // Verificar distancia a otras cuevas o a la superficie (aire no perteneciente a esta cueva)
                   let tooCloseToAir = false;
                   for (let dy = -2; dy <= 2; dy++) {
                       for (let dx = -2; dx <= 2; dx++) {
                           const ny = p.y + dy;
                           const nx = p.x + dx;
                           // Asegurarse de estar en los límites del mundo
                           if (ny >= 0 && ny < WORLD_ROWS && nx >= 0 && nx < WORLD_COLS) {
                               if (grid[ny][nx] === 0 && !currentCaveBlocks.has(`${nx},${ny}`)) {
                                   tooCloseToAir = true;
                                   break;
                               }
                           }
                       }
                       if (tooCloseToAir) break;
                   }
                   
                   if (!tooCloseToAir) {
                       grid[p.y][p.x] = 0; // Excavar (Cielo/Aire)
                       currentCaveBlocks.add(`${p.x},${p.y}`);
                       currentSize++;
                       
                       // Expandirse a los vecinos (cruz)
                       edges.push({x: p.x + 1, y: p.y});
                       edges.push({x: p.x - 1, y: p.y});
                       edges.push({x: p.x, y: p.y + 1});
                       edges.push({x: p.x, y: p.y - 1});
                   }
               }
           }
       }
    }

    // Edificios en la superficie - Base coordinates
    const REFINERY_W = 5 * BLOCK_SIZE;
    const REFINERY_H = 2 * BLOCK_SIZE;
    const BASE_REFINERY_X = 2 * BLOCK_SIZE;
    const BASE_REFINERY_Y = 5 * BLOCK_SIZE - REFINERY_H;

    const GAS_STATION_W = 5 * BLOCK_SIZE;
    const GAS_STATION_H = 2 * BLOCK_SIZE;
    const BASE_GAS_STATION_X = BASE_REFINERY_X + REFINERY_W + 5 * BLOCK_SIZE; 
    const BASE_GAS_STATION_Y = 5 * BLOCK_SIZE - GAS_STATION_H;

    const STORE_W = 5 * BLOCK_SIZE;
    const STORE_H = 2 * BLOCK_SIZE;
    const BASE_STORE_X = 27 * BLOCK_SIZE;
    const BASE_STORE_Y = 5 * BLOCK_SIZE - STORE_H;

    const RESEARCH_W = 5 * BLOCK_SIZE;
    const RESEARCH_H = 2 * BLOCK_SIZE;
    const BASE_RESEARCH_X = 54 * BLOCK_SIZE;
    const BASE_RESEARCH_Y = 5 * BLOCK_SIZE - RESEARCH_H;

    const SAVE_STATION_W = 2 * BLOCK_SIZE;
    const SAVE_STATION_H = 2 * BLOCK_SIZE;
    const BASE_SAVE_STATION_X = 8 * BLOCK_SIZE;
    const BASE_SAVE_STATION_Y = 0 * BLOCK_SIZE;

    // Helper functions to get current coordinates with gym offsets
    const getC = (base: number, type: 'refinery'|'gasStation'|'store'|'research', axis: 'x'|'y') => base + gymOffsetsRef.current[type][axis];
    
    // Estado del Jugador (Pod Minero)
    const SPAWN_X = (BASE_REFINERY_X + REFINERY_W + BASE_GAS_STATION_X) / 2 - 27; // Centered between Refinery and Gas Station
    const pod = {
      x: SPAWN_X,
      y: BASE_GAS_STATION_Y, // Inicia frente al grifo
      width: 55, // Ajustado para ser más grande sin atorarse en bloques de 60
      height: 55,
      vx: 0,
      vy: 0,
      facingRight: true,
      fuel: 50,
      maxFuel: 50,
      hp: 100,
      maxHp: 100,
      cargo: [] as number[],
      maxCargo: 10,
      money: 20,
      gender: 'male' as 'male' | 'female'
    };

    const gameStats = {
      moneyEarned: 0,
      moneySpent: 0,
      daysSurvived: 0,
      mineralsMined: 0,
      maxDepthReachedMeters: 0,
      lastEarthquakeDay: 0,
      lastEarthquakeRollDay: 0
    };

    // Estado de la Cámara
    const camera = { x: 0, y: 0 };

    // Estado de Minería
    let miningTarget: { x: number, y: number } | null = null;
    let miningProgress = 0;
    let MINING_TIME = 30; // frames

    // Upgrades state
    const upgrades = {
      drillLevel: 1, drillCost: 1000,
      fuelLevel: 1, fuelCost: 750,
      cargoLevel: 1, cargoCost: 1000,
      hullLevel: 1, hullCost: 1500,
      shieldLevel: 0, shieldCost: 2000,
    };

    const rewardsClaimed = {
      "-500": false,
      "-1000": false,
      "-1500": false
    };

    const localDiscoveredMinerals = new Set<number>();
    
    // Enemigos: Dron de Extracción Corrupto (a partir de los -2000 msnm, que es fila >= 171)
    interface Enemy {
      id: string;
      x: number;
      y: number;
      vx: number;
      vy: number;
      width: number;
      height: number;
      hp: number;
      maxHp: number;
      state: 'patrol' | 'chase' | 'destroyed';
      patrolDir: number;
      lastHitTime: number; // Para debounce del daño de taladro del jugador
      tickCounter: number; // Para animaciones / oscilaciones
      alerted: boolean;    // Mostrar registro de alerta una vez por dron
      destroyedTimer?: number;
      lastShootTime?: number;
      
      // Dune Worm specific properties
      isWorm?: boolean;
      isPeacefulWorm?: boolean;
      isOffensiveWorm?: boolean;
      wormBracket?: number;
      segments?: { x: number; y: number; angle: number }[];
      eatenMinerals?: number[];
      targetBlock?: { col: number; row: number } | null;
      wormDir?: 'L' | 'R' | 'U' | 'D';
      history?: { x: number; y: number; angle: number }[];
      eatenMineralPositions?: { x: number; y: number; angle: number; type: number }[];
      lastDrillDamageTime?: number;
    }
    const enemies: Enemy[] = [];
    
    interface Projectile {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      angle: number;
    }
    const enemyProjectiles: Projectile[] = [];

    let lastEnemySpawnTime = 0;
    
    // Day/Night Cycle setup: starts at 18:00 (18 * 60 = 1080)
    let timeInMinutes = 18 * 60;
    
    // Generate stars for the sky
    const stars: { x: number, y: number, size: number, alphaOffset: number }[] = [];
    for (let i = 0; i < 180; i++) {
      stars.push({
        x: Math.random() * (WORLD_COLS * BLOCK_SIZE),
        y: Math.random() * (5 * BLOCK_SIZE - (-5000)) + (-5000), // Rango extendido hasta -5000 para vuelo alto
        size: Math.random() * 1.5 + 0.8,
        alphaOffset: Math.random() * Math.PI * 2,
      });
    }

    // --- SAVE AND LOAD SYSTEM ---
    const SAVE_KEY = 'minersim_save_v1';
    
    let lastSaveTime = Date.now();
    
    // Define a flag to prevent saving right after a hard reset
    let resetInProgress = false;

    const saveGame = () => {
       if (isTitleScreenRef.current || pod.hp <= 0 || resetInProgress) return;
       try {
          const data = {
             pod,
             upgrades,
             gameStats,
             rewardsClaimed,
             timeInMinutes,
             localDiscoveredMinerals: Array.from(localDiscoveredMinerals),
             grid,
             enemies: enemies.map(e => ({
                id: e.id,
                x: e.x,
                y: e.y,
                hp: e.hp,
                maxHp: e.maxHp,
                state: e.state,
                width: e.width,
                height: e.height,
                isWorm: e.isWorm,
                wormBracket: e.wormBracket,
                eatenMinerals: e.eatenMinerals,
                segments: e.segments
             }))
          };
          localStorage.setItem(SAVE_KEY, JSON.stringify(data));
          lastSaveTime = Date.now();
       } catch(e) {
          console.error("Save Game Failed: ", e);
       }
    };

    const loadGame = () => {
       try {
          const raw = localStorage.getItem(SAVE_KEY);
          if (!raw) return false;
          const d = JSON.parse(raw);
          
          Object.assign(pod, d.pod);
          if (d.pod && d.pod.gender) {
             setSelectedMinerGender(d.pod.gender);
          }
          // Al cargar partida, forzamos la posición inicial al extremo derecho de la refinería
          pod.x = BASE_REFINERY_X + REFINERY_W + 10;
          pod.y = 5 * BLOCK_SIZE - pod.height; // Sobre el nivel del suelo (y=5)
          pod.vx = 0;
          pod.vy = 0;
          
          Object.assign(upgrades, {...{hullLevel: 1, hullCost: 1500, shieldLevel: 0, shieldCost: 2000}, ...d.upgrades});
          const computedDrillCosts = [1000, 2000, 5000, 20000, 100000, 500000];
          const computedFuelCosts = [750, 2000, 5000, 20000, 100000, 500000];
          const computedCargoCosts = [1000, 2000, 5000, 20000, 100000, 500000];
          const computedHullCosts = [1500, 4000, 12000, 50000, 200000];
          const computedShieldCosts = [2000, 5000, 15000, 60000, 250000, 1000000];
          upgrades.drillCost = upgrades.drillLevel < 7 ? computedDrillCosts[upgrades.drillLevel - 1] : 0;
          upgrades.fuelCost = upgrades.fuelLevel < 7 ? computedFuelCosts[upgrades.fuelLevel - 1] : 0;
          upgrades.cargoCost = upgrades.cargoLevel < 7 ? computedCargoCosts[upgrades.cargoLevel - 1] : 0;
          upgrades.hullCost = upgrades.hullLevel < 6 ? computedHullCosts[upgrades.hullLevel - 1] : 0;
          upgrades.shieldCost = upgrades.shieldLevel < 6 ? computedShieldCosts[upgrades.shieldLevel] : 0;
          Object.assign(gameStats, d.gameStats);
          Object.assign(rewardsClaimed, d.rewardsClaimed);
          timeInMinutes = d.timeInMinutes || (18 * 60);
          
          d.localDiscoveredMinerals?.forEach((m: number) => localDiscoveredMinerals.add(m));
          
          if (d.grid && Array.isArray(d.grid) && d.grid.length === WORLD_ROWS) {
             for (let r=0; r<WORLD_ROWS; r++) {
               for (let c=0; c<WORLD_COLS; c++) {
                 grid[r][c] = d.grid[r][c];
               }
             }
          }
          
          if (d.enemies && Array.isArray(d.enemies)) {
             enemies.length = 0; // clear existing
             d.enemies.forEach((en: any) => {
                const isWorm = !!en.isWorm;
                enemies.push({
                   id: `${Date.now()}-${Math.random()}`,
                   x: en.x, y: en.y, vx: 0, vy: 0, width: isWorm ? 55 : (en.width || 44), height: isWorm ? 55 : (en.height || 44),
                   hp: en.hp, maxHp: en.maxHp || (isWorm ? 360 : 45), state: en.state || 'patrol', isWorm: en.isWorm, wormBracket: en.wormBracket, eatenMinerals: en.eatenMinerals || [], segments: en.segments || [],
                   patrolDir: Math.random() > 0.5 ? 1 : -1,
                   lastHitTime: 0, tickCounter: Math.floor(Math.random() * 100), alerted: false
                });
             });
          }
          
          // Re-calculate drilling limits based on loaded upgrades
          MINING_TIME = Math.max(5, 30 - ((upgrades.drillLevel - 1) * 4));
          return true;
       } catch(e) {
          console.error("Load Game Failed: ", e);
          return false;
       }
    };

    // Load game immediately on start
    const hasLoaded = loadGame();
    
    // Si se cargó exitosamente, hacemos un log de bienvenida
    if (hasLoaded) {
       setTimeout(() => {
          addLog(languageRef.current === 'es' ? '💾 Partida cargada exitosamente' : '💾 Game loaded successfully', '#38bdf8');
          setTimeout(() => {
             addFloatingText(pod.x + pod.width/2, pod.y - 10, languageRef.current === 'es' ? 'BIENVENIDO DE VUELTA' : 'WELCOME BACK', '#10b981');
          }, 1500);
       }, 500);
    }

    
    gameAPIRef.current = {
      saveGame: () => {
         saveGame();
         return Date.now();
      },
      loadGameFromState: () => {
         const res = loadGame();
         if (res) {
            addLog(languageRef.current === 'es' ? '💾 Partida cargada exitosamente' : '💾 Game loaded successfully', '#38bdf8');
         }
         return res;
      },
      addCustomLog: (text: string, color: string) => {
         addLog(text, color);
      },
      getStats: () => {
         const drillNames = ["Iron Drill", "Steel Drill", "Titanium Drill", "Laser Drill", "Plasma Drill", "Cosmic Drill", "Quantum Zero Drill"];
         const currentPodBottomY = pod.y + pod.height - 1;
         const depthBlocks = Math.floor(currentPodBottomY / BLOCK_SIZE) - 4;
         const isNearBase = depthBlocks <= 5;
         return { 
           money: pod.money, 
           maxCargo: pod.maxCargo,
           fuel: Math.round(pod.fuel),
           maxFuel: pod.maxFuel,
           hp: Math.round(pod.hp),
           maxHp: pod.maxHp,
           isNearBase,
           ...upgrades,
           drillName: drillNames[Math.min(upgrades.drillLevel - 1, 6)],
           moneyEarned: gameStats.moneyEarned,
           moneySpent: gameStats.moneySpent,
           daysSurvived: gameStats.daysSurvived,
           mineralsMined: gameStats.mineralsMined
         };
      },
      buyFuelLiters: (liters: number) => {
         const missingFuel = pod.maxFuel - pod.fuel;
         if (missingFuel <= 0) return false;
         
         const toBuy = Math.min(liters, missingFuel);
         const PricePerLiter = 0.5;
         let refillCost = toBuy * PricePerLiter;
         refillCost = Math.ceil(refillCost * 100) / 100; // Siempre a favor empresa

         if (pod.money >= refillCost) {
            pod.money -= refillCost;
            pod.fuel = Math.min(pod.maxFuel, pod.fuel + toBuy);
            addLog(`Refueled +${toBuy.toFixed(1)}L for -$${refillCost.toFixed(2)}`, '#38bdf8');
            return true;
         } else {
            // Refuel whatever they can afford
            let affordableLiters = pod.money / PricePerLiter;
            affordableLiters = Math.max(0, affordableLiters);
            
            let affordableCost = affordableLiters * PricePerLiter;
            affordableCost = Math.ceil(affordableCost * 100) / 100;
            if (affordableCost > pod.money) affordableCost = pod.money;

            if (affordableLiters > 0) {
               pod.money -= affordableCost;
               pod.fuel = Math.min(pod.maxFuel, pod.fuel + affordableLiters);
               addLog(`Refueled +${affordableLiters.toFixed(1)}L for -$${affordableCost.toFixed(2)}`, '#38bdf8');
               return true;
            }
         }
         return false;
      },
      buyFuelFull: () => {
         const missingFuel = pod.maxFuel - pod.fuel;
         if (missingFuel <= 0) return false;
         
         const PricePerLiter = 0.5;
         let refillCost = missingFuel * PricePerLiter;
         refillCost = Math.ceil(refillCost * 100) / 100;

         if (pod.money >= refillCost) {
            pod.money -= refillCost;
            pod.fuel = pod.maxFuel;
            addLog(`Refueled fully for -$${refillCost.toFixed(2)}`, '#38bdf8');
            return true;
         } else {
            // Buy as much as possible
            let affordableLiters = pod.money / PricePerLiter;
            affordableLiters = Math.max(0, affordableLiters);
            
            let affordableCost = affordableLiters * PricePerLiter;
            affordableCost = Math.ceil(affordableCost * 100) / 100;
            if (affordableCost > pod.money) affordableCost = pod.money;

            if (affordableLiters > 0) {
               pod.fuel = Math.min(pod.maxFuel, pod.fuel + affordableLiters);
               addLog(`Refueled +${affordableLiters.toFixed(1)}L for -$${affordableCost.toFixed(2)}`, '#38bdf8');
               pod.money -= affordableCost;
               return true;
            }
         }
         return false;
      },
      repairDamage: (hpToRepair: number) => {
         const needed = Math.ceil(pod.maxHp - pod.hp);
         if (needed <= 0) return false;
         
         const toRepair = Math.min(hpToRepair, needed);
         let cost = toRepair * 0.25; // $0.25 per 1HP ($1 per 4 HP)
         cost = Math.ceil(cost * 100) / 100;
         if (pod.money >= cost) {
            pod.money -= cost;
            pod.hp = Math.min(pod.maxHp, pod.hp + toRepair);
            // Format log to 2 decimal places if needed, or keep simple
            addLog(`Hull repaired +${toRepair}HP for -$${cost.toFixed(2)}`, '#10b981');
            return true;
         } else {
            // Repair as much as affordable ($0.25 per 1HP)
            const affordableHP = Math.floor(pod.money / 0.25);
            if (affordableHP > 0) {
               let costPaid = affordableHP * 0.25;
               costPaid = Math.ceil(costPaid * 100) / 100;
               if (costPaid > pod.money) costPaid = pod.money;

               pod.money -= costPaid;
               pod.hp = Math.min(pod.maxHp, pod.hp + affordableHP);
               addLog(`Hull repaired +${affordableHP}HP for -$${costPaid.toFixed(2)}`, '#10b981');
               return true;
            }
         }
         return false;
      },
      repairDamageFull: () => {
         const needed = Math.ceil(pod.maxHp - pod.hp);
         if (needed <= 0) return false;
         
         let cost = needed * 0.25; // $0.25 per 1HP ($1 per 4 HP)
         cost = Math.ceil(cost * 100) / 100;

         if (pod.money >= cost) {
            pod.money -= cost;
            pod.hp = pod.maxHp;
            addLog(`Hull fully repaired for -$${cost.toFixed(2)}`, '#10b981');
            return true;
         } else {
            // Repair as much as affordable ($0.25 per 1HP)
            const affordableHP = Math.floor(pod.money / 0.25);
            if (affordableHP > 0) {
               let costPaid = affordableHP * 0.25;
               costPaid = Math.ceil(costPaid * 100) / 100;
               if (costPaid > pod.money) costPaid = pod.money;

               pod.money -= costPaid;
               pod.hp = Math.min(pod.maxHp, pod.hp + affordableHP);
               addLog(`Hull repaired +${affordableHP}HP for -$${costPaid.toFixed(2)}`, '#10b981');
               return true;
            }
         }
         return false;
      },
      buyDrill: () => {
         const drillCosts = [1000, 2000, 5000, 20000, 100000, 500000];
         if (upgrades.drillLevel < 7) {
            if (devInfiniteMoneyRef.current || pod.money >= upgrades.drillCost) {
               if (!devInfiniteMoneyRef.current) {
                  pod.money -= upgrades.drillCost;
                  gameStats.moneySpent += upgrades.drillCost;
               }
               upgrades.drillLevel++;
               if (upgrades.drillLevel < 7) {
                 upgrades.drillCost = drillCosts[upgrades.drillLevel - 1];
               }
               // Faster MINING_TIME progression for 7 levels, down to 1 frame for Level 6 & 7
               const miningTimes = [30, 20, 12, 7, 3, 1, 1];
               MINING_TIME = miningTimes[Math.min(upgrades.drillLevel - 1, 6)];
               addLog(`Drill upgraded to level ${upgrades.drillLevel}!`, '#a855f7');
               return true;
            }
         }
         return false;
      },
      buyFuel: () => {
         const fuelCosts = [750, 2000, 5000, 20000, 100000, 500000];
         if ((devInfiniteMoneyRef.current || pod.money >= upgrades.fuelCost) && upgrades.fuelLevel < 7) {
            if (!devInfiniteMoneyRef.current) pod.money -= upgrades.fuelCost;
            gameStats.moneySpent += upgrades.fuelCost;
            upgrades.fuelLevel++;
            if (upgrades.fuelLevel < 7) {
              upgrades.fuelCost = fuelCosts[upgrades.fuelLevel - 1];
            }
            pod.maxFuel += 50;
            pod.fuel = pod.maxFuel;
            addLog('Fuel tank upgraded!', '#a855f7');
            return true;
         }
         return false;
      },
      buyCargo: () => {
         const cargoCosts = [1000, 2000, 5000, 20000, 100000, 500000];
         if ((devInfiniteMoneyRef.current || pod.money >= upgrades.cargoCost) && upgrades.cargoLevel < 7) {
            if (!devInfiniteMoneyRef.current) pod.money -= upgrades.cargoCost;
            gameStats.moneySpent += upgrades.cargoCost;
            upgrades.cargoLevel++;
            if (upgrades.cargoLevel < 7) {
              upgrades.cargoCost = cargoCosts[upgrades.cargoLevel - 1];
            }
            pod.maxCargo += 5;
            addLog('Cargo bay upgraded!', '#a855f7');
            return true;
         }
         return false;
      },
      buyHull: () => {
         const hullCosts = [1500, 4000, 12000, 50000, 200000]; // 5 upgrades: L2, L3, L4, L5, L6
         const hullHPs = [100, 180, 250, 500, 700, 1000];
         if ((devInfiniteMoneyRef.current || pod.money >= upgrades.hullCost) && upgrades.hullLevel < 6) {
            if (!devInfiniteMoneyRef.current) pod.money -= upgrades.hullCost;
            gameStats.moneySpent += upgrades.hullCost;
            upgrades.hullLevel++;
            if (upgrades.hullLevel < 6) {
              upgrades.hullCost = hullCosts[upgrades.hullLevel - 1];
            }
            const newMax = hullHPs[upgrades.hullLevel - 1];
            const hpDiff = newMax - pod.maxHp;
            pod.maxHp = newMax;
            pod.hp = Math.min(newMax, pod.hp + hpDiff); // Add missing hp difference or full heal
            addLog(`Hull reinforced to Lv${upgrades.hullLevel}!`, '#f43f5e');
            return true;
         }
         return false;
      },
      buyShield: () => {
         const shieldCosts = [2000, 5000, 15000, 60000, 250000, 1000000]; // 6 upgrades: L1-L6
         if ((devInfiniteMoneyRef.current || pod.money >= upgrades.shieldCost) && upgrades.shieldLevel < 6) {
            if (!devInfiniteMoneyRef.current) pod.money -= upgrades.shieldCost;
            gameStats.moneySpent += upgrades.shieldCost;
            upgrades.shieldLevel++;
            if (upgrades.shieldLevel < 6) {
              upgrades.shieldCost = shieldCosts[upgrades.shieldLevel];
            }
            addLog(`Energy Shield upgraded to Lv${upgrades.shieldLevel}!`, '#38bdf8');
            return true;
         }
         return false;
      },
      getCargo: () => {
         return pod.cargo;
      },
      sellCargo: () => {
         if (pod.cargo.length > 0) {
          let totalValue = 0;
          pod.cargo.forEach((c: number) => {
            if (c >= 2 && c <= 13) {
              totalValue += MINERALS[c].price;
            }
          });
          pod.money += totalValue;
          gameStats.moneyEarned += totalValue;
          addLog(`Sold ${pod.cargo.length} minerals for $${totalValue}!`, '#22c55e');
          playSellSound();
          pod.cargo = [];
        }
      },
      removeCargoItem: (index: number) => {
         if (index >= 0 && index < pod.cargo.length) {
            pod.cargo.splice(index, 1);
         }
      },
      getDiscoveredMinerals: () => {
         return localDiscoveredMinerals;
      },
      resetPod: () => {
         pod.x = SPAWN_X; // Centrado entre refinería y gasolinera
         pod.y = getC(BASE_GAS_STATION_Y, 'gasStation', 'y');
         pod.vx = 0;
         pod.vy = 0;
         pod.hp = pod.maxHp;
         pod.fuel = pod.maxFuel;
         
         const cost = Math.min(pod.money, Math.max(150, Math.floor(pod.money * 0.1)));
         pod.money -= cost;
         pod.cargo = [];
         
         // Always restart at 6:00 PM (18:00) Sunset/Dusk
         timeInMinutes = 18 * 60;
         
         addLog(`Vehicle repaired. Rescue fee: -$${cost}`, '#f43f5e');
      },
      hardResetGame: () => {
         resetInProgress = true;
         localStorage.removeItem(SAVE_KEY);
         window.location.reload();
         pod.y = getC(BASE_GAS_STATION_Y, 'gasStation', 'y');
         pod.vx = 0;
         pod.vy = 0;
         pod.hp = pod.maxHp;
         pod.maxFuel = 100;
         pod.fuel = 100;
         pod.maxCargo = 10;
         pod.cargo = [];
         pod.money = 20; // Reset to starting money
         
         gameStats.moneyEarned = 0;
         gameStats.moneySpent = 0;
         gameStats.daysSurvived = 0;
         gameStats.mineralsMined = 0;

         // Reset Upgrades to Level 1
         upgrades.drillLevel = 1;
         upgrades.drillCost = 1000;
         upgrades.fuelLevel = 1;
         upgrades.fuelCost = 750;
         upgrades.cargoLevel = 1;
         upgrades.cargoCost = 1000;
         MINING_TIME = 30;

         // Reset rewards claimed
         rewardsClaimed["-500"] = false;
         rewardsClaimed["-1000"] = false;
         rewardsClaimed["-1500"] = false;

         localDiscoveredMinerals.clear();

         timeInMinutes = 18 * 60; // Dusk

         addLog(`GAME RESTARTED: All systems reset to original factory specifications!`, '#ef4444');
      },
      distressRescue: () => {
         // Determine depth blocks before resetting position
         const currentPodBottomY = pod.y + pod.height - 1;
         const depthBlocks = Math.floor(currentPodBottomY / BLOCK_SIZE) - 4;
         const isNearBase = depthBlocks <= 5;
         const penaltyPercent = isNearBase ? 0.10 : 0.90;
         
         const cost = Math.floor(pod.money * penaltyPercent);
         pod.money -= cost;
         pod.cargo = []; // Rescued, cargo lost

         pod.x = SPAWN_X; // Centrado entre refinería y gasolinera
         pod.y = getC(BASE_GAS_STATION_Y, 'gasStation', 'y');
         pod.vx = 0;
         pod.vy = 0;
         pod.hp = pod.maxHp;
         pod.fuel = pod.maxFuel;
         
         timeInMinutes = 18 * 60; // Dusk
         
         const pctStr = isNearBase ? '10%' : '90%';
         addLog(`Emergency Distress Teleport activated. ${pctStr} credit penalty: -$${cost}`, '#fbbf24');
      },
      clearColumnToDepth: () => {
         const podCol = Math.floor((pod.x + pod.width / 2) / BLOCK_SIZE);
         const podRow = Math.floor((pod.y + pod.height / 2) / BLOCK_SIZE);
         const startRow = Math.max(5, podRow);
         for (let r = startRow; r < WORLD_ROWS; r++) {
            for (let c = podCol - 1; c <= podCol + 1; c++) {
               if (c >= 0 && c < WORLD_COLS) {
                  grid[r][c] = 0;
               }
            }
         }
         addLog(language === 'es' ? '¡Terreno inferior despejado debajo de la cabina!' : 'Terrain below the pod has been cleared!', '#38bdf8');
      },
      triggerEarthquake: () => {
         triggerEarthquake();
      },
      teleportTo: (x: number, y: number, labelEn: string, labelEs: string) => {
         pod.x = x;
         pod.y = y;
         pod.vx = 0;
         pod.vy = 0;
         
         try {
           initAudioContext();
           const oscillator = audioCtx.createOscillator();
           const gainNode = audioCtx.createGain();
           oscillator.type = 'triangle';
           oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
           oscillator.frequency.exponentialRampToValueAtTime(1600, audioCtx.currentTime + 0.5);
           gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
           gainNode.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 0.1);
           gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
           oscillator.connect(gainNode);
           gainNode.connect(masterVfxGain!);
           oscillator.start();
           oscillator.stop(audioCtx.currentTime + 0.5);
         } catch (e) {
           // Fallback if browser audio constraints apply
         }

         addLog(language === 'es' ? `¡Teletransportado a: ${labelEs}!` : `Teleported to: ${labelEn}!`, '#a855f7');
      },
      savePosition: () => {
         const offsets = gymOffsetsRef.current;
         const offsetsStr = JSON.stringify(offsets, null, 2);
         console.log('--- SAVED GYM OFFSETS ---', offsetsStr);
         addLog(language === 'es' ? 'Offsets de Gimnasio guardados en consola' : 'Gym Offsets saved to console', '#38bdf8');
         navigator.clipboard.writeText(offsetsStr).catch(() => {});
      },
      resetGymOffsets: () => {
         gymOffsetsRef.current = {
            refinery: { x: 0, y: 0 },
            gasStation: { x: 0, y: 0 },
            store: { x: 0, y: 0 },
            research: { x: 0, y: 0 },
            drill: { x: 0, y: 0 },
         };
         addLog(language === 'es' ? 'Offsets de Gimnasio Reseteados' : 'Gym Offsets Reset', '#fbbf24');
      },
      spawnDrone: () => {
         const spawnXRow = Math.max(0, Math.min(WORLD_COLS - 1, Math.floor((pod.x + pod.width/2)/BLOCK_SIZE) + Math.round((Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 2))));
         const spawnYRow = Math.max(0, Math.min(WORLD_ROWS - 1, Math.floor((pod.y + pod.height/2)/BLOCK_SIZE) - 2));
         enemies.push({
          id: `${Date.now()}-${Math.random()}`,
          x: spawnXRow * BLOCK_SIZE,
          y: spawnYRow * BLOCK_SIZE,
          vx: 0,
          vy: 0,
          width: 44,
          height: 44,
          hp: 45,
          maxHp: 45,
          state: 'patrol',
          patrolDir: Math.random() > 0.5 ? 1 : -1,
          lastHitTime: 0,
          tickCounter: Math.floor(Math.random() * 100),
          alerted: false
        });
        addLog(language === 'es' ? '¡Dron Hostil Desplegado!' : 'Hostile Drone Spawned!', '#ef4444');
      },
      spawnWormPeaceful: () => {
        const spawnRight = Math.random() > 0.5;
        const spawnX = pod.x + (spawnRight ? 600 : -600);
        const safeSpawnX = Math.max(BLOCK_SIZE, Math.min((WORLD_COLS - 3) * BLOCK_SIZE, spawnX));
        const safeSpawnY = Math.max(5 * BLOCK_SIZE, Math.min((WORLD_ROWS - 5) * BLOCK_SIZE, pod.y));
        
        const segments: { x: number; y: number; angle: number }[] = [];
        const wormSize = 55;
        const initialAngle = Math.random() > 0.5 ? 0 : Math.PI;
        for (let s = 0; s < 8; s++) {
          segments.push({
            x: safeSpawnX - Math.cos(initialAngle) * (s + 1) * 24,
            y: safeSpawnY - Math.sin(initialAngle) * (s + 1) * 24,
            angle: initialAngle
          });
        }
        
        enemies.push({
          id: `worm-peaceful-${Date.now()}`,
          x: safeSpawnX,
          y: safeSpawnY,
          vx: initialAngle === 0 ? 2.0 : -2.0,
          vy: 0,
          width: wormSize,
          height: wormSize,
          hp: 360,
          maxHp: 360,
          state: 'patrol',
          patrolDir: Math.random() > 0.5 ? 1 : -1,
          lastHitTime: 0,
          tickCounter: Math.floor(Math.random() * 105),
          alerted: false,
          isWorm: true,
          isPeacefulWorm: true,
          wormBracket: 999,
          segments: segments,
          eatenMinerals: [],
          targetBlock: null
        } as any);
        
        addLog(language === 'es' ? '¡Gusano Pacífico Desplegado!' : 'Peaceful Worm Spawned!', '#38bdf8');
      },
      spawnWormOffensive: () => {
        const spawnRight = Math.random() > 0.5;
        const spawnX = pod.x + (spawnRight ? 600 : -600);
        const safeSpawnX = Math.max(BLOCK_SIZE, Math.min((WORLD_COLS - 3) * BLOCK_SIZE, spawnX));
        const safeSpawnY = Math.max(5 * BLOCK_SIZE, Math.min((WORLD_ROWS - 5) * BLOCK_SIZE, pod.y));
        
        const segments: { x: number; y: number; angle: number }[] = [];
        const wormSize = 55;
        const initialAngle = Math.random() > 0.5 ? 0 : Math.PI;
        for (let s = 0; s < 8; s++) {
          segments.push({
            x: safeSpawnX - Math.cos(initialAngle) * (s + 1) * 24,
            y: safeSpawnY - Math.sin(initialAngle) * (s + 1) * 24,
            angle: initialAngle
          });
        }
        
        enemies.push({
          id: `worm-offensive-${Date.now()}`,
          x: safeSpawnX,
          y: safeSpawnY,
          vx: initialAngle === 0 ? 2.0 : -2.0,
          vy: 0,
          width: wormSize,
          height: wormSize,
          hp: 360,
          maxHp: 360,
          state: 'patrol',
          patrolDir: Math.random() > 0.5 ? 1 : -1,
          lastHitTime: 0,
          tickCounter: Math.floor(Math.random() * 105),
          alerted: false,
          isWorm: true,
          isOffensiveWorm: true,
          wormBracket: 999,
          segments: segments,
          eatenMinerals: [],
          targetBlock: null
        } as any);
        
        addLog(language === 'es' ? '¡Gusano Ofensivo Desplegado!' : 'Offensive Worm Spawned!', '#ef4444');
      },
      setGender: (g: 'male' | 'female') => {
         pod.gender = g;
         saveGame();
      },
      getGender: () => {
         return pod.gender || 'male';
      }
    };

    // Log de Eventos
    const logs: { text: string; color: string; life: number }[] = [];
    const addLog = (text: string, color: string = '#ffffff') => {
      logs.unshift({ text, color, life: 180 }); // Viven unos 3 segundos
      if (logs.length > 6) logs.pop();

      // Translate dynamically based on language selection
      let logText = text;
      if (languageRef.current === 'es') {
        if (logText.includes('Refueled +')) {
          logText = logText.replace('Refueled +', 'Reabastecido +').replace('for -$', ' por -$');
        } else if (logText.includes('Refueled fully for -$')) {
          logText = logText.replace('Refueled fully for -$', 'Reabastecido por completo por -$');
        } else if (logText.includes('Hull repaired +')) {
          logText = logText.replace('Hull repaired +', 'Casco reparado +').replace('for -$', ' por -$');
        } else if (logText.includes('Hull fully repaired for -$')) {
          logText = logText.replace('Hull fully repaired for -$', 'Casco totalmente reparado por -$');
        } else if (logText.includes('Drill upgraded to level')) {
          logText = logText.replace('Drill upgraded to level', '¡Taladro mejorado al nivel');
        } else if (logText.includes('Fuel tank upgraded!')) {
          logText = '¡Tanque de combustible mejorado!';
        } else if (logText.includes('Cargo bay upgraded!')) {
          logText = '¡Bahía de carga mejorada!';
        } else if (logText.includes('Sold ') && logText.includes('minerals for $')) {
          logText = logText.replace('Sold ', 'Vendido ').replace('minerals for $', 'minerales por $');
        } else if (logText.includes('Vehicle repaired. Rescue fee: -$')) {
          logText = logText.replace('Vehicle repaired. Rescue fee: -$', 'Vehículo reparado. Costo de rescate: -$');
        } else if (logText.includes('GAME RESTARTED: All systems reset to original factory specifications!')) {
          logText = '¡JUEGO REINICIADO: Todos los sistemas restablecidos a las especificaciones originales de fábrica!';
        } else if (logText.includes('Emergency Distress Teleport activated.')) {
          logText = logText.replace('Emergency Distress Teleport activated.', 'Teletransporte de emergencia activado.').replace('credit penalty: -$', 'de penalización: -$');
        } else if (logText.includes('Severe hull impact! -')) {
          logText = logText.replace('Severe hull impact! -', '¡Grave impacto en el casco! -');
        } else if (logText.includes('Depth milestone reward: $')) {
          logText = logText.replace('Depth milestone reward: $', 'Recompensa por hito de profundidad: $');
        } else if (logText.includes('⚠️ ANCHOR LOCK: Building foundations are indestructible!')) {
          logText = '⚠️ BLOQUEO DE ANCLAJE: ¡Los cimientos de los edificios son indestructibles!';
        } else if (logText.includes('🛢️ CRUDE OIL TAP! Restored +5L of Fuel!')) {
          logText = '🛢️ ¡GRIFO DE PETRÓLEO ENCONTRADO! ¡Restaurados +5L de Combustible!';
        } else if (logText.includes('Cargo full - Mineral lost!')) {
          logText = '¡Carga llena - Mineral perdido!';
        } else if (logText.includes('💥 GEODE EXPLOSION! Tectonic breach did -')) {
          logText = logText.replace('💥 GEODE EXPLOSION! Tectonic breach did -', '💥 ¡EXPLOSIÓN DE GEODA! ¡La brecha tectónica causó -').replace('HP to pod!', 'HP de daño a la cabina!');
        } else if (logText.includes('Mined ')) {
          const part = logText.replace('Mined ', '');
          let mineralNameEn = part;
          if (part.includes(' (+$')) {
            mineralNameEn = part.split(' (+$')[0];
          }
          let matchedNameEs = mineralNameEn;
          for (const mId in MINERALS) {
            if (MINERALS[mId].name === mineralNameEn) {
              const mapped = getMineralUI(parseInt(mId), 'es');
              if (mapped) matchedNameEs = mapped.name;
              break;
            }
          }
          if (part.includes(' (+$')) {
            logText = `Minado: ${matchedNameEs} (+$${part.split(' (+$')[1]}`;
          } else {
            logText = `Minado: ${matchedNameEs}`;
          }
        } else if (logText.includes('Cargo bay full! Cannot mine ore.')) {
          logText = '¡Carga llena! No se puede minar mineral.';
        } else if (logText.includes('Cleared soil')) {
          logText = 'Tierra despejada';
        } else if (logText.includes('⚠️ CORRUPT DRONE SPOTTED: Extreme level threat detected at ')) {
          logText = logText.replace('⚠️ CORRUPT DRONE SPOTTED: Extreme level threat detected at ', '⚠️ DRON CORRUPTO DETECTADO: ¡Amenaza extrema detectada a ').replace('m!', 'm!');
        } else if (logText.includes('🎯 DRONE SCRAPPED! Earned $')) {
          logText = logText.replace('🎯 DRONE SCRAPPED! Earned $', '🎯 ¡DRON DESMANTELADO! ¡Ganaste $').replace('from cyber-salvage!', 'por tecnología recuperada!');
        } else if (logText.includes('📦 Salvaged high-tech cargo from drone: ')) {
          const part = logText.replace('📦 Salvaged high-tech cargo from drone: ', '');
          let mineralNameEn = part.replace('!', '');
          let matchedNameEs = mineralNameEn;
          for (const mId in MINERALS) {
            if (MINERALS[mId].name === mineralNameEn) {
              const mapped = getMineralUI(parseInt(mId), 'es');
              if (mapped) matchedNameEs = mapped.name;
              break;
            }
          }
          logText = `📦 ¡Carga de alta tecnología recuperada del dron: ${matchedNameEs}!`;
        } else if (logText.includes('💥 SEVERE DAMAGE! Drone laser impact: -')) {
          logText = logText.replace('💥 SEVERE DAMAGE! Drone laser impact: -', '💥 ¡DAÑO SEVERO! Impacto de láser de dron: -').replace('HULL HP!', 'HP DEL CASCO!');
        }
      }

      // Add to React visible HUD logs state
      const logId = Date.now() + Math.random();
      setGameLogs(prev => {
        const next = [{ id: logId, text: logText, color }, ...prev];
        if (next.length > 5) next.pop();
        return next;
      });

      // Clear the log after its duration
      setTimeout(() => {
        setGameLogs(prev => prev.filter(l => l.id !== logId));
      }, 3500);
    };

    // Textos flotantes sobre el jugador
    const floatingTexts: { 
      x: number, 
      y: number, 
      text: string, 
      color: string, 
      life: number, 
      maxLife: number,
      mineralType?: number,
      vx?: number,
      vy?: number,
      gravity?: number,
      isRefineryLabel?: boolean,
      targetOffsetY?: number,
      currentOffsetY?: number
    }[] = [];
    const addFloatingText = (
      x: number, 
      y: number, 
      text: string, 
      color: string, 
      mineralType?: number,
      vx?: number,
      vy?: number,
      gravity?: number,
      life: number = 60,
      isRefineryLabel?: boolean
    ) => {
      if (isRefineryLabel) {
        // Desplazar hacia arriba los textos de refinería anteriores para que salgan uno debajo del otro de manera ordenada con aceleración suave
        floatingTexts.forEach(ft => {
          if (ft.isRefineryLabel) {
            ft.targetOffsetY = (ft.targetOffsetY || 0) - 30;
          }
        });
      }
      floatingTexts.push({ 
        x, 
        y, 
        text, 
        color, 
        life, 
        maxLife: life, 
        mineralType, 
        vx, 
        vy, 
        gravity, 
        isRefineryLabel,
        targetOffsetY: 0,
        currentOffsetY: 0
      });
    };

    // Sistema de partículas para efectos de excavación/degradación de bloques
    const particles: { 
      x: number; 
      y: number; 
      vx: number; 
      vy: number; 
      size: number; 
      color: string; 
      life: number; 
      maxLife: number; 
    }[] = [];

    const createDrillParticles = (x: number, y: number, color: string) => {
      const count = 2 + Math.floor(Math.random() * 3); // 2 a 4 partículas por frame
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.0 + Math.random() * 3.0;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (1.0 + Math.random() * 1.5), // Sesgo hacia arriba
          size: 2 + Math.floor(Math.random() * 4), // 2 a 5 px
          color,
          life: 15 + Math.floor(Math.random() * 15), // Duración
          maxLife: 30
        });
      }
    };

    const createDrillBurstParticles = (gridX: number, gridY: number, blockType: number) => {
      let particleColor = '#7c2d12'; // Color por defecto
      if (blockType >= 2 && blockType <= 13) {
        const minInfo = MINERALS[blockType];
        if (minInfo) particleColor = minInfo.gemColor;
      } else {
        const z = getZoneByRow(gridY);
        if (z) particleColor = z.earthColor;
      }

      const count = 10 + Math.floor(Math.random() * 8); // 10 a 17 partículas de explosión al romperse
      const centerX = gridX * BLOCK_SIZE + BLOCK_SIZE / 2;
      const centerY = gridY * BLOCK_SIZE + BLOCK_SIZE / 2;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 5.0;
        particles.push({
          x: centerX,
          y: centerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (0.5 + Math.random() * 2.0),
          size: 3 + Math.floor(Math.random() * 5), // 3 a 7 px
          color: particleColor,
          life: 25 + Math.floor(Math.random() * 25),
          maxLife: 50
        });
      }
    };

    // Sistema de Audio (Web Audio API)
    let audioCtx: AudioContext | null = null;
    let masterVfxGain: GainNode | null = null;

    const initAudioContext = () => {
       if (!audioCtx) {
         audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
         masterVfxGain = audioCtx.createGain();
         masterVfxGain.gain.value = vfxVolumeRef.current;
         masterVfxGain.connect(audioCtx.destination);
       }
       if (audioCtx.state === 'suspended') audioCtx.resume();
       // Update volume if it changed
       if (masterVfxGain) {
         masterVfxGain.gain.value = vfxVolumeRef.current;
       }
    };

    const playSellSound = () => {
      initAudioContext();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
      oscillator.frequency.setValueAtTime(1200, audioCtx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      // Fade in rápido, fade out más lento
      gainNode.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      
      oscillator.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    };

    const playExplosionSound = () => {
      initAudioContext();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.4);
      
      gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
      
      oscillator.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    };

    const playDroneDamageSound = () => {
      initAudioContext();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.15);
      
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.18);
      
      oscillator.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.2);
    };

    const playDroneAlertSound = () => {
      initAudioContext();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(900, audioCtx.currentTime);
      oscillator.frequency.setValueAtTime(1400, audioCtx.currentTime + 0.08);
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      
      oscillator.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.22);
    };

    const playDroneScrappedSound = () => {
      initAudioContext();
      
      // Explosion base
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(180, audioCtx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.5);
      gain1.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
      osc1.connect(gain1);
      gain1.connect(masterVfxGain!);
      osc1.start();
      osc1.stop(audioCtx.currentTime + 0.61);

      // Cybernetic spark slide
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1000, audioCtx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(2000, audioCtx.currentTime + 0.4);
      gain2.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
      osc2.connect(gain2);
      gain2.connect(masterVfxGain!);
      osc2.start();
      osc2.stop(audioCtx.currentTime + 0.5);
    };

    const playDrillAttackSound = () => {
      initAudioContext();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(100, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.1);
      oscillator.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.25);
      
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      
      oscillator.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    };

    const playImpactSound = (severity: 'light' | 'heavy' = 'heavy') => {
      initAudioContext();
      
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(severity === 'heavy' ? 80 : 120, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.15);
      
      gainNode.gain.setValueAtTime(severity === 'heavy' ? 0.6 : 0.2, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      
      oscillator.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.2);
    };

    const playGameOverSound = () => {
      initAudioContext();
      
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 2.0);
      
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 2.0);
      
      osc.connect(gain);
      gain.connect(masterVfxGain!);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 2.1);
    };

    let thrustOsc: OscillatorNode | null = null;
    let thrustGain: GainNode | null = null;
    let thrustFilter: BiquadFilterNode | null = null;
    let isThrustSoundPlaying = false;

    const manageThrustSound = (thrusting: boolean, isSideOnly: boolean = false, isUpAndSide: boolean = false) => {
      if (!audioCtx && thrusting) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended' && thrusting) audioCtx.resume();
      
      const targetFreq = isUpAndSide ? 45 : (isSideOnly ? 50 : 40);
      const targetFilterFreq = isUpAndSide ? 550 : (isSideOnly ? 500 : 600);
      const targetGain = isUpAndSide ? 0.04 : (isSideOnly ? 0.03 : 0.05);

      if (thrusting) {
        if (!isThrustSoundPlaying) {
          thrustOsc = audioCtx.createOscillator();
          thrustOsc.type = 'sawtooth';
          thrustOsc.frequency.value = targetFreq;
          
          thrustFilter = audioCtx.createBiquadFilter();
          thrustFilter.type = 'lowpass';
          thrustFilter.frequency.value = targetFilterFreq;

          thrustGain = audioCtx.createGain();
          thrustGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
          thrustGain.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + 0.1); 
          
          thrustOsc.connect(thrustFilter);
          thrustFilter.connect(thrustGain);
          thrustGain.connect(masterVfxGain!);
          
          thrustOsc.start();
          isThrustSoundPlaying = true;
        } else {
          if (thrustOsc) thrustOsc.frequency.linearRampToValueAtTime(targetFreq, audioCtx.currentTime + 0.1);
          if (thrustFilter) thrustFilter.frequency.linearRampToValueAtTime(targetFilterFreq, audioCtx.currentTime + 0.1);
          if (thrustGain) thrustGain.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + 0.1);
        }
      } else if (!thrusting && isThrustSoundPlaying) {
        if (thrustGain) {
          thrustGain.gain.cancelScheduledValues(audioCtx.currentTime);
          thrustGain.gain.setValueAtTime(thrustGain.gain.value, audioCtx.currentTime);
          thrustGain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        }
        
        const oscToStop = thrustOsc;
        const gainToDisconnect = thrustGain;
        const filterToDisconnect = thrustFilter;
        
        if (oscToStop) {
          setTimeout(() => {
            try { oscToStop.stop(); } catch(e){}
            try { oscToStop.disconnect(); } catch(e){}
            if (filterToDisconnect) {
              try { filterToDisconnect.disconnect(); } catch(e){}
            }
            if (gainToDisconnect) {
              try { gainToDisconnect.disconnect(); } catch(e){}
            }
          }, 200);
        }
        
        thrustOsc = null;
        thrustGain = null;
        thrustFilter = null;
        isThrustSoundPlaying = false;
      }
    };

    let fallNoiseSrc: AudioBufferSourceNode | null = null;
    let fallGain: GainNode | null = null;
    let fallFilter: BiquadFilterNode | null = null;
    let isFallSoundPlaying = false;
    let noiseBuffer: AudioBuffer | null = null;

    const createNoiseBuffer = () => {
      if (!audioCtx) return null;
      if (noiseBuffer) return noiseBuffer;
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
         output[i] = Math.random() * 2 - 1;
      }
      noiseBuffer = buffer;
      return buffer;
    };

    const manageFallSound = (isFalling: boolean, vy: number) => {
      if (isFalling) { initAudioContext(); } if (!audioCtx) return;
      
      const speedFactor = Math.min(1, Math.max(0, (vy - 1) / 3)); 

      if (isFalling && speedFactor > 0.05) {
        const targetFilterFreq = 100 + speedFactor * 400;
        const targetGain = speedFactor * 0.1;
        
        if (!isFallSoundPlaying) {
          const buffer = createNoiseBuffer();
          if (!buffer) return;

          fallNoiseSrc = audioCtx.createBufferSource();
          fallNoiseSrc.buffer = buffer;
          fallNoiseSrc.loop = true;

          fallFilter = audioCtx.createBiquadFilter();
          fallFilter.type = 'lowpass';
          fallFilter.frequency.value = targetFilterFreq;

          fallGain = audioCtx.createGain();
          fallGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
          fallGain.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + 0.1);
          
          fallNoiseSrc.connect(fallFilter);
          fallFilter.connect(fallGain);
          fallGain.connect(masterVfxGain!);
          
          fallNoiseSrc.start();
          isFallSoundPlaying = true;
        } else {
          if (fallFilter) fallFilter.frequency.linearRampToValueAtTime(targetFilterFreq, audioCtx.currentTime + 0.1);
          if (fallGain) fallGain.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + 0.1);
        }
      } else if ((!isFalling || speedFactor <= 0.05) && isFallSoundPlaying) {
        if (fallGain) {
          fallGain.gain.cancelScheduledValues(audioCtx.currentTime);
          fallGain.gain.setValueAtTime(fallGain.gain.value, audioCtx.currentTime);
          fallGain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        }
        
        const srcToStop = fallNoiseSrc;
        const gainToDisconnect = fallGain;
        const filterToDisconnect = fallFilter;
        
        if (srcToStop) {
          setTimeout(() => {
            try { srcToStop.stop(); } catch(e){}
            try { srcToStop.disconnect(); } catch(e){}
            if (filterToDisconnect) { try { filterToDisconnect.disconnect(); } catch(e){} }
            if (gainToDisconnect) { try { gainToDisconnect.disconnect(); } catch(e){} }
          }, 200);
        }
        isFallSoundPlaying = false;
        fallNoiseSrc = null;
        fallGain = null;
        fallFilter = null;
      }
    };

    let miningOsc: OscillatorNode | null = null;
    let miningGain: GainNode | null = null;
    let miningLfo: OscillatorNode | null = null;
    let isMiningSoundPlaying = false;

    const manageMiningSound = (mining: boolean) => {
      if (mining) { initAudioContext(); } if (!audioCtx) return;
      
      if (mining && !isMiningSoundPlaying) {
        let oscType: OscillatorType = 'triangle';
        let baseFreq = 150;
        let lfoType: OscillatorType = 'sawtooth';
        let lfoFreq = 30;
        let volume = 0.04;

        miningOsc = audioCtx.createOscillator();
        miningOsc.type = oscType;
        miningOsc.frequency.value = baseFreq;
        
        miningGain = audioCtx.createGain();
        miningGain.gain.value = volume; 
        
        miningLfo = audioCtx.createOscillator();
        miningLfo.type = lfoType;
        miningLfo.frequency.value = lfoFreq;
        
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = volume; 
        
        miningLfo.connect(lfoGain);
        lfoGain.connect(miningGain.gain); // Modula la ganancia del sonido principal
        
        miningOsc.connect(miningGain);
        miningGain.connect(masterVfxGain!);
        
        miningOsc.start();
        miningLfo.start();
        
        isMiningSoundPlaying = true;
      } else if (!mining && isMiningSoundPlaying) {
        if (miningOsc) {
           try { miningOsc.stop(); } catch(e){}
           miningOsc.disconnect();
           miningOsc = null;
        }
        if (miningLfo) {
           try { miningLfo.stop(); } catch(e){}
           miningLfo.disconnect();
           miningLfo = null;
        }
        if (miningGain) {
           miningGain.disconnect();
           miningGain = null;
        }
        isMiningSoundPlaying = false;
      }
    };

    // Alertas críticas de cabina (Bucle de sonido para Combustible y HP bajos)
    let fuelWarningTimer = 0;
    let hpWarningTimer = 0;

    const playFuelAlertSound = () => {
      initAudioContext();
      if (!audioCtx) return;
      
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(329.63, audioCtx.currentTime); // Mi4 (E4)
      osc.frequency.setValueAtTime(220.00, audioCtx.currentTime + 0.12); // La3 (A3)
      
      gainNode.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
      
      osc.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.26);
    };

    const playHpAlertSound = () => {
      initAudioContext();
      if (!audioCtx) return;
      
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880.00, audioCtx.currentTime); // La5 (Tono agudo de aviso)
      osc.frequency.linearRampToValueAtTime(1100.00, audioCtx.currentTime + 0.12);
      
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
      
      osc.connect(gainNode);
      gainNode.connect(masterVfxGain!);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.26);
    };

    // Control de teclas
    const keys: { [key: string]: boolean } = {};
    let showHitboxes = isDevModeRef.current;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTitleScreenRef.current) return;
      
      if (e.key === 'Escape') {
        if (isShopOpenRef.current) {
          setIsShopOpen(false);
          isShopOpenRef.current = false;
          return;
        }
        if (isResearchOpenRef.current) {
          setIsResearchOpen(false);
          isResearchOpenRef.current = false;
          return;
        }
        if (isRefineryOpenRef.current) {
          setIsRefineryOpen(false);
          isRefineryOpenRef.current = false;
          return;
        }
        if (isFuelStationOpenRef.current) {
          setIsFuelStationOpen(false);
          isFuelStationOpenRef.current = false;
          return;
        }
        if (isSaveStationOpenRef.current) {
          setIsSaveStationOpen(false);
          isSaveStationOpenRef.current = false;
          return;
        }
        if (isInventoryOpenRef.current) {
          setIsInventoryOpen(false);
          isInventoryOpenRef.current = false;
          return;
        }
      }
      
      if (e.key.toLowerCase() === 'i') {
        if (!isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isFuelStationOpenRef.current && !isRefineryOpenRef.current && !isNoFuelOpenRef.current && !isGameOverOpenRef.current) {
          setIsInventoryOpen(true);
          isInventoryOpenRef.current = true;
          if (gameAPIRef.current) {
            setInventoryState([...gameAPIRef.current.getCargo()]);
            setShopStats(gameAPIRef.current.getStats());
          }
        } else if (isInventoryOpenRef.current) {
          setIsInventoryOpen(false);
          isInventoryOpenRef.current = false;
        }
        return; // Prevent other actions
      }

      initAudioContext();
      keys[e.code] = true; 
    };
    const handleKeyUp = (e: KeyboardEvent) => { keys[e.code] = false; };
    
    const handlePointerDown = (e: MouseEvent) => {};
    const handlePointerMove = (e: MouseEvent) => {};
    const handlePointerUp = () => {};

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    // Función auxiliar para colisiones con los bloques y los bordes del mundo
    const checkCollision = (rect: { x: number, y: number, width: number, height: number }) => {
      const startX = Math.floor(rect.x / BLOCK_SIZE);
      const endX = Math.floor((rect.x + rect.width) / BLOCK_SIZE);
      const startY = Math.floor(rect.y / BLOCK_SIZE);
      const endY = Math.floor((rect.y + rect.height) / BLOCK_SIZE);

      // Colisión con los bordes laterales y del fondo del mundo
      if (rect.x < 0 || rect.x + rect.width > WORLD_COLS * BLOCK_SIZE) return true;
      if (rect.y < -5000 || Math.floor((rect.y + rect.height) / BLOCK_SIZE) >= WORLD_ROWS) return true;

      // Colisión con la base de la estación de guardado voladora
      if (
        rect.x < BASE_SAVE_STATION_X + SAVE_STATION_W + 10 &&
        rect.x + rect.width > BASE_SAVE_STATION_X - 10 &&
        rect.y < BASE_SAVE_STATION_Y + SAVE_STATION_H &&
        rect.y + rect.height > BASE_SAVE_STATION_Y + SAVE_STATION_H - 10
      ) {
        return true;
      }

      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          if (y >= 0 && y < WORLD_ROWS && x >= 0 && x < WORLD_COLS) {
            if (grid[y][x] > 0) return true; // Bloque sólido (Tierra o Mineral)
          }
        }
      }
      return false;
    };

    let animationId: number;
    
    const backSkyImg = new Image();
    backSkyImg.onload = () => backSkyImg.setAttribute('data-loaded', 'true');
    backSkyImg.src = '/Back_sky.png';
    if (backSkyImg.complete) backSkyImg.setAttribute('data-loaded', 'true');
    
    const plantsImg = new Image();
    plantsImg.onload = () => plantsImg.setAttribute('data-loaded', 'true');
    plantsImg.src = '/Plants_sheet.png';
    if (plantsImg.complete) plantsImg.setAttribute('data-loaded', 'true');

    const cloudsImg = new Image();
    cloudsImg.onload = () => cloudsImg.setAttribute('data-loaded', 'true');
    cloudsImg.src = '/clouds_sprite.png';
    if (cloudsImg.complete) cloudsImg.setAttribute('data-loaded', 'true');
    
    // Configuración de Grupos de Nubes Procedurales
    const SKY_REPEAT_WIDTH = 4000;
    const CLOUD_INSTANCES: {col: number, row: number, x: number, y: number, scale: number, parallax: number, wind: number, layer: 'back'|'front'}[] = [];
    
    // Generar ~18 grupos de nubes
    for (let i = 0; i < 18; i++) {
      const isFront = Math.random() < 0.4;
      const baseX = (i / 18) * SKY_REPEAT_WIDTH + (Math.random() * 500 - 250);
      
      // Ampliamos mucho la altura de las nubes (más arriba en el cielo)
      // baseY puede ir desde -2200 muy alto, hasta -300 alejado de las montañas
      const baseY = -2200 + Math.random() * 1900; 
      
      const parallax = isFront ? (0.2 + Math.random() * 0.1) : (0.05 + Math.random() * 0.05); 
      const windSpeed = isFront ? (1.5 + Math.random() * 1.0) : (0.5 + Math.random() * 0.5); 
      const scaleBig = (0.6 + Math.random() * 0.4) * (isFront ? 1.2 : 0.8);
      const layer = isFront ? 'front' : 'back';
    
      // Añadir una nube grande (col 0 o 2)
      CLOUD_INSTANCES.push({
        col: Math.random() < 0.5 ? 0 : 2,
        row: Math.floor(Math.random() * 3),
        x: baseX,
        y: baseY,
        scale: scaleBig,
        parallax,
        wind: windSpeed,
        layer
      });
    
      // Añadir de 1 a 3 nubes pequeñas alrededor (col 1)
      const numSmall = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < numSmall; j++) {
        const smallOffsetX = (Math.random() > 0.5 ? 1 : -1) * (150 + Math.random() * 150) * scaleBig;
        const smallOffsetY = (Math.random() * 100 - 50) * scaleBig;
        CLOUD_INSTANCES.push({
          col: 1, // Centro son las pequeñas
          row: Math.floor(Math.random() * 3),
          x: baseX + smallOffsetX,
          y: baseY + smallOffsetY,
          scale: scaleBig * (0.4 + Math.random() * 0.4),
          parallax, // misismo parallax para mantenerse agrupadas
          wind: windSpeed,
          layer
        });
      }
    }
    
    const estructurasImg = new Image();
    estructurasImg.onload = () => estructurasImg.setAttribute('data-loaded', 'true');
    estructurasImg.src = '/Estructuras-Sheet1.png';
    if (estructurasImg.complete) estructurasImg.setAttribute('data-loaded', 'true');
    
    const drillImg = new Image();
    drillImg.src = '/drill.png';

    const drillImg2 = new Image();
    drillImg2.src = '/drill2.png';

    const drillImg3 = new Image();
    drillImg3.src = '/drill3.png';

    const drillImg4 = new Image();
    drillImg4.src = '/drill4.png';

    const drillImg5 = new Image();
    drillImg5.src = '/drill5.png';

    const drillImg6 = new Image();
    drillImg6.src = '/drill6.png';

    const podImg = new Image();
    podImg.onload = () => podImg.setAttribute('data-loaded', 'true');
    podImg.src = '/Pod_v2.png';
    if (podImg.complete) podImg.setAttribute('data-loaded', 'true');

    const droneImg = new Image();
    droneImg.onload = () => droneImg.setAttribute('data-loaded', 'true');
    droneImg.src = '/Drone1_v1_sprite-sheet.png';
    if (droneImg.complete) droneImg.setAttribute('data-loaded', 'true');

    const atlasImg = new Image();
    atlasImg.onload = () => atlasImg.setAttribute('data-loaded', 'true');
    atlasImg.src = '/Minerals_soil_sheet.png';
    if (atlasImg.complete) atlasImg.setAttribute('data-loaded', 'true');

    const soilblockImg = new Image();
    soilblockImg.onload = () => soilblockImg.setAttribute('data-loaded', 'true');
    soilblockImg.src = '/soil.png';
    if (soilblockImg.complete) soilblockImg.setAttribute('data-loaded', 'true');

    let wasInStoreArea = false;
    let wasInResearchArea = false;
    let wasInRefineryArea = false;
    let wasInFuelStationArea = false;
    let refinerySellingActive = false;
    let refinerySellGroups: { type: number; count: number; totalPrice: number }[] = [];
    let refinerySellTimer = 0;
    let wasInSaveStationArea = false;
    let hasOpenedStoreThisVisit = false;
    let hasOpenedResearchThisVisit = false;
    let hasOpenedRefineryThisVisit = false;
    let hasOpenedFuelStationThisVisit = false;
    let hasOpenedSaveStationThisVisit = false;
    let lastMinedTime = 0;
    let lastFoundationWarning = 0;

    let isAttacking = false;
    let attackTimer = 0;
    const ATTACK_DURATION = 15;
    let attackDirection = { x: 1, y: 0 };
    let spaceWasPressed = false;
    let explosionTime = 0;
    let explosionCenter = { x: 0, y: 0 };
    
    // Función para regenerar terreno (Terremoto)
    const triggerEarthquake = () => {
      // Regenerate terrain below row 5
      for (let y = 6; y < WORLD_ROWS - 2; y++) {
        for (let x = 0; x < WORLD_COLS; x++) {
          if (isBlockUnderStructure(x, y)) {
            grid[y][x] = 1;
            continue;
          }
          let type = 1; 
          const blockMeters = (y - 4) * -12;
          if (Math.random() < 0.15) {
            const weights = getMineralWeights(blockMeters);
            if (weights.length > 0) {
              const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
              let rand = Math.random() * totalWeight;
              for (const item of weights) {
                rand -= item.weight;
                if (rand <= 0) {
                  type = item.type;
                  break;
                }
              }
            } else {
              type = blockMeters > -1500 ? 2 : 4;
            }
          }
          grid[y][x] = type;
        }
      }

      // Re-generate caves
      const numCaves = 40;
      for (let i = 0; i < numCaves; i++) {
         let caveX = Math.floor(Math.random() * WORLD_COLS);
         let caveY = 15 + Math.floor(Math.random() * (WORLD_ROWS - 20));
         const depthRatio = (caveY - 15) / (WORLD_ROWS - 15);
         const maxAllowedAtDepth = Math.max(1, Math.floor(depthRatio * 11) + 2);
         const numBlocks = Math.floor(Math.random() * maxAllowedAtDepth) + 1;
         
         const currentCaveBlocks = new Set<string>();
         const edges = [{x: caveX, y: caveY}];
         
         let blocksLeft = numBlocks;
         while (blocksLeft > 0 && edges.length > 0) {
             const index = Math.floor(Math.random() * edges.length);
             const p = edges.splice(index, 1)[0];
             
             if (p.y >= 8 && p.y < WORLD_ROWS - 2 && p.x >= 0 && p.x < WORLD_COLS) {
                 if (grid[p.y][p.x] > 0) {
                     let tooCloseToAir = false;
                     for (let dy = -2; dy <= 2; dy++) {
                         for (let dx = -2; dx <= 2; dx++) {
                             if (Math.abs(dx) + Math.abs(dy) <= 2) {
                                 const ny = p.y + dy;
                                 const nx = p.x + dx;
                                 if (ny >= 0 && ny < WORLD_ROWS && nx >= 0 && nx < WORLD_COLS) {
                                     if (grid[ny][nx] === 0 && !currentCaveBlocks.has(`${nx},${ny}`)) {
                                         tooCloseToAir = true;
                                         break;
                                     }
                                 }
                             }
                         }
                         if (tooCloseToAir) break;
                     }
                     if (!tooCloseToAir && !isBlockUnderStructure(p.x, p.y)) {
                         grid[p.y][p.x] = 0;
                         currentCaveBlocks.add(`${p.x},${p.y}`);
                         blocksLeft--;
                         const neighborOffsets = [[0,1], [0,-1], [1,0], [-1,0]];
                         for (let offset of neighborOffsets) {
                             const npx = p.x + offset[0];
                             const npy = p.y + offset[1];
                             if (npy >= 8 && npy < WORLD_ROWS - 2 && npx >= 0 && npx < WORLD_COLS) {
                                 if (!currentCaveBlocks.has(`${npx},${npy}`)) {
                                    edges.push({x: npx, y: npy});
                                 }
                             }
                         }
                     }
                 }
             }
         }
      }

      addLog(languageRef.current === 'es' ? `⚠️ ANOMALIA: ¡Un intenso terremoto ha reacomodado las profundidades del planeta!` : `⚠️ ANOMALY: An intense planetary earthquake has rearranged the depths!`, '#ef4444');
      // Visual feedback via shake effect
      explosionTime = 60; // 1 second shake
    };

    // Bucle principal del juego
    let onGround = false;
    const gameLoop = () => {
      const REFINERY_X = getC(BASE_REFINERY_X, 'refinery', 'x');
      const REFINERY_Y = getC(BASE_REFINERY_Y, 'refinery', 'y');
      const GAS_STATION_X = getC(BASE_GAS_STATION_X, 'gasStation', 'x');
      const GAS_STATION_Y = getC(BASE_GAS_STATION_Y, 'gasStation', 'y');
      const STORE_X = getC(BASE_STORE_X, 'store', 'x');
      const STORE_Y = getC(BASE_STORE_Y, 'store', 'y');
      const RESEARCH_X = getC(BASE_RESEARCH_X, 'research', 'x');
      const RESEARCH_Y = getC(BASE_RESEARCH_Y, 'research', 'y');
      const SAVE_STATION_X = BASE_SAVE_STATION_X; // Static flying station, no gym offset
      const SAVE_STATION_Y = BASE_SAVE_STATION_Y;

      if (isDevModeRef.current) {
        if (devInfiniteMoneyRef.current) {
          pod.money = Math.max(pod.money, 1000000);
        }
        if (pod.hp < 1) {
          pod.hp = 1;
        }
        if (pod.fuel < 1) {
          pod.fuel = 1;
        }
      }

      let currentDepthMeters = 0;
      // 1. Constantes físicas
      const gravity = 0.24; // Aumentado ~20%
      const thrustPower = 0.58; // Aumentado ~16% para compensar
      const moveSpeed = 0.75; // Aumentado ~25%
      const friction = 0.85;

      // Fuel consumption rates (per frame, assuming 60 UPS)
      const fuelIdleDrain = 0.2 / 60; // 0.2 liters/sec
      const fuelMoveDrain = 0.8 / 60; // 0.8 liters/sec
      const fuelDrillDrain = 2.0 / 60; // 2.0 liters/sec

      let isMovingForFuel = false; // Flag for moving fuel drain state
      let activelyDrillingForFuel = false; // Flag for drilling fuel drain state

      let isThrusting = false;
      let isSideThrusting = false;
      let isDrillingInput = false;

      if (!isPausedRef.current) {
      // 2. Evaluar controles de movimiento
      if (!isTitleScreenRef.current && pod.hp > 0) {
        const isUpActive = keys['ArrowUp'] || keys['KeyW'] || keys['w'] || keys['W'] || touchKeysRef.current.ArrowUp;
        const isLeftActive = keys['ArrowLeft'] || keys['KeyA'] || keys['a'] || keys['A'] || touchKeysRef.current.ArrowLeft;
        const isRightActive = keys['ArrowRight'] || keys['KeyD'] || keys['d'] || keys['D'] || touchKeysRef.current.ArrowRight;
        const isDownActive = keys['ArrowDown'] || keys['KeyS'] || keys['s'] || keys['S'] || touchKeysRef.current.ArrowDown;

        // If player attempts to move left or right while a station is open, close it instantly
        if ((isLeftActive || isRightActive) && (isShopOpenRef.current || isSaveStationOpenRef.current || isResearchOpenRef.current || isFuelStationOpenRef.current || isRefineryOpenRef.current)) {
           closeAllStationsFn.current?.();
        }

        const isOnSurface = (pod.y + pod.height) <= 5 * BLOCK_SIZE + 2;
        if (!isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isNoFuelOpenRef.current && !isGameOverOpenRef.current && !isFuelStationOpenRef.current && !isRefineryOpenRef.current) {
          if (pod.fuel > 0) {
            const isTouchMode = ('ontouchstart' in window) || window.matchMedia('(pointer: coarse)').matches;
            const shouldMine = !isTouchMode || touchKeysRef.current.Mine;
            if (shouldMine && (isUpActive || isLeftActive || isRightActive || isDownActive)) {
              isDrillingInput = true;
            }

            if (isUpActive) {
              pod.vy -= thrustPower;
              isThrusting = true;
              isMovingForFuel = true;
            }

            if (isLeftActive) {
              pod.vx -= moveSpeed;
              pod.facingRight = false;
              isSideThrusting = true;
              isMovingForFuel = true;
            }
            if (isRightActive) {
              pod.vx += moveSpeed;
              pod.facingRight = true;
              isSideThrusting = true;
              isMovingForFuel = true;
            }
            
            // Fast drop when holding ArrowDown in mid-air to speed up transitions between blocks
            if (isDownActive && !onGround) {
              pod.vy += 0.85; // Strong downward boost to descend onto the next block instantly
            }
          }
        }

      // Actualizar temporizador de ataque de espacio
      if (isAttacking) {
        attackTimer--;
        if (attackTimer <= 0) {
          isAttacking = false;
        }
      }

      // Detectar botón de espacio (Ataque de taladro extendido)
      if (!isTitleScreenRef.current && pod.hp > 0 && !isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isNoFuelOpenRef.current && !isGameOverOpenRef.current && !isFuelStationOpenRef.current && !isRefineryOpenRef.current) {
        const spacePressedThisFrame = (keys['Space'] || touchKeysRef.current.Space) && !spaceWasPressed;
        spaceWasPressed = !!(keys['Space'] || touchKeysRef.current.Space);

        if (spacePressedThisFrame && (upgrades.drillLevel >= 2 || gymModeRef.current !== 'none') && !isAttacking) {
          // Dirección del ataque extendido
          const isUpActive = keys['ArrowUp'] || keys['KeyW'] || keys['w'] || keys['W'] || touchKeysRef.current.ArrowUp;
          const isLeftActive = keys['ArrowLeft'] || keys['KeyA'] || keys['a'] || keys['A'] || touchKeysRef.current.ArrowLeft;
          const isRightActive = keys['ArrowRight'] || keys['KeyD'] || keys['d'] || keys['D'] || touchKeysRef.current.ArrowRight;
          const isDownActive = keys['ArrowDown'] || keys['KeyS'] || keys['s'] || keys['S'] || touchKeysRef.current.ArrowDown;

          let dx = 0;
          let dy = 0;

          if (isDownActive) {
            dy = 1;
          } else if (isUpActive) {
            dy = -1;
          } else if (isLeftActive) {
            dx = -1;
          } else if (isRightActive) {
            dx = 1;
          } else {
            dx = pod.facingRight ? 1 : -1;
          }

          attackDirection = { x: dx, y: dy };
          isAttacking = true;
          attackTimer = ATTACK_DURATION;
          playDrillAttackSound();
        }
      } else {
        spaceWasPressed = false;
      }

      // Fricción y gravedad
      pod.vx *= friction;
      pod.vy += gravity;
      pod.vy *= 0.99; // Resistencia

      // 3. Resolver colisiones Eje X
        pod.x += pod.vx;
        if (checkCollision(pod)) {
          const hitSaveStationX = (
            pod.y + pod.height > BASE_SAVE_STATION_Y + SAVE_STATION_H - 10 &&
            pod.y < BASE_SAVE_STATION_Y + SAVE_STATION_H &&
            pod.x < BASE_SAVE_STATION_X + SAVE_STATION_W + 10 &&
            pod.x + pod.width > BASE_SAVE_STATION_X - 10
          );

          if (hitSaveStationX) {
            if (pod.vx > 0) pod.x = BASE_SAVE_STATION_X - 10 - pod.width - 0.1;
            else if (pod.vx < 0) pod.x = BASE_SAVE_STATION_X + SAVE_STATION_W + 10 + 0.1;
          } else {
            if (pod.vx > 0) { // Golpea por la derecha
              pod.x = Math.floor((pod.x + pod.width) / BLOCK_SIZE) * BLOCK_SIZE - pod.width - 0.1;
            } else if (pod.vx < 0) { // Golpea por la izquierda
              pod.x = Math.floor(pod.x / BLOCK_SIZE) * BLOCK_SIZE + BLOCK_SIZE + 0.1;
            }
          }
          pod.vx = 0;
        }

        // 4. Resolver colisiones Eje Y
        pod.y += pod.vy;
        onGround = false;
        if (checkCollision(pod)) {
          if (pod.vy > 0) { // Cae contra el suelo
            // If drilling downwards (holding ArrowDown) or recently mined a block, negate impact damage
            const recentlyMined = (Date.now() - lastMinedTime) < 1000;
            const isDownActive = keys['ArrowDown'] || keys['KeyS'] || keys['s'] || keys['S'] || touchKeysRef.current.ArrowDown;
            if (pod.vy > 3.8 && !isDownActive && !recentlyMined) {
              const shieldReductions = [0, 0.10, 0.15, 0.25, 0.40, 0.50, 0.75];
              const multiplier = 1 - (shieldReductions[upgrades.shieldLevel] || 0);
              const rawDamage = Math.round((pod.vy - 3.8) * 16 * 0.35); // Apply 35% damage
              const damage = Math.max(1, Math.round(rawDamage * multiplier));
              pod.hp = Math.max(0, pod.hp - damage);
              playImpactSound('heavy');
              addLog(`Severe hull impact! -${damage} HP`, '#ef4444');
            }
            
            const prevBottom = pod.y - pod.vy + pod.height;
            const targetSurfaceY = BASE_SAVE_STATION_Y + SAVE_STATION_H - 10;
            const hitSaveStationTop = (
              prevBottom <= targetSurfaceY + 0.1 &&
              pod.x < BASE_SAVE_STATION_X + SAVE_STATION_W + 10 &&
              pod.x + pod.width > BASE_SAVE_STATION_X - 10 &&
              pod.y + pod.height > targetSurfaceY
            );

            if (hitSaveStationTop) {
              pod.y = targetSurfaceY - pod.height - 0.01;
            } else {
              pod.y = Math.floor((pod.y + pod.height) / BLOCK_SIZE) * BLOCK_SIZE - pod.height - 0.1;
            }
            onGround = true;
          } else if (pod.vy < 0) { // Choca contra el techo (bloque arriba)
            const hitSaveStationBottom = (
               pod.y < BASE_SAVE_STATION_Y + SAVE_STATION_H &&
               pod.y + pod.height > BASE_SAVE_STATION_Y + SAVE_STATION_H - 10 &&
               pod.x < BASE_SAVE_STATION_X + SAVE_STATION_W + 10 &&
               pod.x + pod.width > BASE_SAVE_STATION_X - 10
            );
            if (hitSaveStationBottom) {
               pod.y = BASE_SAVE_STATION_Y + SAVE_STATION_H + 0.1;
            } else {
               pod.y = Math.floor(pod.y / BLOCK_SIZE) * BLOCK_SIZE + BLOCK_SIZE + 0.1;
            }
          }
          pod.vy = 0;
        }

      const isCompletelyStopped = Math.abs(pod.vx) < 0.1 && Math.abs(pod.vy) < 0.1;

      // Zona de Refinería (Vender Minerales - Detección estricta dentro del hitbox de la refinería)
      const inRefineryArea = (
        pod.x >= REFINERY_X + 10 &&
        pod.x + pod.width <= REFINERY_X + REFINERY_W - 10 &&
        pod.y >= REFINERY_Y &&
        pod.y + pod.height <= REFINERY_Y + REFINERY_H + 5
      );

      if (inRefineryArea) {
        if (pod.cargo.length > 0) {
          // Agrupar cargamento por tipo de mineral
          const counts: Record<number, number> = {};
          pod.cargo.forEach((c: number) => {
            if (c >= 2 && c <= 13) {
              counts[c] = (counts[c] || 0) + 1;
            }
          });

          const newGroups = Object.keys(counts).map(key => {
            const type = parseInt(key);
            const count = counts[type];
            const price = MINERALS[type] ? MINERALS[type].price : 0;
            return {
              type,
              count,
              totalPrice: count * price
            };
          });

          if (newGroups.length > 0) {
            // Unir a grupos existentes para procesar secuencialmente uno después del otro
            newGroups.forEach(newG => {
              const existing = refinerySellGroups.find(g => g.type === newG.type);
              if (existing) {
                existing.count += newG.count;
                existing.totalPrice += newG.totalPrice;
              } else {
                refinerySellGroups.push(newG);
              }
            });

            if (!refinerySellingActive) {
              refinerySellingActive = true;
              refinerySellTimer = 20; // Aún más rápido (0.33 segundos de delay inicial de entrada)
              if (languageRef.current === 'es') {
                 addLog(`Previa de refinado: procesando descarga mineral...`, '#38bdf8');
              } else {
                 addLog(`Refinery intake: processing cargo dropoff...`, '#38bdf8');
              }
            }
          }

          // Vaciar el cargamento inmediato para continuar volando libres sin perder el mineral
          pod.cargo = [];
        }
      }
      wasInRefineryArea = inRefineryArea;

      // Procesar venta automática secuencial por tipo
      if (refinerySellingActive) {
        refinerySellTimer--;
        if (refinerySellTimer <= 0) {
          if (refinerySellGroups.length > 0) {
            const group = refinerySellGroups.shift()!;
            
            // Recompensa en créditos
            pod.money += group.totalPrice;
            gameStats.moneyEarned += group.totalPrice;
            
            // Sonido de venta
            playSellSound();

            const min = getMineralUI(group.type, languageRef.current);
            const minName = min ? min.name : `Mineral`;

            // Efecto de "salto" vertical y limpio sobre su propio eje, que se desvanece
            const jumpVx = 0;
            const jumpVy = -1.8;
            const jumpGravity = 0;
            const jumpLife = 80; 

            // Flotante arriba de la refinería: cantidad vendida
            const refCenterX = REFINERY_X + REFINERY_W / 2;
            const refTopY = REFINERY_Y - 20;
            addFloatingText(refCenterX, refTopY, `x${group.count} ${minName}`, '#38bdf8', group.type, jumpVx, jumpVy, jumpGravity, jumpLife, true);

            // Flotante encima del pod: dinero recibido (se mantiene flotando normal arriba del pod)
            const podCenterX = pod.x + pod.width / 2;
            const podTopY = pod.y - 15;
            addFloatingText(podCenterX, podTopY, `+$${group.totalPrice}`, '#22c55e');

            if (languageRef.current === 'es') {
              addLog(`Refinado: x${group.count} ${minName} (+$${group.totalPrice})`, '#22c55e');
            } else {
              addLog(`Refined: x${group.count} ${minName} (+$${group.totalPrice})`, '#22c55e');
            }

            refinerySellTimer = 12; // Muy fluido y rápido (0.2 segundos de intervalo entre venta de minerales consecutivos)
          } else {
            refinerySellingActive = false;
            if (languageRef.current === 'es') {
              addLog(`¡Proceso de refinado automático finalizado!`, '#a855f7');
            } else {
              addLog(`Automatic refining process complete!`, '#a855f7');
            }
          }
        }
      }

      // Zona de Gasolinera (Manual Refuel & Repair Modal Trigger - Completamente dentro)
      const inFuelStationArea = (
        pod.x >= GAS_STATION_X &&
        pod.x + pod.width <= GAS_STATION_X + GAS_STATION_W &&
        pod.y >= GAS_STATION_Y &&
        pod.y + pod.height <= GAS_STATION_Y + GAS_STATION_H + 5
      );

      if (inFuelStationArea) {
        if (!wasInFuelStationArea) hasOpenedFuelStationThisVisit = false;
        if (!hasOpenedFuelStationThisVisit && isCompletelyStopped && !isFuelStationOpenRef.current && !isRefineryOpenRef.current && !isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current) {
          openFuelStationFn.current?.();
          hasOpenedFuelStationThisVisit = true;
        }
      } else {
        hasOpenedFuelStationThisVisit = false;
      }
      wasInFuelStationArea = inFuelStationArea;

      // Cálculo de profundidad y recompensas de msnm
      const podBottomY = pod.y + pod.height - 1;
      const currentDepthBlocks = Math.floor(podBottomY / BLOCK_SIZE) - 4;
      currentDepthMeters = currentDepthBlocks * -12;
      
      if (currentDepthMeters < gameStats.maxDepthReachedMeters) {
        gameStats.maxDepthReachedMeters = currentDepthMeters;
      }

      if (currentDepthMeters <= -250 && !rewardsClaimed["-250"]) {
        rewardsClaimed["-250"] = true;
        pod.money += 500;
        gameStats.moneyEarned += 500;
        addLog("Depth milestone reward: $500!", "#fbbf24");
        setRewardPopup({ amount: 500, ms: "-250" });
      }
      if (currentDepthMeters <= -500 && !rewardsClaimed["-500"]) {
        rewardsClaimed["-500"] = true;
        pod.money += 1500;
        gameStats.moneyEarned += 1500;
        addLog("Depth milestone reward: $1500!", "#fbbf24");
        setRewardPopup({ amount: 1500, ms: "-500" });
      }
      if (currentDepthMeters <= -1000 && !rewardsClaimed["-1000"]) {
        rewardsClaimed["-1000"] = true;
        pod.money += 3500;
        gameStats.moneyEarned += 3500;
        addLog("Depth milestone reward: $3500!", "#fbbf24");
        setRewardPopup({ amount: 3500, ms: "-1000" });
      }
      if (currentDepthMeters <= -1500 && !rewardsClaimed["-1500"]) {
        rewardsClaimed["-1500"] = true;
        pod.money += 7000;
        gameStats.moneyEarned += 7000;
        addLog("Depth milestone reward: $7000!", "#fbbf24");
        setRewardPopup({ amount: 7000, ms: "-1500" });
      }

      // 5. Sistema de Minería Direccional
      let currentTarget: { x: number, y: number } | null = null;
      const cx = pod.x + pod.width / 2;
      const cy = pod.y + pod.height / 2;
      const margin = 2; // Margen minúsculo de contacto para detectar cercanía

      if (!isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isFuelStationOpenRef.current && !isRefineryOpenRef.current && !isNoFuelOpenRef.current && !isGameOverOpenRef.current) {
        if (pod.fuel > 0) {
          const isTouchMode = ('ontouchstart' in window) || window.matchMedia('(pointer: coarse)').matches;
          const shouldMine = !isTouchMode || touchKeysRef.current.Mine;

          if (shouldMine) {
            const isDownActive = keys['ArrowDown'] || keys['KeyS'] || keys['s'] || keys['S'] || touchKeysRef.current.ArrowDown;
            const isLeftActive = keys['ArrowLeft'] || keys['KeyA'] || keys['a'] || keys['A'] || touchKeysRef.current.ArrowLeft;
            const isRightActive = keys['ArrowRight'] || keys['KeyD'] || keys['d'] || keys['D'] || touchKeysRef.current.ArrowRight;

            if (isDownActive && onGround) {
              currentTarget = {
                x: Math.floor(cx / BLOCK_SIZE),
                y: Math.floor((pod.y + pod.height + margin) / BLOCK_SIZE)
              };
            } else if (isLeftActive) {
              currentTarget = {
                x: Math.floor((pod.x - margin) / BLOCK_SIZE),
                y: Math.floor(cy / BLOCK_SIZE)
              };
            } else if (isRightActive) {
              currentTarget = {
                x: Math.floor((pod.x + pod.width + margin) / BLOCK_SIZE),
                y: Math.floor(cy / BLOCK_SIZE)
              };
            } else if (isTouchMode) {
              // Si está en pantalla táctil con el botón de minado presionado pero sin dirección del joystick, mina según la faceta y si está en tierra
              if (onGround) {
                currentTarget = {
                  x: Math.floor(cx / BLOCK_SIZE),
                  y: Math.floor((pod.y + pod.height + margin) / BLOCK_SIZE)
                };
              } else if (pod.facingRight) {
                currentTarget = {
                  x: Math.floor((pod.x + pod.width + margin) / BLOCK_SIZE),
                  y: Math.floor(cy / BLOCK_SIZE)
                };
              } else {
                currentTarget = {
                  x: Math.floor((pod.x - margin) / BLOCK_SIZE),
                  y: Math.floor(cy / BLOCK_SIZE)
                };
              }
            }
          }
        }
      }

      // Comprobar si el bloque objetivo es válido y está dentro del mundo
      if (
        currentTarget &&
        currentTarget.y >= 0 && currentTarget.y < WORLD_ROWS &&
        currentTarget.x >= 0 && currentTarget.x < WORLD_COLS &&
        grid[currentTarget.y][currentTarget.x] > 0
      ) {
        if (isBlockUnderStructure(currentTarget.x, currentTarget.y)) {
          if (Date.now() - lastFoundationWarning > 2000) {
            addLog(`⚠️ ANCHOR LOCK: Building foundations are indestructible!`, '#cbd5e1');
            lastFoundationWarning = Date.now();
          }
          miningTarget = null;
          currentTarget = null;
        } else if (miningTarget && miningTarget.x === currentTarget.x && miningTarget.y === currentTarget.y) {
          miningProgress++;
          
          // Generar partículas pequeñas del taladro cada 3 frames de excavación continua
          if (miningProgress % 3 === 0) {
            const blockType = grid[currentTarget.y][currentTarget.x];
            let particleColor = '#7c2d12';
            if (blockType >= 2 && blockType <= 13) {
              const minInfo = MINERALS[blockType];
              if (minInfo) particleColor = minInfo.gemColor;
            } else {
              const z = getZoneByRow(currentTarget.y);
              if (z) particleColor = z.earthColor;
            }
            const px = currentTarget.x * BLOCK_SIZE + Math.random() * BLOCK_SIZE;
            const py = currentTarget.y * BLOCK_SIZE + Math.random() * BLOCK_SIZE;
            createDrillParticles(px, py, particleColor);
          }

          // Active energy/fuel cost while excavating/mining (Adjusted to 40% of default 0.2)
          activelyDrillingForFuel = true;
          
          if (miningProgress >= MINING_TIME) {
            const blockType = grid[currentTarget.y][currentTarget.x];
            
            if ((blockType >= 2 && blockType <= 13) || blockType === 14) {
              const mimeAsGeode = blockType === 14;
              const hasCargoSpace = pod.cargo.length < pod.maxCargo;
              
              if (hasCargoSpace || mimeAsGeode) {
                if (mimeAsGeode) {
                  // Do not add to cargo
                  localDiscoveredMinerals.add(blockType);
                } else if (hasCargoSpace) {
                  pod.cargo.push(blockType);
                  gameStats.mineralsMined += 1;
                  localDiscoveredMinerals.add(blockType);
                } else {
                  addLog('Cargo full - Mineral lost!', '#f3f4f6');
                }
                grid[currentTarget.y][currentTarget.x] = 0;
                createDrillBurstParticles(currentTarget.x, currentTarget.y, blockType);
                lastMinedTime = Date.now();
                miningTarget = null;
                
                const min = MINERALS[blockType];
                
                if (mimeAsGeode) {
                  // Destruye los bloques que tiene a sus lados
                  const gy = currentTarget.y;
                  const gx = currentTarget.x;
                  if (gx - 1 >= 0) {
                     grid[gy][gx - 1] = 0;
                     createDrillBurstParticles(gx - 1, gy, grid[gy][gx - 1] || 1);
                  }
                  if (gx + 1 < WORLD_COLS) {
                     grid[gy][gx + 1] = 0;
                     createDrillBurstParticles(gx + 1, gy, grid[gy][gx + 1] || 1);
                  }
                  
                  // Daño al pod (35% de 25 HP)
                  const shieldReductions = [0, 0.10, 0.15, 0.25, 0.40, 0.50, 0.75];
                  const multiplier = 1 - (shieldReductions[upgrades.shieldLevel] || 0);
                  const geodeDamage = Math.max(1, Math.round(25 * 0.35 * multiplier));
                  pod.hp = Math.max(0, pod.hp - geodeDamage);
                  
                  addLog(`💥 GEODE EXPLOSION! Tectonic breach did -${geodeDamage} HP to pod!`, '#f43f5e');
                  addFloatingText(pod.x + pod.width / 2, pod.y - 10, `-${geodeDamage} HP`, "#ef4444");
                  playExplosionSound();
                } else {
                  const minMapped = getMineralUI(blockType, languageRef.current);
                  const translatedName = minMapped ? minMapped.name : min.name;
                  addLog(`Mined ${min.name} (+$${min.price})`, min.gemColor);
                  addFloatingText(pod.x + pod.width / 2, pod.y - 10, `+1 ${translatedName}`, '#ffffff', blockType);
                }
              } else {
                // Cargo full, cancel ore extraction
                miningTarget = null;
                addLog('Cargo bay full! Cannot mine ore.', '#ef4444');
              }
            } else {
              // Normal dirt
              grid[currentTarget.y][currentTarget.x] = 0; 
              createDrillBurstParticles(currentTarget.x, currentTarget.y, 1);
              lastMinedTime = Date.now();
              miningTarget = null;
              addLog('Cleared soil', '#94a3b8');
            }
            miningProgress = 0;
          }
        } else {
          miningTarget = currentTarget;
          miningProgress = 0;
        }
      } else {
        miningTarget = null;
        miningProgress = 0;
      }

      // Check store logic (Completamente dentro)
      const inStoreArea = (
        pod.x >= STORE_X &&
        pod.x + pod.width <= STORE_X + STORE_W &&
        pod.y >= STORE_Y &&
        pod.y + pod.height <= STORE_Y + STORE_H + 5
      );

      const inResearchArea = (
        pod.x >= RESEARCH_X &&
        pod.x + pod.width <= RESEARCH_X + RESEARCH_W &&
        pod.y >= RESEARCH_Y &&
        pod.y + pod.height <= RESEARCH_Y + RESEARCH_H + 5
      );

      if (inStoreArea) {
        if (!wasInStoreArea) hasOpenedStoreThisVisit = false;
        if (!hasOpenedStoreThisVisit && isCompletelyStopped && !isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isRefineryOpenRef.current && !isFuelStationOpenRef.current) {
           openShopFn.current?.();
           hasOpenedStoreThisVisit = true;
        }
      } else {
        hasOpenedStoreThisVisit = false;
      }
      wasInStoreArea = inStoreArea;

      if (inResearchArea) {
        if (!wasInResearchArea) hasOpenedResearchThisVisit = false;
        if (!hasOpenedResearchThisVisit && isCompletelyStopped && !isShopOpenRef.current && !isSaveStationOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isRefineryOpenRef.current && !isFuelStationOpenRef.current) {
           openResearchFn.current?.();
           hasOpenedResearchThisVisit = true;
        }
      } else {
        hasOpenedResearchThisVisit = false;
      }
      wasInResearchArea = inResearchArea;

      const inSaveStationArea = (
        pod.x + pod.width / 2 >= SAVE_STATION_X &&
        pod.x + pod.width / 2 <= SAVE_STATION_X + SAVE_STATION_W &&
        pod.y + pod.height >= SAVE_STATION_Y - 5 &&
        pod.y + pod.height <= SAVE_STATION_Y + SAVE_STATION_H + 5
      );

      if (inSaveStationArea) {
        if (!wasInSaveStationArea) hasOpenedSaveStationThisVisit = false;
        if (!hasOpenedSaveStationThisVisit && isCompletelyStopped && !isSaveStationOpenRef.current && !isShopOpenRef.current && !isInventoryOpenRef.current && !isResearchOpenRef.current && !isRefineryOpenRef.current && !isFuelStationOpenRef.current) {
           openSaveStationFn.current?.();
           hasOpenedSaveStationThisVisit = true;
        }
      } else {
        hasOpenedSaveStationThisVisit = false;
      }
      wasInSaveStationArea = inSaveStationArea;

      // 5.5. Control de Enemigos (Dron de Extracción Corrupto)
      // Spawning: si la profundidad es menor/igual a -800 msnm y hay menos de 4 enemigos activos, intentamos fabricar uno cada 12 segundos
      if (currentDepthMeters <= -800 && enemies.filter(e => !e.isWorm).length < 4 && Date.now() - lastEnemySpawnTime > 12000) {
        // Encontrar una posición aleatoria cerca del jugador (por ejemplo, a unos 500 px de distancia horizontal/vertical) y que esté en las filas >= 129
        const spawnRight = Math.random() > 0.5;
        const spawnX = pod.x + (spawnRight ? 550 : -550);
        // Asegurando que la coordenada X esté dentro del mundo
        const safeSpawnX = Math.max(BLOCK_SIZE, Math.min((WORLD_COLS - 2) * BLOCK_SIZE, spawnX));
        
        // Spawnear a profundidades similares a las del jugador, pero dentro de los límites del dron (>= 70 blocks o -800m)
        const currentPodRow = Math.floor((pod.y + pod.height / 2) / BLOCK_SIZE);
        const MathClamp = Math.min(WORLD_ROWS - 2, Math.max(70, currentPodRow + Math.floor((Math.random() - 0.5) * 6)));
        const spawnYRow = MathClamp;
        const safeSpawnY = spawnYRow * BLOCK_SIZE;

        enemies.push({
          id: `${Date.now()}-${Math.random()}`,
          x: safeSpawnX,
          y: safeSpawnY,
          vx: 0,
          vy: 0,
          width: 44,
          height: 44,
          hp: 45,
          maxHp: 45,
          state: 'patrol',
          patrolDir: Math.random() > 0.5 ? 1 : -1,
          lastHitTime: 0,
          tickCounter: Math.floor(Math.random() * 100),
          alerted: false
        });

        lastEnemySpawnTime = Date.now();
      }

      // Spawner de Gusano de Dune (-1200m hacia abajo, 1 por cada zona de 500m de profundidad)
      if (currentDepthMeters <= -1200) {
        const playerDepthAbs = Math.abs(currentDepthMeters);
        const zoneIndex = Math.floor((playerDepthAbs - 1200) / 500);
        if (zoneIndex >= 0) {
          // Verificar si ya existe un gusano en esta zona de profundidad
          const wormInZone = enemies.find(e => e.isWorm && e.wormBracket === zoneIndex && e.state !== 'destroyed');
          if (!wormInZone) {
            // No hay gusano en esta zona de profundidad, spawnear uno!
            const zoneMinY = (1200 / 12 + 4) * BLOCK_SIZE; // Fila inicial de -1200m
            const playerY = pod.y + pod.height / 2;
            const zoneY = Math.max(zoneMinY, playerY + (Math.random() > 0.5 ? 300 : -300));
            
            // Asegurar que la Y respete la profundidad máxima del mundo
            const safeSpawnY = Math.max(zoneMinY, Math.min((WORLD_ROWS - 5) * BLOCK_SIZE, zoneY));
            
            // X del gusano: lejos del jugador a la izquierda o derecha
            const spawnRight = Math.random() > 0.5;
            const spawnX = pod.x + (spawnRight ? 600 : -600);
            const safeSpawnX = Math.max(BLOCK_SIZE, Math.min((WORLD_COLS - 3) * BLOCK_SIZE, spawnX));
            
            // Crear segmentos de cola iniciales ("como el de snake, su cola siguiéndolo bloque a bloque")
            const segments: { x: number; y: number; angle: number }[] = [];
            const wormSize = 55;
            const initialAngle = Math.random() > 0.5 ? 0 : Math.PI;
            for (let s = 0; s < 8; s++) {
              segments.push({
                x: safeSpawnX - Math.cos(initialAngle) * (s + 1) * 24,
                y: safeSpawnY - Math.sin(initialAngle) * (s + 1) * 24,
                angle: initialAngle
              });
            }
            
            enemies.push({
              id: `worm-${zoneIndex}-${Date.now()}`,
              x: safeSpawnX,
              y: safeSpawnY,
              vx: initialAngle === 0 ? 2.0 : -2.0,
              vy: 0,
              width: wormSize,
              height: wormSize,
              hp: 360, // 8 veces la vida de un dron (45 * 8)
              maxHp: 360,
              state: 'patrol',
              patrolDir: Math.random() > 0.5 ? 1 : -1,
              lastHitTime: 0,
              tickCounter: Math.floor(Math.random() * 100),
              alerted: false,
              
              // Worm attributes
              isWorm: true,
              wormBracket: zoneIndex,
              segments: segments,
              eatenMinerals: [],
              targetBlock: null
            });
            
            if (languageRef.current === 'es') {
              addLog(`⚠️ ACTIVIDAD SÍSMICA EXTREMA: ¡Un Gusano de Dune ha emergido en las profundidades! (-${1200 + zoneIndex * 500}m)`, '#f97316');
            } else {
              addLog(`⚠️ EXTREME SEISMIC DETECTED: A deep Dune Worm has emerged! (-${1200 + zoneIndex * 500}m)`, '#f97316');
            }
          }
        }
      }

      // Procesar cada enemigo activo
      const nowVal = Date.now();
      for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.tickCounter++;
        const podCenterX = pod.x + pod.width / 2;
        const podCenterY = pod.y + pod.height / 2;

        if (enemy.state === 'destroyed') {
          enemy.destroyedTimer = (enemy.destroyedTimer || 0) - 1;
          if (enemy.destroyedTimer <= 0) {
            enemies.splice(i, 1);
          }
          continue;
        }

        // --- IA DEL GUSANO DE DUNE ---
        if (enemy.isWorm) {
          const dxW = (pod.x + pod.width / 2) - (enemy.x + enemy.width / 2);
          const dyW = (pod.y + pod.height / 2) - (enemy.y + enemy.height / 2);
          const distW = Math.sqrt(dxW * dxW + dyW * dyW);

          if (distW > 3000) {
            // Despawn si está exageradamente lejos
            enemies.splice(i, 1);
            continue;
          }

          // Alerta al ver al jugador
          if (distW < 550 && !enemy.alerted) {
            enemy.alerted = true;
            if (languageRef.current === 'es') {
              addLog(`⚠️ ¡ACTIVIDAD DETECTADA! ¡Un Gusano de Dune de profundidad te acecha! (-${Math.round(Math.abs(currentDepthMeters))}m)`, '#f97316');
            } else {
              addLog(`⚠️ ACTIVITY SPOTTED: A deep Dune Worm is stalking you! (-${Math.round(Math.abs(currentDepthMeters))}m)`, '#f97316');
            }
            playDroneAlertSound();
          } else if (distW > 800) {
            enemy.alerted = false;
          }

          // Comportamiento del gusano ("si hay un mineral cerca del pod, el gusano tendra como prioridad ese mineral para comerselo.")
          // Buscamos bloques minerales en las coordenadas de la cuadrícula alrededor del pod.
          const podCol = Math.floor((pod.x + pod.width / 2) / BLOCK_SIZE);
          const podRow = Math.floor((pod.y + pod.height / 2) / BLOCK_SIZE);
          
          let foundMineral = false;
          let bestCol = -1;
          let bestRow = -1;
          let bestDist = 99999;

          if (enemy.isPeacefulWorm) {
            const distToPod = Math.sqrt((enemy.x - pod.x) ** 2 + (enemy.y - pod.y) ** 2);
            if (distToPod > 180) {
              enemy.targetBlock = { col: podCol, row: podRow };
            } else {
              enemy.targetBlock = null;
            }
          } else {
            // Escanear cuadrícula en radio de bloques alrededor del pod
            const searchRadius = enemy.isOffensiveWorm ? 24 : 8;
            for (let r = Math.max(5, podRow - searchRadius); r <= Math.min(WORLD_ROWS - 3, podRow + searchRadius); r++) {
              for (let c = Math.max(0, podCol - searchRadius); c <= Math.min(WORLD_COLS - 1, podCol + searchRadius); c++) {
                const tile = grid[r][c];
                if (tile >= 2 && tile <= 13) { // Bloque de mineral sólido
                  const blockWorldX = c * BLOCK_SIZE + BLOCK_SIZE / 2;
                  const blockWorldY = r * BLOCK_SIZE + BLOCK_SIZE / 2;
                  const wormCenterX = enemy.x + enemy.width / 2;
                  const wormCenterY = enemy.y + enemy.height / 2;
                  const bDx = blockWorldX - wormCenterX;
                  const bDy = blockWorldY - wormCenterY;
                  const bDist = Math.sqrt(bDx * bDx + bDy * bDy);
                  if (bDist < bestDist) {
                    bestDist = bDist;
                    bestCol = c;
                    bestRow = r;
                    foundMineral = true;
                  }
                }
              }
            }

            if (foundMineral) {
              enemy.targetBlock = { col: bestCol, row: bestRow };
            } else {
              enemy.targetBlock = null;
            }
          }

          // Movimiento de la cabeza - estricto clásico de Snake
          enemy.width = 55;
          enemy.height = 55;
          const wormSpeed = enemy.isOffensiveWorm ? 5.2 : 4.0;

          if (enemy.targetBlock) {
            const targetX = enemy.targetBlock.col * BLOCK_SIZE + BLOCK_SIZE / 2 - enemy.width / 2;
            const targetY = enemy.targetBlock.row * BLOCK_SIZE + BLOCK_SIZE / 2 - enemy.height / 2;
            
            const dx = targetX - enemy.x;
            const dy = targetY - enemy.y;
            const headingDist = Math.sqrt(dx * dx + dy * dy);

            // Inicializar la dirección actual del gusano si está vacía
            if (!enemy.wormDir) {
              if (Math.abs(dx) > Math.abs(dy)) {
                enemy.wormDir = dx > 0 ? 'R' : 'L';
              } else {
                enemy.wormDir = dy > 0 ? 'D' : 'U';
              }
            }

            // Cambiar dirección únicamente cuando esté alineado con la celda o se cruce con ella
            if (enemy.wormDir === 'L' || enemy.wormDir === 'R') {
              if (Math.abs(dx) < wormSpeed * 1.5) {
                // Alinear exactamente en X y virar verticalmente
                enemy.x = targetX;
                if (Math.abs(dy) > 2) {
                  enemy.wormDir = dy > 0 ? 'D' : 'U';
                }
              } else {
                // Seguir en el eje X, cambiar de sentido si el objetivo quedó atrás
                if (enemy.wormDir === 'L' && dx > 0) enemy.wormDir = 'R';
                if (enemy.wormDir === 'R' && dx < 0) enemy.wormDir = 'L';
              }
            } else if (enemy.wormDir === 'U' || enemy.wormDir === 'D') {
              if (Math.abs(dy) < wormSpeed * 1.5) {
                // Alinear exactamente en Y y virar horizontalmente
                enemy.y = targetY;
                if (Math.abs(dx) > 2) {
                  enemy.wormDir = dx > 0 ? 'R' : 'L';
                }
              } else {
                // Seguir en el eje Y, cambiar de sentido si el objetivo quedó atrás
                if (enemy.wormDir === 'U' && dy > 0) enemy.wormDir = 'D';
                if (enemy.wormDir === 'D' && dy < 0) enemy.wormDir = 'U';
              }
            }

            // Comer el mineral si la cabeza se traslapa con la celda y el gusano no es pacífico
            if (headingDist < 35) {
              const r = enemy.targetBlock.row;
              const c = enemy.targetBlock.col;
              if (!enemy.isPeacefulWorm) {
                 const eatenType = grid[r][c];
                 if (eatenType >= 2 && eatenType <= 13) {
                   // Reemplazar mineral por tierra para no romper el suelo
                   grid[r][c] = 1;
                   
                   if (!enemy.eatenMinerals) enemy.eatenMinerals = [];
                   enemy.eatenMinerals.push(eatenType);
                   
                   const minMapped = getMineralUI(eatenType, languageRef.current);
                   const minName = minMapped ? minMapped.name : `Mineral`;
                   addFloatingText(c * BLOCK_SIZE + BLOCK_SIZE / 2, r * BLOCK_SIZE + 10, languageRef.current === 'es' ? `¡${minName} Devorado!` : `${minName} Devoured!`, '#ef4444', eatenType);
                   createDrillParticles(c * BLOCK_SIZE + BLOCK_SIZE / 2, r * BLOCK_SIZE + BLOCK_SIZE / 2, '#fbbf24');
                 }
              }
              enemy.targetBlock = null;
            }
          } else {
            // Patrulla por defecto: horizontal estricto
            if (!enemy.wormDir || enemy.wormDir === 'U' || enemy.wormDir === 'D') {
              enemy.wormDir = enemy.patrolDir === 1 ? 'R' : 'L';
            }
            
            // Chocar con límites horizontales del mapa
            if (enemy.x <= BLOCK_SIZE) {
              enemy.x = BLOCK_SIZE;
              enemy.wormDir = 'R';
              enemy.patrolDir = 1;
            } else if (enemy.x >= (WORLD_COLS - 2) * BLOCK_SIZE - enemy.width) {
              enemy.x = (WORLD_COLS - 2) * BLOCK_SIZE - enemy.width;
              enemy.wormDir = 'L';
              enemy.patrolDir = -1;
            }
          }

          // Convertir dirección estricta de Snake a vx / vy
          if (enemy.wormDir === 'R') {
            enemy.vx = wormSpeed;
            enemy.vy = 0;
          } else if (enemy.wormDir === 'L') {
            enemy.vx = -wormSpeed;
            enemy.vy = 0;
          } else if (enemy.wormDir === 'D') {
            enemy.vx = 0;
            enemy.vy = wormSpeed;
          } else if (enemy.wormDir === 'U') {
            enemy.vx = 0;
            enemy.vy = -wormSpeed;
          }

          // Aplicar la velocidad de movimiento a la cabeza
          enemy.x += enemy.vx;
          enemy.y += enemy.vy;

          // Registrar la posición en el historial para simular el desplazamiento "bloque a bloque"
          if (!enemy.history) {
            enemy.history = [];
          }
          enemy.history.unshift({
            x: enemy.x + enemy.width / 2,
            y: enemy.y + enemy.height / 2,
            angle: Math.atan2(enemy.vy, enemy.vx)
          });

          // Inicializar historial con la cola si está vacío (carga de partida, etc)
          if (enemy.history.length === 1 && enemy.segments && enemy.segments.length > 0) {
            enemy.segments.forEach(seg => {
              enemy.history?.push({ x: seg.x, y: seg.y, angle: seg.angle });
            });
          }

          const segmentSpacing = 24;
          const requiredSegments = 8;
          const eatenLen = (enemy.eatenMinerals || []).length;
          const maxHistoryLength = (requiredSegments + eatenLen + 3) * segmentSpacing;
          
          if (enemy.history.length > maxHistoryLength) {
            enemy.history.pop();
          }

          // Helper para interpolar y buscar posiciones exactas en el historial
          const getHistorySample = (distance: number) => {
            if (!enemy.history || enemy.history.length === 0) {
              return { x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height / 2, angle: Math.atan2(enemy.vy, enemy.vx) };
            }
            let currentDist = 0;
            for (let h = 1; h < enemy.history.length; h++) {
              const p1 = enemy.history[h - 1];
              const p2 = enemy.history[h];
              const dX = p2.x - p1.x;
              const dY = p2.y - p1.y;
              const segmentLen = Math.sqrt(dX * dX + dY * dY);
              if (currentDist + segmentLen >= distance) {
                const t = (distance - currentDist) / (segmentLen || 1);
                return {
                  x: p1.x + dX * t,
                  y: p1.y + dY * t,
                  angle: p2.angle // Retener el ángulo ortogonal del paso
                };
              }
              currentDist += segmentLen;
            }
            return enemy.history[enemy.history.length - 1];
          };

          // Actualizar segmentos de la cola para que sigan a la cabeza sin movimientos angulares flotantes
          if (!enemy.segments) {
            enemy.segments = [];
          }
          while (enemy.segments.length < requiredSegments) {
            enemy.segments.push({ x: enemy.x + enemy.width / 2, y: enemy.y + enemy.height / 2, angle: Math.atan2(enemy.vy, enemy.vx) });
          }

          for (let sIdx = 0; sIdx < requiredSegments; sIdx++) {
            const sample = getHistorySample((sIdx + 1) * segmentSpacing);
            enemy.segments[sIdx].x = sample.x;
            enemy.segments[sIdx].y = sample.y;
            enemy.segments[sIdx].angle = sample.angle;
          }

          // Guardar posiciones para los minerales devorados (para renderizarlos al final de la cola)
          if (!enemy.eatenMineralPositions) {
            enemy.eatenMineralPositions = [];
          }
          const eatenList = enemy.eatenMinerals || [];
          enemy.eatenMineralPositions = eatenList.map((mId: number, mIdx: number) => {
            const distance = (requiredSegments + 1 + mIdx) * segmentSpacing;
            const sample = getHistorySample(distance);
            return {
              x: sample.x,
              y: sample.y,
              angle: sample.angle,
              type: mId
            };
          });

          // --- COLISIÓN BRUTAL Y DAÑO CON EL COMPRADOR (POD) ---
          const wormCollisionDist = (pod.width + enemy.width) / 2.1;
          let touchedWorm = false;
          
          const distToHead = Math.sqrt((podCenterX - (enemy.x + enemy.width / 2)) ** 2 + (podCenterY - (enemy.y + enemy.height / 2)) ** 2);
          if (distToHead < wormCollisionDist) {
            touchedWorm = true;
          } else if (enemy.segments) {
            for (const seg of enemy.segments) {
              const distToSeg = Math.sqrt((podCenterX - seg.x) ** 2 + (podCenterY - seg.y) ** 2);
              if (distToSeg < wormCollisionDist) {
                touchedWorm = true;
                break;
              }
            }
          }

          if (touchedWorm && !enemy.isPeacefulWorm) {
            if (nowVal - enemy.lastHitTime > 1200) {
              enemy.lastHitTime = nowVal;
              const shieldReductions = [0, 0.10, 0.15, 0.25, 0.40, 0.50, 0.75];
              const multiplier = 1 - (shieldReductions[upgrades.shieldLevel] || 0);
              const wormDamage = Math.max(1, Math.round(18 * multiplier));
              pod.hp = Math.max(0, pod.hp - wormDamage);

              // Retroceso severo al jugador
              const pushAngle = Math.atan2(podCenterY - (enemy.y + enemy.height / 2), podCenterX - (enemy.x + enemy.width / 2));
              pod.vx = Math.cos(pushAngle) * 5.5;
              pod.vy = Math.sin(pushAngle) * 5.5 - 1.5;

              if (languageRef.current === 'es') {
                addLog(`💥 ¡DAÑO SEVERO! ¡Choque contra el colosal Gusano de Dune de profundidad! -${wormDamage} casco!`, '#ef4444');
              } else {
                addLog(`💥 SEVERE DAMAGE! Collided with deep Dune Worm! -${wormDamage} HULL HP!`, '#ef4444');
              }
              addFloatingText(podCenterX, pod.y - 10, `-${wormDamage} HP`, '#ef4444');
              playExplosionSound();
            }
          }
        } else {

        const dx = (pod.x + pod.width / 2) - (enemy.x + enemy.width / 2);
        const dy = (pod.y + pod.height / 2) - (enemy.y + enemy.height / 2);
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Control de Estado: Patrullar o Perseguir
        if (dist > 3000) {
           // Despawn if too far away to free up slot
           enemies.splice(i, 1);
           continue;
        } else if (dist < 480) {
          enemy.state = 'chase';
          if (!enemy.alerted) {
            enemy.alerted = true;
            addLog(`⚠️ CORRUPT DRONE SPOTTED: Extreme level threat detected at ${Math.round(currentDepthMeters)}m!`, '#f43f5e');
            playDroneAlertSound();
          }
        } else if (dist > 720) {
          enemy.state = 'patrol';
          // Si el jugador se aleja, volvemos a permitir alerta la próxima vez
          if (dist > 900) {
            enemy.alerted = false;
          }
        }

        if (enemy.state === 'chase') {
          // Volar en línea recta hacia el jugador/excavadora, ignorando bloque colisiones para que actúe como un taladro de excavación implacable!
          const angle = Math.atan2(dy, dx);
          // Velocidad del dron de persecución balanceada (aumenta un pelín según el nivel del taladro del jugador para mantener el reto)
          const chaseSpeed = 1.35; 
          enemy.vx = Math.cos(angle) * chaseSpeed;
          enemy.vy = Math.sin(angle) * chaseSpeed;
          
          // Disparar proyectil si pasó suficiente tiempo
          const timeSinceShoot = nowVal - (enemy.lastShootTime || 0);
          if (timeSinceShoot > 2500) { // Dispara cada 2.5s
             enemy.lastShootTime = nowVal;
             // Proyectiles relativamente lentos para permitir esquivar (ej: velocidad de 2.5)
             const projSpeed = (2.5 + Math.random() * 0.5) * 1.15;
             enemyProjectiles.push({
                 x: enemy.x + enemy.width / 2,
                 y: enemy.y + enemy.height / 2,
                 vx: Math.cos(angle) * projSpeed,
                 vy: Math.sin(angle) * projSpeed,
                 life: 300,
                 angle: angle
             });
             // Efecto visual/sonoro podría ir aquí
          }
        } else {
          // Modo Patrulla: flotar lentamente de izquierda a derecha.
          // Cambia de dirección si toca los límites horizontales del mundo o si toca un bloque
          const patrolSpeed = 0.8;
          enemy.vx = enemy.patrolDir * patrolSpeed;
          // Levitación oscilatoria bonita (seno)
          enemy.vy = Math.sin(enemy.tickCounter * 0.05) * 0.25;

          // Si el enemigo toca un bloque sólido en modo patrulla, cambia de rumbo
          const nextX = enemy.x + enemy.vx;
          const gridX = Math.floor((nextX + (enemy.patrolDir > 0 ? enemy.width : 0)) / BLOCK_SIZE);
          const gridY = Math.floor((enemy.y + enemy.height / 2) / BLOCK_SIZE);
          
          if (gridX < 0 || gridX >= WORLD_COLS || (gridY >= 0 && gridY < WORLD_ROWS && grid[gridY][gridX] > 0)) {
            enemy.patrolDir *= -1;
            enemy.vx = enemy.patrolDir * patrolSpeed;
          }
        }

        // Aplicar movimiento
        enemy.x += enemy.vx;
        enemy.y += enemy.vy;

        // Mantener dentro de bordes horizontales del mundo
        if (enemy.x < 0) {
          enemy.x = 0;
          enemy.patrolDir = 1;
        } else if (enemy.x > WORLD_COLS * BLOCK_SIZE - enemy.width) {
          enemy.x = WORLD_COLS * BLOCK_SIZE - enemy.width;
          enemy.patrolDir = -1;
        }
        } // Cierre del else de drone movement

        // --- COLISIONES Y COMBATE ---
        const enemyCenterX = enemy.x + enemy.width / 2;
        const enemyCenterY = enemy.y + enemy.height / 2;
        
        // Distancia para contacto físico de colisión
        const collisionDist = (pod.width + enemy.width) / 2.2;
        const actualDist = Math.sqrt((podCenterX - enemyCenterX) ** 2 + (podCenterY - enemyCenterY) ** 2);

        let wasEnemyScrapped = false;

        // 1. ATAQUE CON ESPACIO (Taladro extendido, requiere nivel >= 3, se extiende hasta 2 bloques/~150px)
        if (isAttacking && attackTimer > 0) {
          let hasHit = false;
          let hitX = enemyCenterX;
          let hitY = enemyCenterY;
          const spaceAttackDamage = 20 + upgrades.drillLevel * 10; // Daño masivo y satisfactorio

          if (enemy.isWorm) {
            // El hitbox para cada circunferencia (cabeza y de la cola) debe ser un cuadrado que la cubra en su totalidad.
            const hwHead = 55 / 2;

            // La línea de ataque se extiende desde el centro de la cabina (podCenterX, podCenterY) en la dirección del ataque hasta 150px.
            // Muestreamos puntos a lo largo de este vector de taladro extendido de manera uniforme para cubrir cualquier intersección con sus hitboxes cuadradas con un 100% de efectividad.
            const numSamples = 16;
            for (let s = 0; s <= numSamples; s++) {
              const d = (s / numSamples) * 150;
              const px = podCenterX + attackDirection.x * d;
              const py = podCenterY + attackDirection.y * d;

              // ¿Toca la cabeza cuadrada?
              if (px >= enemyCenterX - hwHead && px <= enemyCenterX + hwHead &&
                  py >= enemyCenterY - hwHead && py <= enemyCenterY + hwHead) {
                hasHit = true;
                hitX = px;
                hitY = py;
                break;
              }

              // ¿Toca alguno de los segmentos de la cola?
              if (enemy.segments) {
                for (let sIdx = 0; sIdx < enemy.segments.length; sIdx++) {
                  const seg = enemy.segments[sIdx];
                  const ratio = 1 - (sIdx / enemy.segments.length) * 0.45;
                  const size = 55 * ratio;
                  const hw = size / 2;
                  if (px >= seg.x - hw && px <= seg.x + hw &&
                      py >= seg.y - hw && py <= seg.y + hw) {
                    hasHit = true;
                    hitX = px;
                    hitY = py;
                    break;
                  }
                }
              }
              if (hasHit) break;
            }
          } else {
            // Para enemigos normales, verificar círculo/área estándar
            const dx = enemyCenterX - podCenterX;
            const dy = enemyCenterY - podCenterY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist <= 150) {
              const dotProduct = (dx * attackDirection.x + dy * attackDirection.y) / (dist || 1);
              if (dotProduct > 0.707) {
                hasHit = true;
                hitX = enemyCenterX;
                hitY = enemyCenterY;
              }
            }
          }

          if (hasHit) {
            if (nowVal - enemy.lastHitTime > 300) {
              enemy.hp -= spaceAttackDamage;
              enemy.lastHitTime = nowVal;
              
              // Consumo menor de combustible por el golpe pesado
              isMovingForFuel = true; 

              // Retroceso exagerado del enemigo hacia el sentido del golpe
              const pushAngle = Math.atan2(enemyCenterY - podCenterY, enemyCenterX - podCenterX);
              enemy.x += Math.cos(pushAngle) * 20;
              enemy.y += Math.sin(pushAngle) * 20;
              
              addFloatingText(hitX, hitY - 12, `-${spaceAttackDamage} HP`, '#ec4899'); // Rosado fluorescente para el ataque de espacio
              playDroneDamageSound();

              if (languageRef.current === 'es') {
                addLog(`💥 Golpe de impacto: -${spaceAttackDamage} HP a ${enemy.isWorm ? 'Gusano de Dune' : 'Dron enemigo'}`, '#ec4899');
              } else {
                addLog(`💥 Impact blow: -${spaceAttackDamage} HP to ${enemy.isWorm ? 'Dune Worm' : 'Enemy Drone'}`, '#ec4899');
              }
              
              if (enemy.hp <= 0) {
                enemy.state = 'destroyed';
                enemy.destroyedTimer = 24; // 24 frames of explosion animation
                playDroneScrappedSound();
                  
                  if (enemy.isWorm) {
                    const wormReward = 2000;
                    pod.money += wormReward;
                    gameStats.moneyEarned += wormReward;

                    // Procesar recursos devorados
                    let extraEarningsFromMinerals = 0;
                    const eatenList = enemy.eatenMinerals || [];
                    const addedToCargo: string[] = [];
                    let soldDirectlyCount = 0;

                    eatenList.forEach((mId: number) => {
                      const mData = MINERALS[mId];
                      const price = mData ? mData.price : 10;
                      const minMapped = getMineralUI(mId, languageRef.current);
                      const minName = minMapped ? minMapped.name : (mData ? mData.name : 'Mineral');
                      
                      if (pod.cargo.length < pod.maxCargo) {
                        pod.cargo.push(mId);
                        gameStats.mineralsMined += 1;
                        localDiscoveredMinerals.add(mId);
                        addedToCargo.push(minName);
                      } else {
                        // Si el inventario está lleno, se vende automáticamente
                        pod.money += price;
                        gameStats.moneyEarned += price;
                        extraEarningsFromMinerals += price;
                        soldDirectlyCount++;
                      }
                    });

                    // Loggear los resultados de manera pulida e interactiva
                    if (languageRef.current === 'es') {
                      addLog(`🎯 ¡GUSANO DE DUNE ABATIDO! Recompensa: $2000 adicionales!`, '#10b981');
                      addFloatingText(enemyCenterX, enemyCenterY, `+$2000`, '#10b981');
                      
                      if (addedToCargo.length > 0) {
                        addLog(`📦 Recursos recuperados del estómago: ${addedToCargo.join(', ')}`, '#a855f7');
                      }
                      if (soldDirectlyCount > 0) {
                        addLog(`💰 Inventario lleno: Recibiste $${extraEarningsFromMinerals} por ${soldDirectlyCount} minerales digeridos automáticamente.`, '#fbbf24');
                      }
                    } else {
                      addLog(`🎯 DUNE WORM DEFEATED! Reward: $2000 added!`, '#10b981');
                      addFloatingText(enemyCenterX, enemyCenterY, `+$2000`, '#10b981');
                      
                      if (addedToCargo.length > 0) {
                        addLog(`📦 Recovered resources from gullet: ${addedToCargo.join(', ')}`, '#a855f7');
                      }
                      if (soldDirectlyCount > 0) {
                        addLog(`💰 Cargo full: Received $${extraEarningsFromMinerals} for liquidating ${soldDirectlyCount} eaten minerals.`, '#fbbf24');
                      }
                    }
                  } else {
                    // Recompensa estándar para drones de extracción normales
                    const salvageReward = 1500 + upgrades.drillLevel * 200;
                    pod.money += salvageReward;
                    gameStats.moneyEarned += salvageReward;
                    addLog(languageRef.current === 'es' ? `🎯 ¡DRON DESTRUIDO! ¡Salvamento cibernético de $${salvageReward}!` : `🎯 DRONE SCRAPPED! Earned $${salvageReward} from cyber-salvage!`, '#10b981');
                    addFloatingText(enemyCenterX, enemyCenterY, `+$${salvageReward}`, '#10b981');
                    
                    if (Math.random() < 0.5 && pod.cargo.length < pod.maxCargo) {
                      const dropType = Math.random() > 0.6 ? 11 : 9;
                      pod.cargo.push(dropType);
                      gameStats.mineralsMined += 1;
                      localDiscoveredMinerals.add(dropType);
                      const minName = MINERALS[dropType]?.name || 'Quantum Scrap';
                      const minMapped = getMineralUI(dropType, languageRef.current);
                      const translatedName = minMapped ? minMapped.name : minName;
                      addLog(languageRef.current === 'es' ? `📦 ¡Cargamento recuperado del dron: ${minName}!` : `📦 Salvaged high-tech cargo from drone: ${minName}!`, '#a855f7');
                      addFloatingText(podCenterX, pod.y - 25, `+1 ${translatedName}`, '#ffffff', dropType);
                    }
                  }
                  wasEnemyScrapped = true;
                }
              }
            }
          }

        // 1.2. DAÑO CONTINUO POR TALADRADO DIRECTO (Cuando la broca está rotando/activa cerca del cuerpo del gusano)
        if (enemy.isWorm && !wasEnemyScrapped) {
          const isPlayerAboveSurface = podCenterY < 5 * BLOCK_SIZE;
          const isPlayerMoving = Math.abs(pod.vx) > 0.1 || Math.abs(pod.vy) > 0.1;
          const isDrillRotating = !isPlayerAboveSurface || miningTarget !== null || isPlayerMoving;

          if (isDrillRotating && enemy.state !== 'destroyed') {
            // Angulo de inclinación del taladro
            let dAngle = pod.facingRight ? 0 : Math.PI;
            if (isPlayerMoving) {
              dAngle = Math.atan2(pod.vy, pod.vx);
            }
            if (miningTarget) {
              dAngle = Math.atan2((miningTarget.y * BLOCK_SIZE + 24) - podCenterY, (miningTarget.x * BLOCK_SIZE + 24) - podCenterX);
            }

            // Largo longitudinal del taladro de acuerdo al nivel actual
            const drillLength = 40 + upgrades.drillLevel * 4;

            let drillHasHit = false;
            let drillHitX = enemyCenterX;
            let drillHitY = enemyCenterY;

            const nSamples = 7;
            for (let s = 0; s <= nSamples; s++) {
              const d = (s / nSamples) * drillLength;
              const px = podCenterX + Math.cos(dAngle) * d;
              const py = podCenterY + Math.sin(dAngle) * d;

              // Cabeza
              if (px >= enemyCenterX - 27.5 && px <= enemyCenterX + 27.5 &&
                  py >= enemyCenterY - 27.5 && py <= enemyCenterY + 27.5) {
                drillHasHit = true;
                drillHitX = px;
                drillHitY = py;
                break;
              }

              // Segmentos
              if (enemy.segments) {
                for (let sIdx = 0; sIdx < enemy.segments.length; sIdx++) {
                  const seg = enemy.segments[sIdx];
                  const ratio = 1 - (sIdx / enemy.segments.length) * 0.45;
                  const size = 55 * ratio;
                  const hw = size / 2;
                  if (px >= seg.x - hw && px <= seg.x + hw &&
                      py >= seg.y - hw && py <= seg.y + hw) {
                    drillHasHit = true;
                    drillHitX = px;
                    drillHitY = py;
                    break;
                  }
                }
              }
              if (drillHasHit) break;
            }

            if (drillHasHit) {
              // Throttled: hacer daño continuo cada 180ms
              if (nowVal - (enemy.lastDrillDamageTime || 0) > 180) {
                enemy.lastDrillDamageTime = nowVal;
                
                // Daño del taladro continuo (escala con nivel)
                const drillContinuousDamage = Math.max(3, Math.round(5 + upgrades.drillLevel * 3.5));
                enemy.hp -= drillContinuousDamage;

                // Pequeño desplazamiento sutil por el impacto
                const pushAngle = Math.atan2(enemyCenterY - podCenterY, enemyCenterX - podCenterX);
                enemy.x += Math.cos(pushAngle) * 3;
                enemy.y += Math.sin(pushAngle) * 3;

                addFloatingText(drillHitX, drillHitY - 12, `-${drillContinuousDamage} HP`, '#fbbf24'); // Color dorado del taladro
                playDrillAttackSound();

                if (languageRef.current === 'es') {
                  addLog(`⚒️ Daño de taladro: -${drillContinuousDamage} HP a Gusano de Dune`, '#fbbf24');
                } else {
                  addLog(`⚒️ Drill damage: -${drillContinuousDamage} HP to Dune Worm`, '#fbbf24');
                }

                if (enemy.hp <= 0) {
                  enemy.state = 'destroyed';
                  enemy.destroyedTimer = 24;
                  playDroneScrappedSound();

                  const wormReward = 2000;
                  pod.money += wormReward;
                  gameStats.moneyEarned += wormReward;

                  let extraEarningsFromMinerals = 0;
                  const eatenList = enemy.eatenMinerals || [];
                  const addedToCargo: string[] = [];
                  let soldDirectlyCount = 0;

                  eatenList.forEach((mId: number) => {
                    const mData = MINERALS[mId];
                    const price = mData ? mData.price : 10;
                    const minMapped = getMineralUI(mId, languageRef.current);
                    const minName = minMapped ? minMapped.name : (mData ? mData.name : 'Mineral');
                    
                    if (pod.cargo.length < pod.maxCargo) {
                      pod.cargo.push(mId);
                      gameStats.mineralsMined += 1;
                      localDiscoveredMinerals.add(mId);
                      addedToCargo.push(minName);
                    } else {
                      pod.money += price;
                      gameStats.moneyEarned += price;
                      extraEarningsFromMinerals += price;
                      soldDirectlyCount++;
                    }
                  });

                  if (languageRef.current === 'es') {
                    addLog(`🎯 ¡GUSANO DE DUNE DETENIDO! Recompensa base: $2,000.`, '#f59e0b');
                    if (addedToCargo.length > 0) {
                      addLog(`📦 Recuperado de su estómago: ${addedToCargo.slice(0, 3).join(', ')}${addedToCargo.length > 3 ? '...' : ''}`, '#fbbf24');
                    }
                    if (soldDirectlyCount > 0) {
                      addLog(`💰 Inventario lleno: vendidos automáticamente ${soldDirectlyCount} minerales recuperados por $${extraEarningsFromMinerals}.`, '#10b981');
                    }
                  } else {
                    addLog(`🎯 DUNE WORM DESTROYED! Base bounty: $2,000.`, '#f59e0b');
                    if (addedToCargo.length > 0) {
                      addLog(`📦 Salvaged from its stomach: ${addedToCargo.slice(0, 3).join(', ')}${addedToCargo.length > 3 ? '...' : ''}`, '#fbbf24');
                    }
                    if (soldDirectlyCount > 0) {
                      addLog(`💰 Cargo full: auto-sold ${soldDirectlyCount} salvaged minerals for $${extraEarningsFromMinerals}.`, '#10b981');
                    }
                  }

                  wasEnemyScrapped = true;
                }
              }
            }
          }
        }

        if (wasEnemyScrapped) {
          continue;
        }

        // 2. DAÑO POR CONTACTO FÍSICO (El taladro normal ya no hace daño aquí)
        if (actualDist < collisionDist) {
          if (nowVal - enemy.lastHitTime > 1200) {
            enemy.lastHitTime = nowVal;
            const shieldReductions = [0, 0.10, 0.15, 0.25, 0.40, 0.50, 0.75];
            const multiplier = 1 - (shieldReductions[upgrades.shieldLevel] || 0);
            const droneDamage = Math.max(1, Math.round(10 * multiplier));
            pod.hp = Math.max(0, pod.hp - droneDamage);
            
            // Retroceso fuerte al jugador
            const pushAngle = Math.atan2(podCenterY - enemyCenterY, podCenterX - enemyCenterX);
            pod.vx = Math.cos(pushAngle) * 5;
            pod.vy = Math.sin(pushAngle) * 5 - 1.5;
            
            addLog(languageRef.current === 'es' ? `💥 ¡DAÑO GRAVE! Choque con dron hostil: -${droneDamage} casco!` : `💥 SEVERE DAMAGE! Drone laser impact: -${droneDamage} HULL HP!`, '#ef4444');
            addFloatingText(podCenterX, pod.y - 10, `-${droneDamage} HP`, '#ef4444');
            playExplosionSound();
          }
        }
      }
      }

      // 5.5 Actualizar y dibujar Proyectiles Enemigos
      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const proj = enemyProjectiles[i];
        proj.life--;
        proj.x += proj.vx;
        proj.y += proj.vy;
        
        if (proj.life <= 0) {
           enemyProjectiles.splice(i, 1);
           continue;
        }
        
        // Eliminado la colisión con bloques para que los láseres puedan atravesar el terreno y no desaparezcan
        
        // Colisión con el jugador (pod)
        const hitBoxShrink = 8;
        if (
           proj.x > pod.x + hitBoxShrink &&
           proj.x < pod.x + pod.width - hitBoxShrink &&
           proj.y > pod.y + hitBoxShrink &&
           proj.y < pod.y + pod.height - hitBoxShrink
        ) {
            const shieldReductions = [0, 0.10, 0.15, 0.25, 0.40, 0.50, 0.75];
            const multiplier = 1 - (shieldReductions[upgrades.shieldLevel] || 0);
            const droneDamage = Math.max(1, Math.round(8 * multiplier));
            pod.hp = Math.max(0, pod.hp - droneDamage);
            
            // Empujar ligeramente al jugador
            pod.vx += proj.vx * 0.5;
            pod.vy += proj.vy * 0.5 - 0.5;
            
            addLog(languageRef.current === 'es' ? `💥 ¡Impacto de láser! -${droneDamage} casco` : `💥 Laser impact! -${droneDamage} hull`, '#ef4444');
            addFloatingText(proj.x, proj.y - 5, `-${droneDamage} HP`, '#ef4444');
            playExplosionSound(); // Usamos el sonido de explosión
            
            for(let p=0; p<5; p++) {
                particles.push({
                    x: proj.x, y: proj.y,
                    vx: (Math.random()-0.5)*6, vy: (Math.random()-0.5)*6,
                    life: 20, maxLife: 20, size: 3, color: '#ef4444'
                });
            }
            
            enemyProjectiles.splice(i, 1);
            continue;
        }
      }
      } // End if (!isPausedRef.current)

      // 6. Actualizar seguimiento de la cámara
      if (!(window as any).podTelemetry) {
        (window as any).podTelemetry = {};
      }
      (window as any).podTelemetry.fuel = pod.fuel;
      (window as any).podTelemetry.maxFuel = pod.maxFuel;
      (window as any).podTelemetry.hp = pod.hp;
      (window as any).podTelemetry.maxHp = pod.maxHp;
      (window as any).podTelemetry.cargoCount = pod.cargo ? pod.cargo.length : 0;
      (window as any).podTelemetry.maxCargo = pod.maxCargo;
      (window as any).podTelemetry.money = pod.money;
      (window as any).podTelemetry.depth = currentDepthMeters;
      (window as any).podTelemetry.gender = (pod as any).gender || 'male';
      (window as any).podTelemetry.language = languageRef.current || 'es';

      camera.x = pod.x - screenW / 2 + pod.width / 2;
      camera.y = pod.y - screenH / 2 + pod.height / 2;

      // Contener la cámara para no ver más allá de los bordes del mundo vacío
      camera.x = Math.max(0, Math.min(camera.x, WORLD_COLS * BLOCK_SIZE - screenW));
      camera.y = Math.max(-5000, Math.min(camera.y, WORLD_ROWS * BLOCK_SIZE - screenH));

      // Advance in-game time (6 minutes per real-world second (at 60 FPS = 0.1 min/frame))
      if (!isTitleScreenRef.current) {
        timeInMinutes += 0.1;
        if (timeInMinutes >= 24 * 60) {
          timeInMinutes -= 24 * 60;
          gameStats.daysSurvived += 1;
        }
        
        // Earthquake mechanic
        if (pod.y < 5 * BLOCK_SIZE && gameStats.maxDepthReachedMeters <= -1000) {
           let daysSince = gameStats.daysSurvived - gameStats.lastEarthquakeDay;
           if (daysSince >= 20 && gameStats.lastEarthquakeRollDay !== gameStats.daysSurvived) {
              gameStats.lastEarthquakeRollDay = gameStats.daysSurvived;
              let chance = 0.40 + (daysSince - 20) * 0.10;
              if (Math.random() < chance) {
                 triggerEarthquake();
                 gameStats.lastEarthquakeDay = gameStats.daysSurvived;
              }
           }
        }
      }

      
      // 7. Dibujar Todo (Render)
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // Fondo Base (Se oscurece un poco por la noche para coincidir con el aura mística)

      const hour = (timeInMinutes / 60) % 24;
      let baseColor = '#87CEEB'; // Sky blue
      if (hour >= 20 || hour < 5) {
        baseColor = '#0b1d3d'; // Deep night bluish
      } else if (hour >= 18 && hour < 20) {
        const ratio = (hour - 18) / 2;
        baseColor = blendColor('#87CEEB', '#0b1d3d', ratio);
      } else if (hour >= 5 && hour < 7) {
        const ratio = (hour - 5) / 2;
        baseColor = blendColor('#0b1d3d', '#87CEEB', ratio);
      }
      ctx.fillStyle = baseColor; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      
      ctx.save();
      // Pixel snapping: redondeamos las coordenadas de la traslación de la cámara para no renderizar sub-píxeles
      ctx.scale(dpr, dpr);
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
      ctx.imageSmoothingEnabled = false;


      // Fondo del cielo (visible únicamente sobre la capa 5)
      if (camera.y < 5 * BLOCK_SIZE) {
        const skyHeight = Math.max(0, 5 * BLOCK_SIZE - camera.y);
        
        let topColor = '#1a82f7'; // Standard day blue
        let bottomColor = '#e0f2fe'; // Horizon
        
        if (hour >= 5 && hour < 7) {
          // Dawn (5:00 to 7:00)
          const ratio = (hour - 5) / 2;
          topColor = blendColor('#0b1d3d', '#1a82f7', ratio);
          bottomColor = blendColor('#16335a', '#e0f2fe', ratio);
        } else if (hour >= 7 && hour < 17) {
          // Day (7:00 to 17:00)
          topColor = '#1a82f7';
          bottomColor = '#e0f2fe';
        } else if (hour >= 17 && hour < 19.5) {
          // Late Sunset / Dusk (17:00 to 19:30)
          const ratio = (hour - 17) / 2.5;
          topColor = blendColor('#1a82f7', '#fd5e53', ratio);
          bottomColor = blendColor('#e0f2fe', '#ffb76b', ratio);
        } else if (hour >= 19.5 && hour < 21.5) {
          // Twilight (19:30 to 21:30)
          const ratio = (hour - 19.5) / 2;
          topColor = blendColor('#fd5e53', '#0b1d3d', ratio);
          bottomColor = blendColor('#ffb76b', '#16335a', ratio);
        } else {
          // Night (21:30 to 5:00)
          topColor = '#0b1d3d';
          bottomColor = '#16335a';
        }

        const skyGradient = ctx.createLinearGradient(0, camera.y, 0, 5 * BLOCK_SIZE);
        skyGradient.addColorStop(0, topColor);
        skyGradient.addColorStop(1, bottomColor);
        
        ctx.fillStyle = skyGradient;
        ctx.fillRect(camera.x, camera.y, screenW, skyHeight);

        // --- DRAW TWINKLING STARS ---
        let starsAlpha = 0;
        if (hour >= 19.5 || hour < 6) {
          if (hour >= 19.5 && hour < 21) {
            starsAlpha = (hour - 19.5) / 1.5; // Fades in during twilight
          } else if (hour >= 5 && hour < 6) {
            starsAlpha = 1 - (hour - 5);      // Fades out during dawn
          } else {
            starsAlpha = 1.0;
          }
        }
        
        if (starsAlpha > 0) {
          ctx.save();
          stars.forEach(star => {
            // Cull stars outside camera view for performance
            if (star.x >= camera.x - 20 && star.x <= camera.x + screenW + 20 && star.y >= camera.y - 20 && star.y <= 5 * BLOCK_SIZE) {
              const twinkle = Math.abs(Math.sin((Date.now() / 350) + star.alphaOffset));
              ctx.fillStyle = `rgba(255, 255, 255, ${starsAlpha * (0.2 + twinkle * 0.8)})`;
              ctx.beginPath();
              ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
              ctx.fill();
            }
          });
          ctx.restore();
        }

        // --- CELESTIAL BODIES DELETED ---

        // --- HELPER FUNC FOR CLOUDS ---
        const drawClouds = (layerFilter: 'front'|'back') => {
          const hasCloudImage = useCustomAssetsRef.current && cloudsImg.getAttribute('data-loaded') === 'true';
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          if (hour >= 19.5 || hour < 5) {
             ctx.globalAlpha = 0.4; // Night time clouds
          } else if (hour >= 17 && hour < 19.5) {
             const ratio = (hour - 17) / 2.5; // Dusk
             ctx.globalAlpha = blendColorAlpha(0.9, 0.4, ratio);
          } else if (hour >= 5 && hour < 7) {
             const ratio = (hour - 5) / 2; // Dawn
             ctx.globalAlpha = blendColorAlpha(0.4, 0.9, ratio);
          } else {
             ctx.globalAlpha = 0.9; // Day time clouds
          }
          
          const timeOffset = Date.now() % 100000000;

          CLOUD_INSTANCES.filter(c => c.layer === layerFilter).forEach((cloud) => {
             const windOffset = (timeOffset / 35) * cloud.wind;
             const absoluteX = cloud.x + camera.x * cloud.parallax + windOffset;
             
             let baseDrawX = absoluteX % SKY_REPEAT_WIDTH;
             if (baseDrawX < 0) baseDrawX += SKY_REPEAT_WIDTH;
             
             let startK = Math.floor((camera.x - baseDrawX) / SKY_REPEAT_WIDTH);
             let currentX = baseDrawX + startK * SKY_REPEAT_WIDTH;
             
             const targetH = 350 * cloud.scale;
             const targetW = 200 * cloud.scale;
             const targetY = 5 * BLOCK_SIZE - targetH + cloud.y;
             
             while (currentX < camera.x + screenW) {
               if (currentX + targetW > camera.x) { // only draw if visible
                 if (hasCloudImage) {
                   const imgBaseW = cloudsImg.naturalWidth || cloudsImg.width || 1;
                   const imgBaseH = cloudsImg.naturalHeight || cloudsImg.height || 1;
                   const CELL_W = Math.floor(imgBaseW / 3);
                   const CELL_H = Math.floor(imgBaseH / 3);
                   const sx = cloud.col * CELL_W;
                   const sy = cloud.row * CELL_H;
                   ctx.drawImage(cloudsImg, sx, sy, CELL_W, CELL_H, currentX, targetY - 40, targetW * 1.5, targetH);
                 } else {
                   // Draw super beautiful flat-minimal cloud as procedural vector design
                   ctx.fillStyle = cloud.layer === 'front' ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.18)';
                   ctx.beginPath();
                   const rad = targetH * 0.15;
                   const cx = currentX + targetW * 0.5;
                   const cy = targetY + targetH * 0.45;
                   ctx.arc(cx - rad * 1.2, cy, rad * 0.8, 0, Math.PI * 2);
                   ctx.arc(cx + rad * 1.2, cy, rad * 0.8, 0, Math.PI * 2);
                   ctx.arc(cx, cy - rad * 0.3, rad * 1.2, 0, Math.PI * 2);
                   ctx.fill();
                 }
               }
               currentX += SKY_REPEAT_WIDTH;
             }
          });
          
          ctx.restore();
        };

        // --- DRAW BACK CLOUDS ---
        drawClouds('back');

        // --- DRAW PARALLAX MOUNTAINS (Minimalist Vector Digital Drawing Style) ---
        const drawMountains = () => {
          ctx.save();
          // Define 3 mountain layers: [depth, getH, colors]
          const layers = [
            {
              depth: 0.08, // Furthest layer
              getH: (x: number) => 170 + Math.sin(x * 0.001) * 75 + Math.cos(x * 0.0022 * 1.5) * 35 + Math.sin(x * 0.0004) * 45,
              colors: {
                dawn: ['#323769', '#4d4680'],
                day: ['#4ea8ff', '#85ccff'],
                sunset: ['#85376c', '#ac4274'],
                twilight: ['#2b1e52', '#412666'],
                night: ['#0f1936', '#1a274c']
              }
            },
            {
              depth: 0.22, // Middle layer
              getH: (x: number) => 110 + Math.cos(x * 0.002) * 55 + Math.sin(x * 0.004 * 1.2) * 28 + Math.cos(x * 0.00085) * 22,
              colors: {
                dawn: ['#3f3d7a', '#6a518f'],
                day: ['#2885fc', '#52a3ff'],
                sunset: ['#612c66', '#873e7c'],
                twilight: ['#1c1440', '#2d1b4f'],
                night: ['#080c21', '#0e1633']
              }
            },
            {
              depth: 0.42, // Closest mountain layer
              getH: (x: number) => 65 + Math.sin(x * 0.0035) * 35 + Math.cos(x * 0.008) * 18 + Math.sin(x * 0.0012) * 12,
              colors: {
                dawn: ['#554780', '#835791'],
                day: ['#1564cf', '#3083f2'],
                sunset: ['#402157', '#63316e'],
                twilight: ['#100a29', '#1a0d3b'],
                night: ['#030412', '#070a21']
              }
            }
          ];

          layers.forEach((layer) => {
            let cTop1 = '';
            let cBot1 = '';
            
            if (hour >= 5 && hour < 7) {
              const r = (hour - 5) / 2;
              cTop1 = blendColor(layer.colors.night[0], layer.colors.dawn[0], r);
              cBot1 = blendColor(layer.colors.night[1], layer.colors.dawn[1], r);
            } else if (hour >= 7 && hour < 17) {
              cTop1 = layer.colors.day[0];
              cBot1 = layer.colors.day[1];
            } else if (hour >= 17 && hour < 19.5) {
              const r = (hour - 17) / 2.5;
              cTop1 = blendColor(layer.colors.day[0], layer.colors.sunset[0], r);
              cBot1 = blendColor(layer.colors.day[1], layer.colors.sunset[1], r);
            } else if (hour >= 19.5 && hour < 21.5) {
              const r = (hour - 19.5) / 2;
              cTop1 = blendColor(layer.colors.sunset[0], layer.colors.twilight[0], r);
              cBot1 = blendColor(layer.colors.sunset[1], layer.colors.twilight[1], r);
            } else {
              let r = 0;
              if (hour >= 21.5) {
                r = Math.min(1, (hour - 21.5) / 3.5);
              }
              cTop1 = blendColor(layer.colors.twilight[0], layer.colors.night[0], r);
              cBot1 = blendColor(layer.colors.twilight[1], layer.colors.night[1], r);
            }

            ctx.beginPath();
            const step = 8;
            const startX = camera.x;
            const endX = camera.x + screenW;

            const firstWorldX = startX;
            const firstRelX = firstWorldX * layer.depth;
            const firstH = layer.getH(firstWorldX - firstRelX);
            const firstY = 5 * BLOCK_SIZE - firstH;

            ctx.moveTo(startX, 5 * BLOCK_SIZE);
            ctx.lineTo(startX, firstY);

            for (let screenX = startX + step; screenX <= endX; screenX += step) {
              const relX = screenX * layer.depth;
              const h = layer.getH(screenX - relX);
              const drawY = 5 * BLOCK_SIZE - h;
              ctx.lineTo(screenX, drawY);
            }

            const lastRelX = endX * layer.depth;
            const lastH = layer.getH(endX - lastRelX);
            const lastY = 5 * BLOCK_SIZE - lastH;
            ctx.lineTo(endX, lastY);
            ctx.lineTo(endX, 5 * BLOCK_SIZE);
            ctx.closePath();

            const mountainGrad = ctx.createLinearGradient(0, 5 * BLOCK_SIZE - 250, 0, 5 * BLOCK_SIZE);
            mountainGrad.addColorStop(0, cTop1);
            mountainGrad.addColorStop(1, cBot1);
            ctx.fillStyle = mountainGrad;
            ctx.fill();
          });

          ctx.restore();
        };

        drawMountains();

        // --- DRAW FRONT CLOUDS ---
        drawClouds('front');

        // --- HELPER FUNC FOR GENERIC PARALLAX LAYERS ---
        const drawPlantsParallax = (img: HTMLImageElement, parallaxDepth: number) => {
          const hasPlantsImg = useCustomAssetsRef.current && img.getAttribute('data-loaded') === 'true';
          ctx.save();
          
          if (hour >= 19.5 || hour < 5) {
             ctx.globalAlpha = 0.3;
          } else if (hour >= 17 && hour < 19.5) {
             ctx.globalAlpha = blendColorAlpha(1.0, 0.3, (hour - 17) / 2.5);
          } else if (hour >= 5 && hour < 7) {
             ctx.globalAlpha = blendColorAlpha(0.3, 1.0, (hour - 5) / 2);
          } else {
             ctx.globalAlpha = 1.0;
          }
          
          const imgBaseW = img.naturalWidth || img.width || 1;
          const imgBaseH = img.naturalHeight || img.height || 1;
          
          const cols = 6;
          const rows = 3;
          const cellW = imgBaseW / cols;
          const cellH = imgBaseH / rows;
          
          // Pod height is 55, set cactus height to max 55
          const targetH = 55;
          const scaleFactor = targetH / cellH;
          const targetW = cellW * scaleFactor;
          
          // Align to surface (5 * BLOCK_SIZE)
          const targetY = 5 * BLOCK_SIZE - targetH + 5;
          
          const parallaxCameraX = camera.x * parallaxDepth;
          const spacing = targetW * 1.5;
          
          const startK = Math.floor((parallaxCameraX - targetW) / spacing) - 1;
          const endK = Math.ceil((parallaxCameraX + screenW) / spacing) + 1;
          
          ctx.imageSmoothingEnabled = false; // Keep pixel art sharp
          
          for (let k = startK; k <= endK; k++) {
              const worldX = k * spacing + camera.x * (1 - parallaxDepth);
              
              const pseudoRandom = Math.abs(Math.sin((k + 10) * 123.45));
              if (pseudoRandom < 0.6) { // Draw plant 60% of the time for some gaps
                  if (hasPlantsImg) {
                      const cellIndex = Math.floor(Math.abs(Math.cos(k * 321.12)) * (cols * rows)) % (cols * rows);
                      const c = cellIndex % cols;
                      const r = Math.floor(cellIndex / cols);
                      ctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, worldX, targetY, targetW, targetH);
                  } else {
                      // Draw minimalist vector cactus/plant
                      ctx.fillStyle = '#10b981';
                      ctx.lineWidth = 1.5;
                      ctx.strokeStyle = '#065f46';
                      
                      // Main stalk
                      ctx.beginPath();
                      ctx.roundRect(worldX + targetW * 0.4, targetY + 12, targetW * 0.2, targetH - 12, 3);
                      ctx.fill();
                      ctx.stroke();
                      
                      // Small arms
                      ctx.beginPath();
                      ctx.roundRect(worldX + targetW * 0.2, targetY + 22, targetW * 0.2, 3, 1);
                      ctx.fill();
                      ctx.stroke();
                      
                      ctx.beginPath();
                      ctx.roundRect(worldX + targetW * 0.6, targetY + 30, targetW * 0.2, 3, 1);
                      ctx.fill();
                      ctx.stroke();
                  }
              }
          }
          ctx.restore();
        };

        // --- DRAW PLANTS (Foreground Parallax) ---
        // 40% closer implies moving from 0.75 -> ~0.85
        drawPlantsParallax(plantsImg, 0.85);
      }

      // Cálculo del viewport para dibujar eficientemente (Solo pintar lo que se ve)
      const startCol = Math.max(0, Math.floor(camera.x / BLOCK_SIZE));
      const endCol = Math.min(WORLD_COLS, Math.ceil((camera.x + screenW) / BLOCK_SIZE));
      const startRow = Math.max(0, Math.floor(camera.y / BLOCK_SIZE));
      const endRow = Math.min(WORLD_ROWS, Math.ceil((camera.y + screenH) / BLOCK_SIZE));

      // Draw background colors for each underground zone
      UNDERGROUND_ZONES.forEach((zone) => {
        const zoneTop = zone.startRow * BLOCK_SIZE;
        const zoneBottom = zone.endRow * BLOCK_SIZE;
        if (zoneBottom > camera.y && zoneTop < camera.y + screenH) {
          ctx.fillStyle = zone.bgColor;
          ctx.fillRect(
            0,
            zoneTop,
            WORLD_COLS * BLOCK_SIZE,
            zoneBottom - zoneTop
          );
        }
      });

      // Dibujar Refinería
      if (useCustomAssetsRef.current && estructurasImg.getAttribute('data-loaded') === 'true') {
        ctx.drawImage(estructurasImg, 500, 0, 500, 200, REFINERY_X, REFINERY_Y, REFINERY_W, REFINERY_H);
      } else {
        ctx.fillStyle = '#292524'; // Industrial dark stone
        ctx.fillRect(REFINERY_X, REFINERY_Y, REFINERY_W, REFINERY_H);
        ctx.fillStyle = '#f59e0b'; // Letrero ámbar de lava
        ctx.fillRect(REFINERY_X + 2, REFINERY_Y + REFINERY_H - 12, REFINERY_W - 4, 8); // Base pipe lava stream
        ctx.fillStyle = '#451a03'; // Letrero oscuro
        ctx.fillRect(REFINERY_X + 20, REFINERY_Y + 10, REFINERY_W - 40, 26);
        ctx.fillStyle = '#f59e0b'; // Ámbar brillante
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(languageRef.current === 'es' ? 'REFINERÍA DE MINERAL' : 'ORE REFINERY', REFINERY_X + REFINERY_W/2, REFINERY_Y + 26);
      }

      // Dibujar Gasolinera / Grifo
      if (useCustomAssetsRef.current && estructurasImg.getAttribute('data-loaded') === 'true') {
        ctx.drawImage(estructurasImg, 0, 0, 500, 200, GAS_STATION_X, GAS_STATION_Y, GAS_STATION_W, GAS_STATION_H);
      } else {
        ctx.fillStyle = '#1c1917'; // Dark charcoal metallic
        ctx.fillRect(GAS_STATION_X, GAS_STATION_Y, GAS_STATION_W, GAS_STATION_H);
        ctx.fillStyle = '#ef4444'; // Tubos/detalles rojos fuego
        ctx.fillRect(GAS_STATION_X + 2, GAS_STATION_Y + GAS_STATION_H - 12, GAS_STATION_W - 4, 8);
        ctx.fillStyle = '#7f1d1d'; // Letrero oscuro
        ctx.fillRect(GAS_STATION_X + 20, GAS_STATION_Y + 10, GAS_STATION_W - 40, 26);
        ctx.fillStyle = '#f87171'; // Rojo brillante
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(languageRef.current === 'es' ? 'ESTACIÓN COMBUSTIBLE' : 'FUEL STATION', GAS_STATION_X + GAS_STATION_W/2, GAS_STATION_Y + 26);
      }

      // Dibujar Tienda de Mejoras
      if (useCustomAssetsRef.current && estructurasImg.getAttribute('data-loaded') === 'true') {
        ctx.drawImage(estructurasImg, 0, 200, 500, 200, STORE_X, STORE_Y, STORE_W, STORE_H);
      } else {
        ctx.fillStyle = '#1e1b4b'; // Deep stellar cosmic indigo
        ctx.fillRect(STORE_X, STORE_Y, STORE_W, STORE_H);
        ctx.fillStyle = '#a855f7'; // Detalle morado neón
        ctx.fillRect(STORE_X + 2, STORE_Y + STORE_H - 12, STORE_W - 4, 8);
        ctx.fillStyle = '#3b0764'; // Letrero oscuro
        ctx.fillRect(STORE_X + 20, STORE_Y + 10, STORE_W - 40, 26);
        ctx.fillStyle = '#c084fc'; // Violeta brillante
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(languageRef.current === 'es' ? 'TIENDA DE MEJORAS' : 'UPGRADE SHOP', STORE_X + STORE_W/2, STORE_Y + 26);
      }

      // Dibujar Centro de Investigación
      if (useCustomAssetsRef.current && estructurasImg.getAttribute('data-loaded') === 'true') {
        ctx.drawImage(estructurasImg, 500, 200, 500, 200, RESEARCH_X, RESEARCH_Y, RESEARCH_W, RESEARCH_H);
      } else {
        ctx.fillStyle = '#022c22'; // Toxic/emerald biotech green
        ctx.fillRect(RESEARCH_X, RESEARCH_Y, RESEARCH_W, RESEARCH_H);
        ctx.fillStyle = '#10b981'; // Detalle verde cibernético
        ctx.fillRect(RESEARCH_X + 2, RESEARCH_Y + RESEARCH_H - 12, RESEARCH_W - 4, 8);
        ctx.fillStyle = '#064e3b'; // Letrero oscuro
        ctx.fillRect(RESEARCH_X + 20, RESEARCH_Y + 10, RESEARCH_W - 40, 26);
        ctx.fillStyle = '#34d399'; // Verde brillante
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(languageRef.current === 'es' ? 'CENTRO INVESTIGACIÓN' : 'RESEARCH CTR', RESEARCH_X + RESEARCH_W/2, RESEARCH_Y + 26);
      }

      // Dibujar Estacion de Guardado Voladora
      ctx.fillStyle = '#0f172a'; // Slate dark background
      ctx.fillRect(SAVE_STATION_X, SAVE_STATION_Y, SAVE_STATION_W, SAVE_STATION_H);
      ctx.fillStyle = '#1e293b'; // Slate inner
      ctx.fillRect(SAVE_STATION_X + 4, SAVE_STATION_Y + 4, SAVE_STATION_W - 8, SAVE_STATION_H - 8);
      // Floating ring / base
      ctx.fillStyle = '#38bdf8'; // Light sky blue ring
      ctx.fillRect(SAVE_STATION_X - 10, SAVE_STATION_Y + SAVE_STATION_H - 10, SAVE_STATION_W + 20, 10);
      // Letrero oscuro
      ctx.fillStyle = '#020617';
      ctx.fillRect(SAVE_STATION_X + 10, SAVE_STATION_Y + 10, SAVE_STATION_W - 20, 26);
      ctx.fillStyle = '#38bdf8'; // Cielo animado
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(languageRef.current === 'es' ? 'GUARDAR' : 'SAVE', SAVE_STATION_X + SAVE_STATION_W/2, SAVE_STATION_Y + 26);

      // Dibujar la cuadrícula
      for (let y = startRow; y < endRow; y++) {
        for (let x = startCol; x < endCol; x++) {
          const type = grid[y][x];
          if (type > 0) {
            const isStructureBase = isBlockUnderStructure(x, y);
            const isBase = isStructureBase || type === 16;
            
            if (isBase) {
              if (y < 5) {
                continue; // No dibujar bloques bajo estructuras flotantes, se dibuja su propio modelo
              }

              const hasAtlas = useCustomAssetsRef.current && atlasImg.getAttribute('data-loaded') === 'true';

              if (isStructureBase && hasAtlas) {
                const cellW = atlasImg.width / 7;
                const cellH = atlasImg.height / 2;
                const index = 13; // DIRT is index 13
                const sx = (index % 7) * cellW;
                const sy = Math.floor(index / 7) * cellH;
                ctx.drawImage(atlasImg, sx, sy, cellW, cellH, x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
              } else {
                // Dibujar bloque de cimiento de acero indestructible / Bedrock
                ctx.fillStyle = type === 16 ? '#1e293b' : '#475569'; // Bedrock es más oscuro
                ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                
                // Marco exterior de acero
                ctx.strokeStyle = type === 16 ? '#334155' : '#94a3b8';
                ctx.lineWidth = 2.5;
                ctx.strokeRect(x * BLOCK_SIZE + 2, y * BLOCK_SIZE + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);
                
                // Placa central de soporte
                ctx.fillStyle = type === 16 ? '#0f172a' : '#334155';
                ctx.fillRect(x * BLOCK_SIZE + 6, y * BLOCK_SIZE + 6, BLOCK_SIZE - 12, BLOCK_SIZE - 12);
                
                // Remaches/tornillos industriales en los 4 esquinas de la placa central
                ctx.fillStyle = type === 16 ? '#475569' : '#cbd5e1';
                ctx.fillRect(x * BLOCK_SIZE + 6, y * BLOCK_SIZE + 6, 4, 4);
                ctx.fillRect(x * BLOCK_SIZE + BLOCK_SIZE - 10, y * BLOCK_SIZE + 6, 4, 4);
                ctx.fillRect(x * BLOCK_SIZE + 6, y * BLOCK_SIZE + BLOCK_SIZE - 10, 4, 4);
                ctx.fillRect(x * BLOCK_SIZE + BLOCK_SIZE - 10, y * BLOCK_SIZE + BLOCK_SIZE - 10, 4, 4);

                // Remache central brillante para denotar indestructibilidad
                ctx.fillStyle = type === 16 ? '#ef4444' : '#38bdf8'; // Toque bed-rock rojo o destructible celeste
                ctx.beginPath();
                ctx.arc(x * BLOCK_SIZE + BLOCK_SIZE / 2, y * BLOCK_SIZE + BLOCK_SIZE / 2, 3, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (type === 1 || type === 14) {
              // Tierra pura o Geoda (se ven idénticos)
              const hasAtlas = useCustomAssetsRef.current && atlasImg.getAttribute('data-loaded') === 'true';
              const z = getZoneByRow(y);
              
              if (hasAtlas) {
                const cellW = atlasImg.width / 7;
                const cellH = atlasImg.height / 2;
                const index = 13; // DIRT is index 13
                const sx = (index % 7) * cellW;
                const sy = Math.floor(index / 7) * cellH;
                
                // No need for cropping if the new grid is seamless
                ctx.drawImage(atlasImg, sx, sy, cellW, cellH, x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
              } else {
                const zone = getZoneByRow(y);
                const earthColor = zone.earthColor;
                ctx.fillStyle = earthColor; // Tierra sólida de la zona
                ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
              }
            } else {
              const hasAtlas = useCustomAssetsRef.current && atlasImg.getAttribute('data-loaded') === 'true';
              const z = getZoneByRow(y);

              if (hasAtlas) {
                const cellW = atlasImg.width / 7;
                const cellH = atlasImg.height / 2;
                const index_dirt = 13;
                const sx_dirt = (index_dirt % 7) * cellW;
                const sy_dirt = Math.floor(index_dirt / 7) * cellH;
                
                // Background dirt for transparent minerals
                ctx.drawImage(atlasImg, sx_dirt, sy_dirt, cellW, cellH, x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);

                const MAP_INDEX: Record<number, number> = {
                  2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6,
                  9: 7, 10: 8, 11: 9, 12: 10, 15: 11, 13: 12
                };
                const index = MAP_INDEX[type] ?? 13;
                const sx = (index % 7) * cellW;
                const sy = Math.floor(index / 7) * cellH;
                
                const scale = 1.3;
                const size = BLOCK_SIZE * scale;
                const offset = (BLOCK_SIZE - size) / 2;
                ctx.drawImage(atlasImg, sx, sy, cellW, cellH, x * BLOCK_SIZE + offset, y * BLOCK_SIZE + offset, size, size);
              } else {
                // Fondo de mineral oscuro (adaptado elegantemente a la zona)
                const zone = getZoneByRow(y);
                ctx.fillStyle = zone.bgColor; 
                ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                
                // Color de la gema según tipo
                if (type >= 2 && type <= 15) {
                  ctx.fillStyle = MINERALS[type].gemColor;
                } else {
                  ctx.fillStyle = '#fff';
                }
                
                // Forma geométrica (gema)
                ctx.beginPath();
                ctx.moveTo(x * BLOCK_SIZE + BLOCK_SIZE/2, y * BLOCK_SIZE + 8);
                ctx.lineTo(x * BLOCK_SIZE + BLOCK_SIZE - 8, y * BLOCK_SIZE + BLOCK_SIZE/2);
                ctx.lineTo(x * BLOCK_SIZE + BLOCK_SIZE/2, y * BLOCK_SIZE + BLOCK_SIZE - 8);
                ctx.lineTo(x * BLOCK_SIZE + 8, y * BLOCK_SIZE + BLOCK_SIZE/2);
                ctx.fill();
              }

              // Sparkle / Glow / Shine effect for gems (Brillo/Destello personalizado para minerales)
              if (type >= 2 && type <= 15) {
                const minInfo = MINERALS[type];
                if (minInfo) {
                  const gemCenterX = x * BLOCK_SIZE + BLOCK_SIZE / 2;
                  const gemCenterY = y * BLOCK_SIZE + BLOCK_SIZE / 2;
                  const coreColor = minInfo.gemColor || '#ffffff';
                  
                  // Pulse parameter to create a breathing animation.
                  // We add (x * 7.7) and (y * 11.3) to randomize phase across different mineral blocks.
                  // Epic and legendary blink/breathe at a slightly faster pace for high frequency.
                  const speed = type >= 11 ? 0.003 : 0.0018;
                  const phase = (x * 12.3) + (y * 17.7);
                  const time = Date.now();
                  const pulse = Math.sin((time * speed) + phase);
                  const normPulse = (pulse + 1) / 2; // scale from 0 to 1

                  // Let's configure glow properties according to rarity
                  let glowIntensity = 0; // index of glow brightness
                  let glowColor = coreColor;
                  let hasStarGlint = false;
                  let rotatingStarPoints = 0;
                  let haloRadius = 0;
                  let detailsOption = '';

                  switch (type) {
                    case 2: // Carbonite-B (Common first mineral)
                      // No glow! Exactly as requested: "el primero no tiene que brillar"
                      glowIntensity = 0;
                      break;
                    case 3: // Industrial Ferrochrome (Common second)
                      // "el segundo si ligeramente"
                      glowIntensity = 0.15;
                      haloRadius = BLOCK_SIZE * 0.35;
                      glowColor = 'rgba(212, 212, 216, 0.4)'; // soft zinc/silver shine
                      break;
                    case 4: // Residual Silicon (Common third)
                      glowIntensity = 0.22;
                      haloRadius = BLOCK_SIZE * 0.4;
                      glowColor = 'rgba(52, 211, 153, 0.4)'; // emerald green shine
                      break;
                    case 5: // High-Purity Copper (Uncommon)
                      glowIntensity = 0.35;
                      haloRadius = BLOCK_SIZE * 0.45;
                      glowColor = 'rgba(249, 115, 22, 0.45)'; // orange copper
                      hasStarGlint = true;
                      break;
                    case 6: // Military-Grade Aluminum (Uncommon)
                      glowIntensity = 0.42;
                      haloRadius = BLOCK_SIZE * 0.45;
                      glowColor = 'rgba(148, 163, 184, 0.5)'; // steel silver
                      hasStarGlint = true;
                      break;
                    case 7: // Lithium-X Polymer (Uncommon)
                      glowIntensity = 0.5;
                      haloRadius = BLOCK_SIZE * 0.48;
                      glowColor = 'rgba(6, 182, 212, 0.55)'; // high-energy cyan
                      hasStarGlint = true;
                      break;
                    case 8: // Synthetic Obsidian (Rare)
                      glowIntensity = 0.65;
                      haloRadius = BLOCK_SIZE * 0.52;
                      glowColor = 'rgba(124, 58, 237, 0.6)'; // violet
                      hasStarGlint = true;
                      rotatingStarPoints = 4;
                      break;
                    case 9: // Purple Cobalt (Rare)
                      glowIntensity = 0.72;
                      haloRadius = BLOCK_SIZE * 0.55;
                      glowColor = 'rgba(147, 51, 234, 0.65)'; // vibrant purple
                      hasStarGlint = true;
                      rotatingStarPoints = 4;
                      detailsOption = 'energy-sparks';
                      break;
                    case 10: // Magnetic Bronze (Rare)
                      glowIntensity = 0.8;
                      haloRadius = BLOCK_SIZE * 0.55;
                      glowColor = 'rgba(202, 138, 4, 0.7)'; // magnetic gold
                      hasStarGlint = true;
                      rotatingStarPoints = 4;
                      detailsOption = 'magnetic-field';
                      break;
                    case 14: // Volatile Geode (Rare, dangerous)
                      glowIntensity = 0.85;
                      haloRadius = BLOCK_SIZE * 0.58;
                      glowColor = 'rgba(194, 65, 12, 0.75)'; // fire orange
                      hasStarGlint = true;
                      detailsOption = 'crackling-ember';
                      break;
                    case 11: // Datacore Crystal (Epic)
                      glowIntensity = 1.0;
                      haloRadius = BLOCK_SIZE * 0.62;
                      glowColor = 'rgba(217, 70, 239, 0.85)'; // cyber fuchsia
                      hasStarGlint = true;
                      rotatingStarPoints = 8;
                      detailsOption = 'cyber-box';
                      break;
                    case 12: // Glacial Titanium (Epic)
                      glowIntensity = 1.1;
                      haloRadius = BLOCK_SIZE * 0.65;
                      glowColor = 'rgba(125, 211, 252, 0.9)'; // sky blue glacial ice
                      hasStarGlint = true;
                      rotatingStarPoints = 8;
                      detailsOption = 'glacial-glaze';
                      break;
                    case 15: // Blue Cobalt (Legendary)
                      glowIntensity = 1.25;
                      haloRadius = BLOCK_SIZE * 0.75;
                      glowColor = 'rgba(37, 99, 235, 0.95)'; // vibrant blue matter
                      hasStarGlint = true;
                      rotatingStarPoints = 8;
                      detailsOption = 'spatial-ripple';
                      break;
                    case 13: // Earth's Soul (Legendary, absolute rarest!)
                      // "el más raro si debe ser el más llamativo"
                      glowIntensity = 1.5;
                      haloRadius = BLOCK_SIZE * 0.9;
                      glowColor = 'rgba(225, 29, 72, 1.0)'; // blazing crimson plasma
                      hasStarGlint = true;
                      rotatingStarPoints = 12; // super detailed star
                      detailsOption = 'solar-flare';
                      break;
                  }

                  if (glowIntensity > 0) {
                    ctx.save();

                    // 1. Draw glowing background aura block using radial gradients for incredible volumetric lighting
                    // The aura breathes in size and opacity with the pulse
                    const currentRadius = haloRadius * (0.85 + normPulse * 0.25);
                    const alphaMultiplier = 0.4 + normPulse * 0.6; // varies between 40% and 100% of intensity
                    
                    const grad = ctx.createRadialGradient(
                      gemCenterX, gemCenterY, 2,
                      gemCenterX, gemCenterY, currentRadius
                    );
                    grad.addColorStop(0, glowColor);
                    grad.addColorStop(0.35, glowColor.replace(/[\d\.]+\)$/, `${glowIntensity * alphaMultiplier * 0.45})`));
                    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(gemCenterX, gemCenterY, currentRadius, 0, Math.PI * 2);
                    ctx.fill();

                    // Optional Special Visual Overlays per type to maximize the "llamativo" factor of rarer minerals:
                    if (detailsOption === 'magnetic-field') {
                      ctx.strokeStyle = `rgba(234, 179, 8, ${0.12 * normPulse})`;
                      ctx.lineWidth = 1;
                      ctx.beginPath();
                      ctx.ellipse(gemCenterX, gemCenterY, BLOCK_SIZE * 0.4, BLOCK_SIZE * 0.2, Math.PI / 6, 0, Math.PI * 2);
                      ctx.stroke();
                      ctx.beginPath();
                      ctx.ellipse(gemCenterX, gemCenterY, BLOCK_SIZE * 0.5, BLOCK_SIZE * 0.25, -Math.PI / 6, 0, Math.PI * 2);
                      ctx.stroke();
                    } 
                    else if (detailsOption === 'crackling-ember') {
                      const numEmbers = 3;
                      ctx.fillStyle = `rgba(251, 146, 60, ${0.4 + normPulse * 0.5})`;
                      for (let j = 0; j < numEmbers; j++) {
                        const angle = ((time * 0.001) + (j * Math.PI * 2 / numEmbers)) % (Math.PI * 2);
                        const dist = 6 + normPulse * 16;
                        const px = gemCenterX + Math.cos(angle) * dist;
                        const py = gemCenterY + Math.sin(angle) * dist;
                        ctx.fillRect(px - 1, py - 1, 2, 2);
                      }
                    }
                    else if (detailsOption === 'cyber-box') {
                      ctx.strokeStyle = `rgba(240, 75, 230, ${0.15 + normPulse * 0.25})`;
                      ctx.lineWidth = 1.2;
                      const boxSize = BLOCK_SIZE * (0.6 + normPulse * 0.12);
                      ctx.strokeRect(gemCenterX - boxSize / 2, gemCenterY - boxSize / 2, boxSize, boxSize);
                    }
                    else if (detailsOption === 'glacial-glaze') {
                      ctx.strokeStyle = `rgba(255, 255, 255, ${0.35 * normPulse})`;
                      ctx.lineWidth = 2;
                      ctx.beginPath();
                      const sweepOffset = -BLOCK_SIZE / 2 + normPulse * BLOCK_SIZE;
                      ctx.moveTo(gemCenterX - BLOCK_SIZE / 2 + 6, gemCenterY - BLOCK_SIZE / 2 + 6 + sweepOffset);
                      ctx.lineTo(gemCenterX + BLOCK_SIZE / 2 - 6, gemCenterY + BLOCK_SIZE / 2 - 6 + sweepOffset);
                      ctx.stroke();
                    }
                    else if (detailsOption === 'spatial-ripple') {
                      ctx.strokeStyle = `rgba(59, 130, 246, ${0.4 * (1 - normPulse)})`;
                      ctx.lineWidth = 1.5;
                      ctx.beginPath();
                      ctx.arc(gemCenterX, gemCenterY, 8 + normPulse * 22, 0, Math.PI * 2);
                      ctx.stroke();
                    }
                    else if (detailsOption === 'solar-flare') {
                      ctx.strokeStyle = `rgba(244, 63, 94, ${0.28 + normPulse * 0.3})`;
                      ctx.lineWidth = 2.5;
                      const numRays = 8;
                      const rayLen = 14 + normPulse * 12;
                      const rotationSpeed = time * 0.0006;
                      for (let r = 0; r < numRays; r++) {
                        const angle = (r * Math.PI * 2 / numRays) + rotationSpeed;
                        ctx.beginPath();
                        ctx.moveTo(gemCenterX + Math.cos(angle) * 8, gemCenterY + Math.sin(angle) * 8);
                        ctx.lineTo(gemCenterX + Math.cos(angle) * rayLen, gemCenterY + Math.sin(angle) * rayLen);
                        ctx.stroke();
                      }

                      const numOrbits = 3;
                      for (let p = 0; p < numOrbits; p++) {
                        const orbitAngle = (time * 0.002) + (p * Math.PI * 2 / numOrbits);
                        const px = gemCenterX + Math.cos(orbitAngle) * (14 + Math.sin(time * 0.003 + p) * 4);
                        const py = gemCenterY + Math.sin(orbitAngle) * (14 + Math.sin(time * 0.003 + p) * 4);
                        ctx.fillStyle = '#ffffff';
                        ctx.shadowBlur = 5;
                        ctx.shadowColor = '#e11d48';
                        ctx.beginPath();
                        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.shadowBlur = 0;
                      }
                    }

                    // 2. Beautiful animated star shine / sparkles (Brillo sobrepuesto)
                    if (hasStarGlint) {
                      const triggerThreshold = type >= 11 ? -0.9 : 0.2;
                      if (pulse > triggerThreshold) {
                        const glintAlpha = (pulse - triggerThreshold) / (1 - triggerThreshold);
                        ctx.save();
                        
                        ctx.shadowBlur = 4 + glintAlpha * 8;
                        ctx.shadowColor = coreColor;

                        let flareSize = 2.5 + glintAlpha * (type >= 11 ? 5 : type >= 8 ? 4 : 3);
                        if (detailsOption === 'solar-flare') flareSize += 3;
                        
                        const rotationAngle = (rotatingStarPoints > 0) ? (time * 0.0008) + (x * 3) : 0;
                        ctx.translate(gemCenterX, gemCenterY);
                        ctx.rotate(rotationAngle);

                        ctx.strokeStyle = `rgba(255, 255, 255, ${glintAlpha * (type >= 11 ? 1.0 : 0.85)})`;
                        ctx.lineWidth = type >= 11 ? 1.8 : 1.2;

                        ctx.beginPath();
                        ctx.moveTo(0, -flareSize);
                        ctx.lineTo(0, flareSize);
                        ctx.moveTo(-flareSize, 0);
                        ctx.lineTo(flareSize, 0);
                        ctx.stroke();

                        if (rotatingStarPoints >= 8 || type >= 8) {
                          const diagSize = flareSize * 0.7;
                          ctx.strokeStyle = `rgba(255, 255, 255, ${glintAlpha * (type >= 11 ? 0.8 : 0.6)})`;
                          ctx.beginPath();
                          ctx.moveTo(-diagSize, -diagSize);
                          ctx.lineTo(diagSize, diagSize);
                          ctx.moveTo(-diagSize, diagSize);
                          ctx.lineTo(diagSize, -diagSize);
                          ctx.stroke();
                        }

                        if (rotatingStarPoints >= 12) {
                          ctx.save();
                          ctx.rotate(Math.PI / 6);
                          const semiDiagSize = flareSize * 0.55;
                          ctx.beginPath();
                          ctx.moveTo(0, -semiDiagSize);
                          ctx.lineTo(0, semiDiagSize);
                          ctx.moveTo(-semiDiagSize, 0);
                          ctx.lineTo(semiDiagSize, 0);
                          ctx.stroke();
                          ctx.restore();

                          ctx.save();
                          ctx.rotate(Math.PI / 3);
                          ctx.beginPath();
                          ctx.moveTo(0, -semiDiagSize);
                          ctx.lineTo(0, semiDiagSize);
                          ctx.moveTo(-semiDiagSize, 0);
                          ctx.lineTo(semiDiagSize, 0);
                          ctx.stroke();
                          ctx.restore();
                        }

                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(0, 0, type >= 11 ? 2.5 : 1.5, 0, Math.PI * 2);
                        ctx.fill();

                        ctx.restore();
                      }
                    }

                    ctx.restore();
                  }
                }
              }
            }

            // Retícula (tenue por defecto o configurada en gimnasio)
            const atlasSettings = gymOffsetsRef.current.atlasSettings;
            if (atlasSettings && atlasSettings.showGrid) {
              const hex = atlasSettings.gridColor || '#00ff00';
              const r = parseInt(hex.substring(1,3), 16) || 0;
              const g = parseInt(hex.substring(3,5), 16) || 255;
              const b = parseInt(hex.substring(5,7), 16) || 0;
              ctx.strokeStyle = `rgba(${r},${g},${b},${atlasSettings.gridOpacity || 0.5})`;
              ctx.lineWidth = atlasSettings.gridThickness || 1;
              ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
              ctx.lineWidth = 1;
            }
          }
        }
      }

      // Renderizar el progreso/focalización de minería
      if (miningTarget) {
        const p = miningProgress / MINING_TIME;
        ctx.fillStyle = `rgba(0, 0, 0, ${p * 0.6})`;
        ctx.fillRect(miningTarget.x * BLOCK_SIZE, miningTarget.y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(miningTarget.x * BLOCK_SIZE + 2, miningTarget.y * BLOCK_SIZE + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);
        ctx.lineWidth = 1;
      }

      if (pod.hp > 0) {
        // Dibujar propulsor (Llama)
        if (isThrusting) {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(pod.x + 8, pod.y + pod.height);
          ctx.lineTo(pod.x + pod.width - 8, pod.y + pod.height);
          ctx.lineTo(pod.x + pod.width / 2, pod.y + pod.height + 15 + Math.random() * 15);
          ctx.fill();
        }

        // Dibujar Jugador
        const playerCenterX = pod.x + pod.width / 2;
        const playerCenterY = pod.y + pod.height / 2;

        ctx.save();
        ctx.translate(playerCenterX, playerCenterY);

        let activeEnemyTarget = null;
        if (isDrillingInput) {
          for (const e of enemies) {
            const dx = (e.x + e.width / 2) - playerCenterX;
            const dy = (e.y + e.height / 2) - playerCenterY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < (pod.width + e.width) / 1.8) {
              activeEnemyTarget = e;
              break;
            }
          }
        }

        let isMining = (miningTarget && miningProgress > 0) || !!activeEnemyTarget;
        manageMiningSound(!!isMining);
        manageThrustSound(isThrusting || isSideThrusting, !isThrusting && isSideThrusting, isThrusting && isSideThrusting);
        manageFallSound(pod.vy > 1.0, pod.vy);
        
        let targetAngle = pod.facingRight ? 0 : Math.PI;
        let vibrationXBody = 0;
        let vibrationYBody = 0;

      if (isMining) {
        if (activeEnemyTarget) {
          const eCenterX = activeEnemyTarget.x + activeEnemyTarget.width / 2;
          const eCenterY = activeEnemyTarget.y + activeEnemyTarget.height / 2;
          targetAngle = Math.atan2(eCenterY - playerCenterY, eCenterX - playerCenterX);
          
          vibrationXBody = (Math.random() - 0.5) * 4;
          vibrationYBody = (Math.random() - 0.5) * 4;
        } else if (miningTarget) {
          const targetCenterX = miningTarget.x * BLOCK_SIZE + BLOCK_SIZE / 2;
          const targetCenterY = miningTarget.y * BLOCK_SIZE + BLOCK_SIZE / 2;
          targetAngle = Math.atan2(targetCenterY - playerCenterY, targetCenterX - playerCenterX);
          
          vibrationXBody = (Math.random() - 0.5) * 4;
          vibrationYBody = (Math.random() - 0.5) * 4;
        }
      }

      if (isAttacking) {
        targetAngle = Math.atan2(attackDirection.y, attackDirection.x);
        isMining = true;
      }

      const isAboveSurface = playerCenterY < 5 * BLOCK_SIZE;
      const showDrill = !isAboveSurface || isMining || isAttacking;

      if (showDrill) {
        // 1. Dibujar Taladro Animado (DETRAS del cuerpo)
        ctx.save();
        ctx.rotate(targetAngle);
        
        // Evitar que la base del taladro quede volteada en el eje Y
        if (Math.abs(targetAngle) > Math.PI / 2) {
           ctx.scale(1, -1); 
        }
        
        const drillColors = [
          ['#e2e8f0', '#94a3b8', '#475569', '#f59e0b'], // 1: Básico (Grises)
          ['#9ca3af', '#4b5563', '#1f2937', '#fbbf24'], // 2: Acero
          ['#60a5fa', '#1d4ed8', '#1e3a8a', '#93c5fd'], // 3: Titanio
          ['#fca5a5', '#dc2626', '#7f1d1d', '#f87171'], // 4: Láser
          ['#d8b4fe', '#9333ea', '#4c1d95', '#c084fc'], // 5: Plasma
          ['#5eead4', '#0d9488', '#134e4a', '#2dd4bf'], // 6: Cósmico
          ['#f472b6', '#db2777', '#831843', '#f472b6']  // 7: Cuántico (Rosa/Fucsia Neón)

        ];
        const levelIdx = Math.min(upgrades.drillLevel - 1, 6);
        const [cLight, cDark, cLine, cSpark] = drillColors[levelIdx];

        const vibrationDrill = isMining ? Math.random() * 2 : 0;
        const attackExtension = isAttacking ? Math.sin((attackTimer / ATTACK_DURATION) * Math.PI) * 115 : 0;
        const startX = 15 - vibrationDrill + attackExtension; // Oculto más adentro del cuerpo para que salga de él, con extensión de ataque de espacio
        
        // --- ACOPLE GIRATORIO DINÁMICO (Sigue la rotación de la broca) ---
        ctx.fillStyle = '#64748b'; // Hierro reforzado
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(startX + 4, 0, 8.5, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(startX + 1, -4.5, 4, 9);
        
        const realDrillLength = 72; // Increased by 30%

        let currentDrillImg = drillImg;
        if (upgrades.drillLevel >= 6) {
           currentDrillImg = drillImg6;
        } else if (upgrades.drillLevel === 5) {
           currentDrillImg = drillImg5;
        } else if (upgrades.drillLevel === 4) {
           currentDrillImg = drillImg4;
        } else if (upgrades.drillLevel === 3) {
           currentDrillImg = drillImg3;
        } else if (upgrades.drillLevel === 2) {
           currentDrillImg = drillImg2;
        }

        if (useCustomAssetsRef.current && currentDrillImg.complete && currentDrillImg.naturalWidth > 0) {
            const dWidth = 60; // Increased by 30%
            const dHeight = realDrillLength; 
            ctx.imageSmoothingEnabled = false;
            
            if (upgrades.drillLevel > 1) {
                ctx.shadowColor = cLight;
                ctx.shadowBlur = upgrades.drillLevel * 4;
            }
            
            ctx.save();
            ctx.translate(startX, 0);
            ctx.rotate(-Math.PI / 2);
            
            // Efecto de vibración leve en lugar de invertir la imagen
            if (isMining) {
               ctx.translate((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
            }
            
            ctx.drawImage(currentDrillImg, -dWidth / 2, 0, dWidth, dHeight);
            ctx.restore();
            
            ctx.shadowBlur = 0; // Limpiar

        } else {
          // Base de acople del taladro original (Fallback)
          const drillLength = isMining ? 20 + Math.random() * 12 : 24; 
          const drillWidth = 18; 
          ctx.fillStyle = '#334155';
          ctx.fillRect(startX, -drillWidth/2 - 2, 8, drillWidth + 4);

          // Broca
          ctx.fillStyle = isMining && Math.random() > 0.4 ? cDark : cLight; 
          ctx.beginPath();
          ctx.moveTo(startX + 8, -drillWidth / 2);
          ctx.lineTo(startX + 8 + drillLength, 0);
          ctx.lineTo(startX + 8, drillWidth / 2);
          ctx.fill();
          
          ctx.strokeStyle = cLine;
          ctx.lineWidth = 2;
          if (isMining) {
             const offset = (Date.now() / 20) % 8;
             ctx.beginPath();
             for(let d = 8; d < drillLength - 4; d += 8) {
                ctx.moveTo(startX + 8 + d + offset, -drillWidth/2 + (d * drillWidth/drillLength)/2);
                ctx.lineTo(startX + 8 + d + offset, drillWidth/2 - (d * drillWidth/drillLength)/2);
             }
             ctx.stroke();
          }
        }

        // Chispas de excavación
        if (isMining && Math.random() > 0.3) {
            ctx.fillStyle = Math.random() > 0.5 ? cSpark : '#ffffff';
            const sparkX = startX + realDrillLength + Math.random() * 8;
            const sparkY = (Math.random() - 0.5) * 24;
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, Math.random() * 2 + 1, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
      }

      // 2. Dibujar Cuerpo de la Excavadora (AL FRENTE)
      ctx.save();
      ctx.translate(vibrationXBody, vibrationYBody);
      
      if (useCustomAssetsRef.current && podImg.getAttribute('data-loaded') === 'true') {
        let bodyFacingRight = pod.facingRight;
        if (isMining) {
           bodyFacingRight = Math.abs(targetAngle) < Math.PI / 2;
        }
        if (!bodyFacingRight) {
          ctx.scale(-1, 1);
        }
        ctx.drawImage(podImg, -pod.width/2 - 5, -pod.height/2 - 5, pod.width + 10, pod.height + 10);
      } else {

      let bodyFacingRight = pod.facingRight;
      if (isMining) {
         bodyFacingRight = Math.abs(targetAngle) < Math.PI / 2;
      }
      
      if (!bodyFacingRight) {
        ctx.scale(-1, 1);
      }
      ctx.rotate(-Math.PI / 2);

      // --- CAPÍTULO DE DISEÑO: Chasis de la Excavadora de Alta Tecnología ---
      // Dibujar propulsores y fuego/luz de escape dependiente del empuje
      const thrustUp = keys['ArrowUp'] || keys['KeyW'] || keys['w'] || keys['W'] || touchKeysRef.current.ArrowUp;
      const thrustLeft = keys['ArrowLeft'] || keys['KeyA'] || keys['a'] || keys['A'] || touchKeysRef.current.ArrowLeft;
      const thrustRight = keys['ArrowRight'] || keys['KeyD'] || keys['d'] || keys['D'] || touchKeysRef.current.ArrowRight;
      const isThrustingActive = (thrustUp || thrustLeft || thrustRight) && pod.fuel > 0;

      // 1. Toberas de escape (Nozzles)
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      
      // Tobera superior trasera
      ctx.fillRect(-27.5, -16, 6, 8);
      ctx.strokeRect(-27.5, -16, 6, 8);
      
      // Tobera inferior trasera
      ctx.fillRect(-27.5, 8, 6, 8);
      ctx.strokeRect(-27.5, 8, 6, 8);

      // Flamas de propulsión de iones
      if (pod.fuel > 0 && (isThrustingActive || Math.random() > 0.4)) {
        const flameLen = (isThrustingActive ? 32 : 12) + Math.sin(Date.now() * 0.05) * 6;
        
        // Flama superior
        ctx.save();
        let grad1 = ctx.createLinearGradient(-27.5, -12, -27.5 - flameLen, -12);
        grad1.addColorStop(0, '#ffffff');
        grad1.addColorStop(0.2, '#38bdf8'); // cyan
        grad1.addColorStop(0.6, 'rgba(2, 132, 199, 0.5)'); // deep sky blue
        grad1.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad1;
        ctx.beginPath();
        ctx.moveTo(-27.5, -16);
        ctx.quadraticCurveTo(-27.5 - flameLen, -12, -27.5, -8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Flama inferior
        ctx.save();
        let grad2 = ctx.createLinearGradient(-27.5, 12, -27.5 - flameLen, 12);
        grad2.addColorStop(0, '#ffffff');
        grad2.addColorStop(0.2, '#38bdf8');
        grad2.addColorStop(0.6, 'rgba(2, 132, 199, 0.5)');
        grad2.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad2;
        ctx.beginPath();
        ctx.moveTo(-27.5, 8);
        ctx.quadraticCurveTo(-27.5 - flameLen, 12, -27.5, 16);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Chasis Principal capsule/submarino (Yellow hazard stripes, custom panel paint)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-22, -22);
      ctx.lineTo(8, -22);
      ctx.lineTo(21, -9);
      ctx.lineTo(24, 0);
      ctx.lineTo(21, 9);
      ctx.lineTo(8, 22);
      ctx.lineTo(-22, 22);
      ctx.quadraticCurveTo(-27.5, 0, -22, -22);
      ctx.closePath();

      // Color del metal principal basado en el nivel del taladro/propulsor (Mejoras cromáticas)
      const levelColors = [
        '#f59e0b', // Nivel 1 (Industrial Amber)
        '#64748b', // Nivel 2 (Acero Plateado)
        '#3b82f6', // Nivel 3 (Azul Titanio)
        '#ef4444', // Nivel 4 (Rojo Láser)
        '#a855f7', // Nivel 5 (Plasma Púrpura)
        '#14b8a6', // Nivel 6 (Teal Cósmico)
        '#ec4899', // Nivel 7 (Rosado Neón / Quantum Zero)
      ];
      const chassisLevelIdx = Math.min(upgrades.drillLevel - 1, 6);
      const chassisColor = levelColors[chassisLevelIdx] || '#f59e0b';
      
      ctx.fillStyle = chassisColor;
      ctx.fill();

      // Borde exterior negro estético
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Franjas de Advertencia Industrial (Hazard Stripes) recortadas al chasis
      ctx.save();
      ctx.clip(); // Limitar rayas dentro de la silueta del pod
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)'; // Color oscuro de las rayas
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      // Dibujar 4 franjas diagonales en la parte trasera del chasis (X de -35 a -5)
      for (let offset = -40; offset < -2; offset += 11) {
        ctx.moveTo(offset, -30);
        ctx.lineTo(offset + 25, 30);
      }
      ctx.stroke();
      ctx.restore(); // Termina clip de rayas

      // Sombrear parte inferior para volumen 3D
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-22, 22);
      ctx.lineTo(8, 22);
      ctx.lineTo(21, 9);
      ctx.lineTo(13, 1);
      ctx.lineTo(2, 12);
      ctx.lineTo(-21, 12);
      ctx.closePath();
      ctx.fill();

      // Brillo metálico superior
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-21, -20);
      ctx.lineTo(7, -20);
      ctx.lineTo(18, -9);
      ctx.lineTo(13, -7);
      ctx.lineTo(3, -17);
      ctx.lineTo(-20, -17);
      ctx.closePath();
      ctx.fill();

      // 3. Ventana Cabina del Piloto (Glass Canopy con luz azul interna y glacé)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(11, -11);
      ctx.lineTo(18, -2);
      ctx.lineTo(10, 8);
      ctx.lineTo(0, 4);
      ctx.closePath();

      const glassGrad = ctx.createLinearGradient(0, -11, 18, 8);
      glassGrad.addColorStop(0, '#e0f2fe'); // Cristal extra brilloso
      glassGrad.addColorStop(0.3, '#38bdf8'); // Cyan futurista
      glassGrad.addColorStop(1, '#0284c7'); // Azul cian profundo
      ctx.fillStyle = glassGrad;
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Reflejo blanco curvo de vidrio
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(3, -9);
      ctx.lineTo(9, -9);
      ctx.lineTo(13, -4);
      ctx.stroke();
      ctx.restore();

      // 4. Mecanismo de conexión (Rotación dinámica delegada al taladro)
      
      // 5. Tanque de Carga Superior de Minerales (con luz LED inteligente de capacidad)
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.rect(-17, -26.5, 13, 5.5);
      ctx.fill();
      ctx.stroke();

      // Soportes de montaje metálicos
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-14, -22, 2, 2);
      ctx.fillRect(-7, -22, 2, 2);

      // Indicador LED de Carga
      const cargoCount = pod.cargo.length;
      const maxCargo = pod.maxCargo;
      const cargoRatio = cargoCount / maxCargo;
      let ledColor = '#10b981'; // Verde (Vacío/Bajo)
      if (cargoRatio >= 1.0) {
        // Rojo vivo que pulsa en advertencia
        ledColor = Math.floor(Date.now() / 250) % 2 === 0 ? '#ef4444' : '#500707';
      } else if (cargoRatio >= 0.7) {
        ledColor = '#fbbf24'; // Amarillo (Casi Lleno)
      } else if (cargoRatio > 0) {
        ledColor = '#60a5fa'; // Azul (Medio)
      }

      ctx.fillStyle = ledColor;
      ctx.beginPath();
      ctx.arc(-11, -23.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // 6. Alarma de Daño Crítico del Casco (Sirena en el techo si HP < 35)
      if (pod.hp < 35) {
        const hpBlink = Math.floor(Date.now() / 150) % 2 === 0;
        if (hpBlink) {
          ctx.beginPath();
          ctx.arc(3, -23.5, 3.5, 0, Math.PI, true);
          ctx.fillStyle = '#ef4444'; // Baliza roja
          ctx.fill();
          ctx.strokeStyle = '#7f1d1d';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Resplandor de emergencia
          ctx.save();
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 10;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
          ctx.beginPath();
          ctx.arc(3, -23.5, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(3, -23.5, 2.5, 0, Math.PI, true);
          ctx.fillStyle = '#7f1d1d';
          ctx.fill();
        }
      }

      // 7. Líneas de panel de metal, remaches y texturas de acorazado
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      // Línea de remache principal que divide placas
      ctx.moveTo(-12, 5);
      ctx.lineTo(8, 5);
      ctx.stroke();

      // Remaches plateados brillantes en las esquinas
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(-18, -14, 1, 0, Math.PI * 2);
      ctx.arc(-18, 14, 1, 0, Math.PI * 2);
      ctx.arc(-8, 18, 1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.arc(-18.5, -13.5, 0.8, 0, Math.PI * 2);
      ctx.arc(-18.5, 14.5, 0.8, 0, Math.PI * 2);
      ctx.arc(-8.5, 18.5, 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
      } // Fin de la condición podImg

      ctx.restore(); // Restaurar scale y traslación del cuerpo

      // Escudo de Energía (Halo)
      if (upgrades.shieldLevel > 0) {
        const shieldColors = [
          'transparent',    // L0
          '#0ea5e9',        // L1: cyan
          '#3b82f6',        // L2: blue
          '#8b5cf6',        // L3: violet
          '#d946ef',        // L4: fuchsia
          '#ec4899',        // L5: pink
          '#fbbf24'         // L6: amber/gold
        ];
        const sColor = shieldColors[upgrades.shieldLevel];
        const shieldPulse = Math.abs(Math.sin(Date.now() / 300)) * 0.4 + 0.4;
        ctx.save();
        ctx.beginPath();
        const r = (pod.width || 44) * 0.75;
        ctx.arc(0, 0, r, 0, Math.PI * 2);

        ctx.strokeStyle = sColor;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = shieldPulse;
        ctx.stroke();

        ctx.lineWidth = 1;
        ctx.shadowColor = sColor;
        ctx.shadowBlur = upgrades.shieldLevel * 3 + 5;
        ctx.stroke();

        ctx.fillStyle = sColor;
        ctx.globalAlpha = shieldPulse * 0.15;
        ctx.fill();

        ctx.restore();
      }

      ctx.restore(); // Restaurar traslación global a la posición del jugador
      }

      // 2.5. Dibujar Enemigos (Drones de Extracción Corruptos)
      enemies.forEach(enemy => {
        // Si el enemigo es un Gusano de Dune, lo renderizamos con gráficos procedurales
        if (enemy.isWorm) {
          const isVisible = (
            enemy.x + enemy.width >= camera.x - 200 &&
            enemy.x - 200 <= camera.x + screenW &&
            enemy.y + enemy.height >= camera.y - 200 &&
            enemy.y - 200 <= camera.y + screenH
          );

          if (isVisible) {
            ctx.save();
            
            // 1. Renderizar segmentos de la cola ("su cola siguiéndolo bloque a bloque")
            if (enemy.segments && enemy.segments.length > 0) {
              for (let sIdx = enemy.segments.length - 1; sIdx >= 0; sIdx--) {
                const seg = enemy.segments[sIdx];
                ctx.save();
                ctx.translate(seg.x, seg.y);
                ctx.rotate(seg.angle);
                
                // El tamaño decrece gradualmente hacia la punta de la cola
                const ratio = 1 - (sIdx / enemy.segments.length) * 0.45;
                const segRadius = (enemy.width / 2.3) * ratio;
                
                // Cuerpo segmentado en degradé cobre-arena Dune
                const segGrad = ctx.createRadialGradient(0, 0, segRadius * 0.1, 0, 0, segRadius);
                segGrad.addColorStop(0, '#f97316'); // Naranja brillante
                segGrad.addColorStop(0.4, '#c2410c'); // Naranja terracota profundo
                segGrad.addColorStop(1, '#431407'); // Marrón rojizo muy oscuro para el borde

                ctx.fillStyle = segGrad;
                ctx.beginPath();
                ctx.arc(0, 0, segRadius, 0, Math.PI * 2);
                ctx.fill();

                // Delineado angular
                ctx.strokeStyle = '#292524';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(0, 0, segRadius, -Math.PI / 2, Math.PI / 2);
                ctx.stroke();

                // Spikes / Escamas a los lados del segmento
                ctx.fillStyle = '#78350f';
                ctx.beginPath();
                ctx.moveTo(-segRadius * 0.4, -segRadius);
                ctx.lineTo(-segRadius * 0.8, -segRadius * 1.3);
                ctx.lineTo(0, -segRadius);
                ctx.fill();
                
                ctx.beginPath();
                ctx.moveTo(-segRadius * 0.4, segRadius);
                ctx.lineTo(-segRadius * 0.8, segRadius * 1.3);
                ctx.lineTo(0, segRadius);
                ctx.fill();

                ctx.restore();
              }
            }

            // 1.5. Renderizar los minerales comidos al final de la cola (del mismo tamaño que en la refinería, 24px)
            const hasAtlasInWorm = useCustomAssetsRef.current && atlasImg && atlasImg.getAttribute('data-loaded') === 'true';
            if (enemy.eatenMineralPositions && enemy.eatenMineralPositions.length > 0) {
              const MAP_INDEX: Record<number, number> = {
                2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6,
                9: 7, 10: 8, 11: 9, 12: 10, 15: 11, 13: 12
              };
              
              enemy.eatenMineralPositions.forEach((minPos: any, mIdx: number) => {
                ctx.save();
                ctx.translate(minPos.x, minPos.y);
                ctx.rotate(minPos.angle);
                
                // Burbuja contenedor luminosa con aura sutil
                const pulseScale = 1 + Math.sin(enemy.tickCounter * 0.1 + mIdx) * 0.08;
                const bubbleRad = 15 * pulseScale;
                
                ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
                ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(0, 0, bubbleRad, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                
                // Icono del mineral
                const index = MAP_INDEX[minPos.type];
                if (hasAtlasInWorm && index !== undefined) {
                  const cellW = atlasImg.width / 7;
                  const cellH = atlasImg.height / 2;
                  const sx = (index % 7) * cellW;
                  const sy = Math.floor(index / 7) * cellH;
                  ctx.drawImage(atlasImg, sx, sy, cellW, cellH, -12, -12, 24, 24);
                } else {
                  // Beautiful vector fallback gema diamond
                  ctx.fillStyle = MINERALS[minPos.type]?.gemColor || '#fff';
                  ctx.beginPath();
                  ctx.moveTo(0, -10);
                  ctx.lineTo(10, 0);
                  ctx.lineTo(0, 10);
                  ctx.lineTo(-10, 0);
                  ctx.fill();
                }
                ctx.restore();
              });
            }

            // 2. Renderizar Cabeza del Gusano de Dune
            ctx.save();
            ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
            
            const angle = Math.atan2(enemy.vy, enemy.vx);
            ctx.rotate(angle);

            const headRad = enemy.width / 2;

            const headGrad = ctx.createRadialGradient(0, 0, headRad * 0.1, 0, 0, headRad);
            headGrad.addColorStop(0, '#fdba74'); // Arena clara brillante
            headGrad.addColorStop(0.5, '#ea580c'); // Naranja vibrante
            headGrad.addColorStop(1, '#451a03'); // Marrón rojizo acorazado

            ctx.fillStyle = headGrad;
            ctx.beginPath();
            ctx.arc(0, 0, headRad, 0, Math.PI * 2);
            ctx.fill();

            // Anillos de armadura de la cabeza
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, headRad, -Math.PI / 3, Math.PI / 3);
            ctx.stroke();

            // Placa protectora frontal de la cabeza
            ctx.fillStyle = '#1e1b4b'; // Azul noche ultra oscuro acorazado
            ctx.beginPath();
            ctx.arc(0, 0, headRad, -Math.PI / 4, Math.PI / 4);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();

            // Ojos de especia
            ctx.fillStyle = '#22d3ee'; // Azul turquesa resplandeciente
            ctx.beginPath();
            ctx.arc(headRad * 0.35, -headRad * 0.4, 4.5, 0, Math.PI * 2);
            ctx.arc(headRad * 0.35, headRad * 0.4, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // Fauces circulares
            ctx.fillStyle = '#0c0a09';
            ctx.beginPath();
            ctx.arc(headRad * 0.6, 0, headRad * 0.5, 0, Math.PI * 2);
            ctx.fill();
            
            // Dientes de marfil
            ctx.fillStyle = '#f8fafc';
            for (let d = 0; d < 8; d++) {
              const dAngle = (d / 8) * Math.PI * 2;
              const tx = headRad * 0.6 + Math.cos(dAngle) * headRad * 0.4;
              const ty = Math.sin(dAngle) * headRad * 0.4;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(tx - Math.cos(dAngle) * 5, ty - Math.sin(dAngle) * 5);
              ctx.lineTo(tx + Math.sin(dAngle) * 2, ty - Math.cos(dAngle) * 2);
              ctx.closePath();
              ctx.fill();
            }

            ctx.restore();

            // 3. Barra de vida del gusano acorazado
            if (enemy.hp < enemy.maxHp && enemy.state !== 'destroyed') {
              const hBarW = 70;
              const hBarH = 6;
              const hBarX = enemy.x + enemy.width / 2 - hBarW / 2;
              const hBarY = enemy.y - 15;

              ctx.fillStyle = '#0f172a';
              ctx.fillRect(hBarX, hBarY, hBarW, hBarH);

              const hpPct = Math.max(0, enemy.hp / enemy.maxHp);
              ctx.fillStyle = '#f97316';
              ctx.fillRect(hBarX, hBarY, hBarW * hpPct, hBarH);
              
              ctx.strokeStyle = '#fdbb2d';
              ctx.lineWidth = 0.8;
              ctx.strokeRect(hBarX, hBarY, hBarW, hBarH);
            }

            // Alerta sísmica
            ctx.save();
            const bounce = Math.sin(enemy.tickCounter * 0.15) * 3;
            ctx.fillStyle = '#f43f5e';
            ctx.font = 'bold 20px monospace';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 6;
            ctx.fillText('⚠️', enemy.x + enemy.width / 2, enemy.y - 25 + bounce);
            ctx.restore();

            ctx.restore();
          }

          return; // Saltarse dibujo de dron corrupto estándar
        }

        // Optimización: Solo dibujar si está en la pantalla visible (viewport culling)
        if (
          enemy.x + enemy.width >= camera.x - 50 &&
          enemy.x - 50 <= camera.x + screenW &&
          enemy.y + enemy.height >= camera.y - 50 &&
          enemy.y - 50 <= camera.y + screenH
        ) {
          ctx.save();
          // Primero, guardar el estado general para no alterar la matriz externa
          ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

          ctx.save(); // Guardar el estado de dirección visual
          // Alternar dirección visual
          const isFacingRight = enemy.vx > 0;
          const usingSprite = useCustomAssetsRef.current && droneImg.getAttribute('data-loaded') === 'true';

          if (usingSprite) {
             // El sprite base mira hacia la izquierda
             if (isFacingRight) {
                ctx.scale(-1, 1);
             }
          } else {
             // El dibujo estático base mira hacia la derecha
             if (!isFacingRight) {
                ctx.scale(-1, 1);
             }
          }

          if (usingSprite) {
             // 4 frames animation, row selection by state
             let row = 0;
             if (enemy.state === 'chase') row = 1;
             else if (enemy.state === 'destroyed') row = 2;
             
             // In destroyed state, animation should not loop, cap at frame 3
             let col = Math.floor(enemy.tickCounter / 6) % 4;
             if (enemy.state === 'destroyed') {
                // If destroyedTimer started at 24, tickCounter goes up. Let's base frame on destroyedTimer.
                // destroyedTimer goes 24 -> 0.
                col = 3 - Math.floor((enemy.destroyedTimer || 0) / 6);
                if (col < 0) col = 0;
                if (col > 3) col = 3;
             }

             // Each frame is 100x100
             ctx.drawImage(
                droneImg,
                col * 100, row * 100, 100, 100,
                -50, -50, 100, 100
             );
          } else {
             // Fallback draw
             if (enemy.state === 'chase') {
               const glowStrength = 0.15 + Math.sin(enemy.tickCounter * 0.15) * 0.12;
               ctx.save();
               ctx.shadowColor = '#ef4444';
               ctx.shadowBlur = 15;
               ctx.fillStyle = `rgba(239, 68, 68, ${glowStrength})`;
               ctx.beginPath();
               ctx.arc(0, 0, 26, 0, Math.PI * 2);
               ctx.fill();
               ctx.restore();
             }

             ctx.strokeStyle = '#475569';
             ctx.lineWidth = 3;
             ctx.lineCap = 'round';
             const armOsc = Math.sin(enemy.tickCounter * 0.2) * 5;
             ctx.beginPath();
             ctx.moveTo(-14, -10 + armOsc);
             ctx.lineTo(-22, -4 + armOsc);
             ctx.moveTo(-14, 10 - armOsc);
             ctx.lineTo(-22, 4 - armOsc);
             ctx.stroke();

             ctx.fillStyle = enemy.state === 'chase' ? '#f97316' : '#22d3ee';
             ctx.beginPath();
             ctx.moveTo(-22, -4 + armOsc);
             ctx.lineTo(-30 - Math.random() * 8, -4 + armOsc);
             ctx.lineTo(-22, -0 + armOsc);
             ctx.fill();

             ctx.fillStyle = '#334155';
             ctx.beginPath();
             ctx.arc(0, 0, 18, 0, Math.PI * 2);
             ctx.fill();
             ctx.strokeStyle = '#1e293b';
             ctx.lineWidth = 2.5;
             ctx.stroke();

             ctx.fillStyle = '#475569';
             ctx.beginPath();
             ctx.arc(0, 0, 18, -Math.PI / 4, Math.PI / 4);
             ctx.lineTo(0, 0);
             ctx.closePath();
             ctx.fill();
             ctx.stroke();

             const sweepX = enemy.state === 'chase' ? 5 : Math.sin(enemy.tickCounter * 0.08) * 4;
             ctx.fillStyle = '#1e293b';
             ctx.fillRect(2, -4, 12, 8);
             
             const eyePulse = enemy.state === 'chase' ? 1.0 : 0.4 + Math.abs(Math.sin(enemy.tickCounter * 0.1)) * 0.6;
             ctx.fillStyle = `rgba(239, 68, 68, ${eyePulse})`;
             ctx.beginPath();
             ctx.arc(4 + sweepX, 0, 3, 0, Math.PI * 2);
             ctx.fill();

             ctx.fillStyle = '#ffffff';
             ctx.beginPath();
             ctx.arc(3 + sweepX, -1, 1, 0, Math.PI * 2);
             ctx.fill();

             ctx.fillStyle = '#94a3b8';
             ctx.strokeStyle = '#334155';
             ctx.lineWidth = 1.2;

             const drillRotate = (enemy.tickCounter * (enemy.state === 'chase' ? 0.4 : 0.15)) % (Math.PI * 2);
             ctx.save();
             ctx.translate(14, 6);
             ctx.rotate(drillRotate);
             ctx.beginPath();
             ctx.moveTo(0, -4);
             ctx.lineTo(8, -2);
             ctx.lineTo(8, 2);
             ctx.lineTo(0, 4);
             ctx.closePath();
             ctx.fill();
             ctx.stroke();
             ctx.restore();
          }

          ctx.restore(); // end isFacingRight scale & translation

          // --- Dibujar barra de vida (HP) encima del dron ---
          if (enemy.hp < enemy.maxHp && enemy.state !== 'destroyed') {
            const hBarW = 34;
            const hBarH = 4;
            const hBarX = enemy.x + enemy.width / 2 - hBarW / 2;
            const hBarY = enemy.y - 12;

            // fondo negro
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(hBarX, hBarY, hBarW, hBarH);

            const hpPct = Math.max(0, enemy.hp / enemy.maxHp);
            ctx.fillStyle = '#ef4444'; // rojo
            ctx.fillRect(hBarX, hBarY, hBarW * hpPct, hBarH);
          }

          // Alerta visual de exclamación (!) sobre el dron si está persiguiendo (Chasing)
          if (enemy.state === 'chase') {
            ctx.save();
            const bounce = Math.sin(enemy.tickCounter * 0.12) * 2;
            ctx.fillStyle = '#f43f5e';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 4;
            ctx.fillText('!', enemy.x + enemy.width / 2, enemy.y - 18 + bounce);
            ctx.restore();
          }

          ctx.restore(); // end general state save
        }
      });
      
      // 2.6 Dibujar Proyectiles
      ctx.save();
      for (const proj of enemyProjectiles) {
         // viewport culling para proyectiles
         if (
            proj.x >= camera.x - 20 &&
            proj.x <= camera.x + screenW + 20 &&
            proj.y >= camera.y - 20 &&
            proj.y <= camera.y + screenH + 20
         ) {
             ctx.save();
             ctx.translate(proj.x, proj.y);
             ctx.rotate(proj.angle);
             
             // Glow rojo
             ctx.shadowColor = '#ef4444';
             ctx.shadowBlur = 8;
             
             // Cuerpo del proyectil
             ctx.fillStyle = '#f87171'; // Lighter red
             ctx.beginPath();
             ctx.arc(-4, 0, 2, Math.PI/2, -Math.PI/2);
             ctx.lineTo(4, -2);
             ctx.arc(4, 0, 2, -Math.PI/2, Math.PI/2);
             ctx.closePath();
             ctx.fill();
             
             // Núcleo brillante
             ctx.fillStyle = '#ffffff';
             ctx.beginPath();
             ctx.arc(-2, 0, 1, Math.PI/2, -Math.PI/2);
             ctx.lineTo(2, -1);
             ctx.arc(2, 0, 1, -Math.PI/2, Math.PI/2);
             ctx.closePath();
             ctx.fill();
             
             ctx.restore();
         }
      }
      ctx.restore();

      // Dibujar textos flotantes
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.life--;
        if (ft.life <= 0) {
          floatingTexts.splice(i, 1);
          continue;
        }
        
        // Acercar suavemente el offset actual al offset objetivo (lerp)
        if (ft.targetOffsetY !== undefined && ft.currentOffsetY !== undefined) {
          ft.currentOffsetY += (ft.targetOffsetY - ft.currentOffsetY) * 0.15;
        }

        if (ft.vx !== undefined && ft.vy !== undefined) {
          ft.x += ft.vx;
          ft.y += ft.vy;
          if (ft.isRefineryLabel) {
            // Fricción/amortiguación suave para un movimiento que se frena de forma orgánica y prémium
            ft.vy *= 0.93;
            ft.vx *= 0.93;
          } else if (ft.gravity !== undefined) {
            ft.vy += ft.gravity;
          } else {
            ft.vy += 0.15;
          }
        } else {
          ft.y -= 0.5; // El texto flota hacia arriba
        }
        
        const drawY = ft.y + (ft.currentOffsetY || 0);

        // Curva de desvanecimiento dual: fade-in al principio y fade-out al final
        const maxLife = ft.maxLife || 60;
        const elapsed = maxLife - ft.life;
        const fadeInFrames = ft.isRefineryLabel ? 16 : 6;
        const fadeOutFrames = ft.isRefineryLabel ? 30 : 25;
        
        let alpha = 1;
        if (elapsed < fadeInFrames) {
          alpha = elapsed / fadeInFrames;
        } else if (ft.life < fadeOutFrames) {
          alpha = ft.life / fadeOutFrames;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        
        ctx.font = ft.isRefineryLabel ? 'bold 17px sans-serif' : 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const MAP_INDEX: Record<number, number> = {
          2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6,
          9: 7, 10: 8, 11: 9, 12: 10, 15: 11, 13: 12
        };

        let hasIcon = false;
        let index: number | undefined = undefined;
        const hasAtlasInFt = useCustomAssetsRef.current && atlasImg && atlasImg.getAttribute('data-loaded') === 'true';
        if (ft.mineralType) {
          if (hasAtlasInFt) {
            index = MAP_INDEX[ft.mineralType];
            if (index !== undefined) {
              hasIcon = true;
            }
          } else {
            hasIcon = true;
          }
        }

        let textX = ft.x;
        const iconSize = ft.isRefineryLabel ? 24 : 16;
        const spacing = 6;
        let iconX = 0;
        const iconY = drawY - iconSize / 2;

        if (hasIcon) {
          const tw = ctx.measureText(ft.text).width;
          const totalW = iconSize + spacing + tw;
          iconX = ft.x - totalW / 2;
          textX = iconX + iconSize + spacing + tw / 2;
        }

        // Letra blanca delineada de negro
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#000000';
        ctx.strokeText(ft.text, textX, drawY);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, textX, drawY);

        // Draw icon next to text if we have it
        if (hasIcon) {
          if (hasAtlasInFt && index !== undefined) {
            const cellW = atlasImg.width / 7;
            const cellH = atlasImg.height / 2;
            const sx = (index % 7) * cellW;
            const sy = Math.floor(index / 7) * cellH;
            ctx.drawImage(atlasImg, sx, sy, cellW, cellH, iconX, iconY, iconSize, iconSize);
          } else if (ft.mineralType) {
            // Draw vector mineral badge
            ctx.fillStyle = MINERALS[ft.mineralType]?.gemColor || '#fff';
            ctx.beginPath();
            ctx.arc(iconX + iconSize/2, iconY + iconSize/2, iconSize/2 - 1, 0, Math.PI*2);
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = '#fff';
            ctx.stroke();
          }
        }
        
        ctx.globalAlpha = 1.0;
      }

      // Dibujar y actualizar partículas del taladro / fragmentos de suelo y roca
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life--;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        // Aplicar gravedad leve y arrastre
        p.vy += 0.09;
        p.vy *= 0.96;
        p.vx *= 0.96;

        // Actualizar posiciones (física de caída de escombro)
        p.x += p.vx;
        p.y += p.vy;

        // Dibujo
        const alpha = Math.min(1.0, p.life / 10);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        
        ctx.beginPath();
        // Generar formas rectangulares o de fragmento para simular pedazos de roca
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }

      // Dibujar shockwave de explosión
      if (explosionTime > 0) {
        explosionTime--;
        
        ctx.save();
        ctx.globalAlpha = Math.max(0, explosionTime / 60);
        ctx.fillStyle = '#ef4444';
        const radius = (60 - explosionTime) * 6;
        ctx.beginPath();
        ctx.arc(explosionCenter.x, explosionCenter.y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = Math.max(0, (explosionTime / 60) * 0.7);
        ctx.fillStyle = '#fcd34d';
        ctx.beginPath();
        ctx.arc(explosionCenter.x, explosionCenter.y, radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (showHitboxes || isDevModeRef.current) {
        ctx.save();
        ctx.lineWidth = 1;

        // Draw axes helper function pointing up and right
        const drawAxes = (cx: number, cy: number, size: number, colorX: string = '#06b6d4', colorY: string = '#d946ef') => { // Cyan and Magenta
          ctx.beginPath(); ctx.strokeStyle = colorX; 
          ctx.moveTo(cx, cy); ctx.lineTo(cx + size, cy); 
          // arrow head X
          ctx.lineTo(cx + size - 5, cy - 3); ctx.moveTo(cx + size, cy); ctx.lineTo(cx + size - 5, cy + 3);
          ctx.stroke();
          
          ctx.beginPath(); ctx.strokeStyle = colorY; 
          ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - size); 
          // arrow head Y (pointing UP)
          ctx.lineTo(cx - 3, cy - size + 5); ctx.moveTo(cx, cy - size); ctx.lineTo(cx + 3, cy - size + 5);
          ctx.stroke();
          
          // anchor point circle
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
        };
        
        // 1. Grid/Blocs hitboxes eliminated to not overlap with custom grid
        
        // 2. Character Hitbox: Pod, Drill anchor, and Enemies
        // Pod (Player) Hitbox
        ctx.strokeStyle = '#3b82f6'; // Blue
        ctx.strokeRect(pod.x, pod.y, pod.width, pod.height);
        
        // Pod central anchor
        const pCX = pod.x + pod.width / 2;
        const pCY = pod.y + pod.height / 2;
        drawAxes(pCX, pCY, 40);

        // Drill anchor calculation (this comes from the draw logic)
        // We estimate drill startX for attack extension
        let tAngle = pod.facingRight ? 0 : Math.PI;
        if (isAttacking) { tAngle = Math.atan2(attackDirection.y, attackDirection.x); }
        else if (miningTarget) {
           const tx = miningTarget.x * BLOCK_SIZE + BLOCK_SIZE / 2;
           const ty = miningTarget.y * BLOCK_SIZE + BLOCK_SIZE / 2;
           tAngle = Math.atan2(ty - pCY, tx - pCX);
        }
        const attExt = isAttacking ? Math.sin((attackTimer / ATTACK_DURATION) * Math.PI) * 115 : 0;
        const drillAnchorDist = 15 + attExt; // Approximate local distance
        const dX = pCX + Math.cos(tAngle) * drillAnchorDist;
        const dY = pCY + Math.sin(tAngle) * drillAnchorDist;
        
        // Draw drill anchor axes (smaller)
        drawAxes(dX, dY, 20, '#f472b6', '#06b6d4');

        // Simulate actual drill hitting point
        const rDl = 30 + (upgrades.drillLevel * 3);
        const endX = dX + Math.cos(tAngle) * rDl;
        const endY = dY + Math.sin(tAngle) * rDl;
        ctx.beginPath(); ctx.strokeStyle = '#fbbf24'; ctx.moveTo(dX, dY); ctx.lineTo(endX, endY); ctx.stroke();
        ctx.beginPath(); ctx.fillStyle = 'rgba(251, 191, 36, 0.8)'; ctx.arc(endX, endY, 6, 0, Math.PI * 2); ctx.fill();

        // Exact Melee Cone Hitbox for Enemies (distance 150px, angle 45deg)
        if (isAttacking || keys['Space'] || touchKeysRef.current?.Space || showHitboxes || isDevModeRef.current) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
          ctx.moveTo(pCX, pCY);
          ctx.arc(pCX, pCY, 150, tAngle - Math.PI/4, tAngle + Math.PI/4);
          ctx.lineTo(pCX, pCY);
          ctx.fill();
          ctx.stroke();
        }

        // Enemies
        for (const en of enemies) {
          const enCenterX = en.x + en.width / 2;
          const enCenterY = en.y + en.height / 2;

          if (en.isWorm) {
            // Dibujar hitbox de la Cabeza (cuadrado de 55px x 55px que cubre su circunferencia)
            ctx.strokeStyle = '#f43f5e'; // Color rosa intenso para la cabeza
            ctx.lineWidth = 2.0;
            ctx.strokeRect(en.x, en.y, en.width, en.height);
            drawAxes(enCenterX, enCenterY, 30, '#f43f5e', '#ec4899');

            // Dibujar etiqueta de texto de de depuración para el Gusano
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(`🐛 DUNWORM: ${en.hp}/${en.maxHp} HP`, en.x, en.y - 18);
            ctx.fillStyle = en.state === 'destroyed' ? '#ef4444' : '#34d399';
            ctx.fillText(`STATE: ${String(en.state).toUpperCase()}`, en.x, en.y - 7);

            // Dibujar hitbox de cada segmento de la cola
            if (en.segments) {
              en.segments.forEach((seg, sIdx) => {
                const ratio = 1 - (sIdx / en.segments!.length) * 0.45;
                const size = 55 * ratio;
                ctx.strokeStyle = '#f59e0b'; // Amarillo/Ambar
                ctx.lineWidth = 1.5;
                ctx.strokeRect(seg.x - size / 2, seg.y - size / 2, size, size);
                
                // Dibuja un pequeño eje de coordenadas en cada segmento para trazar la cola en tiempo real
                ctx.beginPath();
                ctx.arc(seg.x, seg.y, 2, 0, Math.PI * 2);
                ctx.fillStyle = '#fbbf24';
                ctx.fill();
              });
            }
          } else {
            // Drones estándar
            ctx.strokeStyle = '#f97316'; // Naranja brillante
            ctx.lineWidth = 2.0;
            ctx.strokeRect(en.x, en.y, en.width, en.height);
            drawAxes(enCenterX, enCenterY, 25, '#f97316', '#fb923c');

            // Dibujar círculo de distancia de colisión de contacto físico (collisionDist)
            const collisionDist = (pod.width + en.width) / 2.2;
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
            ctx.setLineDash([4, 4]); // Línea discontinua para indicar rango de colisión física
            ctx.arc(enCenterX, enCenterY, collisionDist, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]); // Restaurar línea sólida

            // Dibujar etiqueta de texto de depuración para el Dron
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px monospace';
            ctx.fillText(`🤖 DRONE: ${en.hp}/${en.maxHp} HP`, en.x, en.y - 18);
            ctx.fillStyle = en.state === 'destroyed' ? '#ef4444' : '#fb923c';
            ctx.fillText(`STATE: ${String(en.state).toUpperCase()}`, en.x, en.y - 7);
          }
          
          // Sensor radius (Radio de detección/alerta de los enemigos)
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(249, 115, 22, 0.25)';
          ctx.arc(enCenterX, enCenterY, 280, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      ctx.restore();

      // Verificación de muerte (Hull Destruction)
      if (pod.hp <= 0 && !isGameOverOpenRef.current && !isDeadDelayingRef.current) {
        isDeadDelayingRef.current = true;
        manageMiningSound(false);
        manageThrustSound(false);
        manageFallSound(false, 0);
        playExplosionSound();
        addLog(languageRef.current === 'es' ? '¡FALLA CRÍTICA: CASCO COMPROMETIDO!' : 'CRITICAL FAILURE: HULL COMPROMISED!', '#ef4444');
        
        // Spawn massive explosion particles (slower, more localized)
        explosionTime = 60;
        explosionCenter = { x: pod.x + pod.width / 2, y: pod.y + pod.height / 2 };
        
        for (let i = 0; i < 80; i++) {
           const angle = Math.random() * Math.PI * 2;
           const speed = Math.random() * 8 + 2; 
           const maxLifeVal = 100 + Math.random() * 40;
           particles.push({
             x: explosionCenter.x,
             y: explosionCenter.y,
             vx: Math.cos(angle) * speed,
             vy: Math.sin(angle) * speed - 2,
             life: maxLifeVal,
             maxLife: maxLifeVal,
             color: Math.random() > 0.4 ? '#ef4444' : (Math.random() > 0.5 ? '#f97316' : '#fcd34d'),
             size: Math.random() * 10 + 4
           });
        }

        setTimeout(() => {
          setIsNoFuelOpen(false);
          isNoFuelOpenRef.current = false;
          if (gameAPIRef.current) setShopStats(gameAPIRef.current.getStats());
          setIsGameOverOpen(true);
          isGameOverOpenRef.current = true;
          isDeadDelayingRef.current = false;
          playGameOverSound();
        }, 2200);
      }

      // Fuel Drainage Logic
      if (!isTitleScreenRef.current && pod.hp > 0 && 
          !isShopOpenRef.current && !isSaveStationOpenRef.current && 
          !isInventoryOpenRef.current && !isResearchOpenRef.current && 
          !isNoFuelOpenRef.current && !isGameOverOpenRef.current && 
          !isFuelStationOpenRef.current && !isRefineryOpenRef.current) {
        
        let targetDrain = fuelIdleDrain; // Passive drain
        if (activelyDrillingForFuel) {
          targetDrain = fuelDrillDrain;
        } else if (isMovingForFuel) {
          targetDrain = fuelMoveDrain;
        }
        pod.fuel = Math.max(0, pod.fuel - targetDrain);
      }

      // Alertas Críticas (Loops de sonido para combustible y HP bajos)
      if (!isTitleScreenRef.current && pod.hp > 0 && 
          !isShopOpenRef.current && !isSaveStationOpenRef.current && 
          !isInventoryOpenRef.current && !isResearchOpenRef.current && 
          !isNoFuelOpenRef.current && !isGameOverOpenRef.current && 
          !isFuelStationOpenRef.current && !isRefineryOpenRef.current) {
        
        // Combustible bajo (≤ 25%) - Suena cada 90 frames (~1.5s)
        if (pod.fuel / pod.maxFuel <= 0.25 && pod.fuel > 0) {
          fuelWarningTimer++;
          if (fuelWarningTimer >= 90) {
            playFuelAlertSound();
            fuelWarningTimer = 0;
          }
        } else {
          fuelWarningTimer = 85; // Se precalienta para que suene de inmediato al entrar en peligro
        }

        // HP bajo (≤ 20%) - Suena cada 110 frames (~1.8s)
        if (pod.hp / pod.maxHp <= 0.2 && pod.hp > 0) {
          hpWarningTimer++;
          if (hpWarningTimer >= 110) {
            playHpAlertSound();
            hpWarningTimer = 0;
          }
        } else {
          hpWarningTimer = 105; // Se precalienta para que suene de inmediato al entrar en peligro
        }
      }

      // Verificación de Combustible Agotado (Out of Fuel Distress)
      const inGasStation = (
        pod.x < GAS_STATION_X + GAS_STATION_W &&
        pod.x + pod.width > GAS_STATION_X &&
        pod.y < GAS_STATION_Y + GAS_STATION_H &&
        pod.y + pod.height > GAS_STATION_Y
      );

      if (pod.fuel <= 0 && !inGasStation && !isNoFuelOpenRef.current && !isGameOverOpenRef.current && pod.hp > 0 && onGround && Math.abs(pod.vy) < 0.1) {
        if (gameAPIRef.current) setShopStats(gameAPIRef.current.getStats());
        setIsNoFuelOpen(true);
        isNoFuelOpenRef.current = true;
      }

            // 8. Dibujar Elementos HUD fijos (Interfaz Horizontal)
      ctx.save();
      ctx.scale(dpr, dpr);
      
      // Helper function to draw crisp pixel-art graphics from textual map matrices
      const drawPixelArt = (map, colors, targetX, targetY, size) => {
        const rows = map.length;
        const cols = map[0].length;
        const pixelSize = Math.max(1, Math.floor(Math.min(size / cols, size / rows)));
        
        const startX = Math.round(targetX + (size - cols * pixelSize) / 2);
        const startY = Math.round(targetY + (size - rows * pixelSize) / 2);
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const char = map[r][c];
            if (char !== ' ' && colors[char]) {
              ctx.fillStyle = colors[char];
              ctx.fillRect(startX + c * pixelSize, startY + r * pixelSize, pixelSize, pixelSize);
            }
          }
        }
      };

      // Helper function to draw pixel-outlined retro text
      const drawPixelText = (text, x, y, color, fontSize = 'bold 11px monospace', align = 'center') => {
        ctx.save();
        ctx.font = fontSize;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.strokeText(text, x, y);
        
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        ctx.restore();
      };

      const heartMap = [
        "  bbb     bbb  ",
        " bhhhb   brrrb ",
        "bhwwhhb brrrrdb",
        "bwwrrhhbrrrrrdb",
        "bhrrrrrdrrrrrdb",
        "bdrrrrrdrrrrrdb",
        " bdrrrrdrrrrdb ",
        "  bdrrrdrrrdb  ",
        "   bdrrdrrdb   ",
        "    bdrdrdb    ",
        "     bdrdb     ",
        "      bdb      ",
        "       b       "
      ];
      const heartColors = {
        "b": "#1e0508",
        "h": "#fca5a5",
        "r": "#ef4444",
        "d": "#991b1b",
        "w": "#ffffff"
      };

      const boltMap = [
        "      bb     ",
        "     bwwb    ",
        "    bcwwcb   ",
        "   bcccwwb   ",
        "  bccccccb   ",
        " bccccbbbb   ",
        " bcccccccb   ",
        "  bccccccb   ",
        "   bccccb    ",
        "    bccb     ",
        "     bcb     ",
        "      b      "
      ];
      const boltColors = {
        "b": "#0e1e38",
        "c": "#38bdf8",
        "w": "#ffffff"
      };

      const dollarMap = [
        "    bbbbbb    ",
        "   byyyyyyb   ",
        "  byybbwbbyy  ",
        " byyybwbwwbby ",
        " bybwwwbbbbyy ",
        " bybbwwbyyyyy ",
        " byyyyybwwbby ",
        " byybbbbwwwby ",
        " bybwwbwbbyyy ",
        "  byybbwbbyy  ",
        "   byyyyyyb   ",
        "    bbbbbb    "
      ];
      const dollarColors = {
        "b": "#78350f",
        "y": "#eab308",
        "w": "#fef08a"
      };

      const crateMap = [
        "  bbbbbbbbbb  ",
        " bgg gggg ggb ",
        " bggggggggggb ",
        " bggdbbdbbggb ",
        " bggdbbdbbggb ",
        " bggdbbdbbggb ",
        " bggggggggggb ",
        " bgg gggg ggb ",
        "  bbbbbbbbbb  "
      ];
      const crateColors = {
        "b": "#1e293b",
        "g": "#475569",
        "d": "#94a3b8"
      };

      // --- UNIFIED COCKPIT DASHBOARD (Vertical Left) ---
      // Disabled in favor of the high-fidelity React TelemetryHUD component
      if (false as any) {
      const hudX = 16;
      const hudY = 16;
      const hudW = 150; // Minimized width
      const hudH = 124; // Minimized height
      
      ctx.save();
      // Draw dashboard glass panel background
      ctx.fillStyle = 'rgba(8, 15, 38, 0.65)';
      ctx.strokeStyle = 'rgba(45, 64, 94, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(hudX, hudY, hudW, hudH, 10);
      } else {
        ctx.rect(hudX, hudY, hudW, hudH);
      }
      ctx.fill();
      ctx.stroke();

      // Horizontal section divider
      ctx.strokeStyle = 'rgba(45, 64, 94, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hudX + 8, hudY + 40);
      ctx.lineTo(hudX + hudW - 8, hudY + 40);
      ctx.stroke();

      // Pilot Avatar indicator dot - pulsing cyan for male, rose/pink for female
      const pilotGender = (pod as any).gender || 'male';
      const indicatorColor = pilotGender === 'male' ? '#22d3ee' : '#fb7185';
      const pulseSec = 0.6 + 0.4 * Math.sin(Date.now() / 200);

      // Active Pilot details
      ctx.save();
      ctx.fillStyle = indicatorColor;
      ctx.shadowColor = indicatorColor;
      ctx.shadowBlur = 4 * pulseSec;
      ctx.beginPath();
      ctx.arc(hudX + 16, hudY + 20, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'left';
      ctx.fillText(languageRef.current === 'es' ? 'PILOTO' : 'PILOT', hudX + 26, hudY + 16);

      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#f1f5f9';
      const pilotName = pilotGender === 'male' 
        ? (languageRef.current === 'es' ? 'LEÓN' : 'LEON') 
        : (languageRef.current === 'es' ? 'ELENA' : 'ELENA');
      ctx.fillText(pilotName, hudX + 26, hudY + 27);
      ctx.restore();

      // Credits / Money section (now side by side with pilot)
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      drawPixelArt(dollarMap, dollarColors, hudX + 76, hudY + 8, 22);
      drawPixelText(devInfiniteMoney ? (languageRef.current === 'es' ? '$Infinito' : '$Infinite') : `$${Math.floor(pod.money)}`, hudX + 102, hudY + 24, '#facc15', 'bold 14px monospace', 'left');
      ctx.restore();

      // Indicators (HP, Energy, Cargo Columns) inside the dashboard stacked vertically
      const rowW = hudW - 16;
      const rowH = 18;
      const gap = 5;
      const startRowsX = hudX + 8;
      const rowsY = hudY + 48;

      for (let i = 0; i < 3; i++) {
        const x = startRowsX;
        const y = rowsY + i * (rowH + gap);

        ctx.save();
        
        let bgStyle = 'rgba(8, 15, 38, 0.4)';
        let strokeStyle = 'rgba(45, 64, 94, 0.6)';
        let lineWidth = 1.5;
        
        const isLowFuel = (i === 1) && (pod.fuel / pod.maxFuel <= 0.2);
        const isLowHp = (i === 0) && (pod.hp / pod.maxHp <= 0.2);
        
        if (isLowFuel || isLowHp) {
          const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 150);
          bgStyle = `rgba(${Math.floor(40 + 70 * pulse)}, 10, 20, 0.65)`;
          strokeStyle = `rgba(239, 68, 68, ${0.5 + 0.5 * pulse})`;
          lineWidth = 2;
          ctx.shadowColor = `rgba(239, 68, 68, ${0.4 + 0.4 * pulse})`;
          ctx.shadowBlur = 6 + 6 * pulse;
        }

        ctx.fillStyle = bgStyle;
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;

        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, rowW, rowH, 4);
        } else {
          ctx.rect(x, y, rowW, rowH);
        }
        ctx.fill();
        ctx.stroke();
        
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';

        const iconSize = 12;
        const iconX = x + 6;
        const iconY = y + (rowH - iconSize) / 2;

        let valText = '';
        let ratio = 0;
        let barColor = '';
        
        if (i === 0) {
          drawPixelArt(heartMap, heartColors, iconX, iconY, iconSize);
          valText = `${Math.round(pod.hp)}`;
          ratio = Math.max(0, Math.min(1, pod.hp / pod.maxHp));
          barColor = '#bd1e1e';
        } else if (i === 1) {
          ctx.save();
          ctx.translate(iconX + iconSize / 2, iconY + iconSize / 2);
          const boltScale = iconSize / 24;
          ctx.scale(boltScale, boltScale);

          ctx.fillStyle = '#1e3a8a';
          ctx.beginPath();
          ctx.moveTo(2, -7); ctx.lineTo(-6, 2); ctx.lineTo(-1, 2); ctx.lineTo(-4, 10);
          ctx.lineTo(6, -0); ctx.lineTo(1, -0); ctx.closePath(); ctx.fill();

          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(1, -8); ctx.lineTo(-7, 1); ctx.lineTo(-2, 1); ctx.lineTo(-5, 9);
          ctx.lineTo(5, -1); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(1, -8); ctx.lineTo(-2, 1); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();
          ctx.restore();

          valText = `${Math.floor(pod.fuel)}L`;
          ratio = Math.max(0, Math.min(1, pod.fuel / pod.maxFuel));
          barColor = ratio > 0.2 ? '#259bf4' : '#ef4444';
        } else if (i === 2) {
          drawPixelArt(crateMap, crateColors, iconX, iconY, iconSize);
          valText = `${pod.cargo.length}/${pod.maxCargo}`;
          ratio = Math.max(0, Math.min(1, pod.cargo.length / pod.maxCargo));
          barColor = ratio >= 1 ? '#eab308' : '#cbd5e1';
        }

        // Text format
        const textW = 38;
        // Bar position
        const barX = iconX + iconSize + 8;
        const barW = rowW - 14 - iconSize - 8 - textW;
        const barH = 4;
        const barY = y + (rowH - barH) / 2;

        ctx.fillStyle = '#060c1c';
        ctx.strokeStyle = '#16253d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(barX, barY, barW, barH, 2);
        } else {
          ctx.rect(barX, barY, barW, barH);
        }
        ctx.fill();
        ctx.stroke();
        
        if (ratio > 0) {
          ctx.fillStyle = barColor;
          const fillW = barW * ratio;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(barX, barY, fillW, barH, 2);
          } else {
            ctx.rect(barX, barY, fillW, barH);
          }
          ctx.fill();
        }
        
        drawPixelText(valText, x + rowW - 6, y + rowH / 2 + 1, '#ffffff', 'bold 11px monospace', 'right');

        ctx.restore();
      }
      ctx.restore();
      } // End of old unified cockpit dashboard

      // Decrementar vidas del log para mantener consistencia con cualquier otra lógica de motor interna
      for (let i = 0; i < logs.length; i++) {
        logs[i].life--;
      }
      for (let i = logs.length - 1; i >= 0; i--) {
        if (logs[i].life <= 0) logs.splice(i, 1);
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    gameLoop();

    return () => {
      manageMiningSound(false);
      manageThrustSound(false);
      manageFallSound(false, 0);
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
    };
  }, []);

  return (
    <div className="w-full h-screen overflow-hidden bg-black relative flex items-center justify-center font-sans select-none">
      {/* Mobile/Tablet complete block screen */}
      {isTouchDevice && (
        <div id="mobile-blocked-screen" className="fixed inset-0 z-[300] bg-slate-950 flex flex-col items-center justify-center p-8 text-center select-none animate-fade-in">
          <div className="w-24 h-24 bg-red-400/10 border-2 border-red-500/40 rounded-3xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(239,68,68,0.15)] animate-pulse">
            <AlertTriangle className="text-red-500" size={44} />
          </div>
          <h2 className="text-2xl font-mono font-black text-white mb-2 uppercase tracking-[0.2em] leading-none">
            {language === 'es' ? 'ACCESO RESTRINGIDO' : 'ACCESS RESTRICTED'}
          </h2>
          <div className="text-[10px] text-red-400 font-mono tracking-widest mb-6 border border-red-500/30 px-3 py-1 bg-red-950/20 uppercase">
            {language === 'es' ? 'SISTEMA DE MINERÍA SOLO EN PC' : 'MINING SYSTEM PC ONLY'}
          </div>
          <p className="text-slate-300 text-sm font-mono max-w-md leading-relaxed mb-8">
            {language === 'es' 
              ? 'Este simulador táctico de minado requiere una resolución de aspecto 4:3 (960x720) y el uso obligatorio de Teclado y Ratón para una correcta operación de la taladradora y el manejo de los sistemas.' 
              : 'This tactical mining simulator requires a 4:3 aspect ratio resolution (960x720) and mandatory use of a Keyboard and Mouse for correct drilling systems and operations.'}
          </p>
          <div className="text-[11px] text-slate-500 font-mono border border-slate-800/80 px-5 py-2.5 bg-slate-900/50 uppercase tracking-widest">
            {language === 'es' ? 'POR FAVOR INGRESA DESDE TU ORDENADOR' : 'PLEASE ACCESS FROM YOUR COMPUTER'}
          </div>
        </div>
      )}

      {/* Fullscreen Blocked/Unsupported Toast Notice */}
      {fullscreenError && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm sm:max-w-md bg-slate-900/95 border-2 border-cyan-500/85 text-slate-100 p-4 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.3)] backdrop-blur-md flex flex-col items-center text-center gap-2 animate-bounce hover:animate-none select-none">
          <div className="flex items-center gap-2 font-mono font-black text-cyan-400 text-[10px] sm:text-xs tracking-wider uppercase">
            <span className="animate-ping h-2 w-2 rounded-full bg-cyan-400"></span>
            {language === 'es' ? 'AVISO DE PANTALLA COMPLETA' : 'FULLSCREEN NOTICE'}
          </div>
          <p className="font-mono text-[11px] sm:text-xs leading-relaxed text-slate-300">
            {fullscreenError}
          </p>
        </div>
      )}

      {/* 4:3 Aspect Ratio Retro viewport container wrapper */}
      <div 
        ref={gameContainerRef}
        id="game-viewport"
        className="relative overflow-hidden bg-black shrink-0 shadow-[0_0_80px_rgba(0,0,0,0.9)] border border-slate-900 flex items-center justify-center transition-all duration-300 rounded-[4px]"
        style={{ width: '960px', height: '720px' }}
      >
        <canvas 
          ref={canvasRef} 
          className="block w-full h-full"
          style={{ touchAction: 'none' }}
        />

      {!isTitleScreen && <TelemetryHUD />}

      {/* On-screen touch controls for Mobile / Tablet */}
      {isTouchDevice && !isTitleScreen && !isShopOpen && !isSaveStationOpen && !isInventoryOpen && !isResearchOpen && !isNoFuelOpen && !isGameOverOpen && !isFuelStationOpen && !isRefineryOpen && (
        <div className="absolute inset-0 pointer-events-none z-[80] select-none touch-none">
          {/* Leftside Joystick area */}
          <div className="absolute bottom-[3vh] left-[4vw] pointer-events-auto flex items-center justify-center">
            <div 
              id="virtual-joystick-outer"
              onTouchStart={handleJoystickTouchStart}
              onTouchMove={handleJoystickTouchMove}
              onTouchEnd={handleJoystickTouchEnd}
              onTouchCancel={handleJoystickTouchEnd}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-950/70 border border-cyan-500/35 flex items-center justify-center relative shadow-[0_0_20px_rgba(6,182,212,0.15)] select-none touch-none"
            >
              <div 
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-cyan-400 to-sky-600 border border-cyan-300/40 relative shadow-md active:brightness-110 pointer-events-none select-none touch-none transition-transform duration-75"
                style={{
                  transform: `translate3d(${joystick.x}px, ${joystick.y}px, 0)`
                }}
              />
            </div>
          </div>

          {/* Rightside Mining core drill button */}
          <div className="absolute bottom-[3vh] right-[4vw] pointer-events-auto flex items-center gap-3 sm:gap-4">
            {/* New Space Attack button for touch screens */}
            <div className="pointer-events-auto">
              { (shopStats?.drillLevel || 1) >= 3 ? (
                <button 
                  onTouchStart={(e) => {
                    e.preventDefault();
                    touchKeysRef.current.Space = true;
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    touchKeysRef.current.Space = false;
                  }}
                  onTouchCancel={(e) => {
                    e.preventDefault();
                    touchKeysRef.current.Space = false;
                  }}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-pink-600 to-rose-500 border-2 border-pink-400/50 shadow-[0_0_20px_rgba(236,72,153,0.35)] flex flex-col items-center justify-center select-none active:scale-95 active:brightness-110 transition-all font-mono text-white font-black cursor-pointer uppercase gap-1 touch-none"
                >
                  <Zap size={24} className="text-white animate-bounce" />
                  <span className="text-[9px] sm:text-[10px] tracking-wider">{language === 'es' ? 'ATAQUE' : 'ATTACK'}</span>
                </button>
              ) : (
                <div 
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-900/60 border border-slate-800 flex flex-col items-center justify-center select-none opacity-60 font-mono text-slate-500 uppercase gap-1 touch-none text-center px-1"
                  title={language === 'es' ? "Requiere taladro nivel 3 de Titanio" : "Requires level 3 Titanium drill"}
                >
                  <Zap size={20} className="opacity-40" />
                  <span className="text-[7px] leading-tight font-bold">{language === 'es' ? 'BLOQ. NIV 3' : 'REQ. LVL 3'}</span>
                </div>
              )}
            </div>

            <button 
              onTouchStart={(e) => {
                e.preventDefault();
                touchKeysRef.current.Mine = true;
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                touchKeysRef.current.Mine = false;
              }}
              onTouchCancel={(e) => {
                e.preventDefault();
                touchKeysRef.current.Mine = false;
              }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-amber-600 to-orange-500 border-2 border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.3)] flex flex-col items-center justify-center select-none active:scale-95 active:brightness-110 transition-all font-mono text-slate-950 font-black cursor-pointer uppercase gap-1 touch-none"
            >
              <Drill size={24} className="animate-pulse" />
              <span className="text-[10px] sm:text-xs tracking-widest">{language === 'es' ? 'MINAR' : 'DRILL'}</span>
            </button>
          </div>
        </div>
      )}
      
      {/* Redesigned Developer Mode Toggle Button */}
      {!isTitleScreen && (
         <button 
          onClick={() => setIsDevMenuOpen(prev => !prev)}
          className={`absolute bottom-6 right-6 z-[60] px-3.5 py-2 hover:py-2 rounded-none border transition-all duration-200 flex items-center gap-2 select-none active:scale-95 font-mono text-[9px] font-bold tracking-widest uppercase cursor-pointer ${
            isDevMode 
              ? 'bg-emerald-950/95 border-emerald-500/80 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:bg-emerald-900/90' 
              : 'bg-slate-950/90 hover:bg-slate-900/40 border-cyan-500/30 text-cyan-400 hover:text-emerald-400 hover:border-emerald-500/50 hover:shadow-[0_0_10px_rgba(16,185,129,0.15)]'
          }`}
          title={language === 'es' ? "Consola de Programador / Sobrecarga" : "Programmer Console / Overdrive Unit"}
        >
          {/* Cyberpunk corner notches */}
          <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-current opacity-60" />
          <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-current opacity-60" />
          <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-current opacity-60" />
          <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-current opacity-60" />

          <Terminal size={13} className={isDevMode ? "text-emerald-400 animate-pulse" : "text-cyan-400"} />
          <div className="flex flex-col items-start leading-none gap-0.5">
            <span className="text-[6.5px] text-slate-500 tracking-[0.2em] font-sans font-black leading-none block">CONSOLE</span>
            <span className="text-[9px] leading-none block font-mono">
              {language === 'es' ? 'SIS. DESARROLLO' : 'DEV CONSOLE'}
            </span>
          </div>

          <div className="flex items-center gap-1 pl-1.5 border-l border-cyan-500/15 ml-1">
            <div className={`w-1.5 h-1.5 rounded-none transition-all duration-300 ${
              isDevMode ? 'bg-emerald-400 shadow-[0_0_6px_#10b981] animate-pulse' : 'bg-red-500/30'
            }`} />
            <span className={`text-[7px] font-sans tracking-tight font-black select-none ${isDevMode ? 'text-emerald-400' : 'text-slate-500'}`}>
              {isDevMode ? 'LIVE' : 'OFF'}
            </span>
          </div>
        </button>
      )}
      
      {/* Pause Toggle Button */}
      {!isTitleScreenRef.current && (
        <button 
          onClick={togglePause}
          className="absolute top-6 right-[248px] z-[60] bg-slate-950/90 hover:bg-slate-900/90 text-white p-3 rounded-none border border-cyan-500/30 shadow-md transition-all duration-200 flex items-center justify-center select-none active:scale-95"
          title={isPaused ? (language === 'es' ? 'Reanudar' : 'Resume') : (language === 'es' ? 'Pausar' : 'Pause')}
        >
          {isPaused ? <Play size={20} className="text-emerald-400" /> : <Pause size={20} className="text-amber-400" />}
        </button>
      )}

      {/* Settings Toggle Button */}
      <button 
        onClick={() => setIsGameplaySettingsOpen(true)}
        className="absolute top-6 right-[192px] z-[60] bg-slate-950/90 hover:bg-slate-900/90 text-white p-3 rounded-none border border-cyan-500/30 shadow-md transition-all duration-200 flex items-center justify-center select-none active:scale-95"
        title={language === 'es' ? 'Configuración' : 'Settings'}
      >
        <Settings size={20} className="text-amber-400" />
      </button>

      {/* PAUSED Overlay */}
      {isPaused && !isTitleScreen && (
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-[50] flex flex-col items-center justify-center pointer-events-none">
          <div className="text-6xl font-bold font-mono text-white tracking-[0.2em] animate-pulse drop-shadow-2xl flex flex-col items-center">
            {language === 'es' ? 'PAUSA' : 'PAUSED'}
            <span className="text-xl text-amber-400 font-normal tracking-widest mt-4">
               {language === 'es' ? 'SISTEMAS EN ESPERA' : 'SYSTEMS STANDBY'}
            </span>
          </div>
        </div>
      )}

      {/* Fullscreen Toggle Button */}
      <button 
        onClick={toggleFullscreen}
        className="absolute top-6 right-[136px] z-[60] bg-slate-950/90 hover:bg-slate-900/90 text-white p-3 rounded-none border border-cyan-500/30 shadow-md transition-all duration-200 flex items-center justify-center select-none active:scale-95"
        title={isFullscreen ? (language === 'es' ? 'Salir de pantalla completa' : 'Exit Fullscreen') : (language === 'es' ? 'Pantalla completa' : 'Enter Fullscreen')}
      >
        {isFullscreen ? (
          <Minimize2 size={20} className="text-cyan-400" />
        ) : (
          <Maximize2 size={20} className="text-cyan-400 animate-pulse" />
        )}
      </button>

      {/* Music Mute Toggle Only */}
      <button 
        onClick={toggleMute}
        className="absolute top-6 right-20 z-[60] bg-slate-950/90 hover:bg-slate-900/90 text-white p-3 rounded-none border border-cyan-500/30 shadow-md transition-all duration-200 flex items-center justify-center select-none active:scale-95"
        title={isMusicMuted ? "Unmute Ambient Music" : "Mute Ambient Music"}
      >
        {isMusicMuted ? (
          <VolumeX size={20} className="text-red-400 animate-pulse" />
        ) : (
          <Volume2 size={20} className="text-emerald-400" />
        )}
      </button>

      {/* Home Button (Link) */}
      <a
        href="/"
        className="absolute top-6 right-6 z-[60] bg-slate-950/90 hover:bg-slate-900/90 text-white p-3 rounded-none border border-cyan-500/30 shadow-md transition-colors inline-block"
        title="Return to Home"
      >
        <Home size={24} className="text-cyan-400" />
      </a>

      {/* Retro Game Logs Overlay */}
      {!isTitleScreen && gameLogs.length > 0 && (
        <div id="game-event-logs" className="absolute top-[80px] right-6 z-50 flex flex-col items-end gap-1.5 pointer-events-none select-none max-w-xs sm:max-w-md w-[80vw]">
          {gameLogs.map((log) => (
            <div
              key={log.id}
              style={{ color: log.color, borderColor: `${log.color}40` }}
              className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-widest bg-slate-950/90 px-3 py-1.5 border shadow-[0_0_15px_rgba(0,0,0,0.5)] text-right backdrop-blur-sm animate-fade-in relative overflow-hidden pl-4 pr-3.5"
            >
              <div 
                className="absolute top-0 left-0 w-1 h-full" 
                style={{ backgroundColor: log.color }} 
              />
              {log.text}
            </div>
          ))}
        </div>
      )}

      {/* Title Screen Overlay */}
      {isTitleScreen && (
        <div 
          className="absolute inset-0 z-50 flex flex-col items-center justify-end pb-[8vh] p-4 xs:p-6 sm:p-8 transition-all duration-1000 overflow-hidden"
        >
          {/* Background Image Layer - Scaled and positioned for ideal title placement */}
          <div 
            className="absolute inset-0 z-[-1]"
            style={{
              backgroundImage: "url('/title_bg.png')",
              backgroundSize: 'cover',
              backgroundPosition: 'left top',
              transformOrigin: 'center',
              transform: 'scale(1.25) translate(4%, 7%)',
              imageRendering: 'pixelated'
            }}
          />

          {isTitleQuitOpen ? (
            /* Immersive Disconnected Screen */
            <div className="flex flex-col items-center justify-center space-y-6 text-center select-none max-w-sm mx-auto p-8 rounded-none bg-slate-950/95 border border-cyan-500/30 shadow-2xl backdrop-blur-sm animate-fade-in font-mono">
              <div className="text-lg text-red-500 font-bold tracking-widest uppercase">
                {language === 'es' ? 'CONEXIÓN TERMINADA' : 'CONNECTION TERMINATED'}
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed uppercase tracking-wider">
                {language === 'es' 
                  ? 'SISTEMA EN REPOSO SEGURIDAD. EL POD METROPOL MK.IV SE ENCUENTRA APAGADO.' 
                  : 'SYSTEM IN SECURITY SLEEP MODE. THE METROPOL MK.IV POD IS POWERED OFF.'}
              </p>
              <button 
                onClick={() => { setIsTitleQuitOpen(false); }}
                className="px-6 py-2.5 bg-slate-950 hover:bg-cyan-950/30 border border-cyan-500/20 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-mono text-xs uppercase tracking-widest rounded-none transition-all cursor-pointer"
              >
                {language === 'es' ? 'REGRESAR AL MENÚ' : 'RETURN TO MENU'}
              </button>
            </div>
          ) : isTitleSettingsOpen ? (
            /* Settings Overlay with Tabs */
            <div className="flex flex-col items-start w-full max-w-md mx-auto rounded-none bg-slate-950/95 border border-cyan-500/30 shadow-2xl backdrop-blur-md font-mono text-left select-none animate-fade-in overflow-hidden">
              <div className="p-6 border-b border-cyan-500/20 w-full flex items-center justify-between bg-slate-950">
                <span className="text-cyan-400 text-base uppercase font-bold tracking-widest">{language === 'es' ? 'CONFIGURACIÓN' : 'SETTINGS'}</span>
                <span className="text-[10px] text-slate-500">SYSTEM INTERFACE</span>
              </div>

              {/* Tabs Selector */}
              <div className="w-full grid grid-cols-2 border-b border-cyan-500/10 bg-slate-950/40 p-1">
                <button
                  type="button"
                  onClick={() => setActiveSettingsTab('system')}
                  className={`py-2 px-3 text-[10px] tracking-widest font-bold font-mono uppercase flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                    activeSettingsTab === 'system'
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 shadow-[0_0_8px_rgba(6,182,212,0.1)]'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-slate-900/40'
                  }`}
                >
                  <Sliders size={13} />
                  {language === 'es' ? 'SISTEMA' : 'SYSTEM'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSettingsTab('controls')}
                  className={`py-2 px-3 text-[10px] tracking-widest font-bold font-mono uppercase flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                    activeSettingsTab === 'controls'
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 shadow-[0_0_8px_rgba(6,182,212,0.1)]'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-slate-900/40'
                  }`}
                >
                  <Gamepad2 size={13} />
                  {language === 'es' ? 'CONTROLES' : 'CONTROLS'}
                </button>
              </div>

              {activeSettingsTab === 'system' ? (
                <div className="p-6 w-full space-y-6">
                  {/* Volume Slider Control */}
                  <div className="w-full space-y-2">
                    <div className="flex justify-between text-[11px] text-slate-400 tracking-wider">
                      <span>{language === 'es' ? 'VOLUMEN GLOBAL:' : 'GLOBAL VOLUME:'}</span>
                      <span className="text-cyan-400 font-bold">{isMusicMuted ? "MUTED" : `${Math.round(musicVolume * 100)}%`}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05" 
                      value={musicVolume} 
                      onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                      className="w-full accent-cyan-500 bg-slate-900 border border-cyan-500/20 h-1.5 appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Mute Control */}
                  <div className="w-full flex items-center justify-between text-[11px] text-slate-400 tracking-wider">
                    <span>{language === 'es' ? 'MUTEAR AUDIO:' : 'MUTE AUDIO:'}</span>
                    <button
                      type="button"
                      onClick={() => setIsMusicMuted(!isMusicMuted)}
                      className={`px-3 py-1 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer ${
                        isMusicMuted 
                        ? "bg-red-950/80 border-red-500 text-red-400 animate-pulse" 
                        : "bg-slate-950 border-cyan-500/20 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50"
                      }`}
                    >
                      {isMusicMuted ? "MUTED" : "UNMUTED"}
                    </button>
                  </div>

                  {/* Language Selector in configuration */}
                  <div className="w-full space-y-2">
                    <span className="text-[11px] text-slate-400 tracking-wider uppercase">
                      {language === 'es' ? 'IDIOMA DEL SISTEMA:' : 'SYSTEM LANGUAGE:'}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLanguage('en')}
                        className={`py-2 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer ${
                          language === 'en'
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                            : 'bg-slate-950 border-cyan-500/10 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        ENGLISH
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage('es')}
                        className={`py-2 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer ${
                          language === 'es'
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                            : 'bg-slate-950 border-cyan-500/10 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        ESPAÑOL
                      </button>
                    </div>
                  </div>

                  {/* Asset Pack Selector */}
                  <div className="w-full space-y-2 border-t border-cyan-500/10 pt-4">
                    <span className="text-[11px] text-slate-400 tracking-wider uppercase flex items-center justify-between">
                      <span>{language === 'es' ? 'ESTILO VISUAL / ASSETS:' : 'VISUAL STYLE / PACK:'}</span>
                      <span className="text-[9px] text-cyan-500 font-bold bg-cyan-950/40 px-1 border border-cyan-500/20">TOGGLE</span>
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setUseCustomAssets(false)}
                        className={`py-2 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer flex flex-col items-center justify-center p-2 text-center select-none ${
                          !useCustomAssets
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                            : 'bg-slate-950 border-cyan-500/10 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <span>{language === 'es' ? 'HECHO POR TI' : 'MADE BY YOU'}</span>
                        <span className="text-[8px] opacity-70 mt-0.5">{language === 'es' ? '(ORIGINAL/VECTOR)' : '(FALLBACKS)'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setUseCustomAssets(true)}
                        className={`py-2 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer flex flex-col items-center justify-center p-2 text-center select-none ${
                          useCustomAssets
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                            : 'bg-slate-950 border-cyan-500/10 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <span>{language === 'es' ? 'MIS ASSETS' : 'MY CUSTOM ASSETS'}</span>
                        <span className="text-[8px] opacity-70 mt-0.5">{language === 'es' ? '(PNGS COLOCADOS)' : '(PNG TEXTURES)'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 w-full space-y-4 max-h-[340px] overflow-y-auto custom-scrollbar">
                  <div className="text-[10px] text-slate-400 tracking-widest uppercase font-bold border-b border-cyan-500/10 pb-1.5">
                    {language === 'es' ? 'MANUAL DE ATAJOS Y CONTROLES' : 'PILOT COMMANDS MANIFEST'}
                  </div>

                  <div className="space-y-3">
                    {/* Flight Keys */}
                    <div className="p-3 bg-slate-950/40 border border-slate-900/65 rounded-none space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex gap-1">
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md">W</kbd>
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md">A</kbd>
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md">S</kbd>
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md">D</kbd>
                        </div>
                        <span className="text-[9px] text-slate-505 font-bold font-mono">/</span>
                        <div className="flex gap-0.5">
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-[10px] font-mono font-bold shadow-md">↑</kbd>
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-[10px] font-mono font-bold shadow-md">←</kbd>
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-[10px] font-mono font-bold shadow-md">↓</kbd>
                          <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-[10px] font-mono font-bold shadow-md">→</kbd>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                        {language === 'es' ? 'Propulsores y pilotaje. Teclas W/↑ (Ascenso), A/← (Izquierda), D/→ (Derecha), S/↓ (Descenso y perforado de suelo).' : 'Engine thrusters. W/↑ (Thrust Up), A/← (Hover Left), D/→ (Hover Right), S/↓ (Descend and activate drill below).'}
                      </p>
                    </div>

                    {/* Drill Attack */}
                    <div className="p-3 bg-slate-950/40 border border-slate-900/65 rounded-none space-y-1.5">
                      <div className="flex items-center">
                        <kbd className="px-4 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md uppercase">SPACEBAR</kbd>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                        {language === 'es' ? 'Onda de Pulso de Taladro Extendido. Dispara un pulso sónico destructivo que arrasa sedimentos (Requiere Taladro Nvl. 2+).' : 'Extended Drill Pulse. Fires a heavy kinetic wave of drilling energy in the facing vector (Requires Drill Level 2+).'}
                      </p>
                    </div>

                    {/* Cargo Hold */}
                    <div className="p-3 bg-slate-950/40 border border-slate-900/65 rounded-none space-y-1.5">
                      <div className="flex items-center">
                        <kbd className="px-2 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md">I</kbd>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                        {language === 'es' ? 'Alterna panel de bahía con descripción de minerales, precios de mercado y datos térmicos.' : 'Toggle Cargo Hold menu. View raw minerals, export credits, extraction depth records and coefficients.'}
                      </p>
                    </div>

                    {/* Exit UI */}
                    <div className="p-3 bg-slate-950/40 border border-slate-900/65 rounded-none space-y-1.5">
                      <div className="flex items-center">
                        <kbd className="px-1.5 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-[10px] font-mono font-bold shadow-md">ESC</kbd>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono leading-relaxed">
                        {language === 'es' ? 'Cierra cualquier panel o terminal activa en el hangar de ingeniería, refinería o diques.' : 'Instantly exit any active terminal screen, refinery overlay, save station or holds.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-4 bg-slate-950 w-full border-t border-cyan-500/15 flex justify-end">
                <button 
                  onClick={() => { setIsTitleSettingsOpen(false); }}
                  className="px-6 py-2 border border-cyan-500/50 hover:border-cyan-300 text-cyan-400 bg-cyan-950/30 hover:bg-cyan-500/10 font-bold text-xs uppercase tracking-widest rounded-none transition-all text-center cursor-pointer"
                >
                  {language === 'es' ? 'CONFIRMAR' : 'CONFIRM'}
                </button>
              </div>
            </div>
          ) : isTitleLanguageOpen ? (
            /* Language Selection Overlay */
            <div className="flex flex-col items-start space-y-6 w-full max-w-sm mx-auto p-8 rounded-none bg-slate-950/95 border border-cyan-500/30 shadow-2xl backdrop-blur-md font-mono text-left select-none animate-fade-in">
              <div className="text-cyan-400 text-base uppercase font-bold tracking-widest border-b border-cyan-500/20 pb-2 w-full flex items-center justify-between">
                <span>{language === 'es' ? 'IDIOMA' : 'LANGUAGE'}</span>
                <span className="text-[10px] text-slate-500">SELECT</span>
              </div>
              
              {/* Language Options Toggle Buttons */}
              <div className="w-full flex flex-col space-y-3">
                <button
                  onClick={() => setLanguage('en')}
                  className={`w-full py-3 px-4 border rounded-none font-bold uppercase transition-all flex items-center justify-between cursor-pointer ${
                    language === 'en'
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                      : 'bg-slate-950 border-cyan-500/10 text-slate-400 hover:border-cyan-500/40 hover:text-white'
                  }`}
                >
                  <span>ENGLISH</span>
                  {language === 'en' && <span className="text-cyan-400 text-xs">●</span>}
                </button>
                <button
                  onClick={() => setLanguage('es')}
                  className={`w-full py-3 px-4 border rounded-none font-bold uppercase transition-all flex items-center justify-between cursor-pointer ${
                    language === 'es'
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                      : 'bg-slate-950 border-cyan-500/10 text-slate-400 hover:border-cyan-500/40 hover:text-white'
                  }`}
                >
                  <span>ESPAÑOL</span>
                  {language === 'es' && <span className="text-cyan-400 text-xs">●</span>}
                </button>
              </div>

              <button 
                onClick={() => { setIsTitleLanguageOpen(false); }}
                className="w-full py-3 mt-2 border border-cyan-500/50 hover:border-cyan-300 text-cyan-400 bg-cyan-950/30 hover:bg-cyan-500/10 font-bold text-xs uppercase tracking-widest rounded-none transition-all text-center cursor-pointer"
              >
                {language === 'es' ? 'CONFIRMAR' : 'CONFIRM'}
              </button>
            </div>
          ) : isIntroStoryOpen ? (
            /* Intro Story Terminal Overlay */
            <div className="flex flex-col items-center justify-center space-y-6 w-full max-w-2xl mx-auto p-8 rounded-none bg-slate-950/95 border border-cyan-500/30 shadow-2xl backdrop-blur-md animate-fade-in font-mono">
              <div className="text-left w-full space-y-4">
                <p className="text-cyan-400 font-bold uppercase tracking-[0.2em] animate-pulse">
                  {language === 'es' ? 'SISTEMA INICIALIZANDO...' : 'SYSTEM INITIALIZING...'}
                </p>
                <div className="text-slate-300 text-sm sm:text-base leading-relaxed tracking-wide space-y-4">
                  <p>{language === 'es' ? 'AÑO 2142.' : 'YEAR 2142.'}</p>
                  {introStoryStep >= 1 && (
                    <p className="animate-fade-in">{language === 'es' 
                      ? "La superficie de la Tierra ha sido agotada comercialmente. Los recursos escasean." 
                      : "Earth's surface has been commercially exhausted. Resources are scarce."}</p>
                  )}
                  {introStoryStep >= 2 && (
                    <p className="animate-fade-in text-cyan-400">{language === 'es'
                      ? "Como Operador Minero contratista para la Megacorporación, tu tarea es simple:"
                      : "As a contract Mining Operator for the Megacorporation, your task is simple:"}</p>
                  )}
                  {introStoryStep >= 3 && (
                    <p className="animate-fade-in font-bold text-amber-400 uppercase text-lg text-center tracking-widest">{language === 'es'
                      ? "Excavar. Recolectar. Sobrevivir."
                      : "Dig. Collect. Survive."}</p>
                  )}
                  {introStoryStep >= 4 && (
                    <p className="animate-fade-in text-red-400">{language === 'es'
                      ? "Tu deuda actual de equipo es de 1,000,000 Créditos. El subsuelo no perdona."
                      : "Your current equipment debt is 1,000,000 Credits. The underground is unforgiving."}</p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end w-full pt-4 border-t border-cyan-500/20">
                {introStoryStep < 4 && (
                  <button 
                    onClick={() => {
                        setIntroStoryStep(4);
                    }}
                    className="px-4 py-2 text-slate-500 hover:text-slate-300 font-mono text-xs uppercase tracking-widest transition-all cursor-pointer mr-auto"
                  >
                    {language === 'es' ? 'Omitir' : 'Skip'}
                  </button>
                )}
                <button 
                  onClick={() => {
                    if (introStoryStep < 4) {
                      setIntroStoryStep(introStoryStep + 1);
                    } else {
                      setIsIntroStoryOpen(false);
                      setIsTitleScreen(false);
                      isTitleScreenRef.current = false;
                      if (audioRef.current && audioRef.current.paused && !isMusicMuted) {
                        audioRef.current.play().catch(e => console.warn(e));
                      }
                    }
                  }}
                  className="px-6 py-2.5 bg-slate-950 hover:bg-cyan-950/35 border border-cyan-500/30 hover:border-cyan-400 text-slate-300 hover:text-cyan-400 font-mono text-xs uppercase tracking-widest rounded-none transition-all cursor-pointer"
                >
                  {introStoryStep < 4 
                    ? (language === 'es' ? 'Siguiente >>' : 'Next >>') 
                    : (language === 'es' ? 'Comenzar Operación' : 'Begin Operation')}
                </button>
              </div>
            </div>
          ) : isCharacterSelectOpen ? (
            /* Character Selection Screen */
            <div className="flex flex-col items-center space-y-4 w-full max-w-2xl mx-auto p-4 sm:p-6 rounded-none bg-slate-950/95 border border-cyan-500/30 shadow-2xl backdrop-blur-md font-mono select-none animate-fade-in relative text-white">
              <style>{`
                @keyframes scan-beam {
                  0% { top: 0%; }
                  50% { top: 100%; }
                  100% { top: 0%; }
                }
              `}</style>
              
              <div className="text-center space-y-1">
                <div className="text-cyan-400 text-[10px] sm:text-xs tracking-[0.25em] uppercase font-bold animate-pulse">
                  {language === 'es' ? '✦ SELECCIÓN DE PILOTOS CORP ✦' : '✦ CORP PILOT REGISTRY ✦'}
                </div>
                <h2 className="text-white text-xl sm:text-2xl font-black uppercase tracking-wider">
                  {language === 'es' ? 'ESCOGER MINERO' : 'SELECT MINER'}
                </h2>
              </div>

              {/* Character selection container holding Select_pj.png */}
              <div className="relative w-full max-w-xl aspect-[16/9] border-2 border-cyan-500/20 overflow-hidden bg-black/40 rounded-none shadow-[0_0_25px_rgba(0,0,0,0.8)]">
                <img 
                  src="/Select_pj.png" 
                  alt="Select Miner" 
                  className="w-full h-full object-cover select-none pointer-events-none"
                />

                {/* Left Side: Male Pilot Hover Trigger & Bar Effects */}
                <div 
                  onMouseEnter={() => setSelectedMinerGender('male')}
                  onClick={() => handleSelectCharacterAndStart('male')}
                  className={`absolute top-0 left-0 w-1/2 h-full cursor-pointer flex flex-col justify-end p-3 transition-all duration-300 ${
                    selectedMinerGender === 'male' 
                      ? 'bg-cyan-500/10 border-r-2 border-cyan-400 shadow-[inset_10px_0_30px_rgba(34,211,238,0.15)]' 
                      : 'hover:bg-cyan-500/5'
                  }`}
                >
                  {/* Glowing full-height laser bars on the boundaries on hover */}
                  <div className={`absolute inset-0 border border-cyan-400/50 pointer-events-none transition-all duration-300 ${
                    selectedMinerGender === 'male' ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`} />
                  
                  {/* Horizontal scanning bar */}
                  {selectedMinerGender === 'male' && (
                    <div className="absolute left-0 w-full h-[3px] bg-cyan-400/80 animate-[scan-beam_2s_infinite_linear] pointer-events-none shadow-[0_0_8px_rgba(34,211,238,1)]" />
                  )}

                  {/* Text Badge for Pilot Masculino */}
                  <div className={`w-fit py-1 px-2.5 rounded-none border font-mono text-[9px] sm:text-xs font-bold uppercase transition-all duration-300 bg-slate-950/90 z-10 ${
                    selectedMinerGender === 'male'
                      ? 'border-cyan-400 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                      : 'border-slate-800 text-slate-500'
                  }`}>
                    {language === 'es' ? '◀ SUJETO: LEÓN (MASCULINO)' : '◀ SUBJECT: LEON (MALE)'}
                  </div>
                </div>

                {/* Right Side: Female Pilot Hover Trigger & Bar Effects */}
                <div 
                  onMouseEnter={() => setSelectedMinerGender('female')}
                  onClick={() => handleSelectCharacterAndStart('female')}
                  className={`absolute top-0 right-0 w-1/2 h-full cursor-pointer flex flex-col justify-end items-end p-3 transition-all duration-300 ${
                    selectedMinerGender === 'female' 
                      ? 'bg-rose-500/10 border-l-2 border-rose-400 shadow-[inset_-10px_0_30px_rgba(244,63,94,0.15)]' 
                      : 'hover:bg-rose-500/5'
                  }`}
                >
                  {/* Glowing full-height laser bars on the boundaries on hover */}
                  <div className={`absolute inset-0 border border-rose-400/50 pointer-events-none transition-all duration-300 ${
                    selectedMinerGender === 'female' ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`} />

                  {/* Horizontal scanning bar */}
                  {selectedMinerGender === 'female' && (
                    <div className="absolute left-0 w-full h-[3px] bg-rose-400/80 animate-[scan-beam_2s_infinite_linear] pointer-events-none shadow-[0_0_8px_rgba(244,63,94,1)]" />
                  )}

                  {/* Text Badge for Pilot Femenino */}
                  <div className={`w-fit py-1 px-2.5 rounded-none border font-mono text-[9px] sm:text-xs font-bold uppercase transition-all duration-300 bg-slate-950/90 z-10 ${
                    selectedMinerGender === 'female'
                      ? 'border-rose-400 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                      : 'border-slate-800 text-slate-500'
                  }`}>
                    {language === 'es' ? 'SUJETA: ELENA (FEMENINA) ▶' : 'SUBJECT: ELENA (FEMALE) ▶'}
                  </div>
                </div>
              </div>

              {/* Bio summary cards */}
              <div className="w-full max-w-xl h-[48px] sm:h-[50px] flex items-center justify-center text-center px-4 py-1.5 bg-slate-950/60 rounded-none border border-cyan-500/20 text-[10px] sm:text-xs leading-relaxed text-slate-300 transition-all font-mono uppercase">
                {selectedMinerGender === 'male' ? (
                  language === 'es' 
                    ? "Biólogo de Sistemas Terrestres. Especializado en análisis de densidades corticales y super-aleaciones metálicas." 
                    : "Terrestrial Systems Biologist. Specialized in cortical density analysis and metal super-alloys."
                ) : (
                  language === 'es' 
                    ? "Ingeniera de Excavación Táctica. Veterana de la exploración minera profunda en el Sector Orbital Sigma-9." 
                    : "Tactical Excavation Engineer. Veteran of deep mining exploration in the Sigma-9 Orbital Sector."
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 w-full max-w-xl">
                <button
                  type="button"
                  onClick={() => setIsCharacterSelectOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-cyan-950/30 border border-cyan-500/20 hover:border-cyan-400 text-slate-400 hover:text-cyan-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-none transition-all cursor-pointer"
                >
                  {language === 'es' ? 'ATRÁS' : 'BACK'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCharacterAndStart(selectedMinerGender)}
                  className={`flex-1 py-3 text-[10px] sm:text-xs font-black uppercase tracking-wider rounded-none transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    selectedMinerGender === 'male'
                      ? 'bg-cyan-950/50 border border-cyan-500/50 hover:bg-cyan-500/15 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                      : 'bg-rose-950/50 border border-rose-500/50 hover:bg-rose-500/15 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                  }`}
                >
                  <span>
                    {language === 'es' 
                      ? "CONFIRMAR Y REGISTRAR PILOTO" 
                      : "CONFIRM & REGISTER PILOT"}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Retro HUD Selection Menu */
            <div className="flex flex-col items-center py-6 sm:py-10 px-6 sm:px-12 bg-slate-950/90 border border-cyan-500/30 shadow-2xl min-w-[305px] sm:min-w-[450px] relative rounded-none backdrop-blur-sm">
              {/* Options Panel */}
              <div className="flex flex-col items-center justify-center space-y-[2vh] md:space-y-5 w-full text-center">
                
                {/* 1. Start Game */}
                <button
                  onClick={() => {
                    const saveExists = localStorage.getItem('minersim_save_v1') !== null;
                    if (saveExists) {
                      handleStartMision();
                    } else {
                      setIsCharacterSelectOpen(true);
                    }
                  }}
                  onMouseEnter={() => setSelectedTitleOption(0)}
                  style={{
                    textShadow: selectedTitleOption === 0 
                      ? '0 0 12px rgba(245,158,11,0.9), 0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)' 
                      : '0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)'
                  }}
                  className={`group font-mono text-[4.2vh] xs:text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-[0.2em] transition-all duration-300 flex justify-center w-full select-none cursor-pointer ${
                    selectedTitleOption === 0 
                      ? 'text-amber-400 scale-[1.08]' 
                      : 'text-[#F5F5ED] hover:text-white hover:scale-102'
                  }`}
                >
                  {localStorage.getItem('minersim_save_v1') !== null ? (language === 'es' ? 'Continuar Partida' : 'Continue Game') : (language === 'es' ? 'Iniciar Juego' : 'Start Game')}
                </button>
 
                {/* 1.5. New Game */}
                {localStorage.getItem('minersim_save_v1') !== null && (
                  <button
                    onClick={() => {
                        localStorage.removeItem('minersim_save_v1');
                        window.location.reload();
                    }}
                    onMouseEnter={() => setSelectedTitleOption(4)}
                    style={{
                      textShadow: selectedTitleOption === 4 
                        ? '0 0 12px rgba(245,158,11,0.9), 0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)' 
                        : '0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)'
                    }}
                    className={`group font-mono text-[4.2vh] xs:text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-[0.2em] transition-all duration-300 flex justify-center w-full select-none cursor-pointer ${
                      selectedTitleOption === 4 
                        ? 'text-amber-400 scale-[1.08]' 
                        : 'text-[#F5F5ED] hover:text-white hover:scale-102'
                    }`}
                  >
                    {language === 'es' ? 'Nueva Partida' : 'New Game'}
                  </button>
                )}
 
                {/* 2. Settings */}
                <button
                  onClick={() => setIsTitleSettingsOpen(true)}
                  onMouseEnter={() => setSelectedTitleOption(1)}
                  style={{
                    textShadow: selectedTitleOption === 1 
                      ? '0 0 12px rgba(245,158,11,0.9), 0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)' 
                      : '0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)'
                  }}
                  className={`group font-mono text-[4.2vh] xs:text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-[0.2em] transition-all duration-300 flex justify-center w-full select-none cursor-pointer ${
                    selectedTitleOption === 1 
                      ? 'text-amber-400 scale-[1.08]' 
                      : 'text-[#F5F5ED] hover:text-white hover:scale-102'
                  }`}
                >
                  {language === 'es' ? 'Ajustes' : 'Settings'}
                </button>
 
                {/* 3. Languages */}
                <button
                  onClick={() => setIsTitleLanguageOpen(true)}
                  onMouseEnter={() => setSelectedTitleOption(2)}
                  style={{
                    textShadow: selectedTitleOption === 2 
                      ? '0 0 12px rgba(245,158,11,0.9), 0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)' 
                      : '0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)'
                  }}
                  className={`group font-mono text-[4.2vh] xs:text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-[0.2em] transition-all duration-300 flex justify-center w-full select-none cursor-pointer ${
                    selectedTitleOption === 2 
                      ? 'text-amber-400 scale-[1.08]' 
                      : 'text-[#F5F5ED] hover:text-white hover:scale-102'
                  }`}
                >
                  {language === 'es' ? 'Idiomas' : 'Languages'}
                </button>
  
                {/* 4. Quit */}
                <button
                  onClick={() => setIsTitleQuitOpen(true)}
                  onMouseEnter={() => setSelectedTitleOption(3)}
                  style={{
                    textShadow: selectedTitleOption === 3 
                      ? '0 0 12px rgba(245,158,11,0.9), 0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)' 
                      : '0 4px 8px rgba(0,0,0,1), 0 1px 2px rgba(0,0,0,1)'
                  }}
                  className={`group font-mono text-[4.2vh] xs:text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-[0.2em] transition-all duration-300 flex justify-center w-full select-none cursor-pointer ${
                    selectedTitleOption === 3 
                      ? 'text-amber-400 scale-[1.08]' 
                      : 'text-[#F5F5ED] hover:text-white hover:scale-102'
                  }`}
                >
                  {language === 'es' ? 'Salir' : 'Quit'}
                </button>
  
              </div>
            </div>
          )}
        </div>
      )}

      {/* Game Over / Hull Destruction Modal */}
      {/* Game Over Modal */}
      {isGameOverOpen && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-[60] p-4">
          {/* Game Over Container tailored to the pixel art frame proportions */}
          <div 
            className="relative w-full max-w-[480px] aspect-[3/4] max-h-[90vh] shadow-2xl flex flex-col items-center justify-center"
            style={{ 
              backgroundImage: "url('/game_over_bg.png')",
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              imageRendering: 'pixelated'
            }}
          >
            {/* TOP BOX: Title */}
            <div className="absolute top-[2%] left-[10%] w-[80%] h-[7%] flex flex-col items-center justify-center text-center px-2">
              <h2 className="text-[2vh] sm:text-lg md:text-xl font-bold font-mono text-red-500 tracking-widest uppercase drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                {language === 'es' ? 'VEHÍCULO DESTRUIDO' : 'VEHICLE DESTROYED'}
              </h2>
            </div>
            
            {/* STATS BOX: Below the boss */}
            <div className="absolute top-[55%] left-[8%] w-[84%] flex flex-col items-center justify-center py-[2%] text-center">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:gap-y-2 text-[1.2vh] sm:text-xs md:text-sm font-mono text-white drop-shadow-[0_4px_4px_rgba(0,0,0,1)] font-bold tracking-wide w-full px-1 sm:px-4 uppercase">
                <div className="flex justify-between w-full drop-shadow-[0_4px_6px_rgba(0,0,0,1)]">
                  <span className="text-slate-100">{language === 'es' ? 'Dinero Generado:' : 'Money Earned:'}</span>
                  <span className="text-emerald-300">${shopStats?.moneyEarned || 0}</span>
                </div>
                <div className="flex justify-between w-full drop-shadow-[0_4px_6px_rgba(0,0,0,1)]">
                  <span className="text-slate-100">{language === 'es' ? 'Dinero Gastado:' : 'Money Spent:'}</span>
                  <span className="text-red-300">${shopStats?.moneySpent || 0}</span>
                </div>
                <div className="flex justify-between w-full drop-shadow-[0_4px_6px_rgba(0,0,0,1)]">
                  <span className="text-slate-100">{language === 'es' ? 'Días Sobrevividos:' : 'Days Survived:'}</span>
                  <span className="text-amber-300">{shopStats?.daysSurvived || 0}</span>
                </div>
                <div className="flex justify-between w-full drop-shadow-[0_4px_6px_rgba(0,0,0,1)]">
                  <span className="text-slate-100">{language === 'es' ? 'Total Mejoras:' : 'Total Upgrades:'}</span>
                  <span className="text-sky-300">
                    {((shopStats?.drillLevel || 1) + (shopStats?.fuelLevel || 1) + (shopStats?.cargoLevel || 1) - 3) || 0}
                  </span>
                </div>
                <div className="flex justify-between w-full col-span-2 mt-1 sm:mt-2 drop-shadow-[0_4px_6px_rgba(0,0,0,1)]">
                  <span className="text-slate-100">{language === 'es' ? 'Minerales Minados:' : 'Minerals Mined:'}</span>
                  <span className="text-purple-300">{shopStats?.mineralsMined || 0}</span>
                </div>
              </div>
            </div>

            {/* BOTTOM BOX: Content & Actions */}
            <div className="absolute bottom-[2%] left-[9%] w-[82%] h-[16%] flex flex-col items-center justify-center py-[1%] px-[2%]">
              {/* Load Save Button */}
              {localStorage.getItem('minersim_save_v1') !== null && (
                <button
                  onClick={() => {
                    if (gameAPIRef.current) {
                      gameAPIRef.current.loadGameFromState();
                    }
                    setIsGameOverOpen(false);
                    isGameOverOpenRef.current = false;
                  }}
                  className="w-[95%] h-[45%] mt-0 bg-cyan-950/80 border border-cyan-500/50 hover:bg-cyan-500/20 text-cyan-400 font-bold font-mono rounded-none transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)] uppercase tracking-widest text-[1.4vh] sm:text-xs md:text-sm flex items-center justify-center gap-2 mb-1 cursor-pointer"
                >
                  <Save size={16} className="opacity-85" />
                  {language === 'es' ? 'CARGAR ÚLTIMO GUARDADO' : 'LOAD LATEST SAVE'}
                </button>
              )}
              {/* Reset Button */}
              <button
                onClick={() => {
                  if (gameAPIRef.current) {
                    gameAPIRef.current.hardResetGame();
                  }
                  setIsGameOverOpen(false);
                  isGameOverOpenRef.current = false;
                }}
                className={`w-[95%] ${localStorage.getItem('minersim_save_v1') !== null ? 'h-[45%]' : 'h-[60%] mt-[2%]'} bg-red-950/80 border border-red-500 hover:bg-red-500/20 hover:scale-[1.02] text-red-400 font-bold font-mono rounded-none transition-all shadow-[0_0_15px_rgba(220,38,38,0.2)] uppercase tracking-widest text-[1.4vh] sm:text-sm md:text-base flex items-center justify-center gap-2 cursor-pointer`}
              >
                <X size={16} className="opacity-80" />
                {language === 'es' ? 'REINICIAR SISTEMAS' : 'REBOOT SYSTEMS'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Out of Fuel Distress Modal */}
      {isNoFuelOpen && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center z-[60] p-4">
          <div 
            className="relative w-full max-w-[480px] aspect-[3/4] max-h-[90vh] shadow-2xl flex flex-col items-center justify-center"
            style={{ 
               backgroundImage: "url('/out_of_fuel_bg.png')",
               backgroundSize: '100% 100%',
               backgroundRepeat: 'no-repeat',
               backgroundPosition: 'center',
               imageRendering: 'pixelated'
            }}
          >
            {/* TOP BOX: Title */}
            <div className="absolute top-[2%] left-[10%] w-[80%] h-[7%] flex flex-col items-center justify-center text-center px-2">
              <h2 className="text-[2vh] sm:text-lg md:text-xl font-bold font-mono text-yellow-500 tracking-widest uppercase drop-shadow-[0_4px_4px_rgba(0,0,0,1)]">
                {language === 'es' ? 'PROPULSOR SIN COMBUSTIBLE' : 'THRUSTER FUEL DEPLETED'}
              </h2>
            </div>
            
            {/* BOTTOM BOX: Content & Actions */}
            <div className="absolute bottom-[20%] left-[9%] w-[82%] h-[17%] flex flex-col items-center justify-center py-[1%] px-[2%] text-center">
              <p className="font-mono text-white text-[1.4vh] sm:text-sm drop-shadow-[0_4px_4px_rgba(0,0,0,1)] font-bold tracking-wide">
                {language === 'es' 
                  ? 'Activa la red de teletransporte de rescate de inmediato. Se aplicará una tarifa.'
                  : 'Activate the teleportation rescue grid immediately. A fee will be applied.'}
              </p>
              
              <div className="mt-2 w-full flex justify-between px-2 sm:px-4 font-mono text-[1.2vh] sm:text-[10px] md:text-xs text-yellow-300 drop-shadow-[0_4px_4px_rgba(0,0,0,1)] font-bold uppercase">
                <span className="flex gap-1 items-center">
                   {language === 'es' ? 'PENALIZACIÓN:' : 'PENALTY:'} <span className="text-red-450 font-bold">{shopStats?.isNearBase ? '10%' : '90%'} CREDIT($) LOSS</span>
                </span>
              </div>
            </div>

            <div className="absolute bottom-[2%] left-[9%] w-[82%] h-[16%] flex flex-col items-center justify-center py-[1%] px-[2%]">
              {/* Load Save Button */}
              {localStorage.getItem('minersim_save_v1') !== null && (
                <button
                  onClick={() => {
                    if (gameAPIRef.current) {
                      gameAPIRef.current.loadGameFromState();
                    }
                    setIsNoFuelOpen(false);
                    isNoFuelOpenRef.current = false;
                  }}
                  className="w-[95%] h-[45%] mt-0 bg-cyan-950/80 border border-cyan-500/50 hover:bg-cyan-500/20 text-cyan-400 font-bold font-mono rounded-none transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)] uppercase tracking-widest text-[1.4vh] sm:text-xs md:text-sm flex items-center justify-center gap-2 mb-1 cursor-pointer"
                >
                  <Save size={16} className="opacity-80" />
                  {language === 'es' ? 'CARGAR ÚLTIMO GUARDADO' : 'LOAD LATEST SAVE'}
                </button>
              )}
              {/* Rescue Button */}
              <button
                onClick={() => {
                  if (gameAPIRef.current) {
                    gameAPIRef.current.distressRescue();
                  }
                  setIsNoFuelOpen(false);
                  isNoFuelOpenRef.current = false;
                }}
                className={`w-[95%] ${localStorage.getItem('minersim_save_v1') !== null ? 'h-[45%]' : 'h-[60%] mt-[2%]'} bg-amber-500 hover:bg-amber-400 text-slate-950 font-black font-mono rounded-none transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)] uppercase tracking-widest text-[1.4vh] sm:text-sm md:text-base flex items-center justify-center gap-2 cursor-pointer`}
              >
                <AlertTriangle size={16} className="opacity-80" />
                {language === 'es' ? 'ACTIVAR TELETRANSPORTE' : 'ACTIVATE TELEPORTATION'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reward Popup */}
      {rewardPopup && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-955 border-2 border-cyan-500/50 rounded-none shadow-2xl shadow-cyan-500/10 w-full max-w-sm overflow-hidden font-mono">
            <div className="p-8 text-center bg-slate-950 flex flex-col items-center">
              <div className="w-16 h-16 bg-cyan-950/50 border border-cyan-500/30 rounded-none flex items-center justify-center mb-6">
                <DollarSign size={32} className="text-cyan-400 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">
                {language === 'es' ? '¡RECOMPENSA COMPENSADA!' : 'COEFFICIENT ACHIEVED!'}
              </h2>
              <p className="text-slate-450 mb-6 text-sm uppercase">
                {language === 'es' ? 'Profundidad Registrada: ' : 'Registered Depth Point: '}
                <span className="text-cyan-400 font-bold">{Math.abs(parseInt(rewardPopup.ms))}m</span>
              </p>
              <div className="bg-slate-900 border border-cyan-500/20 rounded-none p-6 w-full mb-8">
                <p className="text-xs text-slate-400 uppercase tracking-widest mb-2 font-bold">
                  {language === 'es' ? 'Bono de Subvención' : 'Corporate Yield Bonus'}
                </p>
                <div className="text-3xl font-bold text-amber-400 flex items-center justify-center gap-2">
                  <DollarSign size={24} />
                  {rewardPopup.amount}
                </div>
              </div>
              <button
                onClick={() => setRewardPopup(null)}
                className="w-full py-4 border border-cyan-500/50 hover:border-cyan-300 text-cyan-400 bg-cyan-950/35 hover:bg-cyan-500/15 font-bold rounded-none transition-colors duration-200 uppercase tracking-widest text-xs cursor-pointer"
              >
                {language === 'es' ? 'Confirmar' : 'Acknowledge'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refinery Modal */}
      {isRefineryOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-lg overflow-hidden transition-all duration-300 flex flex-col h-[600px] font-mono">
            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-cyan-500/20 shrink-0">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 uppercase tracking-wider">
                <DollarSign className="text-cyan-400 animate-pulse" size={24} />
                {language === 'es' ? 'REFINERÍA DE MINERAL' : 'ORE REFINERY'}
              </h2>
              <button 
                onClick={() => {
                   setIsRefineryOpen(false);
                   isRefineryOpenRef.current = false;
                }} 
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-4">
              <div className="bg-slate-950/60 border border-cyan-500/20 rounded-none p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Package size={64} className="text-cyan-400" />
                </div>
                <p className="text-cyan-500 text-xs mb-1 uppercase font-bold tracking-wider">
                  {language === 'es' ? 'Valor Estimado de Carga' : 'Estimated Ore Value'}
                </p>
                <p className="text-3xl font-bold text-amber-400 font-mono">
                  ${inventoryState.reduce((total, id) => {
                    const min = MINERALS[id as number];
                    return total + (min ? min.price : 0);
                  }, 0)}
                </p>
                <p className="text-slate-500 text-[10px] mt-2 font-mono uppercase tracking-wider">
                  {inventoryState.length} / {shopStats?.maxCargo || 0} {language === 'es' ? 'MINERALES EN COMPARTIMIENTOS' : 'ORES IN HOLDS'}
                </p>
              </div>

              <div className="space-y-2">
                {inventoryState.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-cyan-500/10 p-6">
                    <Package size={40} className="mx-auto mb-3 text-cyan-500/40" />
                    <p className="text-slate-400 font-bold uppercase tracking-wider text-sm">
                      {language === 'es' ? 'Compartimientos de carga vacíos' : 'Cargo holds are empty'}
                    </p>
                    <p className="text-slate-500 text-xs mt-1 uppercase tracking-tight">
                      {language === 'es' 
                        ? 'Desciende a las profundidades para extraer elementos valiosos.' 
                        : 'Deploy to the deep below to extract valuable elements.'}
                    </p>
                  </div>
                ) : (
                  // Group items for display
                  Object.entries(
                    inventoryState.reduce((acc, id) => {
                      acc[id] = (acc[id] || 0) + 1;
                      return acc;
                    }, {} as Record<number, number>)
                  ).map(([idStr, count]) => {
                    const id = parseInt(idStr);
                    const minMapped = getMineralUI(id, language);
                    if (!minMapped) return null;
                    return (
                      <div key={id} className="bg-slate-950/40 border border-cyan-500/15 rounded-none p-3 flex justify-between items-center hover:border-cyan-500/30 transition-all font-mono">
                        <div className="flex items-center gap-3">
                          <MineralIcon id={id} minMapped={minMapped} sizeClass="w-10 h-10" overrideSize={40} useCustomAssets={useCustomAssets} />
                          <div>
                            <p className="text-white font-bold text-sm tracking-tight uppercase">{minMapped.name}</p>
                            <p className="text-slate-400 text-xs font-mono">{Number(count)}x at ${minMapped.price}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-amber-400 font-bold font-mono">+${minMapped.price * Number(count)}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Footer */}
            {inventoryState.length > 0 && (
              <div className="bg-slate-950 p-6 border-t border-cyan-500/25 shrink-0">
                <button
                  onClick={() => {
                    if (gameAPIRef.current) {
                      gameAPIRef.current.sellCargo();
                      setInventoryState([]);
                    }
                  }}
                  className="w-full bg-cyan-950/50 hover:bg-cyan-500/20 border border-cyan-500 hover:border-cyan-300 text-cyan-400 font-bold py-4 rounded-none transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-widest text-sm"
                >
                  <DollarSign size={18} />
                  {language === 'es' ? 'Vender Todo el Mineral' : 'Sell All Ores'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fuel Station Modal */}
      {isFuelStationOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-lg overflow-hidden transition-all duration-300 flex flex-col h-[550px] font-mono">
            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-cyan-500/25 shrink-0">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 uppercase tracking-wider">
                <Fuel className="text-cyan-400 animate-pulse" size={24} />
                {language === 'es' ? 'SISTEMA DE SERVICIO POD' : 'POD SERVICES DEPOT'}
              </h2>
              <button 
                onClick={() => {
                   setIsFuelStationOpen(false);
                   isFuelStationOpenRef.current = false;
                }} 
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6">
              {/* Status Section */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950/60 border border-cyan-500/20 rounded-none p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block mb-1">
                      {language === 'es' ? '⚡ RESERVA ENERGÍA' : '⚡ POWER ENERGY RES'}
                    </span>
                    <span className="text-xl font-bold text-white font-mono">
                      {shopStats?.fuel !== undefined ? Math.floor(shopStats.fuel) : 0} <span className="text-slate-500 text-xs font-normal">/ {shopStats?.maxFuel || 50} L</span>
                    </span>
                  </div>
                  {/* Micro Progress Bar */}
                  <div className="w-full bg-slate-900 border border-cyan-500/20 rounded-none h-1.5 mt-3 overflow-hidden">
                    <div 
                      className="bg-cyan-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, ((shopStats?.fuel || 0) / (shopStats?.maxFuel || 50)) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-cyan-500/20 rounded-none p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                      {language === 'es' ? '❤️ PLACAS DE CASCO' : '❤️ POD HULL PLATING'}
                    </span>
                    <span className="text-xl font-bold text-white font-mono">
                      {shopStats?.hp !== undefined ? Math.round(shopStats.hp) : 0} <span className="text-slate-500 text-xs font-normal">/ 100 HP</span>
                    </span>
                  </div>
                  {/* Micro Progress Bar */}
                  <div className="w-full bg-slate-900 border border-cyan-500/20 rounded-none h-1.5 mt-3 overflow-hidden">
                    <div 
                      className="bg-cyan-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (shopStats?.hp || 0))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Player Balance Wallet */}
              <div className="bg-slate-950/60 border border-cyan-500/20 rounded-none p-4 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <DollarSign size={64} className="text-cyan-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-0.5">
                    {language === 'es' ? 'Saldo Disponible' : 'Available Balance'}
                  </p>
                  <p className="text-2xl font-black text-amber-400 font-mono flex items-center gap-1">
                    <DollarSign size={20} className="stroke-[3]" />
                    {devInfiniteMoney ? (language === 'es' ? 'Infinito' : 'Infinite') : (shopStats?.money !== undefined ? Number(shopStats.money).toFixed(2) : '0.00')}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-500 font-semibold uppercase leading-tight max-w-[150px]">
                  {language === 'es' ? 'Vende minerales para obtener créditos.' : 'Unload ores at refinery for credits.'}
                </div>
              </div>

              {/* Purchases Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-cyan-500/10 pb-1">
                  {language === 'es' ? 'OPCIONES DE SUMINISTROS' : 'LOGISTIC PURCHASE MODULES'}
                </h3>

                {/* Energy Refill Row */}
                <div className="bg-slate-950/45 border border-cyan-500/15 rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-2 text-sm uppercase">
                      <Fuel size={16} className="text-cyan-400" />
                      {language === 'es' ? 'Cargar Energía' : 'Refuel Propulsion'}
                    </h4>
                    <p className="text-slate-400 text-[11px] mt-0.5 leading-tight">
                      {language === 'es' 
                        ? 'Recarga tu tanque de propulsores para mantener la elevación ($0.5 por Litro).' 
                        : 'Refuel chemical tanks to maintain full thruster elevation ($0.5 per L).'}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => {
                        if (gameAPIRef.current) {
                          gameAPIRef.current.buyFuelLiters(10);
                          setShopStats(gameAPIRef.current.getStats());
                        }
                      }}
                      disabled={(shopStats?.fuel || 0) >= (shopStats?.maxFuel || 50) || (shopStats?.money || 0) <= 0}
                      className="px-3 py-2 bg-cyan-950/20 hover:bg-cyan-500/25 disabled:opacity-30 disabled:hover:bg-cyan-950/20 text-cyan-400 font-bold rounded-none text-xs border border-cyan-500/30 transition cursor-pointer"
                    >
                      +10L ($5)
                    </button>
                    <button
                      onClick={() => {
                        if (gameAPIRef.current) {
                          gameAPIRef.current.buyFuelFull();
                          setShopStats(gameAPIRef.current.getStats());
                        }
                      }}
                      disabled={(shopStats?.fuel || 0) >= (shopStats?.maxFuel || 50) || (shopStats?.money || 0) <= 0}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-30 disabled:hover:bg-cyan-500 text-slate-950 font-bold rounded-none text-xs transition uppercase tracking-wide cursor-pointer"
                    >
                      {language === 'es' ? 'Llenar' : 'Fill up'}
                    </button>
                  </div>
                </div>

                {/* Hull Repair Row */}
                <div className="bg-slate-950/45 border border-cyan-500/15 rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-2 text-sm uppercase">
                      <Wrench size={16} className="text-teal-400" />
                      {language === 'es' ? 'Reparar Placas' : 'Reconstruct Hull'}
                    </h4>
                    <p className="text-slate-400 text-[11px] mt-0.5 leading-tight">
                      {language === 'es' 
                        ? 'Repara microfracturas térmicas y restaura blindaje de la nave ($1 por 4 HP).' 
                        : 'Mend structural plating friction fractures ($1 per 4 HP).'}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => {
                        if (gameAPIRef.current) {
                          gameAPIRef.current.repairDamage(10);
                          setShopStats(gameAPIRef.current.getStats());
                        }
                      }}
                      disabled={(shopStats?.hp || 0) >= 100 || (shopStats?.money || 0) < 2.5}
                      className="px-3 py-2 bg-cyan-950/20 hover:bg-cyan-500/25 disabled:opacity-30 disabled:hover:bg-cyan-950/20 text-cyan-400 font-bold rounded-none text-xs border border-cyan-500/30 transition cursor-pointer"
                    >
                      +10HP ($2.5)
                    </button>
                    <button
                      onClick={() => {
                        if (gameAPIRef.current) {
                          gameAPIRef.current.repairDamageFull();
                          setShopStats(gameAPIRef.current.getStats());
                        }
                      }}
                      disabled={(shopStats?.hp || 0) >= 100 || (shopStats?.money || 0) < 0.25}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-30 disabled:hover:bg-cyan-500 text-slate-950 font-bold rounded-none text-xs transition uppercase tracking-wide cursor-pointer"
                    >
                      {language === 'es' ? 'Reparar Todo' : 'Repair All'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-950 p-4 border-t border-cyan-500/25 shrink-0 flex justify-end">
              <button
                onClick={() => {
                   setIsFuelStationOpen(false);
                   isFuelStationOpenRef.current = false;
                }}
                className="px-6 py-2 border border-cyan-500/50 hover:border-cyan-300 text-cyan-400 bg-cyan-950/30 hover:bg-cyan-500/10 font-bold rounded-none transition-all uppercase tracking-wider text-xs cursor-pointer"
              >
                {language === 'es' ? 'Desconectar Bahía' : 'Disconnect Depot'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Modal */}
      {isInventoryOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-lg overflow-hidden transition-all duration-300 flex flex-col h-[600px] font-mono">
            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-cyan-500/20 shrink-0">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 uppercase tracking-wider">
                <Package className="text-cyan-400" size={24} />
                {language === 'es' ? 'ALMACÉN DE CARGA' : 'CARGO INVENTORY'}
              </h2>
              <button 
                onClick={() => {
                   setIsInventoryOpen(false);
                   isInventoryOpenRef.current = false;
                }} 
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              {inventoryState.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
                  <Package size={40} className="opacity-40 text-cyan-500" />
                  <p className="text-sm font-bold uppercase tracking-wider">
                    {language === 'es' ? 'Tus compartimientos de carga están vacíos' : 'Your Cargo Holds are Empty'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-5 gap-3">
                  {inventoryState.map((item, index) => {
                    const minMapped = getMineralUI(item, language) || getMineralUI(2, language);
                    if (!minMapped) return null;
                    
                    return (
                      <div key={index} title={`${minMapped.name}\n${minMapped.rarity} - ${minMapped.desc}`} className="group relative aspect-square bg-slate-950/60 rounded-none border border-cyan-500/20 flex flex-col items-center justify-center overflow-hidden hover:border-red-500/60 transition-colors">
                        <MineralIcon id={item} minMapped={minMapped} sizeClass="w-8 h-8 md:mb-1" overrideSize={32} useCustomAssets={useCustomAssets} />
                        <span className="text-[10px] font-bold text-slate-300 pointer-events-none text-center leading-tight px-1 uppercase" style={{color: minMapped.gemColor}}>{minMapped.name.split(' ')[0]}</span>
                        <span className="text-[10px] text-slate-500 font-mono mt-0.5">${minMapped.price}</span>
                        
                        {/* Delete overlay */}
                        <div className="absolute inset-0 bg-red-950/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              if (gameAPIRef.current) {
                                gameAPIRef.current.removeCargoItem(index);
                                setInventoryState([...gameAPIRef.current.getCargo()]);
                              }
                            }}
                            className="bg-red-900 hover:bg-red-700 hover:text-white text-red-100 p-2 rounded-none border border-red-500 absolute cursor-pointer"
                            title={language === 'es' ? 'Descartar mineral' : 'Discard ore'}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="p-4 bg-slate-950 border-t border-cyan-500/20 text-center shrink-0">
              <span className="text-cyan-400 font-bold uppercase tracking-widest text-xs">
                {language === 'es' ? 'Capacidad de Carga: ' : 'Cargo Capacity: '}{inventoryState.length} / {shopStats ? shopStats.maxCargo : '...'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Research Center Modal */}
      {isResearchOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-4xl overflow-hidden transition-all duration-300 flex flex-col h-[80vh] font-mono">
            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-cyan-500/25 shrink-0">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 uppercase tracking-wider">
                <div className="w-8 h-8 bg-cyan-950 text-cyan-400 border border-cyan-850/50 rounded-none flex items-center justify-center">
                  <span className="text-cyan-400 text-sm font-bold font-mono">DB</span>
                </div>
                {language === 'es' ? 'REGISTRO CIENTÍFICO DE CORTE CORTE' : 'CORPORATE SCIENCE MATRIX'}
              </h2>
              <button 
                onClick={() => {
                   setIsResearchOpen(false);
                   isResearchOpenRef.current = false;
                }} 
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              <p className="text-slate-300 mb-6 font-mono text-xs border-l-2 border-cyan-500 pl-4 py-1.5 bg-cyan-950/10 uppercase tracking-wide leading-relaxed">
                {language === 'es' 
                  ? 'Terminal de Análisis Litográfico. Aquí puede examinar las características físicas, coeficientes térmicos y valor bruto de todos los depósitos minerales clasificados del sector.'
                  : 'Lithographical Analysis Terminal. Review physical properties, thermal loads, and raw valuation constants for all identified elemental deposits.'}
              </p>
              
              <div className="space-y-4">
                {Object.entries(MINERALS).map(([key, min]) => {
                  const id = parseInt(key);
                  const isDiscovered = discoveredMinerals.has(id);
                  const minMapped = getMineralUI(id, language);
                  if (!minMapped) return null;
                  
                  if (!isDiscovered) {
                    return (
                      <div key={id} className="bg-slate-950/50 border border-dashed border-cyan-500/15 rounded-none p-4 flex items-center gap-4 opacity-50 font-mono">
                        <div className="w-12 h-12 rounded-none bg-slate-950/80 border border-cyan-500/10 flex items-center justify-center text-cyan-500/40 font-bold text-lg select-none">??</div>
                        <div className="flex-1">
                          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                            {language === 'es' ? 'Material No Clasificado' : 'Unclassified Material'}
                          </h3>
                          <p className="text-xs text-slate-600 mt-1 uppercase tracking-tight">
                            {language === 'es' 
                              ? 'Perfore a mayor profundidad para realizar análisis elemental secundario.' 
                              : 'Acquire cores at greater depths to prompt initial classification logs.'}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  
                  return (
                    <div key={id} className="bg-slate-950/60 border border-cyan-500/15 hover:border-cyan-500/40 transition-colors rounded-none p-4 flex gap-4 font-mono">
                      <MineralIcon id={id} minMapped={minMapped} sizeClass="w-16 h-16" overrideSize={64} useCustomAssets={useCustomAssets} />
                      <div className="flex-1 flex flex-col justify-center">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="text-base font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                            {minMapped.name}
                            <span className={`text-[10px] px-2 py-0.5 rounded-none font-bold uppercase tracking-widest ${
                              minMapped.rarity === 'Legendary' || minMapped.rarity === 'Legendario' ? 'bg-red-950 border border-red-500/45 text-red-400' :
                              minMapped.rarity === 'Epic' || minMapped.rarity === 'Épico' ? 'bg-fuchsia-950 border border-fuchsia-500/45 text-fuchsia-400' :
                              minMapped.rarity === 'Rare' || minMapped.rarity === 'Raro' ? 'bg-blue-950 border border-blue-500/45 text-blue-400' :
                              minMapped.rarity === 'Uncommon' || minMapped.rarity === 'Poco Común' ? 'bg-emerald-950 border border-emerald-500/45 text-emerald-400' :
                              'bg-slate-950 border border-slate-700 text-slate-400'
                            }`}>
                              {minMapped.rarity}
                            </span>
                          </h3>
                          {id === 14 ? (
                            <span className="text-red-500 font-mono font-bold flex items-center gap-1 text-[10px] bg-red-950/50 px-2 py-0.5 border border-red-500/40 rounded-none uppercase tracking-widest">
                              <AlertTriangle size={12} />
                              {language === 'es' ? 'PELIGRO' : 'HAZARD'}
                            </span>
                          ) : (
                            <span className="text-amber-400 font-mono font-bold text-sm bg-cyan-950/30 border border-cyan-500/20 px-2.5 py-0.5">${minMapped.price}</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mb-2 italic p-2 bg-slate-950/20 border-l border-cyan-500/10 uppercase font-medium">{minMapped.desc}</p>
                        <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                          <span className="text-cyan-400">
                            {language === 'es' ? 'Profundidad recomendada:' : 'Target depth range:'}
                          </span> {minMapped.depthInfo}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {isSaveStationOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-sm overflow-hidden transition-all duration-300 font-mono">
            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-cyan-500/25">
              <h2 className="text-lg font-bold text-white flex items-center gap-3 uppercase tracking-wider">
                <Save className="text-cyan-400 animate-pulse" size={24} />
                {language === 'es' ? 'Estación de Telemetría' : 'ORBITAL DATA DECK'}
              </h2>
              <button 
                onClick={() => {
                   setIsSaveStationOpen(false);
                   isSaveStationOpenRef.current = false;
                }} 
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
               <p className="text-slate-300 text-xs uppercase leading-relaxed tracking-wider text-center">
                  {language === 'es' ? 'Guarda el progreso térmico de la nave y los depósitos clasificados.' : 'Write telemetry registers to satellite array to preserve mission integrity.'}
               </p>
               
               <button
                 onClick={() => {
                    const saveT = gameAPIRef.current?.saveGame();
                    if (saveT) {
                       gameAPIRef.current?.addCustomLog(language === 'es' ? '💾 Partida Guardada en la Estación Orbital' : '💾 Game Saved at Orbital Station', '#38bdf8');
                       setIsSaveStationOpen(false);
                       isSaveStationOpenRef.current = false;
                    }
                  }}
                 className="w-full flex items-center justify-center gap-2 bg-cyan-950/50 hover:bg-cyan-500/20 border border-cyan-500 hover:border-cyan-300 text-cyan-400 font-bold py-4 px-6 rounded-none transition duration-200 cursor-pointer uppercase tracking-widest text-xs"
               >
                 <Save size={16} />
                 {language === 'es' ? 'Registrar Datos (Autoguardado)' : 'Write Registers (Save)'}
               </button>

               <button
                 onClick={() => {
                    gameAPIRef.current?.saveGame();
                    window.location.reload();
                 }}
                 className="w-full flex items-center justify-center gap-2 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 font-bold py-4 px-6 rounded-none transition duration-200 cursor-pointer uppercase tracking-widest text-xs"
               >
                 <Home size={16} />
                 {language === 'es' ? 'Guardar y Desconectar' : 'Store & Power Down'}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Gameplay Settings Modal */}
      {isGameplaySettingsOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4 text-white">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-md overflow-hidden animate-fade-in font-mono">
            <div className="p-6 border-b border-cyan-500/20 flex justify-between items-center">
              <h2 className="text-lg font-bold flex items-center gap-2 uppercase tracking-wide text-cyan-400">
                <Settings className="animate-pulse" size={20} />
                {language === 'es' ? 'PANEL DE CONFIGURACIÓN' : 'SYSTEM SETTINGS'}
              </h2>
              <button 
                onClick={() => setIsGameplaySettingsOpen(false)}
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Tabs Selector */}
            <div className="grid grid-cols-2 border-b border-cyan-500/10 bg-slate-950/40 p-1">
              <button
                type="button"
                onClick={() => setActiveSettingsTab('system')}
                className={`py-2 px-3 text-[10px] tracking-widest font-bold font-mono uppercase flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                  activeSettingsTab === 'system'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 shadow-[0_0_8px_rgba(6,182,212,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-slate-900/40'
                }`}
              >
                <Sliders size={13} />
                {language === 'es' ? 'SISTEMA' : 'SYSTEM'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSettingsTab('controls')}
                className={`py-2 px-3 text-[10px] tracking-widest font-bold font-mono uppercase flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer ${
                  activeSettingsTab === 'controls'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 shadow-[0_0_8px_rgba(6,182,212,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-slate-900/40'
                }`}
              >
                <Gamepad2 size={13} />
                {language === 'es' ? 'CONTROLES (HOTKEYS)' : 'CONTROLS (HOTKEYS)'}
              </button>
            </div>
            
            {activeSettingsTab === 'system' ? (
              <div className="p-6 space-y-7">
                {/* Language Selector */}
                <div className="space-y-3">
                  <div className="text-[10px] text-slate-400 tracking-widest uppercase font-bold">
                    {language === 'es' ? 'IDIOMA DEL SISTEMA:' : 'SYSTEM DECODE LANGUAGE:'}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      className={`py-2 px-3 text-xs rounded-none border font-mono uppercase font-bold transition-all cursor-pointer tracking-widest ${
                        language === 'en'
                          ? 'bg-cyan-500/15 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.15)]'
                          : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      ENGLISH
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('es')}
                      className={`py-2 px-3 text-xs rounded-none border font-mono uppercase font-bold transition-all cursor-pointer tracking-widest ${
                        language === 'es'
                          ? 'bg-cyan-500/15 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.15)]'
                          : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      ESPAÑOL
                    </button>
                  </div>
                </div>

                {/* Vfx Volume Slider */}
                <div className="space-y-4 font-mono">
                  <div className="flex justify-between text-[10px] text-slate-400 tracking-widest uppercase font-bold">
                    <span>{language === 'es' ? 'AUDIO DE CANAL (VFX):' : 'VFX VOL LEVEL:'}</span>
                    <span className="text-cyan-400 font-bold">{`${Math.round(vfxVolume * 100)}%`}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.05" 
                    value={vfxVolume} 
                    onChange={(e) => setVfxVolume(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 bg-slate-900 border border-cyan-500/20 h-2 appearance-none cursor-pointer"
                  />
                </div>

                {/* Music Volume Slider */}
                <div className="space-y-4 font-mono">
                  <div className="flex justify-between text-[10px] text-slate-400 tracking-widest uppercase font-bold">
                    <span>{language === 'es' ? 'AUDIO DE CANAL (MÚSICA):' : 'MUSIC AMBIENCE VOL:'}</span>
                    <span className="text-emerald-400 font-bold text-cyan-400">{isMusicMuted ? "MUTED" : `${Math.round(musicVolume * 100)}%`}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.05" 
                    value={musicVolume} 
                    onChange={(e) => {
                      setMusicVolume(parseFloat(e.target.value));
                      if (isMusicMuted && parseFloat(e.target.value) > 0) {
                        setIsMusicMuted(false);
                      }
                    }}
                    className="w-full accent-cyan-500 bg-slate-900 border border-cyan-500/20 h-2 appearance-none cursor-pointer"
                  />
                </div>

                {/* Asset Pack Selector */}
                <div className="space-y-3 pt-4 border-t border-cyan-500/10 font-mono">
                  <span className="text-[10px] text-slate-400 tracking-wider uppercase flex items-center justify-between font-bold">
                    <span>{language === 'es' ? 'ESTILO VISUAL / ASSETS:' : 'VISUAL STYLE / PACK:'}</span>
                    <span className="text-[9px] text-cyan-500 font-bold bg-cyan-950/40 px-1 border border-cyan-500/20">TOGGLE</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setUseCustomAssets(false)}
                      className={`py-2 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer flex flex-col items-center justify-center p-2 text-center select-none ${
                        !useCustomAssets
                          ? 'bg-cyan-500/15 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                          : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      <span>{language === 'es' ? 'HECHO POR TI' : 'MADE BY YOU'}</span>
                      <span className="text-[8px] opacity-70 mt-0.5">{language === 'es' ? '(ORIGINAL/VECTOR)' : '(FALLBACKS)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseCustomAssets(true)}
                      className={`py-2 text-[10px] rounded-none border uppercase font-bold transition-all cursor-pointer flex flex-col items-center justify-center p-2 text-center select-none ${
                        useCustomAssets
                          ? 'bg-cyan-500/15 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                          : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      <span>{language === 'es' ? 'MIS ASSETS' : 'MY CUSTOM ASSETS'}</span>
                      <span className="text-[8px] opacity-70 mt-0.5">{language === 'es' ? '(PNGS COLOCADOS)' : '(PNG TEXTURES)'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-4 max-h-[360px] overflow-y-auto custom-scrollbar">
                <div className="text-[10px] text-slate-400 tracking-widest uppercase font-bold border-b border-cyan-500/10 pb-1.5 flex items-center justify-between">
                  <span>{language === 'es' ? 'COMANDOS DISPONIBLES DE CABINA' : 'AVAILABLE FLIGHT SHORTCUTS'}</span>
                  <span className="text-[9px] text-cyan-400">{language === 'es' ? 'TECLADO / APPS' : 'KEYBOARD MODES'}</span>
                </div>

                <div className="space-y-3.5">
                  {/* Movement Shortcut */}
                  <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-none space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex gap-1 items-center">
                        <kbd className="px-2 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md">W</kbd>
                        <kbd className="px-2 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md">A</kbd>
                        <kbd className="px-2 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md">S</kbd>
                        <kbd className="px-2 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md">D</kbd>
                      </div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase">{language === 'es' ? 'Ó / o' : 'OR'}</span>
                      <div className="flex gap-1 items-center">
                        <kbd className="px-2 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-xs font-mono font-bold shadow-md">↑</kbd>
                        <kbd className="px-2 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-xs font-mono font-bold shadow-md">←</kbd>
                        <kbd className="px-2 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-xs font-mono font-bold shadow-md">↓</kbd>
                        <kbd className="px-2 py-0.5 bg-slate-900 border-b-2 border-slate-700 text-amber-500 rounded-none text-xs font-mono font-bold shadow-md">→</kbd>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      {language === 'es' 
                        ? 'Propulsores principales de pilotaje. S o la flecha de abajo [↓] activan el taladro para perforar los bloques directamente debajo.' 
                        : 'Main pilot thrusters. S or arrow down [↓] activates the heavy drill to harvest blocks directly under the pod.'}
                    </p>
                  </div>

                  {/* Extended Drill Shortcut */}
                  <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-none space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-6 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md uppercase tracking-wide">SPACEBAR</kbd>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      {language === 'es'
                        ? 'Onda de pulso de Taladro Extendido. Ejecuta una descarga sónica poderosa que limpia bloques y enemigos en la dirección de pilotaje (Requiere Taladro Nvl. 2+).'
                        : 'Extended Drill Pulse. Fires a heavy wave of high-frequency drilling kinetic energy in your steering direction (Requires Drill Level 2+).'}
                    </p>
                  </div>

                  {/* Cargo inventory panel Shortcut */}
                  <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-none space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-2.5 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md">I</kbd>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      {language === 'es'
                        ? 'Alterna la bodega de carga. Muestra el inventario mineral recolectado, los coeficientes térmicos, las profundidades de origen y los precios de exportación.'
                        : 'Toggle cargo bay manifest. Displays current collected minerals, their original mining depth, and estimated sell values.'}
                    </p>
                  </div>

                  {/* UI Escape Cancel Shortcut */}
                  <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-none space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-2.5 py-1 bg-slate-900 border-b-2 border-slate-700 text-cyan-400 rounded-none text-xs font-mono font-bold shadow-md text-[10px]">ESC</kbd>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      {language === 'es'
                        ? 'Salida de emergencia. Cierra instantáneamente cualquier interfaz de terminal activa, hangar de ingeniería o dique de refinería.'
                        : 'Emergency panel close. Closes any open engineering deck, refinery panel, save station, or active full screen overlays.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="p-4 bg-slate-950 flex justify-end border-t border-cyan-500/15">
              <button
                onClick={() => setIsGameplaySettingsOpen(false)}
                className="px-6 py-2 border border-cyan-500/50 hover:border-cyan-300 text-cyan-400 bg-cyan-950/30 hover:bg-cyan-500/10 font-bold rounded-none transition-all uppercase tracking-wider text-xs cursor-pointer"
              >
                {language === 'es' ? 'Confirmar' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tienda Modal */}
      {isShopOpen && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950/95 border border-cyan-500/30 rounded-none shadow-2xl w-full max-w-lg overflow-hidden transition-all duration-300 font-mono">
            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-cyan-500/25">
              <h2 className="text-xl font-bold text-white flex items-center gap-3 uppercase tracking-wider">
                <Wrench className="text-cyan-400 animate-pulse" size={24} />
                {language === 'es' ? 'BAHÍA DE INGENIERÍA' : 'POD UPGRADE DOCK'}
              </h2>
              <button 
                onClick={handleToggleShop} 
                className="text-cyan-400 hover:text-white border border-cyan-500/30 hover:border-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/60 p-2 rounded-none transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {/* Saldo */}
              <div className="mb-6 bg-slate-950/60 border border-cyan-500/20 rounded-none p-4 flex justify-between items-center">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">
                  {language === 'es' ? 'Créditos Disponibles:' : 'Available Credits:'}
                </span>
                <span className="text-3xl font-black text-amber-400 tracking-tight font-mono">${devInfiniteMoney ? (language === 'es' ? 'Infinito' : 'Infinite') : (shopStats?.money !== undefined ? Number(shopStats.money).toFixed(2) : '0.00')}</span>
              </div>

               {/* Mejoras */}
              <div className="flex flex-col gap-4 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
                <UpgradeCard 
                  icon={
                    <img 
                      src={
                        (shopStats?.drillLevel || 1) >= 6 ? '/drill6.png' :
                        (shopStats?.drillLevel || 1) === 5 ? '/drill5.png' :
                        (shopStats?.drillLevel || 1) === 4 ? '/drill4.png' :
                        (shopStats?.drillLevel || 1) === 3 ? '/drill3.png' :
                        (shopStats?.drillLevel || 1) === 2 ? '/drill2.png' :
                        '/drill.png'
                      } 
                      alt="Drill" 
                      className="w-12 h-12 object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  }
                  title={getDrillNameUI(shopStats?.drillLevel || 1, language)}
                  desc={(shopStats?.drillLevel || 1) >= 7 
                    ? (language === 'es' ? 'Potencial de Taladro Máximo Desbloqueado' : 'Maximum Drill Potential Unlocked') 
                    : (language === 'es' ? 'Reduce drásticamente el tiempo de minado por bloque.' : 'Drastically reduces mining duration per block.')}
                  level={shopStats?.drillLevel}
                  cost={(shopStats?.drillLevel || 1) >= 7 ? "MAX" : shopStats?.drillCost}
                  onBuy={() => handleBuy('Drill')}
                  canAfford={(shopStats?.money || 0) >= (shopStats?.drillCost || 0)}
                  isMax={(shopStats?.drillLevel || 1) >= 7}
                />
                <UpgradeCard 
                  icon={<Fuel className="text-emerald-400" size={24}/>}
                  title={language === 'es' ? 'Tanque de Combustible Expandido' : 'Expanded Fuel Tank'}
                  desc={(shopStats?.fuelLevel || 1) >= 7 
                    ? (language === 'es' ? 'Capacidad Máxima Desbloqueada' : 'Maximum Fuel Capacity Unlocked') 
                    : (language === 'es' ? 'Aumenta la reserva máxima de combustible del motor.' : 'Increases maximum thruster fuel reserve.')}
                  level={shopStats?.fuelLevel}
                  cost={(shopStats?.fuelLevel || 1) >= 7 ? "MAX" : shopStats?.fuelCost}
                  onBuy={() => handleBuy('Fuel')}
                  canAfford={(shopStats?.money || 0) >= (shopStats?.fuelCost || 0)}
                  isMax={(shopStats?.fuelLevel || 1) >= 7}
                />
                <UpgradeCard 
                  icon={<Package className="text-blue-400" size={24}/>}
                  title={language === 'es' ? 'Expansión de Bahía de Carga' : 'Cargo Bay Expansion'}
                  desc={(shopStats?.cargoLevel || 1) >= 7 
                    ? (language === 'es' ? 'Capacidad Máxima Desbloqueada' : 'Maximum Cargo Space Unlocked') 
                    : (language === 'es' ? 'Aumenta el espacio máximo del inventario de minerales.' : 'Increases maximum ore inventory size.')}
                  level={shopStats?.cargoLevel}
                  cost={(shopStats?.cargoLevel || 1) >= 7 ? "MAX" : shopStats?.cargoCost}
                  onBuy={() => handleBuy('Cargo')}
                  canAfford={(shopStats?.money || 0) >= (shopStats?.cargoCost || 0)}
                  isMax={(shopStats?.cargoLevel || 1) >= 7}
                />
                <UpgradeCard 
                  icon={<Wrench className="text-rose-400" size={24}/>}
                  title={language === 'es' ? 'Refuerzo de Casco (HP)' : 'Hull Reinforcement (HP)'}
                  desc={(shopStats?.hullLevel || 1) >= 6 
                    ? (language === 'es' ? 'Integridad Estructural Máxima Desbloqueada' : 'Maximum Structural Integrity Unlocked') 
                    : (language === 'es' ? 'Aumenta la vida máxima contra impactos físicos.' : 'Increases max HP against mechanical collisions.')}
                  level={shopStats?.hullLevel}
                  cost={(shopStats?.hullLevel || 1) >= 6 ? "MAX" : shopStats?.hullCost}
                  onBuy={() => handleBuy('Hull')}
                  canAfford={(shopStats?.money || 0) >= (shopStats?.hullCost || 0)}
                  isMax={(shopStats?.hullLevel || 1) >= 6}
                />
                <UpgradeCard 
                  icon={<Shield className="text-cyan-400" size={24}/>}
                  title={language === 'es' ? 'Escudo de Energía' : 'Energy Shield'}
                  desc={(shopStats?.shieldLevel || 0) >= 6 
                    ? (language === 'es' ? 'Escudo Cuántico Absoluto' : 'Absolute Quantum Shield Desbloqueado') 
                    : (language === 'es' ? 'Absorbe y reduce el daño recibido mediante barreras de luz.' : 'Absorbs and reduces incoming damage with light barriers.')}
                  level={shopStats?.shieldLevel}
                  cost={(shopStats?.shieldLevel || 0) >= 6 ? "MAX" : shopStats?.shieldCost}
                  onBuy={() => handleBuy('Shield')}
                  canAfford={(shopStats?.money || 0) >= (shopStats?.shieldCost || 0)}
                  isMax={(shopStats?.shieldLevel || 0) >= 6}
                />
              </div>
            </div>
          </div>
        </div>
      )}



      {/* Developer Mode Menu / Control Panel */}
      {isDevMenuOpen && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center z-[100] p-4 text-left select-none font-mono">
          <div className="bg-slate-950 border border-emerald-500/40 w-full max-w-lg overflow-hidden transition-all duration-300 relative shadow-[0_0_50px_rgba(16,185,129,0.15)] flex flex-col max-h-[85vh]">
            
            {/* Retro cyber corner brackets */}
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-emerald-500 pointer-events-none" />
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-emerald-500 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-emerald-500 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-emerald-500 pointer-events-none" />

            {/* Scanlines visual effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,19,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none opacity-20 z-10" />

            {/* Header */}
            <div className="bg-emerald-950/20 px-6 py-4 flex justify-between items-center border-b border-emerald-500/30">
              <h2 className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-2.5 tracking-widest uppercase">
                <Terminal className="text-emerald-400 animate-pulse" size={16} />
                {language === 'es' ? 'CONSOLA DE CONTROL DESARROLLO' : 'DEV CONTROL MAINFRAME'}
              </h2>
              <button 
                onClick={() => setIsDevMenuOpen(false)} 
                className="bg-emerald-950/40 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 border border-emerald-500/30 p-1.5 transition-all cursor-pointer rounded-none active:scale-95"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Dev Mode toggle card */}
              <div className="bg-slate-950 border border-emerald-500/20 p-4.5 flex flex-col gap-4 shadow-inner relative">
                <div className="absolute top-0 right-4 transform -translate-y-1/2 bg-slate-950 px-2 text-[7px] text-emerald-500/65 tracking-widest uppercase">
                  STATUS MODULE
                </div>

                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-bold text-emerald-300 text-xs tracking-wider uppercase font-mono">
                      {language === 'es' ? 'SISTEMA DE SOBRECARGA' : 'MAINFRAME OVERDRIVE'}
                    </h3>
                    <p className="text-slate-400 text-[10px] mt-1 leading-relaxed">
                      {language === 'es' 
                        ? 'Chasis inmune a la destrucción de salud y protección absoluta de combustible.' 
                        : 'Chassis immune to health destruction and absolute fuel depletion protection.'}
                    </p>
                  </div>
                  <span className={
                    "px-2 py-0.5 text-[8px] font-black font-mono tracking-widest border shrink-0 " + 
                    (isDevMode 
                      ? "bg-emerald-900/20 text-emerald-400 border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.1)]" 
                      : "bg-slate-900 text-slate-500 border-slate-800")
                  }>
                    {isDevMode ? (language === 'es' ? 'ACTIVO' : 'ACTIVE') : (language === 'es' ? 'INACTIVO' : 'INACTIVE')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5 mt-1">
                  <button
                    onClick={() => {
                      toggleDevMode();
                    }}
                    className={
                      "font-mono text-[10px] font-bold tracking-widest py-2.5 px-3 rounded-none transition-all active:scale-95 border cursor-pointer select-none text-center uppercase relative " + 
                      (isDevMode 
                        ? "bg-slate-900 hover:bg-slate-850 text-slate-400 border-slate-800 hover:text-emerald-400 hover:border-emerald-500/30"
                        : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-black border-emerald-400/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]")
                    }
                  >
                    {isDevMode 
                      ? (language === 'es' ? '🛑 APAGAR CAPAS STATUS' : '🛑 DEACTIVATE STATUS') 
                      : (language === 'es' ? '⚡ ENCENDER CAPAS STATUS' : '⚡ POWER UP OVERDRIVE')}
                  </button>
                  
                  <button
                    onClick={() => {
                      if (gameAPIRef.current) {
                        gameAPIRef.current.clearColumnToDepth();
                      }
                    }}
                    className="bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 font-mono text-[10px] tracking-widest font-bold py-2.5 px-3 rounded-none transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.05)] uppercase"
                  >
                    <Drill size={11} className="animate-pulse text-emerald-400" />
                    {language === 'es' ? '⚒️ MINAR EJE / VACIAR' : '⚒️ CLEAR COLUMN / DRILL SHAFT'}
                  </button>
                </div>

                {isDevMode && (
                  <div className="mt-2 p-3.5 bg-slate-950 border border-emerald-500/15 rounded-none relative">
                    <div className="absolute top-0 left-3 transform -translate-y-1/2 bg-slate-950 px-1 text-[7px] text-emerald-500/50 tracking-wider">
                      DEV CORE UTILS
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <div className="grid grid-cols-2 gap-2.5 text-[10px]">
                        <button
                          onClick={() => {
                            if (gameAPIRef.current) {
                              gameAPIRef.current.triggerEarthquake();
                            }
                          }}
                          className="bg-purple-950/20 hover:bg-purple-950/40 text-purple-400 border border-purple-500/30 font-mono tracking-widest font-bold py-2 px-3 rounded-none transition-all active:scale-95 cursor-pointer uppercase text-center"
                        >
                          🌋 {language === 'es' ? 'Sismo/Terremoto' : 'Trigger Earthquake'}
                        </button>

                        <button
                          onClick={() => {
                            const nextInfinity = !devInfiniteMoney;
                            setDevInfiniteMoney(nextInfinity);
                            devInfiniteMoneyRef.current = nextInfinity;
                            if (gameAPIRef.current) {
                              gameAPIRef.current.addCustomLog(
                                nextInfinity ? '¡Dinero Infinito Activado!' : '¡Dinero Infinito Desactivado!', 
                                nextInfinity ? '#10b981' : '#64748b'
                              );
                            }
                          }}
                          className={`font-mono tracking-widest font-bold py-2 px-3 rounded-none transition-all active:scale-95 cursor-pointer uppercase text-center border-2 ${
                            devInfiniteMoney 
                              ? 'bg-emerald-900/20 text-emerald-400 border-emerald-500/40' 
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-emerald-500/30'
                          }`}
                        >
                          💰 {language === 'es' ? 'Dinero Infinito' : 'Infinite Money'}
                        </button>

                        <button
                          onClick={() => {
                            if (gameAPIRef.current) {
                              gameAPIRef.current.spawnDrone();
                            }
                          }}
                          className="bg-slate-900 hover:bg-slate-850 text-slate-400 border border-slate-800 hover:border-emerald-500/30 font-mono tracking-widest font-bold py-2 px-3 rounded-none transition-all active:scale-95 cursor-pointer uppercase text-center"
                        >
                          🛸 {language === 'es' ? 'Spawnear Drones' : 'Spawn Drones'}
                        </button>

                        <button
                          onClick={() => {
                            if (gameAPIRef.current) {
                              gameAPIRef.current.spawnWormPeaceful();
                            }
                          }}
                          className="bg-slate-900 hover:bg-slate-850 text-slate-400 border border-slate-800 hover:border-emerald-500/30 font-mono tracking-widest font-bold py-2 px-3 rounded-none transition-all active:scale-95 cursor-pointer uppercase text-center"
                        >
                          🐛 {language === 'es' ? 'Gusano Pacífico' : 'Peaceful Worm'}
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          if (gameAPIRef.current) {
                            gameAPIRef.current.spawnWormOffensive();
                          }
                        }}
                        className="bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-500/30 font-mono tracking-widest font-bold py-2.5 px-3 rounded-none transition-all active:scale-95 cursor-pointer uppercase text-center text-[10px]"
                      >
                        🐛🔥 {language === 'es' ? 'Gusano Ofensivo (Colector)' : 'Offensive Worm (Collector)'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-emerald-950/5 px-6 py-4.5 border-t border-emerald-500/20 flex justify-end gap-3 z-20">
              <button 
                onClick={() => setIsDevMenuOpen(false)} 
                className="bg-slate-900 text-slate-400 hover:bg-emerald-500 hover:text-slate-950 border border-slate-800 hover:border-emerald-500/50 font-bold py-1.5 px-4 rounded-none transition-all cursor-pointer text-xs uppercase tracking-widest font-mono"
              >
                {language === 'es' ? 'CERRAR' : 'CLOSE'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Game Overlay */}
      {isLoadingGame && (
        <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 font-mono text-slate-100 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
            <Drill size={400} className="text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          <div className="relative z-10 w-full max-w-sm px-8 flex flex-col items-center select-none">
            <h2 className="text-xl sm:text-2xl font-black mb-6 text-amber-500 tracking-[0.2em] text-center animate-pulse drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">
              {language === 'es' ? 'INICIANDO SISTEMAS' : 'INITIALIZING SYS'}
            </h2>
            <div className="w-full bg-slate-900 border-2 border-slate-700/50 rounded overflow-hidden h-6 sm:h-8 mb-4 relative shadow-[0_0_20px_rgba(245,158,11,0.15)] p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-amber-600 to-amber-500 rounded-sm transition-all duration-150 ease-out flex items-center justify-end px-2"
                style={{ width: `${loadingProgress}%` }}
              >
                <div className="w-1.5 h-4/5 bg-white/50" />
              </div>
            </div>
            <div className="flex justify-between w-full text-xs font-bold text-slate-500 tracking-wider">
              <span>{language === 'es' ? 'CARGANDO TERRENO...' : 'LOADING TERRAIN...'}</span>
              <span className="text-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.5)]">{loadingProgress}%</span>
            </div>
          </div>
        </div>
      )}
      </div> {/* Close retro game-viewport wrapper */}
    </div>
  );
}

function UpgradeCard({ icon, title, desc, level, cost, onBuy, canAfford, isMax }: any) {
  return (
    <div className="bg-slate-700/40 rounded-2xl p-4 border border-slate-600/50 flex justify-between items-center hover:bg-slate-700/60 transition-colors">
      <div className="flex gap-4 items-center">
        <div 
          className="p-3 rounded-xl border border-purple-500/30 flex items-center justify-center min-w-[4rem] min-h-[4rem]"
          style={{ background: 'radial-gradient(circle at center, #7e22ce 0%, #1e0b36 120%)', boxShadow: 'inset 0 0 8px rgba(0,0,0,0.4)' }}
        >
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-lg flex items-center gap-2">
            {title} {level && <span className="bg-slate-900 border border-slate-700 text-slate-400 text-xs px-2 py-0.5 rounded-full font-mono">Lvl {level}</span>}
          </h3>
          <p className="text-slate-400 text-sm mt-0.5 max-w-[220px] leading-tight">{desc}</p>
        </div>
      </div>
      <button 
        onClick={onBuy}
        disabled={!canAfford || isMax}
        className={`px-5 py-2.5 rounded-xl font-bold transition-all shadow-md active:scale-95 ml-2 ${
          isMax 
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            : canAfford 
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-900 border border-amber-400' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
        }`}
      >
        {isMax ? 'MAX' : `$${cost}`}
      </button>
    </div>
  );
}

function blendColorAlpha(alpha1: number, alpha2: number, ratio: number): number {
  return alpha1 + (alpha2 - alpha1) * ratio;
}

function blendColor(color1: string, color2: string, ratio: number): string {
  if (!color1 || !color2) return '#000000';
  
  const getRGB = (hex: string) => {
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex[0] + cleanHex[0] + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2];
    }
    const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
    const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
    const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
    return { r, g, b };
  };

  const c1 = getRGB(color1);
  const c2 = getRGB(color2);

  const r = Math.round(c1.r + (c2.r - c1.r) * ratio);
  const g = Math.round(c1.g + (c2.g - c1.g) * ratio);
  const b = Math.round(c1.b + (c2.b - c1.b) * ratio);

  const toHexStr = (val: number) => {
    const clamped = Math.max(0, Math.min(255, val));
    return clamped.toString(16).padStart(2, '0');
  };

  return `#${toHexStr(r)}${toHexStr(g)}${toHexStr(b)}`;
}
