import React, { useEffect, useState } from 'react';

export interface TelemetryData {
  fuel: number;
  maxFuel: number;
  hp: number;
  maxHp: number;
  cargoCount: number;
  maxCargo: number;
  money: number;
  depth: number;
  gender: 'male' | 'female';
  language: 'es' | 'en';
}

export function TelemetryHUD() {
  const [data, setData] = useState<TelemetryData>({
    fuel: 50,
    maxFuel: 50,
    hp: 100,
    maxHp: 100,
    cargoCount: 0,
    maxCargo: 10,
    money: 20,
    depth: 0,
    gender: 'male',
    language: 'en'
  });

  useEffect(() => {
    let animId: number;
    const update = () => {
      const globalData = (window as any).podTelemetry;
      if (globalData) {
        setData({
          fuel: globalData.fuel ?? 50,
          maxFuel: globalData.maxFuel ?? 50,
          hp: globalData.hp ?? 100,
          maxHp: globalData.maxHp ?? 100,
          cargoCount: globalData.cargoCount ?? 0,
          maxCargo: globalData.maxCargo ?? 10,
          money: globalData.money ?? 20,
          depth: globalData.depth ?? 0,
          gender: globalData.gender ?? 'male',
          language: globalData.language ?? 'en'
        });
      }
      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, []);

  const isEs = data.language === 'es';

  // Warnings
  const isFuelCritical = data.fuel / data.maxFuel <= 0.25;
  const isHpCritical = data.hp / data.maxHp <= 0.2;
  const isCargoFull = data.cargoCount >= data.maxCargo;

  // Process next depth milestone calculations
  const absDepth = Math.abs(data.depth);
  let prevMilestoneAbs = 0;
  let nextMilestoneAbs = 250;
  let rewardAmount = 500;

  if (absDepth < 250) {
    prevMilestoneAbs = 0;
    nextMilestoneAbs = 250;
    rewardAmount = 500;
  } else if (absDepth < 500) {
    prevMilestoneAbs = 250;
    nextMilestoneAbs = 500;
    rewardAmount = 1500;
  } else if (absDepth < 1000) {
    prevMilestoneAbs = 500;
    nextMilestoneAbs = 1000;
    rewardAmount = 3500;
  } else if (absDepth < 1500) {
    prevMilestoneAbs = 1000;
    nextMilestoneAbs = 1500;
    rewardAmount = 7000;
  } else {
    const steps = Math.floor((absDepth - 1500) / 1000);
    prevMilestoneAbs = 1500 + steps * 1000;
    nextMilestoneAbs = prevMilestoneAbs + 1000;
    rewardAmount = 10000 + steps * 5000;
  }

  const currentRange = nextMilestoneAbs - prevMilestoneAbs;
  const elapsedInRange = absDepth - prevMilestoneAbs;
  const progressPercent = Math.max(0, Math.min(100, (elapsedInRange / currentRange) * 100));

  return (
    <div className="absolute top-4 left-4 z-40 pointer-events-none select-none font-mono text-slate-300 flex flex-row items-stretch gap-1.5 max-w-[calc(100%-260px)] md:max-w-none">
      
      {/* NEXT MILESTONE VERTICAL GAUGE */}
      <div 
        className="bg-slate-950/95 border border-cyan-500/35 px-1.5 py-1 rounded-none backdrop-blur-sm pointer-events-auto flex flex-col items-center w-11 shrink-0 text-center shadow-[0_0_15px_rgba(6,182,212,0.12)] relative z-10 hover:z-50 group cursor-help transition-colors hover:border-cyan-400"
      >
        {/* Corner brackets */}
        <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-cyan-500/50" />
        <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-cyan-500/50" />
        <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-cyan-500/50" />
        <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-cyan-500/50" />

        <span className="text-[9px] select-none leading-none mb-0.5 text-amber-400 animate-pulse">🏆</span>
        
        {/* Dynamic Vertical Gauge Column */}
        <div className="flex-1 w-2 bg-slate-900 border border-cyan-500/20 relative overflow-hidden flex flex-col justify-end">
          <div 
            style={{ height: `${progressPercent}%` }}
            className="w-full bg-gradient-to-t from-cyan-500 to-amber-500 transition-all duration-300 relative shadow-[0_0_6px_rgba(34,211,238,0.4)]"
          >
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-white opacity-80" />
          </div>

          {/* Micro ticks inside the progress track */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <span className="w-full h-px bg-cyan-500" />
            <span className="w-full h-px bg-cyan-500" />
            <span className="w-full h-px bg-cyan-500" />
            <span className="w-full h-px bg-cyan-500" />
          </div>
        </div>

        {/* Level metrics under the bar */}
        <div className="flex flex-col items-center mt-1 select-none">
          <span className="text-[8px] text-amber-400 font-bold leading-none">{Math.round(progressPercent)}%</span>
          <span className="text-[6.5px] text-slate-500 font-bold leading-none mt-0.5 whitespace-nowrap">-${nextMilestoneAbs}M</span>
        </div>

        {/* Elegant Cyber Tooltip detailing precise depth milestone metrics */}
        <div className="absolute left-13 top-0 bg-slate-950 border border-cyan-500/60 p-2.5 text-[9px] uppercase font-bold tracking-wider text-slate-200 opacity-0 group-hover:opacity-100 transition-all duration-150 transform scale-95 origin-left group-hover:scale-100 pointer-events-none whitespace-nowrap z-[100] shadow-2xl flex flex-col gap-0.5">
          <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400" />
          <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-400" />
          <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-400" />
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-400" />
          
          <div className="text-cyan-400 text-[10px] border-b border-cyan-500/25 pb-1 mb-1.5 flex justify-between gap-5">
            <span>{isEs ? 'HITO DE PROFUNDIDAD' : 'DEPTH MILESTONE'}</span>
            <span className="text-amber-400 animate-pulse">🏆</span>
          </div>

          <div className="flex justify-between gap-5 leading-normal">
            <span className="text-slate-400">{isEs ? 'Siguiente Recompensa:' : 'Next Milestone:'}</span>
            <span className="text-cyan-300">-${nextMilestoneAbs} M</span>
          </div>
          <div className="flex justify-between gap-5 leading-normal">
            <span className="text-slate-400">{isEs ? 'Progreso Actual:' : 'Current Progress:'}</span>
            <span className="text-cyan-300">{Math.round(absDepth)} / {nextMilestoneAbs} M</span>
          </div>
          <div className="flex justify-between gap-5 leading-normal border-t border-cyan-500/10 pt-1 mt-1">
            <span className="text-slate-450">{isEs ? 'Valor Incentivo:' : 'Incentive Credit:'}</span>
            <span className="text-amber-400 font-black">+${rewardAmount}</span>
          </div>
        </div>
      </div>

      {/* HORIZONTAL TELEMETRY MAIN HUD PANEL */}
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="bg-slate-950/95 border border-cyan-500/30 p-2 rounded-none backdrop-blur-sm pointer-events-auto flex flex-wrap md:flex-nowrap items-center gap-x-3 gap-y-1.5 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
          
          {/* 1. PILOTO Y CRÉDITOS */}
          <div className="flex items-center gap-2 border-r border-cyan-500/15 pr-3 h-7 shrink-0">
            <span className={`h-2 w-2 rounded-none shrink-0 ${
              data.gender === 'male' ? 'bg-cyan-400 animate-pulse' : 'bg-rose-400 animate-pulse'
            }`} />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-200 tracking-wider leading-none uppercase">
                {data.gender === 'male' 
                  ? (isEs ? 'LEÓN' : 'LEON') 
                  : (isEs ? 'ELENA' : 'ELENA')
                }
              </span>
              <span className="text-[10px] font-bold text-amber-400 tracking-tight leading-none mt-0.5">
                ${new Intl.NumberFormat(data.language === 'es' ? 'es-ES' : 'en-US').format(data.money)}
              </span>
            </div>
          </div>

          {/* 2. COMBUSTIBLE */}
          <div className="flex items-center gap-1.5 border-r border-cyan-500/15 pr-3 h-7 shrink-0">
            <span className="text-[10px] select-none text-cyan-400 leading-none">⚡</span>
            <div className="flex flex-col">
              <div className="flex justify-between items-center text-[9px] gap-2 leading-none uppercase">
                <span className={isFuelCritical ? 'text-orange-500 font-bold animate-pulse' : 'text-slate-400'}>
                  {isEs ? 'COMB' : 'FUEL'}
                </span>
                <span className={isFuelCritical ? 'text-orange-500 font-black animate-pulse' : 'text-cyan-400 font-bold'}>
                  {Math.floor(data.fuel)}L
                </span>
              </div>
              <div className="h-1 w-16 bg-slate-900 border border-cyan-500/15 rounded-none overflow-hidden relative mt-0.5">
                <div 
                  style={{ width: `${Math.max(0, Math.min(100, (data.fuel / data.maxFuel) * 100))}%` }}
                  className={`h-full transition-all duration-100 ${
                    isFuelCritical ? 'bg-orange-600 shadow-[0_0_6px_#f97316]' : 'bg-cyan-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 3. CASCO / INTEGRIDAD */}
          <div className="flex items-center gap-1.5 border-r border-cyan-500/15 pr-3 h-7 shrink-0">
            <span className="text-[10px] select-none text-cyan-400 leading-none">❤️</span>
            <div className="flex flex-col">
              <div className="flex justify-between items-center text-[9px] gap-2 leading-none uppercase">
                <span className={isHpCritical ? 'text-red-500 font-bold animate-pulse' : 'text-slate-400'}>
                  {isEs ? 'CASCO' : 'HULL'}
                </span>
                <span className={isHpCritical ? 'text-red-500 font-black animate-pulse' : 'text-cyan-400 font-bold'}>
                  {Math.round(data.hp)}%
                </span>
              </div>
              <div className="h-1 w-16 bg-slate-900 border border-cyan-500/15 rounded-none overflow-hidden relative mt-0.5">
                <div 
                  style={{ width: `${Math.max(0, Math.min(100, (data.hp / data.maxHp) * 100))}%` }}
                  className={`h-full transition-all duration-100 ${
                    isHpCritical ? 'bg-red-600 shadow-[0_0_6px_#ef4444]' : 'bg-cyan-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 4. CAPACIDAD DE CARGA */}
          <div className="flex items-center gap-1.5 border-r border-cyan-500/15 pr-3 h-7 shrink-0">
            <span className="text-[10px] select-none text-cyan-400 leading-none font-sans font-medium">📦</span>
            <div className="flex flex-col">
              <div className="flex justify-between items-center text-[9px] gap-2 leading-none uppercase">
                <span className={isCargoFull ? 'text-amber-500 font-bold' : 'text-slate-400'}>
                  {isEs ? 'CARGA' : 'CARGO'}
                </span>
                <span className={isCargoFull ? 'text-amber-505 font-black text-amber-400' : 'text-cyan-400 font-bold'}>
                  {data.cargoCount}/{data.maxCargo}
                </span>
              </div>
              <div className="h-1 w-16 bg-slate-900 border border-cyan-500/15 rounded-none overflow-hidden relative mt-0.5">
                <div 
                  style={{ width: `${Math.max(0, Math.min(100, (data.cargoCount / data.maxCargo) * 100))}%` }}
                  className={`h-full transition-all duration-100 ${
                    isCargoFull ? 'bg-amber-500' : 'bg-slate-400'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* 5. PROFUNDIDAD / EVOLUCIÓN */}
          <div className="flex items-center gap-1.5 h-7 shrink-0 pr-1">
            <span className="text-[10px] select-none text-cyan-400 leading-none">📐</span>
            <div className="flex flex-col justify-center">
              <span className="text-[8px] text-slate-500 uppercase leading-none font-bold tracking-wider">
                {isEs ? 'PROF' : 'DEPTH'}
              </span>
              <span className="text-[10px] text-cyan-400 font-bold tracking-widest leading-none mt-0.5">
                {data.depth} M
              </span>
            </div>
          </div>

        </div>

        {/* ALERTAS DIRECTAS EN TIEMPO REAL */}
        {(isFuelCritical || isHpCritical || isCargoFull) && (
          <div className="flex flex-col gap-1 items-start self-start">
            {isHpCritical && (
              <div className="flex gap-2 bg-red-950/90 border border-red-500/30 p-1 px-2 text-[8px] font-bold text-red-400 uppercase tracking-widest pointer-events-auto h-4 items-center select-none shadow-md">
                <span className="h-1.5 w-1.5 rounded-none bg-red-500 animate-ping inline-block shrink-0" />
                <span className="animate-pulse leading-none">
                  {isEs ? 'ALERTA: CASCO COMPROMETIDO' : 'ALERT: COMPROMISED INTERNAL HULL'}
                </span>
              </div>
            )}
            {isFuelCritical && (
              <div className="flex gap-2 bg-red-950/90 border border-red-500/30 p-1 px-2 text-[8px] font-bold text-red-400 uppercase tracking-widest pointer-events-auto h-4 items-center select-none shadow-md">
                <span className="h-1.5 w-1.5 rounded-none bg-red-500 animate-ping inline-block shrink-0" />
                <span className="animate-pulse leading-none">
                  {isEs ? 'ADVERTENCIA: VEHÍCULO SIN COMBUSTIBLE' : 'WARNING: VEHICLE OUT OF FUEL'}
                </span>
              </div>
            )}
            {isCargoFull && (
              <div className="flex gap-2 bg-amber-950/90 border border-amber-500/30 p-1 px-2 text-[8px] font-bold text-amber-400 uppercase tracking-widest pointer-events-auto h-4 items-center select-none shadow-md">
                <span className="h-1.5 w-1.5 rounded-none bg-amber-500 animate-ping inline-block shrink-0" />
                <span className="animate-pulse leading-none">
                  {isEs ? 'ALMACÉN: COMPARTIMIENTOS DE CARGA SATURADOS' : 'CARGO: COMPARTMENTS FULL'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
