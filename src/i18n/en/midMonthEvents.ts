import type { Language } from '../index';
import type { MidMonthTemplate } from '../../data/midMonthEvents';
import type { MidMonthPopupEvent } from '../../types/game';

export interface EnMidMonthEventCopy {
  title: string;
  npcName: string;
  npcRole: string;
  description: string;
  acceptLabel: string;
  declineLabel: string;
  riskTitle?: string;
}

/**
 * English translations for all 50 mid-month interlude templates in MID_MONTH_TEMPLATES.
 * Keyed by exact Chinese template `title` (since MidMonthTemplate has no separate `id` field,
 * this also allows direct localization of runtime MidMonthPopupEvent instances).
 */
export const EN_MID_MONTH_EVENTS: Record<string, EnMidMonthEventCopy> = {
  // ==================== A. Welfare Spending for Morale (25) ====================
  '行政申请：全员高配咖啡机与下午茶升级': {
    title: 'Admin Request: Bean-to-Cup Espresso Machine & Tea Upgrade',
    npcName: 'May (Admin)',
    npcRole: 'Office Admin',
    description:
      '"Boss, everyone has been pulling back-to-back sprints! Any chance we can approve a budget for a commercial espresso machine and branded afternoon tea three times a week?"',
    acceptLabel: 'Approve it! Keep the caffeine flowing',
    declineLabel: 'Cash is tight — stick to 3-in-1 instant',
  },
  '研发联名请愿：周五晚上全员海底捞团建': {
    title: 'Dev Team Petition: Friday Night Haidilao Hotpot',
    npcName: 'Zack (Dev Rep)',
    npcRole: 'Engineering Team',
    description:
      '"Boss, we barely survived integration testing. If you treat the whole team to hotpot tonight, next week\'s velocity will go through the roof!"',
    acceptLabel: 'Book the tables! Hotpot is on me',
    declineLabel: 'Give them a shout-out on Slack — rain check',
  },
  '工位焕新：批量更换人体工学椅与护眼屏': {
    title: 'Workstation Refresh: Ergonomic Chairs & Eye-Care Monitors',
    npcName: 'Old Zhou (Staff Council)',
    npcRole: 'Employee Rep',
    description:
      '"Half the dev floor is developing slipped discs. There\'s a bulk promo on ergonomic chairs and flicker-free monitors — let\'s upgrade before everyone files physio claims!"',
    acceptLabel: 'Approved! Health is our real moat',
    declineLabel: 'Hold off — buy lumbar cushions instead',
  },
  '深夜打车与加班餐报销上限放宽': {
    title: 'Raise Late-Night Taxi & Overtime Meal Expense Caps',
    npcName: 'Admin & Finance Liaison',
    npcRole: 'General Management',
    description:
      '"With all the late releases lately, staff are complaining the meal and taxi caps are stingy. Shall we temporarily double overtime allowances this month?"',
    acceptLabel: 'Double it now — don\'t lose the room',
    declineLabel: 'Keep the current reimbursement policy',
  },
  '香港特色下午茶：全员菠萝油配丝袜奶茶': {
    title: 'HK 3:15 PM Tea Break: Pineapple Buns & Silk-Stocking Milk Tea',
    npcName: 'Yan (Reception)',
    npcRole: 'Admin Assistant',
    description:
      '"It\'s 3:15 PM tea time! That heritage cha chaan teng in Central just pulled fresh bo lo yau and iced lemon tea off the counter — treat the whole office?"',
    acceptLabel: 'Order now! 3:15 PM fuel-up',
    declineLabel: 'Remind everyone to hydrate with tap water',
  },
  '研发机械键盘与降噪耳机补贴计划': {
    title: 'ANC Headphones & Mechanical Keyboard Stipend',
    npcName: 'Leon (Frontend Lead)',
    npcRole: 'Software R&D',
    description:
      '"The open-plan office sounds like a trading floor during sales calls. Engineering is petitioning for a gear stipend for ANC headphones and silent mechanical keyboards."',
    acceptLabel: 'Gear up! Sharp tools, clean code',
    declineLabel: 'Hand out two boxes of foam earplugs',
  },
  '全员年度高端体检套餐升级': {
    title: 'Upgrade Annual Corporate Health Check to Executive Tier',
    npcName: 'Mandy (HR Lead)',
    npcRole: 'Human Resources',
    description:
      '"The basic checkup is bare-bones. Want to top up the budget this year for an executive package with MRI and cardiovascular screening?"',
    acceptLabel: 'Do it! Keep the team alive and kicking',
    declineLabel: 'Stick to the standard baseline package',
  },
  '茶水间添置台式制冰机与气泡水补给': {
    title: 'Pantry Upgrade: Countertop Ice Maker & Sparkling Water',
    npcName: 'Chloe (Admin)',
    npcRole: 'Office Admin',
    description:
      '"It\'s brutally humid out and everyone is burning money on iced Americano deliveries. A small ice maker and a fridge stocked with sparkling water will make their day!"',
    acceptLabel: 'Buy it! Unlimited iced drinks unlocked',
    declineLabel: '7-Eleven is right downstairs',
  },
  '租用羽毛球馆与匹克球场周度包场': {
    title: 'Weekly Corporate Badminton & Pickleball Court Booking',
    npcName: 'Ben (Sports Club)',
    npcRole: 'Staff Club',
    description:
      '"Tech neck is an epidemic here. Everyone wants the company to book an indoor badminton and pickleball court every Thursday night to blow off steam."',
    acceptLabel: 'Sponsor the courts! Sweat out the burnout',
    declineLabel: 'Encourage taking the stairs after work',
  },
  '请盲人推拿师傅上门肩颈理疗日': {
    title: 'On-Site Neck & Shoulder Massage Wellness Day',
    npcName: 'Fong (Staff Welfare)',
    npcRole: 'Employee Care',
    description:
      '"The tech firm next door brought certified massage therapists into their meeting rooms and it went viral on LinkedIn. Should we book a session for our devs?"',
    acceptLabel: 'Book them! Save those frozen shoulders',
    declineLabel: 'Send a YouTube neck-stretch video instead',
  },
  '全员 AI 编程助手与效率工具正版订阅': {
    title: 'Company-Wide Licensed AI Coding Copilots & Pro Tools',
    npcName: 'Old Chen (Architect)',
    npcRole: 'Principal Engineering',
    description:
      '"Devs have been paying out of pocket for AI copilots and pro toolkits. If the company covers official Pro licenses, everyone ships faster and complains half as much!"',
    acceptLabel: 'Expense it all! Embrace productivity',
    declineLabel: 'Free open-source tiers work well enough',
  },
  '周五 Happy Hour 精酿啤酒与烧烤派对': {
    title: 'Friday 5 PM Rooftop Craft Beer & BBQ Happy Hour',
    npcName: 'Ivy (Commercial)',
    npcRole: 'Business & Marketing',
    description:
      '"Stress levels are redlining this week. Let\'s set up skewers and zero-proof craft brews on the terrace at 5 PM Friday for a mini Happy Hour!"',
    acceptLabel: 'Approved! First pour at 5 PM sharp',
    declineLabel: 'Finish weekly reports and go home early',
  },
  '添置午休折叠床与隔音睡眠舱': {
    title: 'Office Nap Pods & Soundproof Power-Nap Corner',
    npcName: 'Howard (ELV Engineer)',
    npcRole: 'Engineering Team',
    description:
      '"People are napping face-down on their keyboards with numb arms. Why not convert that dead corner into a blackout nap zone with proper pods?"',
    acceptLabel: 'Approve it! Rested devs write fewer bugs',
    declineLabel: 'Buy everyone a cheap neck pillow',
  },
  '西贡出海游船一日团建提议': {
    title: 'Sai Kung Junk Boat Day-Trip Offsite',
    npcName: 'Karen (HR Events)',
    npcRole: 'Corporate Culture',
    description:
      '"The weekend forecast is crystal clear! Charter a Sai Kung junk boat with seafood lunch and sea breeze — team cohesion will skyrocket overnight!"',
    acceptLabel: 'Set sail! Whole company on deck',
    declineLabel: 'Save the cash — walk around Victoria Park',
  },
  '月度集体生日会：米其林甜品加购物卡': {
    title: 'Monthly Birthday Bash: Patisserie Cake & Shopping Vouchers',
    npcName: 'Yuki (Admin)',
    npcRole: 'Office Admin',
    description:
      '"Several key leads have birthdays this month. Ordering an artisanal cake plus supermarket gift vouchers will send belonging scores through the ceiling!"',
    acceptLabel: 'Make it classy! Happy birthday, team',
    declineLabel: 'Drop a celebratory sticker in the group chat',
  },
  '办公室空气净化器与绿植墙改造': {
    title: 'Medical-Grade Air Purifiers & Living Green Wall',
    npcName: 'Sister Lin (Office Mgr)',
    npcRole: 'Administration',
    description:
      '"CO2 builds up in this sealed office tower and everyone nods off by 3 PM. A few HEPA purifiers and a green wall will freshen the whole floor right up!"',
    acceptLabel: 'Buy them! Let the office breathe',
    declineLabel: 'Just prop the glass door open',
  },
  '技术团队自费考证与培训学费全额报销': {
    title: 'Full Reimbursement for CISSP & Cloud Architect Exams',
    npcName: 'Kai (SecOps)',
    npcRole: 'Cybersecurity',
    description:
      '"Several engineers are prepping for CISSP and Cloud Architect certs, and exam fees aren\'t cheap. Announce full reimbursement plus a pass bonus?"',
    acceptLabel: 'Fund the certs! Upskill on my tab',
    declineLabel: 'Self-study is encouraged — no budget now',
  },
  '发薪日惊喜：全员派发电影票与双人餐券': {
    title: 'Payday Surprise: Cinema Passes & Dinner-for-Two Vouchers',
    npcName: 'Yu (Staff Rep)',
    npcRole: 'Product & R&D',
    description:
      '"Blockbusters are stacked this month and Admin found 40%-off bulk movie vouchers. Pair them with a dining coupon for a sweet weekend perk?"',
    acceptLabel: 'Grab the bulk deal! Movies on the house',
    declineLabel: 'Budget\'s tight — next time for sure',
  },
  '酷暑/梅雨季全员通勤交通补贴': {
    title: 'Typhoon & Heatwave Commuter Transport Allowance',
    npcName: 'Grace (Admin Lead)',
    npcRole: 'General Management',
    description:
      '"Torrential rain and gridlock have been brutal all week. Staff are asking for a temporary taxi and MTR subsidy this month to ease the morning-rush rage."',
    acceptLabel: 'Pay the subsidy! Dignified commutes matter',
    declineLabel: 'Allow a 10-minute grace period, no cash',
  },
  '员工家属开放日：伴手礼与亲子手作坊': {
    title: 'Family Open Day: Gift Hampers & Kids Craft Workshop',
    npcName: 'Lynn (Culture)',
    npcRole: 'Corporate Culture',
    description:
      '"Everyone\'s overtime has been tough on their families. Hosting a weekend Family Day with dim sum, craft workshops, and branded gift boxes will win over the home front!"',
    acceptLabel: 'Host it warmly! Thank the families',
    declineLabel: 'Building A/C is off on weekends — skip it',
  },
  '升级公司万兆办公专线与独立测试机房': {
    title: 'Upgrade to 10G Dedicated Fiber & Isolated Staging Rack',
    npcName: 'Peng (DevOps)',
    npcRole: 'IT Infrastructure',
    description:
      '"Every time someone pulls a Docker image the whole office lags. Upgrading to dual-line 10G fiber will stop engineers from cursing the Wi-Fi all day!"',
    acceptLabel: 'Upgrade the pipe! Silky-smooth deploys',
    declineLabel: 'Tell everyone to stagger big downloads',
  },
  '设立“零线上故障”月度即时现金红包': {
    title: 'Launch "Zero P0 Incident" Instant Cash Red-Packet Bonus',
    npcName: 'Min (QA Lead)',
    npcRole: 'Quality Assurance',
    description:
      '"Delivery engineers have been staring at dashboards till their eyes bleed. Carve out a small pot for instant red packets whenever we hit zero P0 outages?"',
    acceptLabel: 'Hand out red packets! Uptime is priceless',
    declineLabel: 'Not breaking prod is literally their job',
  },
  '订制高质感联名冲锋衣与双肩通勤包': {
    title: 'Co-Branded Technical Shell Jackets & Commuter Backpacks',
    npcName: 'Sue (Brand Designer)',
    npcRole: 'Marketing & Brand',
    description:
      '"Nobody wears our ugly old polo shirts. Co-brand minimalist windbreakers and laptop backpacks with a top outdoor label and everyone will rep them daily!"',
    acceptLabel: 'Make it happen! Turn merch into streetwear',
    declineLabel: 'We still have boxes of old tees in storage',
  },
  '会议室改造：引入 Switch 游戏角与桌球台': {
    title: 'Convert Unused Room into Switch Lounge & Pool Table',
    npcName: 'Jay (Dev Rep)',
    npcRole: 'Engineering Team',
    description:
      '"That small meeting room just collects dust. Drop in a Nintendo Switch and a mini pool table — two quick rounds at lunch will unblock everyone\'s creativity!"',
    acceptLabel: 'Set it up! Work hard, play smart',
    declineLabel: 'Lunch breaks would mysteriously last till 4 PM',
  },
  '高端粤菜早茶包席：庆祝阶段里程碑': {
    title: 'Upscale Dim Sum Banquet: Celebrate Milestone Delivery',
    npcName: 'Wai (Account Mgr)',
    npcRole: 'Business Team',
    description:
      '"Everyone\'s been grinding for two weeks straight without a proper meal. Let\'s push start time back two hours tomorrow and take the whole crew for yum cha!"',
    acceptLabel: 'Let\'s go! Dim sum feast for everyone',
    declineLabel: 'Grab two trays of siu mai from downstairs',
  },

  // ==================== B. Grey-Market Cash Hustles (25) ====================
  '熟人渠道来电：求挂靠走账返点抽成': {
    title: 'Back-Channel Call: Pass-Through Billing Kickback',
    npcName: 'Old Qian (Fixer)',
    npcRole: 'External Connection',
    description:
      '"Bro, I\'ve got a hardware deal that needs a state-backed subsidiary on the paper trail. Just route the invoice through your books — zero work, pure bridge commission. In?"',
    acceptLabel: 'Take the pass-through fee (Red Flag)',
    declineLabel: 'Hard pass! No shell pass-throughs',
    riskTitle: 'Pass-through billing kickback with zero underlying business substance',
  },
  '第三方数据商高价收购历史脱敏测试样本': {
    title: 'Data Broker Offers Top Dollar for "Anonymized" Test Data',
    npcName: 'Kevin (Data Broker)',
    npcRole: 'External Consultancy',
    description:
      '"Heard you\'ve got rich historical industry samples from past projects. Strip the name column and sell us the dump to train our model — cash settlement today!"',
    acceptLabel: 'Monetize the dump (Burn Compliance)',
    declineLabel: 'Block his number — hold the data line',
    riskTitle: 'Unauthorized sale of inadequately anonymized historical project data',
  },
  '外部加急私活：不签正式合同、现金直结': {
    title: 'Rush Side Gig: No Contract, Direct Cash Wire',
    npcName: 'CEO Wang (Startup)',
    npcRole: 'Ad-Hoc Client',
    description:
      '"We\'re pitching VCs in 72 hours and need an API patched ASAP. Skip the procurement red tape and contracts — I\'ll wire cash straight to your account!"',
    acceptLabel: 'Grab the quick lifeline cash',
    declineLabel: 'No contract, no work — compliance first',
    riskTitle: 'Off-book unapproved rush service revenue without a formal contract',
  },
  '废旧服务器与测试设备“免报批”折价清仓': {
    title: 'Off-Book Cash Liquidation of Retired Test Servers',
    npcName: 'Old Zhao (Scrapper)',
    npcRole: 'Asset Recycler',
    description:
      '"Formal write-off approval for those retired servers in your storeroom takes six months. I\'ve got a van downstairs and crisp cash — quick, clean, done!"',
    acceptLabel: 'Pocket the cash and clear the rack',
    declineLabel: 'File the formal asset write-off properly',
    riskTitle: 'Unauthorized disposal of retired company hardware without write-off approval',
  },
  '硬件代理商暗送“渠道推广返佣”': {
    title: 'Hardware Reseller Offers Quiet "Co-Marketing Rebate"',
    npcName: 'Old Ma (Server Disti)',
    npcRole: 'Hardware Vendor',
    description:
      '"Just tilt the spec sheet on your next tender toward our server SKUs, and this \'joint marketing rebate\' hits your account immediately — no paper trail!"',
    acceptLabel: 'Pocket the rebate for cash flow',
    declineLabel: 'No rigged specs — fair competitive bidding',
    riskTitle: 'Biased tender specifications tied to off-book vendor kickbacks',
  },
  '外包友商求借用高新资质“陪标走过场”': {
    title: 'Peer Integrator Asks You to Submit a Dummy Cover Bid',
    npcName: 'CEO Feng (Integrator)',
    npcRole: 'Industry Peer',
    description:
      '"A tender is short one bidder to hit the minimum of three. Stamp a dummy bid with your credentials to make up the numbers — zero delivery, generous tea money!"',
    acceptLabel: 'Stamp it for the tea money (Extreme Risk)',
    declineLabel: 'Bid-rigging is a red line — never',
    riskTitle: 'Suspected bid-rigging via lending corporate credentials for cover bidding',
  },
  '私下转租闲置 GPU 算力卡给外部矿工/炼丹客': {
    title: 'Sublease Idle Staging GPUs Overnight to External Miners',
    npcName: 'Fung (GPU Scalper)',
    npcRole: 'External Tenant',
    description:
      '"Those high-end GPUs in your staging rack sit idle every night anyway. Open a port for my overnight training jobs — weekly cash settlement, fat margins!"',
    acceptLabel: 'Monetize overnight compute',
    declineLabel: 'Zero unauthorized ports on corporate gear',
    riskTitle: 'Unauthorized subleasing of corporate GPU fixed assets to external parties',
  },
  '软件外包同行求购内部通用脚手架源码': {
    title: 'Rival Outsourcer Wants to Buy Internal Scaffold Source Code',
    npcName: 'Director Li (Tech Peer)',
    npcRole: 'External Competitor',
    description:
      '"That approval framework you built for HQ is super clean. Zip it over without formal IP licensing and I\'ll wire a hefty private consulting fee!"',
    acceptLabel: 'Flip the codebase for quick cash',
    declineLabel: 'Work-for-hire IP belongs to the company',
    riskTitle: 'Unauthorized sale of proprietary internal source code without IP clearance',
  },
  '把商用开源项目直接去版权包装成“纯自研”卖授权': {
    title: 'Strip GPL Headers & Resell Open-Source Dashboard as "100% Proprietary"',
    npcName: 'Tung (Broker)',
    npcRole: 'Channel Middleman',
    description:
      '"A small client urgently wants a monitoring suite. Swap the logo on a community GPL repo and sell them a perpetual license — nobody will ever check!"',
    acceptLabel: 'White-label it and bank the fast cash',
    declineLabel: 'Respect open-source licenses — no piracy',
    riskTitle: 'GPL license violation via unauthorized white-label commercial resale',
  },
  '云厂商代理游说“虚增采购额度套返点”': {
    title: 'Cloud Reseller Pitches Inflated Commit Volume for Kickbacks',
    npcName: 'Rex (Cloud Channel)',
    npcRole: 'Cloud Reseller',
    description:
      '"I\'m short on month-end quota. Sign an inflated framework commit to pad the turnover, and I\'ll rebate a fat slice of the channel bonus straight back to you!"',
    acceptLabel: 'Pad the volume and take the rebate',
    declineLabel: 'No fake turnover — protect financial integrity',
    riskTitle: 'Fictitious cloud procurement volume fabricated to harvest channel rebates',
  },
  '客户项目经理暗示“拆分合同避开公开招标”': {
    title: 'Client PM Hints at Splitting Contract to Dodge Open Tender',
    npcName: 'Old Sun (Client PM)',
    npcRole: 'External Client',
    description:
      '"Public tendering takes forever. Let\'s chop this scope change into three below-threshold POs and I can release a deposit to you today!"',
    acceptLabel: 'Split the POs and grab the deposit',
    declineLabel: 'Insist on proper tendering — no split POs',
    riskTitle: 'Artificial contract splitting to circumvent mandatory public tender thresholds',
  },
  '未过安评直接帮某网红电商接“爬虫抓竞品”私单': {
    title: 'Off-Book Competitor Price-Scraping Bot for E-Commerce Client',
    npcName: 'Candy (E-Com Founder)',
    npcRole: 'Ad-Hoc Client',
    description:
      '"Write me a daily scraper to pull my rival\'s full pricing and reviews. No invoice, no paper trail, instant payout — your devs can knock it out in half a day!"',
    acceptLabel: 'Easy half-day cash — take the gig',
    declineLabel: 'Unfair competition risk — turn it down',
    riskTitle: 'Legal & compliance exposure from unauthorized competitor data scraping',
  },
  '工程弱电余料“不退库”私下折现给装修队': {
    title: 'Sell Leftover ELV Cabling Off-Book Instead of Returning to Warehouse',
    npcName: 'Foreman Keung',
    npcRole: 'ELV Subcontractor',
    description:
      '"Over a dozen boxes of Cat6A cable and switch modules left from the last site. Returning them to HQ warehouse is a paperwork nightmare — I\'ll buy the lot at 70% cash!"',
    acceptLabel: 'Skip the paperwork and take the cash',
    declineLabel: 'Inventory and return all surplus materials',
    riskTitle: 'Off-book cash sale of unreturned project surplus materials',
  },
  '代签“挂名技术顾问协议”帮熟人公司申请补贴': {
    title: 'Sign Dummy R&D Advisory Pact to Help Friend Claim Gov Grant',
    npcName: 'Victor (Founder Friend)',
    npcRole: 'External CEO',
    description:
      '"Our innovation grant needs an industry-academia collab letter. Stamp a nominal tech advisory contract for us, and when the subsidy lands we\'ll cut you a big kickback!"',
    acceptLabel: 'Stamp it for the cut (High Risk)',
    declineLabel: 'Never touch fraudulent grant schemes',
    riskTitle: 'Colluding in fictitious R&D advisory paperwork to defraud government subsidies',
  },
  '跳过渗透复测直接出具“安全合格证明”加急费': {
    title: 'Rush Fee to Issue Security Sign-Off Without Retesting Vulns',
    npcName: 'Director Zhou (Anxious Client)',
    npcRole: 'Client Lead',
    description:
      '"We demo to the Chairman tomorrow — we\'ll patch those medium vulns later! Stamp the security clearance certificate tonight and the rush fee wires immediately!"',
    acceptLabel: 'Take the rush fee and issue the cert',
    declineLabel: 'Security is non-negotiable — retest first',
    riskTitle: 'Issuing fraudulent security clearance before remediating known vulnerabilities',
  },
  '低价采购翻新件替换二线非核心机房备件': {
    title: 'Swap Non-Core Spares with Huaqiangbei Refurbs & Pocket the Spread',
    npcName: 'Wah (Huaqiangbei Disti)',
    npcRole: 'Hardware Broker',
    description:
      '"Client inspections only check if the LEDs blink — they never crack the chassis. Swap in 90%-new refurbs and keep the massive price spread. Nobody will ever know!"',
    acceptLabel: 'Pocket the hardware arbitrage spread',
    declineLabel: 'OEM genuine parts only — no bait-and-switch',
    riskTitle: 'Quality & fraud risk from substituting refurbished hardware as new spares',
  },
  '借用公司名义帮外籍自由职业者“代开跨境收款单”': {
    title: 'Proxy Cross-Border Invoicing for Foreign Freelancers (15% Cut)',
    npcName: 'Eric (Cross-Border Agent)',
    npcRole: 'External Broker',
    description:
      '"A few overseas designers did onshore gigs and can\'t collect payment. Route the funds through your HK/Mainland corporate accounts and keep a clean 15% handling fee!"',
    acceptLabel: 'Collect the 15% handling fee',
    declineLabel: 'Blatant AML red flag — reject immediately',
    riskTitle: 'Unauthorized cross-border payment proxying without underlying trade substance',
  },
  '将测试环境残留的匿名日志打包出售给广告平台': {
    title: 'Sell Residual Staging Clickstream Logs to AdTech Buyer',
    npcName: 'Leo (AdTech Buyer)',
    npcRole: 'MarTech Firm',
    description:
      '"Those user-behavior click logs from your load tests are gold for our cold-start audience models. Package them up and we\'ll wire a handsome data service fee!"',
    acceptLabel: 'Sell the logs for side income',
    declineLabel: 'Purge the logs — protect client privacy',
    riskTitle: 'Unauthorized disclosure of staging logs containing client behavioral signatures',
  },
  '把闲置工位“免备案”分租给外部炒币/量化小团队': {
    title: 'Sublet Empty Desks Off-Lease to a Crypto Quant Crew',
    npcName: 'Kun (Mystery Tenant)',
    npcRole: 'External Team',
    description:
      '"That whole row of empty desks is going to waste. Let our five-person team sit there and tap your fiber line — no formal sublease, fat monthly cash upfront!"',
    acceptLabel: 'Take the cash to offset rent',
    declineLabel: 'Violates lease & network security — decline',
    riskTitle: 'Unauthorized office subletting and corporate network sharing with third parties',
  },
  '外包员工“人证分离”顶包报备省下认证费用': {
    title: 'Submit Senior Certs on Paper, Deploy Juniors On-Site (50/50 Split)',
    npcName: 'Manager Zhang (Staffing)',
    npcRole: 'Outsourcing Agency',
    description:
      '"The senior certs the client demanded cost a fortune. File your veterans\' credentials on paper, send juniors on-site, and we split the savings 50/50!"',
    acceptLabel: 'Pocket the credential arbitrage',
    declineLabel: 'No bait-and-switch staffing — deploy honestly',
    riskTitle: 'Falsified on-site staffing credentials and personnel substitution fraud',
  },
  '帮友商在行业评奖中“互刷专家打分”换推广费': {
    title: 'Paid Endorsement Letter for Rival\'s Industry Tech Award',
    npcName: 'Lisa (Events PR)',
    npcRole: 'Trade Media',
    description:
      '"An annual tech award needs joint nominations from state-backed subsidiaries. Sign a glowing endorsement for a peer firm and they\'ll pay a generous co-marketing fee!"',
    acceptLabel: 'Sign for the co-marketing fee',
    declineLabel: 'Our credibility isn\'t for sale — pass',
    riskTitle: 'Paid issuance of unsubstantiated commercial endorsement letters',
  },
  '将已验收项目的冗余云代金券转卖给灰市买家': {
    title: 'Flip Expiring Vendor Cloud Credits on the Grey Market',
    npcName: 'Benny (Credit Broker)',
    npcRole: 'Secondary Channel',
    description:
      '"You\'ve got a pile of ecosystem cloud credits about to expire. Transfer them to my account and I\'ll pay 60 cents on the dollar in instant cash!"',
    acceptLabel: 'Cash out before they expire',
    declineLabel: 'Keep them for internal staging per ToS',
    riskTitle: 'Unauthorized grey-market resale of vendor ecosystem cloud credits',
  },
  '未做税务筹划备案强行“按研发加计扣除”预提退税': {
    title: 'Reclassify Admin & Travel as R&D for Aggressive Tax Rebate',
    npcName: 'Old Wu (Tax Advisor)',
    npcRole: 'External Tax Firm',
    description:
      '"Rebook your admin and outsourced travel expenses as R&D super-deductions this month — instant cash rebate, and the tax bureau probably won\'t notice!"',
    acceptLabel: 'Take the aggressive tax rebate',
    declineLabel: 'Classify strictly by tax law — no fudging',
    riskTitle: 'Improper reclassification of non-R&D expenses to claim R&D tax incentives',
  },
  '私自向培训机构兜售内部真实项目脱敏需求书与架构图': {
    title: 'Sell Client Architecture Decks & RFPs to IT Bootcamp',
    npcName: 'Principal Chen (Bootcamp)',
    npcRole: 'Training Academy',
    description:
      '"Students love real enterprise and gov-tech case studies. Sell me a few of your big tender decks and architecture diagrams as courseware — sweet royalty check!"',
    acceptLabel: 'Sell the decks for a royalty check',
    declineLabel: 'Strict NDA territory — absolutely not',
    riskTitle: 'Unauthorized leak of confidential client project proposals and architecture diagrams',
  },
  '提前开具“未交付验收单”帮供应商套取银行保理返现': {
    title: 'Pre-Sign Delivery Receipt so Vendor Can Factor Bank Loan',
    npcName: 'Sam (Supply Chain Fin)',
    npcRole: 'Commercial Factoring',
    description:
      '"Sign a goods-received note early so your upstream hardware vendor can unlock receivables factoring — they\'ll express their gratitude with a generous kickback!"',
    acceptLabel: 'Sign early and take the thank-you fee',
    declineLabel: 'Never sign for undelivered goods — too risky',
    riskTitle: 'Supply-chain finance fraud risk from prematurely issuing delivery acceptance notes',
  },
};

export function localizeMidMonthTemplate(
  tpl: MidMonthTemplate,
  lang: Language,
): MidMonthTemplate {
  if (lang !== 'en') return tpl;
  const en = EN_MID_MONTH_EVENTS[tpl.title];
  if (!en) return tpl;
  return {
    ...tpl,
    title: en.title,
    npcName: en.npcName,
    npcRole: en.npcRole,
    description: en.description,
    acceptLabel: en.acceptLabel,
    rejectLabel: en.declineLabel,
    auditRiskTitle: en.riskTitle ?? tpl.auditRiskTitle,
  };
}

export function localizeMidMonthEvent(
  evt: MidMonthPopupEvent,
  lang: Language,
): MidMonthPopupEvent {
  if (lang !== 'en') return evt;
  const en = EN_MID_MONTH_EVENTS[evt.title];
  if (!en) return evt;
  return {
    ...evt,
    title: en.title,
    npcName: en.npcName,
    npcRole: en.npcRole,
    description: en.description,
    acceptLabel: en.acceptLabel,
    rejectLabel: en.declineLabel,
    auditRiskTitle: en.riskTitle ?? evt.auditRiskTitle,
  };
}
