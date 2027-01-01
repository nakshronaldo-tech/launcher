-- =============================================================================
-- Auric Seed Data — 8 Flagship Credit Cards + Initial Changelog Alerts
-- Safe to run repeatedly (idempotent ON CONFLICT DO UPDATE)
-- =============================================================================

insert into public.fx_rates (pair, rate, source)
values ('USD_INR', 85.400000, 'seed-baseline')
on conflict (pair) do nothing;

insert into public.cards (
  id, slug, name, issuer, region, currency, network, tier,
  annual_fee, annual_fee_waiver_spend, annual_credits,
  reward_unit, base_rate_points, spend_unit, point_value_baseline,
  forex_markup_pct, forex_net_rebate_pct,
  category_rules, merchant_rules, monthly_caps, tier_thresholds,
  milestones, transfer_partners, perks, aesthetic,
  official_url, mitc_url
) values
(
  'hdfc-infinia-metal', 'hdfc-infinia-metal', 'HDFC Infinia Metal', 'HDFC Bank', 'IN', 'INR', 'VISA_INFINITE', 'Metal Invite-Only',
  12500, 1000000, 12500,
  'RP', 5, 150, 1.00,
  2.0, 1.0,
  '[{"category":"flights_hotels","multiplier":5,"label":"5X SmartBuy Flights","capId":"smartbuy-monthly","note":"16.6% effective via SmartBuy Flights"},{"category":"dining","multiplier":1,"label":"Base 5 RP/₹150"},{"category":"online_shopping","multiplier":1,"label":"Base 5 RP/₹150 (3X–5X via vouchers)"},{"category":"fuel_utilities","multiplier":0,"label":"No RP on fuel; utility capped"},{"category":"international_forex","multiplier":1,"label":"3.3% + 1% GVP cashback"},{"category":"general_offline","multiplier":1,"label":"Base 5 RP/₹150"}]'::jsonb,
  '[{"merchant":"smartbuy","multiplier":5,"label":"5X–10X SmartBuy Portal","capId":"smartbuy-monthly"},{"merchant":"taj","multiplier":5,"label":"5X SmartBuy Hotels"},{"merchant":"amazon","multiplier":5,"label":"5X SmartBuy GyFTR Vouchers","capId":"smartbuy-monthly"},{"merchant":"apple","multiplier":5,"label":"5X Imagine Tresor / SmartBuy","capId":"smartbuy-monthly"},{"merchant":"swiggy","multiplier":3,"label":"3X Swiggy via GyFTR","capId":"smartbuy-monthly"}]'::jsonb,
  '[{"id":"smartbuy-monthly","label":"SmartBuy Accelerated RP","maxPointsPerMonth":15000,"fallbackMultiplier":1}]'::jsonb,
  '[]'::jsonb,
  '[{"spendThreshold":1000000,"bonusPoints":0,"voucherValue":12500,"label":"Annual fee waiver + renewal benefit parity"}]'::jsonb,
  '[{"name":"Accor Live Limitless","ratio":0.5,"valuePerPartnerUnit":1.8,"bestFor":"Luxury hotels"},{"name":"Singapore Airlines KrisFlyer","ratio":1.0,"valuePerPartnerUnit":1.1,"bestFor":"Business class flights"},{"name":"Air India Flying Returns","ratio":1.0,"valuePerPartnerUnit":0.95,"bestFor":"Star Alliance routes"},{"name":"SmartBuy Flights & Hotels","ratio":1.0,"valuePerPartnerUnit":1.0,"bestFor":"Instant 1:1 redemption"}]'::jsonb,
  '["Unlimited global lounge access (primary + add-on)","1% Global Value Program forex rebate (net +2.3%)","Complimentary Club Marriott 1st year","24x7 global concierge"]'::jsonb,
  '{"theme":"obsidian-gold","primaryHex":"#141416","secondaryHex":"#27231A","accentHex":"#D4AF37","textHex":"#F4E7C1","chipTone":"gold","finish":"Brushed obsidian & 24K matte gold"}'::jsonb,
  'https://www.hdfcbank.com/personal/pay/cards/credit-cards/infinia-credit-card',
  'https://www.hdfcbank.com/content/bbp/repositories/723fb80a-2dde-42a3-9793-7ae1be57c87f/?path=/Personal/Pay/Cards/Credit%20Card/Credit%20Card%20Landing%20Page/Credit%20Cards/Super%20Premium/Infinia%20Metal/MITC-Infinia.pdf'
),
(
  'axis-magnus-burgundy', 'axis-magnus-burgundy', 'Axis Magnus Burgundy', 'Axis Bank', 'IN', 'INR', 'MASTERCARD_WORLD_ELITE', 'Private Banking Metal',
  30000, null, 0,
  'EDGE Rewards', 12, 200, 0.80,
  2.0, 0,
  '[{"category":"flights_hotels","multiplier":5,"label":"Travel EDGE Portal (5X, up to ₹2L/mo)"},{"category":"dining","multiplier":1,"label":"12 / 35 EDGE per ₹200"},{"category":"online_shopping","multiplier":1,"label":"12 / 35 EDGE per ₹200"},{"category":"fuel_utilities","multiplier":0,"label":"Excluded category"},{"category":"international_forex","multiplier":1,"label":"2% markup; 35 ER/₹200 above ₹1.5L"},{"category":"general_offline","multiplier":1,"label":"12 / 35 EDGE per ₹200"}]'::jsonb,
  '[{"merchant":"taj","multiplier":2.5,"label":"Travel EDGE Hotels"},{"merchant":"apple","multiplier":1,"label":"Base / Tiered ER"},{"merchant":"amazon","multiplier":1,"label":"Base / Tiered ER"}]'::jsonb,
  '[{"id":"group-a-transfer","label":"Group A Annual Transfer Cap","maxPointsPerMonth":16667,"fallbackMultiplier":1}]'::jsonb,
  '[{"thresholdMonthly":150000,"belowRatePerUnit":12,"aboveRatePerUnit":35,"label":"₹1.5L monthly threshold unlocks 35 ER/₹200"}]'::jsonb,
  '[{"spendThreshold":1500000,"bonusPoints":0,"voucherValue":0,"label":"35 ER/₹200 accelerated tier unlocked above ₹1.5L/mo"}]'::jsonb,
  '[{"name":"Accor Live Limitless","ratio":0.8,"valuePerPartnerUnit":1.8,"bestFor":"5:4 transfer yields ~1.44₹/ER"},{"name":"Air India Flying Returns","ratio":0.8,"valuePerPartnerUnit":1.0,"bestFor":"5:4 Group A partner"},{"name":"Singapore Airlines KrisFlyer","ratio":0.8,"valuePerPartnerUnit":1.15,"bestFor":"5:4 Star Alliance sweet spots"},{"name":"Qatar Privilege Club","ratio":0.8,"valuePerPartnerUnit":1.1,"bestFor":"Qsuites awards"}]'::jsonb,
  '["5:4 transfer ratio to Group A partners (Accor, KrisFlyer, Air India)","Unlimited domestic & international lounge access","8 complimentary airport meet & greet services/yr","Zero cap on 35 ER/₹200 accelerated earn above ₹1.5L/month"]'::jsonb,
  '{"theme":"burgundy-silver","primaryHex":"#3B0F1E","secondaryHex":"#1A070D","accentHex":"#D6D3D1","textHex":"#F5E8EC","chipTone":"silver","finish":"Deep burgundy lacquer & satin silver"}'::jsonb,
  'https://www.axisbank.com/retail/cards/credit-card/axis-bank-magnus-credit-card',
  'https://www.axisbank.com/docs/default-source/default-document-library/credit-cards/terms-and-conditions-for-magnus-burgundy.pdf'
),
(
  'axis-atlas', 'axis-atlas', 'Axis Atlas', 'Axis Bank', 'IN', 'INR', 'VISA_SIGNATURE', 'Travel Miles Flagship',
  5000, null, 0,
  'EDGE Miles', 2, 100, 1.80,
  3.5, 0,
  '[{"category":"flights_hotels","multiplier":2.5,"label":"5 EM/₹100 direct airlines & hotels","capId":"atlas-travel-cap"},{"category":"dining","multiplier":1,"label":"2 EM/₹100 base"},{"category":"online_shopping","multiplier":1,"label":"2 EM/₹100 base"},{"category":"fuel_utilities","multiplier":0,"label":"Excluded category"},{"category":"international_forex","multiplier":1,"label":"2 EM/₹100 (3.5% markup)"},{"category":"general_offline","multiplier":1,"label":"2 EM/₹100 base"}]'::jsonb,
  '[{"merchant":"taj","multiplier":2.5,"label":"5 EM/₹100 direct hotel","capId":"atlas-travel-cap"},{"merchant":"uber","multiplier":1,"label":"2 EM/₹100 base"}]'::jsonb,
  '[{"id":"atlas-travel-cap","label":"Direct Travel 5 EM/₹100 Cap","maxSpendPerMonth":200000,"fallbackMultiplier":1}]'::jsonb,
  '[]'::jsonb,
  '[{"spendThreshold":300000,"bonusPoints":2500,"voucherValue":0,"label":"Silver Tier — 2,500 bonus EM"},{"spendThreshold":750000,"bonusPoints":2500,"voucherValue":0,"label":"Gold Tier — +2,500 bonus EM (5,000 total)"},{"spendThreshold":1500000,"bonusPoints":5000,"voucherValue":0,"label":"Platinum Tier — +5,000 bonus EM (10,000 total)"}]'::jsonb,
  '[{"name":"Accor Live Limitless","ratio":2.0,"valuePerPartnerUnit":1.8,"bestFor":"1 EM = 2 Accor = ₹3.60 value"},{"name":"Air India Flying Returns","ratio":2.0,"valuePerPartnerUnit":1.0,"bestFor":"1:2 domestic & intl awards"},{"name":"Singapore Airlines KrisFlyer","ratio":2.0,"valuePerPartnerUnit":1.15,"bestFor":"1:2 business class"},{"name":"Turkish Miles&Smiles","ratio":2.0,"valuePerPartnerUnit":1.2,"bestFor":"European routes"}]'::jsonb,
  '["1 EM = 2 Partner Miles (best-in-class 1:2 ratio)","5 EM/₹100 on direct airline & hotel spends up to ₹2L/mo","Tiered lounge access up to 12 intl / 18 domestic","Annual milestone bonus up to 10,000 EDGE Miles"]'::jsonb,
  '{"theme":"navy-bronze","primaryHex":"#0F1A2E","secondaryHex":"#090D16","accentHex":"#B88A58","textHex":"#EAE3D2","chipTone":"bronze","finish":"Midnight navy & brushed bronze"}'::jsonb,
  'https://www.axisbank.com/retail/cards/credit-card/atlas-credit-card',
  'https://www.axisbank.com/docs/default-source/default-document-library/credit-cards/atlas-credit-card-tnc.pdf'
),
(
  'amex-platinum-travel', 'amex-platinum-travel', 'American Express Platinum Travel', 'American Express', 'IN', 'INR', 'AMEX', 'Milestone Icon',
  5000, null, 0,
  'MR Points', 1, 50, 0.50,
  3.5, 0,
  '[{"category":"flights_hotels","multiplier":3,"label":"3X–5X Amex Reward Multiplier"},{"category":"dining","multiplier":1,"label":"1 MR/₹50 base"},{"category":"online_shopping","multiplier":3,"label":"3X GyFTR / Reward Multiplier"},{"category":"fuel_utilities","multiplier":0,"label":"No MR on direct fuel (counts to milestone)"},{"category":"international_forex","multiplier":1,"label":"1 MR/₹50 (3.5% markup)"},{"category":"general_offline","multiplier":1,"label":"1 MR/₹50 + milestone progress"}]'::jsonb,
  '[{"merchant":"amazon","multiplier":3,"label":"3X Amex GyFTR Vouchers"},{"merchant":"apple","multiplier":3,"label":"3X Reward Multiplier"},{"merchant":"taj","multiplier":1,"label":"Counts toward ₹10K Taj voucher milestone"}]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[{"spendThreshold":190000,"bonusPoints":15000,"voucherValue":0,"label":"₹1.9L Milestone — 15,000 bonus MR"},{"spendThreshold":400000,"bonusPoints":25000,"voucherValue":10000,"label":"₹4.0L Milestone — +25,000 MR + ₹10,000 Taj Voucher"}]'::jsonb,
  '[{"name":"Marriott Bonvoy","ratio":1.0,"valuePerPartnerUnit":0.75,"bestFor":"Luxury resort stays"},{"name":"Taj Experiences Voucher","ratio":0.0,"valuePerPartnerUnit":0.5,"bestFor":"₹10,000 milestone voucher"},{"name":"Virgin Atlantic Flying Club","ratio":0.5,"valuePerPartnerUnit":1.1,"bestFor":"Partner sweet spots"}]'::jsonb,
  '["40,000 bonus MR + ₹10,000 Taj Stay voucher at ₹4L annual spend","8 complimentary domestic lounge visits per year","3X–5X via Amex Reward Multiplier","Exclusions still count toward ₹4L milestone"]'::jsonb,
  '{"theme":"platinum-silver","primaryHex":"#C8CCD2","secondaryHex":"#8C929C","accentHex":"#18181B","textHex":"#18181B","chipTone":"silver","finish":"Brushed anodized platinum silver"}'::jsonb,
  'https://www.americanexpress.com/in/credit-cards/platinum-travel-credit-card/',
  'https://www.americanexpress.com/content/dam/amex/in/staticassets/pdf/cards/Platinum-Travel-Credit-Card-MITC.pdf'
),
(
  'icici-emeralde-private-metal', 'icici-emeralde-private-metal', 'ICICI Emeralde Private Metal', 'ICICI Bank', 'IN', 'INR', 'MASTERCARD_WORLD_ELITE', 'Private Metal',
  12499, 1000000, 12500,
  'RP', 6, 200, 1.00,
  2.0, 0,
  '[{"category":"flights_hotels","multiplier":3,"label":"iShop Travel Accelerated (up to 6X)"},{"category":"dining","multiplier":1,"label":"6 RP/₹200 (3% base)"},{"category":"online_shopping","multiplier":1,"label":"6 RP/₹200 (3% base)"},{"category":"fuel_utilities","multiplier":0,"label":"No RP on fuel"},{"category":"international_forex","multiplier":1,"label":"3% base vs 2% forex markup"},{"category":"general_offline","multiplier":1,"label":"6 RP/₹200 (3% base)"}]'::jsonb,
  '[{"merchant":"taj","multiplier":2,"label":"Taj Epicure membership perk"},{"merchant":"amazon","multiplier":2,"label":"iShop Gift Vouchers"}]'::jsonb,
  '[{"id":"icici-ishop-monthly","label":"iShop Accelerated Cap","maxPointsPerMonth":18000,"fallbackMultiplier":1}]'::jsonb,
  '[]'::jsonb,
  '[{"spendThreshold":400000,"bonusPoints":0,"voucherValue":3000,"label":"₹4L Milestone — ₹3,000 EaseMyTrip voucher"},{"spendThreshold":800000,"bonusPoints":0,"voucherValue":3000,"label":"₹8L Milestone — ₹3,000 EaseMyTrip voucher"}]'::jsonb,
  '[{"name":"iShop Flights & Hotels","ratio":1.0,"valuePerPartnerUnit":1.0,"bestFor":"Direct 1 RP = ₹1"},{"name":"Air India Flying Returns","ratio":0.5,"valuePerPartnerUnit":1.0,"bestFor":"Airline transfer"},{"name":"Taj Experiences","ratio":1.0,"valuePerPartnerUnit":1.0,"bestFor":"12,500 renewal RP parity"}]'::jsonb,
  '["Flat 3% base reward rate (6 RP/₹200, 1 RP = ₹1)","Unlimited global lounge access + Spa","BOGO BookMyShow tickets up to ₹750 twice monthly","Complimentary Taj Epicure & EazyDiner Prime"]'::jsonb,
  '{"theme":"emerald-carbon","primaryHex":"#0B2922","secondaryHex":"#081210","accentHex":"#52B788","textHex":"#D8F3DC","chipTone":"gold","finish":"Deep emerald lacquer & woven carbon fiber"}'::jsonb,
  'https://www.icicibank.com/personal-banking/cards/credit-card/emeralde-private-metal-credit-card',
  'https://www.icicibank.com/content/dam/icicibank/india/managed-assets/docs/personal/cards/credit-cards/emeralde-private-metal-mitc.pdf'
),
(
  'sbi-cashback', 'sbi-cashback', 'SBI Cashback Card', 'SBI Card', 'IN', 'INR', 'VISA_SIGNATURE', 'Cashback Champion',
  999, 200000, 0,
  'Cashback', 5, 100, 1.00,
  3.5, 0,
  '[{"category":"flights_hotels","multiplier":1,"label":"5% online travel (excl. rail)","capId":"sbi-cb-cap"},{"category":"dining","multiplier":1,"label":"5% online delivery, 1% dine-in","capId":"sbi-cb-cap"},{"category":"online_shopping","multiplier":1,"label":"Flat 5% online cashback","capId":"sbi-cb-cap"},{"category":"fuel_utilities","multiplier":0,"label":"Excluded from cashback"},{"category":"international_forex","multiplier":0.2,"label":"1% offline / 5% online (3.5% markup)"},{"category":"general_offline","multiplier":0.2,"label":"1% flat offline cashback"}]'::jsonb,
  '[{"merchant":"amazon","multiplier":1,"label":"Flat 5% cashback","capId":"sbi-cb-cap"},{"merchant":"swiggy","multiplier":1,"label":"Flat 5% cashback","capId":"sbi-cb-cap"},{"merchant":"uber","multiplier":1,"label":"Flat 5% cashback","capId":"sbi-cb-cap"},{"merchant":"apple","multiplier":1,"label":"Flat 5% online cashback","capId":"sbi-cb-cap"}]'::jsonb,
  '[{"id":"sbi-cb-cap","label":"5% Online Cashback Cap","maxPointsPerMonth":5000,"fallbackMultiplier":0.2}]'::jsonb,
  '[]'::jsonb,
  '[{"spendThreshold":200000,"bonusPoints":0,"voucherValue":999,"label":"₹2L Annual Spend — Fee waiver"}]'::jsonb,
  '[{"name":"Direct Statement Credit","ratio":1.0,"valuePerPartnerUnit":1.0,"bestFor":"Zero friction auto-credit"}]'::jsonb,
  '["Flat 5% direct statement cashback on almost all online spends","₹5,000/month cap (max ₹1L online spend at 5%)","Zero merchant-portal lock-in","1% cashback on offline spends"]'::jsonb,
  '{"theme":"cobalt-matte","primaryHex":"#11255A","secondaryHex":"#090B10","accentHex":"#60A5FA","textHex":"#E0ECFF","chipTone":"silver","finish":"Electric cobalt blue & matte obsidian"}'::jsonb,
  'https://www.sbicard.com/en/personal/credit-cards/rewards/cashback-sbi-card.page',
  'https://www.sbicard.com/sbi-card-en/assets/docs/pdf/personal/credit-cards/rewards/cashback-sbi-card-tnc.pdf'
),
(
  'jp-morgan-reserve', 'jp-morgan-reserve', 'J.P. Morgan Reserve', 'J.P. Morgan', 'US', 'USD', 'VISA_INFINITE', 'Palladium Private Client',
  550, null, 300,
  'UR Points', 1, 1, 0.015,
  0.0, 0,
  '[{"category":"flights_hotels","multiplier":3,"label":"3X travel worldwide"},{"category":"dining","multiplier":3,"label":"3X dining worldwide"},{"category":"online_shopping","multiplier":1,"label":"1X base"},{"category":"fuel_utilities","multiplier":1,"label":"1X base"},{"category":"international_forex","multiplier":3,"label":"3X travel/dining • 0% FX fee"},{"category":"general_offline","multiplier":1,"label":"1X base"}]'::jsonb,
  '[{"merchant":"uber","multiplier":3,"label":"3X transit & rideshare"},{"merchant":"taj","multiplier":3,"label":"3X Luxury Hotel & Resort Collection"}]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[{"name":"World of Hyatt","ratio":1.0,"valuePerPartnerUnit":0.021,"bestFor":"2.1¢+ luxury hotel value"},{"name":"United MileagePlus","ratio":1.0,"valuePerPartnerUnit":0.015,"bestFor":"Star Alliance + United Club"},{"name":"Air Canada Aeroplan","ratio":1.0,"valuePerPartnerUnit":0.018,"bestFor":"Intl business sweet spots"},{"name":"Chase Travel Portal","ratio":1.0,"valuePerPartnerUnit":0.015,"bestFor":"Guaranteed 1.5¢ floor"}]'::jsonb,
  '["0% foreign transaction fees globally","Complimentary United Club membership ($650 value)","$300 automatic annual travel credit","Laser-etched solid palladium construction"]'::jsonb,
  '{"theme":"palladium-metal","primaryHex":"#2B2D31","secondaryHex":"#141517","accentHex":"#E4E4E7","textHex":"#F4F4F5","chipTone":"silver","finish":"Laser-etched solid palladium metal"}'::jsonb,
  'https://www.jpmorgan.com/private-bank/credit-cards',
  'https://www.chase.com/personal/credit-cards/education/basics/chase-sapphire-reserve-guide'
),
(
  'chase-sapphire-reserve', 'chase-sapphire-reserve', 'Chase Sapphire Reserve', 'Chase', 'US', 'USD', 'VISA_INFINITE', 'Global Travel Metal',
  550, null, 300,
  'UR Points', 1, 1, 0.015,
  0.0, 0,
  '[{"category":"flights_hotels","multiplier":10,"label":"10X hotels & car rentals via Chase Travel"},{"category":"dining","multiplier":3,"label":"3X dining worldwide"},{"category":"online_shopping","multiplier":1,"label":"1X base"},{"category":"fuel_utilities","multiplier":1,"label":"1X base"},{"category":"international_forex","multiplier":3,"label":"3X travel/dining • 0% FX fee"},{"category":"general_offline","multiplier":1,"label":"1X base"}]'::jsonb,
  '[{"merchant":"uber","multiplier":3,"label":"3X travel & transit"},{"merchant":"taj","multiplier":10,"label":"10X via Chase Travel portal"}]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[{"name":"World of Hyatt","ratio":1.0,"valuePerPartnerUnit":0.021,"bestFor":"Highest average redemption"},{"name":"Air Canada Aeroplan","ratio":1.0,"valuePerPartnerUnit":0.018,"bestFor":"Transatlantic & Asia"},{"name":"United MileagePlus","ratio":1.0,"valuePerPartnerUnit":0.015,"bestFor":"Direct domestic hubs"},{"name":"Chase Travel Portal","ratio":1.0,"valuePerPartnerUnit":0.015,"bestFor":"1.5¢ guaranteed boost"}]'::jsonb,
  '["10X hotels & car rentals via Chase Travel","0% foreign transaction fees","$300 automatic annual travel credit","1:1 point transfers to Hyatt, United & Aeroplan"]'::jsonb,
  '{"theme":"sapphire-metallic","primaryHex":"#0E2A47","secondaryHex":"#071525","accentHex":"#93C5FD","textHex":"#E0F2FE","chipTone":"silver","finish":"Anodized sapphire blue metallic"}'::jsonb,
  'https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve',
  'https://sites.chase.com/services/creatives/pricingandterms.html/content/dam/pricingandterms/LGC56029.html'
)
on conflict (id) do update set
  name = excluded.name,
  annual_fee = excluded.annual_fee,
  category_rules = excluded.category_rules,
  monthly_caps = excluded.monthly_caps,
  transfer_partners = excluded.transfer_partners,
  official_url = excluded.official_url,
  updated_at = timezone('utc', now());

