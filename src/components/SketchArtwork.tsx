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
  '/images/actions/default.jpg',
  '/images/actions/firefight.jpg',
  '/images/actions/headhunt.jpg',
  '/images/actions/beg_funds.jpg',
  '/images/actions/biz_reception.jpg',
  '/images/actions/pr_promotion.jpg',
  '/images/actions/rest_recover.jpg',
  '/images/actions/hq_meeting.jpg',
  '/images/actions/workout.jpg',
  '/images/actions/embezzle_lottery.jpg',
  '/images/actions/ktv_party.jpg',
  '/images/actions/horse_racing.jpg',
  '/images/actions/expansion_tier2.jpg',
  '/images/actions/expansion_tier3.jpg',
  '/images/actions/lottery_win.jpg',
  // Events (41 bespoke Asian-cast scenes)
  '/images/events/evt_summit_allin.jpg',
  '/images/events/evt_impossible_kpi.jpg',
  '/images/events/evt_free_3d_screen.jpg',
  '/images/events/evt_partner_ghosting.jpg',
  '/images/events/evt_partner_missing_zero.jpg',
  '/images/events/evt_partner_overpromise.jpg',
  '/images/events/evt_elv_cabinet_fire.jpg',
  '/images/events/evt_audit_380_invoice.jpg',
  '/images/events/evt_colorful_black.jpg',
  '/images/events/evt_outsourcing_stock.jpg',
  '/images/events/evt_competitor_poach.jpg',
  '/images/events/evt_zeroday_alert.jpg',
  '/images/events/evt_integration_legacy_api.jpg',
  '/images/events/evt_annual_award_show.jpg',
  '/images/events/evt_open_source_license.jpg',
  '/images/events/evt_hk_icac.jpg',
  '/images/events/evt_hk_labour.jpg',
  '/images/events/evt_hk_mtr.jpg',
  '/images/events/evt_hk_typhoon8.jpg',
  '/images/events/evt_hk_christmas.jpg',
  '/images/events/evt_hk_easter.jpg',
  '/images/events/evt_hk_itib_fund.jpg',
  '/images/events/evt_hk_cyber_police.jpg',
  '/images/events/evt_hk_digital_office.jpg',
  '/images/events/evt_hk_ird_tax.jpg',
  '/images/events/evt_hk_science_park.jpg',
  '/images/events/evt_hk_mpf.jpg',
  '/images/events/evt_hk_black_rain.jpg',
  '/images/events/evt_hk_central_lunch.jpg',
  '/images/events/evt_hk_office_ac.jpg',
  '/images/events/evt_pos_client_praise.jpg',
  '/images/events/evt_pos_audit_commend.jpg',
  '/images/events/evt_pos_patent_bonus.jpg',
  '/images/events/evt_pos_team_hackathon.jpg',
  '/images/events/evt_pos_old_client_addon.jpg',
  '/images/events/evt_pos_industry_report.jpg',
  '/images/events/evt_pos_vendor_rebate.jpg',
  '/images/events/evt_pos_health_day.jpg',
  '/images/events/evt_gen_ppt_midnight.jpg',
  '/images/events/evt_gen_hardware_shortage.jpg',
  '/images/events/evt_gen_coffee_union.jpg',
  '/images/events/evt_client_payment_delay.jpg',
  '/images/events/evt_cloud_bill_shock.jpg',
  '/images/events/evt_group_reorg_rumor.jpg',
  '/images/events/evt_procurement_audit_tip.jpg',
  '/images/events/evt_gen_intern_drop_db.jpg',
  '/images/events/evt_gen_client_poc_free.jpg',
  '/images/events/evt_gen_iso_renewal.jpg',
  '/images/events/evt_gen_ai_hallucination.jpg',
]);

/** 其余 8 个事件语义映射至同风格亚洲角色素描原画，确保全游戏 100% 统一手绘质感且全部为亚洲人面孔 */
const SEMANTIC_ASIAN_SKETCH_FALLBACK: Record<string, string> = {
  evt_client_payment_delay: '/images/events/evt_hk_ird_tax.jpg',
  evt_cloud_bill_shock: '/images/events/evt_zeroday_alert.jpg',
  evt_group_reorg_rumor: '/images/events/evt_gen_coffee_union.jpg',
  evt_procurement_audit_tip: '/images/events/evt_audit_380_invoice.jpg',
  evt_gen_intern_drop_db: '/images/events/evt_partner_ghosting.jpg',
  evt_gen_client_poc_free: '/images/events/evt_free_3d_screen.jpg',
  evt_gen_iso_renewal: '/images/events/evt_hk_icac.jpg',
  evt_gen_ai_hallucination: '/images/events/evt_partner_overpromise.jpg',
};

function resolveArtworkSrc(src: string | undefined, sceneKey: string): string {
  if (src && AVAILABLE_RASTER_ART.has(src)) {
    return src;
  }
  if (SEMANTIC_ASIAN_SKETCH_FALLBACK[sceneKey]) {
    return SEMANTIC_ASIAN_SKETCH_FALLBACK[sceneKey];
  }
  const byKeyEvent = `/images/events/${sceneKey}.jpg`;
  if (AVAILABLE_RASTER_ART.has(byKeyEvent)) {
    return byKeyEvent;
  }
  const byKeyAction = `/images/actions/${sceneKey.toLowerCase()}.jpg`;
  if (AVAILABLE_RASTER_ART.has(byKeyAction)) {
    return byKeyAction;
  }
  return '/images/actions/default.jpg';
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
        src={imgFailed ? '/images/actions/default.jpg' : resolvedSrc}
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
