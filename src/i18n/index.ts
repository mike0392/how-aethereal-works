import { useCallback, useEffect, useState } from 'react';

export type Language = 'zh' | 'en';

const LANG_STORAGE_KEY = 'how_aethereal_works_lang_v1';

let currentLang: Language = (() => {
  if (typeof window === 'undefined') return 'zh';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore storage errors
  }
  return 'zh';
})();

const listeners = new Set<() => void>();

export function getLanguage(): Language {
  return currentLang;
}

export function isEn(): boolean {
  return currentLang === 'en';
}

export function setLanguage(lang: Language): void {
  if (currentLang === lang) return;
  currentLang = lang;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.title =
      lang === 'en'
        ? 'HOW AETHEREAL WORKS — IT Subsidiary Management Game'
        : '《何以美好》HOW AETHEREAL WORKS';
  }
  listeners.forEach((fn) => fn());
}

export function toggleLanguage(): Language {
  const next: Language = currentLang === 'zh' ? 'en' : 'zh';
  setLanguage(next);
  return next;
}

export function subscribeLanguage(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** React Hook：订阅当前语言，语言切换时自动重渲染 */
export function useLanguage(): {
  lang: Language;
  isEn: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (zh: string, en: string) => string;
} {
  const [lang, setLangState] = useState<Language>(currentLang);
  useEffect(() => {
    return subscribeLanguage(() => setLangState(currentLang));
  }, []);
  const t = useCallback(
    (zh: string, en: string) => (lang === 'en' ? en : zh),
    [lang],
  );
  return {
    lang,
    isEn: lang === 'en',
    setLang: setLanguage,
    toggleLang: toggleLanguage,
    t,
  };
}

/** 非 React 环境（引擎/工具函数）快捷双语选择 */
export function L(zh: string, en: string, lang: Language = currentLang): string {
  return lang === 'en' ? en : zh;
}

function trimTrailingZeros(numStr: string): string {
  return numStr.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
}

/**
 * 金额格式化（底层数值单位为「万」，即 1 = 10,000）：
 * - 中文：200 → "200万"，3.5 → "3.5万"，-8 → "-8万"
 * - 英文（HK$ K/M）：200 → "HK$2M"，150 → "HK$1.5M"，3.5 → "HK$35K"，-8 → "-HK$80K"，0 → "HK$0"
 */
export function formatMoney(
  wan: number,
  lang: Language = currentLang,
  opts?: { signed?: boolean; compact?: boolean },
): string {
  const signed = opts?.signed ?? false;
  const isNeg = wan < 0;
  const abs = Math.abs(wan);
  const sign = isNeg ? '-' : signed && wan > 0 ? '+' : '';

  if (lang === 'zh') {
    const valStr = Number.isInteger(abs) ? String(abs) : trimTrailingZeros(abs.toFixed(2));
    return `${sign}${valStr}万`;
  }

  if (abs === 0) return signed ? 'HK$0' : 'HK$0';
  const prefix = opts?.compact ? '$' : 'HK$';
  if (abs >= 100) {
    const millions = abs / 100;
    const str = trimTrailingZeros(millions.toFixed(abs >= 1000 ? 1 : 2));
    return `${sign}${prefix}${str}M`;
  }
  const thousands = abs * 10;
  const str = Number.isInteger(thousands)
    ? String(thousands)
    : trimTrailingZeros(thousands.toFixed(1));
  return `${sign}${prefix}${str}K`;
}

export function formatMoneyRange(
  minWan: number,
  maxWan: number,
  lang: Language = currentLang,
): string {
  if (lang === 'zh') {
    return `${minWan}~${maxWan}万`;
  }
  return `${formatMoney(minWan, 'en')}–${formatMoney(maxWan, 'en')}`;
}
