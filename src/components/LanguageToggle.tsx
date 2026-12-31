import { audioEngine } from '../engine/audioEngine';
import { useLanguage } from '../i18n';

interface LanguageToggleProps {
  size?: 'md' | 'sm';
  className?: string;
}

/**
 * 维多利亚黄铜滑动切换开关（中 / EN）
 * - size="md"：用于主画面右上角
 * - size="sm"：用于游戏内顶栏快捷切换
 */
export function LanguageToggle({
  size = 'md',
  className = '',
}: LanguageToggleProps) {
  const { isEn, setLang } = useLanguage();

  const handleToggle = () => {
    audioEngine.playSfx('tab');
    setLang(isEn ? 'zh' : 'en');
  };

  if (size === 'sm') {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isEn}
        aria-label={isEn ? 'Switch to Chinese' : '切换为英文版'}
        onClick={handleToggle}
        className={`relative inline-flex h-7 w-[64px] shrink-0 cursor-pointer items-center rounded-full border-2 border-[#C59449]/80 bg-[#1D120A]/92 p-0.5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)] transition hover:border-amber-300 ${className}`}
        title={isEn ? 'Switch Language: 中文 / EN' : '切换语言：中文 / EN'}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0.5 bottom-0.5 w-[28px] rounded-full bg-gradient-to-b from-[#F6D57A] via-[#DFB76A] to-[#B88635] shadow-[0_1px_4px_rgba(0,0,0,0.55)] transition-transform duration-200 ease-out ${
            isEn ? 'translate-x-[28px]' : 'translate-x-0'
          }`}
        />
        <span
          className={`relative z-10 flex-1 text-center text-[10px] font-black transition-colors ${
            !isEn ? 'text-[#24160C]' : 'text-amber-200/75'
          }`}
        >
          中
        </span>
        <span
          className={`relative z-10 flex-1 text-center font-octo-latin text-[9.5px] font-black transition-colors ${
            isEn ? 'text-[#24160C]' : 'text-amber-200/75'
          }`}
        >
          EN
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isEn}
      aria-label={isEn ? 'Switch to Chinese' : 'Switch to English'}
      onClick={handleToggle}
      className={`group relative inline-flex h-9 w-[108px] shrink-0 cursor-pointer items-center rounded-full border-2 border-[#E5C27A]/90 bg-[#1D120A]/88 p-1 shadow-[0_4px_14px_rgba(0,0,0,0.55),inset_0_1px_4px_rgba(0,0,0,0.7)] backdrop-blur-sm transition hover:border-[#FFF3C4] ${className}`}
      title={isEn ? 'Switch to 中文' : 'Switch to English'}
    >
      {/* Sliding brass pill thumb */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 w-[48px] rounded-full bg-gradient-to-b from-[#FFF3C4] via-[#E5B852] to-[#B88635] shadow-[0_2px_6px_rgba(0,0,0,0.5)] transition-transform duration-250 ease-out ${
          isEn ? 'translate-x-[48px]' : 'translate-x-0'
        }`}
      />
      <span
        className={`relative z-10 flex-1 text-center text-xs font-black tracking-wider transition-colors ${
          !isEn ? 'text-[#24160C]' : 'text-amber-100/80'
        }`}
      >
        中文
      </span>
      <span
        className={`relative z-10 flex-1 text-center font-octo-latin text-xs font-black tracking-wider transition-colors ${
          isEn ? 'text-[#24160C]' : 'text-amber-100/80'
        }`}
      >
        EN
      </span>
    </button>
  );
}