insert into public.reward_changelog (card_id, severity, field_changed, title, summary, previous_value, new_value, source_url, confidence_score, detected_at)
values
  ('axis-magnus-burgundy', 'devaluation', 'transfer_partners.annual_cap', 'Group A Partner Transfer Capped', 'Axis enforced annual transfer ceilings across Group A airline & hotel partners while retaining the 5:4 Burgundy ratio.', 'Unlimited annual transfers', '200,000 EDGE Rewards / yr Group A cap', 'https://www.axisbank.com/retail/cards/credit-card/axis-bank-magnus-credit-card', 0.96, timezone('utc', now()) - interval '2 hours'),
  ('hdfc-infinia-metal', 'cap_change', 'monthly_caps.smartbuy', 'SmartBuy Accelerated Cap Verified', 'Confirmed 15,000 RP monthly cap across Flights, Hotels & GyFTR vouchers with 5X–10X multipliers unchanged.', '15,000 RP / month', '15,000 RP / month (verified)', 'https://www.hdfcbank.com/personal/pay/cards/credit-cards/infinia-credit-card', 0.99, timezone('utc', now()) - interval '6 hours'),
  ('sbi-cashback', 'upgrade', 'merchant_rules.online', '5% Online Cashback Confirmed', 'Verified ₹5,000/month cap persists across major online merchants including Amazon, Swiggy & Apple India.', '₹5,000 / month cap', '₹5,000 / month cap active', 'https://www.sbicard.com/en/personal/credit-cards/rewards/cashback-sbi-card.page', 0.94, timezone('utc', now()) - interval '14 hours')
on conflict do nothing;
