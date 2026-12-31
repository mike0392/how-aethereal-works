import React, { useMemo, useState } from 'react';
import { Sparkles, Spade, RotateCcw } from 'lucide-react';
import { formatMoney, useLanguage } from '../i18n';

interface Card {
  suit: '♠' | '♥' | '♦' | '♣';
  rank: string;
  value: number;
  isRed: boolean;
}

export type BlackjackOutcome = 'BLACKJACK_WIN' | 'WIN' | 'PUSH' | 'LOSE';

interface BlackjackModalProps {
  onResolve: (
    outcome: BlackjackOutcome,
    playerScore: number,
    dealerScore: number,
  ) => void;
}

function createShuffledDeck(): Card[] {
  const suits: { suit: Card['suit']; isRed: boolean }[] = [
    { suit: '♠', isRed: false },
    { suit: '♥', isRed: true },
    { suit: '♦', isRed: true },
    { suit: '♣', isRed: false },
  ];
  const ranks: { rank: string; value: number }[] = [
    { rank: 'A', value: 11 },
    { rank: '2', value: 2 },
    { rank: '3', value: 3 },
    { rank: '4', value: 4 },
    { rank: '5', value: 5 },
    { rank: '6', value: 6 },
    { rank: '7', value: 7 },
    { rank: '8', value: 8 },
    { rank: '9', value: 9 },
    { rank: '10', value: 10 },
    { rank: 'J', value: 10 },
    { rank: 'Q', value: 10 },
    { rank: 'K', value: 10 },
  ];
  const deck: Card[] = [];
  for (const s of suits) {
    for (const r of ranks) {
      deck.push({
        suit: s.suit,
        rank: r.rank,
        value: r.value,
        isRed: s.isRed,
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function calcScore(cards: Card[]): number {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    total += c.value;
    if (c.rank === 'A') aces += 1;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

function PlayingCardView({
  card,
  hidden = false,
}: {
  card: Card;
  hidden?: boolean;
}) {
  if (hidden) {
    return (
      <div className="w-20 h-28 sm:w-24 sm:h-32 rounded-xl border-2 border-[#C89B54] bg-gradient-to-br from-[#3D181B] via-[#5E2329] to-[#261113] shadow-[3px_4px_0px_#140a06] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-1.5 border border-[#C89B54]/60 rounded-lg border-dashed" />
        <Spade className="w-7 h-7 text-[#F3D18C] opacity-85" />
      </div>
    );
  }
  return (
    <div className="w-20 h-28 sm:w-24 sm:h-32 rounded-xl border-2 border-[#322318] bg-[#FFFDF7] shadow-[3px_4px_0px_#140a06] p-2 flex flex-col justify-between select-none">
      <div
        className={`text-base sm:text-lg font-black leading-none flex items-center justify-between ${
          card.isRed ? 'text-[#B91C1C]' : 'text-[#1F1A17]'
        }`}
      >
        <span>{card.rank}</span>
        <span>{card.suit}</span>
      </div>
      <div
        className={`text-3xl sm:text-4xl text-center leading-none ${
          card.isRed ? 'text-[#B91C1C]' : 'text-[#1F1A17]'
        }`}
      >
        {card.suit}
      </div>
      <div
        className={`text-base sm:text-lg font-black leading-none flex items-center justify-between rotate-180 ${
          card.isRed ? 'text-[#B91C1C]' : 'text-[#1F1A17]'
        }`}
      >
        <span>{card.rank}</span>
        <span>{card.suit}</span>
      </div>
    </div>
  );
}

export const BlackjackModal: React.FC<BlackjackModalProps> = ({
  onResolve,
}) => {
  const { lang, isEn, t } = useLanguage();
  const initialState = useMemo(() => {
    const deck = createShuffledDeck();
    const playerCards = [deck.pop()!, deck.pop()!];
    const dealerCards = [deck.pop()!, deck.pop()!];
    const pScore = calcScore(playerCards);
    if (pScore === 21) {
      // 起手 21 点直接翻庄家牌结算
      while (calcScore(dealerCards) < 17 && deck.length > 0) {
        dealerCards.push(deck.pop()!);
      }
      const dScore = calcScore(dealerCards);
      const outcome: BlackjackOutcome =
        dScore === 21 ? 'PUSH' : 'BLACKJACK_WIN';
      return { deck, playerCards, dealerCards, finished: true, outcome };
    }
    return {
      deck,
      playerCards,
      dealerCards,
      finished: false,
      outcome: null as BlackjackOutcome | null,
    };
  }, []);

  const [deck, setDeck] = useState<Card[]>(initialState.deck);
  const [playerCards, setPlayerCards] = useState<Card[]>(
    initialState.playerCards,
  );
  const [dealerCards, setDealerCards] = useState<Card[]>(
    initialState.dealerCards,
  );
  const [finished, setFinished] = useState<boolean>(initialState.finished);
  const [outcome, setOutcome] = useState<BlackjackOutcome | null>(
    initialState.outcome,
  );

  const playerScore = calcScore(playerCards);
  const dealerScore = calcScore(dealerCards);
  const visibleDealerScore = finished
    ? dealerScore
    : dealerCards[0]?.value ?? 0;

  const finishDealerTurn = (pCards: Card[], currentDeck: Card[]) => {
    const nextDeck = [...currentDeck];
    const nextDealer = [...dealerCards];
    while (calcScore(nextDealer) < 17 && nextDeck.length > 0) {
      nextDealer.push(nextDeck.pop()!);
    }
    const pScore = calcScore(pCards);
    const dScore = calcScore(nextDealer);

    let res: BlackjackOutcome;
    if (pScore > 21) {
      res = 'LOSE';
    } else if (dScore > 21 || pScore > dScore) {
      res = pScore === 21 ? 'BLACKJACK_WIN' : 'WIN';
    } else if (pScore === dScore) {
      res = 'PUSH';
    } else {
      res = 'LOSE';
    }

    setDeck(nextDeck);
    setDealerCards(nextDealer);
    setFinished(true);
    setOutcome(res);
  };

  const handleHit = () => {
    if (finished || deck.length === 0) return;
    const nextDeck = [...deck];
    const drawn = nextDeck.pop()!;
    const nextPlayer = [...playerCards, drawn];
    const nextScore = calcScore(nextPlayer);

    setPlayerCards(nextPlayer);
    setDeck(nextDeck);

    if (nextScore > 21) {
      setFinished(true);
      setOutcome('LOSE');
    } else if (nextScore === 21) {
      finishDealerTurn(nextPlayer, nextDeck);
    }
  };

  const handleStand = () => {
    if (finished) return;
    finishDealerTurn(playerCards, deck);
  };

  const resultBanner =
    outcome === 'BLACKJACK_WIN'
      ? {
          title: isEn
            ? `🏆 Natural 21 Sweep! Jackpot ${formatMoney(500, 'en', { signed: true })}!`
            : '🏆 天选 21 点完胜！豪取 +500 万！',
          sub: t(
            '维港赌神附体！精准 21 点横扫赌桌，全额奖金直接划入公司账面！',
            'God of Gamblers on Victoria Harbour! A surgical 21 clears the table—winnings wired straight into company coffers!',
          ),
          cls: 'bg-[#FEF3C7] border-[#B45309] text-[#78350F]',
        }
      : outcome === 'WIN'
        ? {
            title: isEn
              ? `🎉 Dealer Beaten! Net Gain ${formatMoney(100, 'en', { signed: true })}!`
              : '🎉 击败庄家！净赚 +100 万！',
            sub: t(
              '沉着冷静收下彩金，资金链压力瞬间舒缓！',
              'Ice-cold nerves pay off—chips cashed in and cash-flow pressure eased!',
            ),
            cls: 'bg-[#DCFCE7] border-[#15803D] text-[#14532D]',
          }
        : outcome === 'PUSH'
          ? {
              title: isEn
                ? `🤝 Push · Even Split (${formatMoney(0, 'en')})`
                : '🤝 平局走水 · 无事发生（0 万）',
              sub: t(
                '双方点数打平，筹码原路退回，虚惊一场。',
                'Tied score—stakes returned to the ledger, crisis averted.',
              ),
              cls: 'bg-[#F3EBD8] border-[#8B6B46] text-[#4A3728]',
            }
          : {
              title: isEn
                ? `💥 House Wins · Settled ${formatMoney(-50, 'en')}`
                : '💥 本局惜败 · 赔付 -50 万',
              sub: isEn
                ? `The dealer edged you out (or you busted)—${formatMoney(50, 'en')} settled to the house.`
                : '庄家略胜一筹（或不幸爆牌），按约赔付 50 万筹码。',
              cls: 'bg-[#FEE2E2] border-[#B91C1C] text-[#7F1D1D]',
            };

  return (
    <div className="fixed inset-0 z-50 bg-[#140B06]/85 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl border-[3px] border-[#C89B54] bg-gradient-to-b from-[#173B2E] via-[#123026] to-[#0B2019] shadow-[8px_8px_0px_#140A06] overflow-hidden text-[#FAF3E0]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#1D120A]/90 border-b-2 border-[#C89B54]/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#F3D18C]" />
            <div>
              <h3 className="text-lg font-black tracking-wide text-[#F7DF9C]">
                {t('维港赌神 · 21 点豪赌对决', 'Victoria Harbour High-Roller · Blackjack')}
              </h3>
              <p className="text-[11px] font-bold text-[#D9C39A]">
                {t(
                  '超人领袖 L5B 专属小游戏 · 庄家规则：低于 17 点必补牌',
                  'Super Leader L5B Exclusive · Dealer must hit on 16 or less',
                )}
              </p>
            </div>
          </div>
          <div className="text-right text-[11px] font-black space-y-0.5">
            <div className="text-[#FDE68A]">
              {isEn
                ? `21 Win ${formatMoney(500, lang, { signed: true })} | Win ${formatMoney(100, lang, { signed: true })}`
                : '21点赢 +500万 ｜ 普通赢 +100万'}
            </div>
            <div className="text-[#CBD5E1]">
              {isEn
                ? `Push ${formatMoney(0, lang)} | Lose ${formatMoney(-50, lang)} (Compliance -5)`
                : '平局 0万 ｜ 输 -50万（合规 -5）'}
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Dealer Hand */}
          <div className="bg-black/25 rounded-xl border border-[#C89B54]/35 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#E5C98B]">
                {t('🎩 庄家手牌（DEALER）', '🎩 DEALER HAND')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#1D120A] border border-[#C89B54]/60 text-[#F7DF9C]">
                {t('点数：', 'Score: ')}
                {finished ? dealerScore : `${visibleDealerScore} + ?`}
                {finished && dealerScore > 21 ? t('（爆牌！）', ' (BUST!)') : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-3 justify-center min-h-[120px] items-center">
              {dealerCards.map((card, idx) => (
                <PlayingCardView
                  key={`dealer_${idx}_${card.suit}_${card.rank}`}
                  card={card}
                  hidden={!finished && idx === 1}
                />
              ))}
            </div>
          </div>

          {/* Player Hand */}
          <div className="bg-black/25 rounded-xl border border-[#C89B54]/50 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#FDE68A]">
                {t('⚡ 你的手牌（BOSS）', '⚡ YOUR HAND (BOSS)')}
              </span>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-black border ${
                  playerScore === 21
                    ? 'bg-[#B45309] border-[#FDE68A] text-white'
                    : playerScore > 21
                      ? 'bg-[#991B1B] border-[#FCA5A5] text-white'
                      : 'bg-[#1D120A] border-[#C89B54] text-[#FDE68A]'
                }`}
              >
                {t('当前点数：', 'Score: ')}
                {playerScore}
                {playerScore === 21 ? ' · BLACKJACK!' : ''}
                {playerScore > 21 ? t(' · 爆牌！', ' · BUST!') : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-3 justify-center min-h-[120px] items-center">
              {playerCards.map((card, idx) => (
                <PlayingCardView
                  key={`player_${idx}_${card.suit}_${card.rank}`}
                  card={card}
                />
              ))}
            </div>
          </div>

          {/* Outcome or Controls */}
          {finished && outcome ? (
            <div className="space-y-4">
              <div
                className={`rounded-xl border-2 p-4 text-center ${resultBanner.cls}`}
              >
                <div className="text-lg font-black">{resultBanner.title}</div>
                <div className="text-xs font-bold mt-1 opacity-90">
                  {resultBanner.sub}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onResolve(outcome, playerScore, dealerScore)}
                className="w-full py-3 rounded-full border-2 border-[#322318] bg-gradient-to-r from-[#D9822B] to-[#C86419] text-white font-black text-base shadow-[3px_3px_0px_#140A06] hover:brightness-105 cursor-pointer"
              >
                {t('确认赛果并返回行动台', 'Continue to Action Desk')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleHit}
                className="py-3 rounded-full border-2 border-[#322318] bg-gradient-to-r from-[#D9822B] to-[#B85814] text-white font-black text-base shadow-[3px_3px_0px_#140A06] hover:brightness-105 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t('要牌（Hit）', 'Hit')}
              </button>
              <button
                type="button"
                onClick={handleStand}
                className="py-3 rounded-full border-2 border-[#C89B54] bg-[#24170E] text-[#F7DF9C] font-black text-base shadow-[3px_3px_0px_#140A06] hover:bg-[#322115] cursor-pointer"
              >
                {t('停牌开奖（Stand）', 'Stand')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
