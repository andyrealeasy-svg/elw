import { useEffect, useState } from 'react';

export const V21_BANNER_END_TIMESTAMP = new Date('2026-12-11T15:00:00+03:00').getTime();

export interface BannerCountdown {
  days: number;
  hours: number;
  minutes: number;
  isEnded: boolean;
  shortLabel: string;
  fullLabel: string;
}

export const computeBannerCountdown = (nowMs: number = Date.now()): BannerCountdown => {
  const diff = V21_BANNER_END_TIMESTAMP - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      isEnded: true,
      shortLabel: '0д 0ч',
      fullLabel: 'Завершено · 11.12.2026 15:00 UTC+3'
    };
  }
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const shortLabel = days > 0 ? `${days}д ${pad(hours)}ч` : `${pad(hours)}ч ${pad(minutes)}м`;
  return {
    days,
    hours,
    minutes,
    isEnded: false,
    shortLabel,
    fullLabel: `${days}д ${pad(hours)}ч ${pad(minutes)}м · до 11.12.2026 15:00 UTC+3`
  };
};

export const useBannerCountdown = (): BannerCountdown => {
  const [countdown, setCountdown] = useState<BannerCountdown>(() => computeBannerCountdown());

  useEffect(() => {
    const update = () => setCountdown(computeBannerCountdown());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return countdown;
};

export interface ElementVisualMeta {
  ruName: string;
  textColor: string;
  accentLine: string;
  glowGradient: string;
}

export const ELEMENT_VISUAL_META: Record<string, ElementVisualMeta> = {
  Cryo: {
    ruName: 'Крио',
    textColor: 'text-cyan-200/90',
    accentLine: 'bg-cyan-300/80',
    glowGradient: 'from-cyan-400/[0.07] via-[#211B2B]/20 to-transparent'
  },
  Geo: {
    ruName: 'Гео',
    textColor: 'text-[#D6B878]',
    accentLine: 'bg-[#D6B878]',
    glowGradient: 'from-[#D6B878]/[0.08] via-[#211B2B]/20 to-transparent'
  },
  Hydro: {
    ruName: 'Гидро',
    textColor: 'text-sky-200/90',
    accentLine: 'bg-sky-300/80',
    glowGradient: 'from-sky-400/[0.07] via-[#211B2B]/20 to-transparent'
  },
  Electro: {
    ruName: 'Электро',
    textColor: 'text-[#A77BBE]',
    accentLine: 'bg-[#A77BBE]',
    glowGradient: 'from-[#A77BBE]/[0.09] via-[#211B2B]/20 to-transparent'
  },
  Pyro: {
    ruName: 'Пиро',
    textColor: 'text-rose-300/90',
    accentLine: 'bg-rose-300/80',
    glowGradient: 'from-rose-400/[0.07] via-[#211B2B]/20 to-transparent'
  },
  Dendro: {
    ruName: 'Дендро',
    textColor: 'text-emerald-300/90',
    accentLine: 'bg-emerald-300/80',
    glowGradient: 'from-emerald-400/[0.07] via-[#211B2B]/20 to-transparent'
  },
  Physical: {
    ruName: 'Физ.',
    textColor: 'text-[#A9A1B2]',
    accentLine: 'bg-[#A9A1B2]',
    glowGradient: 'from-[#A77BBE]/[0.06] via-[#211B2B]/20 to-transparent'
  }
};

export const getElementVisualMeta = (element?: string | null): ElementVisualMeta =>
  (element && ELEMENT_VISUAL_META[element]) || ELEMENT_VISUAL_META.Physical;

export const BANNER_TRIAL_CONFIG: Record<string, { testId: string; title: string; team: string[] }> = {
  ALARIC: {
    testId: 'test_alaric',
    title: 'Тестовый забег: Аларик',
    team: ['alaric', 'kern', 'liora', 'snezhana']
  },
  MIRIEL: {
    testId: 'test_miriel',
    title: 'Тестовый забег: Мириэль',
    team: ['miriel', 'kairen', 'snezhana', 'liora']
  },
  AVELINE: {
    testId: 'test_aveline',
    title: 'Тестовый забег: Авелин',
    team: ['aveline', 'vairen', 'selina', 'liora']
  },
  MAESTRO: {
    testId: 'test_maestro',
    title: 'Тестовый забег: Маэстро',
    team: ['maestro', 'cyrus', 'raven', 'volta']
  }
};
