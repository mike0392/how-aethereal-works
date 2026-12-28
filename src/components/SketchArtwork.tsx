import React, { useEffect, useState } from 'react';

interface SketchArtworkProps {
  src?: string;
  sceneKey: string;
  title: string;
  subtitle?: string;
  category?: string;
  className?: string;
}

/**
 * 磁盘中全部已部署的亚洲角色统一风格手绘素描原画清单：
 * - 15 张领导行动 / 办公室扩容 / 跑马地 / KTV / 六合彩原画
 * - 41 张突发事件专属亚洲角色手绘原画
 */
const AVAILABLE_RASTER_ART = new Set<string>([
  '/images/actions/default.webp',
  '/images/actions/firefight.webp',
  '/images/actions/headhunt.webp',
  '/images/actions/beg_funds.webp',
  '/images/actions/biz_reception.webp',
  '/images/actions/pr_promotion.webp',
  '/images/actions/rest_recover.webp',
  '/images/actions/hq_meeting.webp',
  '/images/actions/workout.webp',
  '/images/actions/embezzle_lottery.webp',
  '/images/actions/ktv_party.webp',
  '/images/actions/horse_racing.webp',
  '/images/actions/expansion_tier2.webp',
  '/images/actions/expansion_tier3.webp',
  '/images/actions/lottery_win.webp',
  // Events (41 bespoke Asian-cast scenes)
  '/images/events/evt_summit_allin.webp',
  '/images/events/evt_impossible_kpi.webp',
  '/images/events/evt_free_3d_screen.webp',
  '/images/events/evt_partner_ghosting.webp',
  '/images/events/evt_partner_missing_zero.webp',
  '/images/events/evt_partner_overpromise.webp',
  '/images/events/evt_elv_cabinet_fire.webp',
  '/images/events/evt_audit_380_invoice.webp',
  '/images/events/evt_colorful_black.webp',
  '/images/events/evt_outsourcing_stock.webp',
  '/images/events/evt_competitor_poach.webp',
  '/images/events/evt_zeroday_alert.webp',
  '/images/events/evt_integration_legacy_api.webp',
  '/images/events/evt_annual_award_show.webp',
  '/images/events/evt_open_source_license.webp',
  '/images/events/evt_hk_icac.webp',
  '/images/events/evt_hk_labour.webp',
  '/images/events/evt_hk_mtr.webp',
  '/images/events/evt_hk_typhoon8.webp',
  '/images/events/evt_hk_christmas.webp',
  '/images/events/evt_hk_easter.webp',
  '/images/events/evt_hk_itib_fund.webp',
  '/images/events/evt_hk_cyber_police.webp',
  '/images/events/evt_hk_digital_office.webp',
  '/images/events/evt_hk_ird_tax.webp',
  '/images/events/evt_hk_science_park.webp',
  '/images/events/evt_hk_mpf.webp',
  '/images/events/evt_hk_black_rain.webp',
  '/images/events/evt_hk_central_lunch.webp',
  '/images/events/evt_hk_office_ac.webp',
  '/images/events/evt_pos_client_praise.webp',
  '/images/events/evt_pos_audit_commend.webp',
  '/images/events/evt_pos_patent_bonus.webp',
  '/images/events/evt_pos_team_hackathon.webp',
  '/images/events/evt_pos_old_client_addon.webp',
  '/images/events/evt_pos_industry_report.webp',
  '/images/events/evt_pos_vendor_rebate.webp',
  '/images/events/evt_pos_health_day.webp',
  '/images/events/evt_gen_ppt_midnight.webp',
  '/images/events/evt_gen_hardware_shortage.webp',
  '/images/events/evt_gen_coffee_union.webp',
  '/images/events/evt_client_payment_delay.webp',
  '/images/events/evt_cloud_bill_shock.webp',
  '/images/events/evt_group_reorg_rumor.webp',
  '/images/events/evt_procurement_audit_tip.webp',
  '/images/events/evt_gen_intern_drop_db.webp',
  '/images/events/evt_gen_client_poc_free.webp',
  '/images/events/evt_gen_iso_renewal.webp',
  '/images/events/evt_gen_ai_hallucination.webp',
]);

/** 其余 8 个事件语义映射至同风格亚洲角色素描原画，确保全游戏 100% 统一手绘质感且全部为亚洲人面孔 */
const SEMANTIC_ASIAN_SKETCH_FALLBACK: Record<string, string> = {
  evt_client_payment_delay: '/images/events/evt_hk_ird_tax.webp',
  evt_cloud_bill_shock: '/images/events/evt_zeroday_alert.webp',
  evt_group_reorg_rumor: '/images/events/evt_gen_coffee_union.webp',
  evt_procurement_audit_tip: '/images/events/evt_audit_380_invoice.webp',
  evt_gen_intern_drop_db: '/images/events/evt_partner_ghosting.webp',
  evt_gen_client_poc_free: '/images/events/evt_free_3d_screen.webp',
  evt_gen_iso_renewal: '/images/events/evt_hk_icac.webp',
  evt_gen_ai_hallucination: '/images/events/evt_partner_overpromise.webp',
};

function resolveArtworkSrc(src: string | undefined, sceneKey: string): string {
  if (src && AVAILABLE_RASTER_ART.has(src)) {
    return src;
  }
  if (SEMANTIC_ASIAN_SKETCH_FALLBACK[sceneKey]) {
    return SEMANTIC_ASIAN_SKETCH_FALLBACK[sceneKey];
  }
  const byKeyEvent = `/images/events/${sceneKey}.webp`;
  if (AVAILABLE_RASTER_ART.has(byKeyEvent)) {
    return byKeyEvent;
  }
  const byKeyAction = `/images/actions/${sceneKey.toLowerCase()}.webp`;
  if (AVAILABLE_RASTER_ART.has(byKeyAction)) {
    return byKeyAction;
  }
  return '/images/actions/default.webp';
}

export const SketchArtwork: React.FC<SketchArtworkProps> = ({
  src,
  sceneKey,
  title,
  subtitle,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = resolveArtworkSrc(src, sceneKey);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 border-[#322318] bg-[#F2E5C9] shadow-[3px_3px_0px_#322318] ${className}`}
    >
      <img
        loading="lazy"
        decoding="async"
        src={imgFailed ? '/images/actions/default.webp' : resolvedSrc}
        alt={title}
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 22px rgba(50,35,24,0.32)',
        }}
      />
      {subtitle && (
        <div className="absolute bottom-2 left-2 rounded-full border border-[#C59449] bg-[#322318]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#FAF3E0] backdrop-blur-xs">
          {subtitle}
        </div>
      )}
    </div>
  );
};
