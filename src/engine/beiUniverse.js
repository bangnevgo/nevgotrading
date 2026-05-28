export const LS_KEYS = {
  screenerInsight: "nevgo_screener_insight",
  screenerTs:      "nevgo_screener_ts",
  positions:   "nevgo_positions",
  journal:     "nevgo_journal",
  portfolio:   "nevgo_portfolio",
  alerts:      "nevgo_alerts",
  trades:      "nevgo_trades",
  aiLog:       "nevgo_ailog",
  weeklyDone:  "nevgo_weekly",
  routineDone: "nevgo_routine",
  prevPrices:  "nevgo_prevprices",
};

export const BEI_UNIVERSE = [
  // ── BANKING & FINANCE (12) ──────────────────────────────────────────────
  { ticker: "BBCA", name: "Bank Central Asia",        sector: "Banking",      mcap: 1200, roe: 18.2, der: 0.9, npm: 32.1, per: 18.5, divYield: 2.5, spread: 0.1, govScore: 92, sentimentScore: 88, moneyflowScore: 90, catalyst: "Digital Banking Growth + Earnings Beat",   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BBRI", name: "Bank Rakyat Indonesia",    sector: "Banking",      mcap: 850,  roe: 17.5, der: 1.1, npm: 28.4, per: 12.8, divYield: 4.2, spread: 0.1, govScore: 88, sentimentScore: 85, moneyflowScore: 88, catalyst: "MSME Lending Growth",                       fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BMRI", name: "Bank Mandiri",             sector: "Banking",      mcap: 780,  roe: 15.8, der: 1.2, npm: 26.7, per: 11.2, divYield: 3.8, spread: 0.1, govScore: 85, sentimentScore: 80, moneyflowScore: 82, catalyst: "Corporate Banking Expansion",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BBNI", name: "Bank Negara Indonesia",    sector: "Banking",      mcap: 350,  roe: 14.2, der: 1.3, npm: 22.8, per: 10.1, divYield: 3.2, spread: 0.2, govScore: 82, sentimentScore: 76, moneyflowScore: 78, catalyst: "Digital Transformation",                    fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BRIS", name: "Bank Syariah Indonesia",   sector: "Banking",      mcap: 145,  roe: 15.2, der: 0.8, npm: 18.5, per: 14.2, divYield: 1.8, spread: 0.2, govScore: 80, sentimentScore: 78, moneyflowScore: 80, catalyst: "Syariah Banking Growth",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BBTN", name: "Bank Tabungan Negara",     sector: "Banking",      mcap: 88,   roe: 10.2, der: 1.8, npm: 15.4, per: 8.5,  divYield: 2.8, spread: 0.3, govScore: 75, sentimentScore: 65, moneyflowScore: 68, catalyst: "KPR Subsidi Pemerintah",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "NISP", name: "Bank OCBC NISP",           sector: "Banking",      mcap: 72,   roe: 11.5, der: 1.1, npm: 19.2, per: 9.8,  divYield: 2.1, spread: 0.3, govScore: 78, sentimentScore: 68, moneyflowScore: 70, catalyst: "OCBC Group Synergy",                        fcfPositive: true,  sectorTrend: 1 },
  { ticker: "PNBN", name: "Bank Pan Indonesia",       sector: "Banking",      mcap: 48,   roe: 9.8,  der: 1.2, npm: 16.8, per: 7.2,  divYield: 1.5, spread: 0.4, govScore: 72, sentimentScore: 62, moneyflowScore: 64, catalyst: "Retail Banking Expansion",                 fcfPositive: true,  sectorTrend: 0 },
  { ticker: "MEGA", name: "Bank Mega",                sector: "Banking",      mcap: 42,   roe: 14.8, der: 0.9, npm: 22.5, per: 10.5, divYield: 3.2, spread: 0.4, govScore: 76, sentimentScore: 70, moneyflowScore: 72, catalyst: "Consumer Credit Growth",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ADMF", name: "Adira Finance",            sector: "Finance",      mcap: 28,   roe: 18.5, der: 2.1, npm: 12.4, per: 8.2,  divYield: 4.5, spread: 0.5, govScore: 74, sentimentScore: 65, moneyflowScore: 67, catalyst: "Multifinance Recovery",                    fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BFIN", name: "BFI Finance",              sector: "Finance",      mcap: 22,   roe: 16.2, der: 1.8, npm: 14.8, per: 7.8,  divYield: 3.8, spread: 0.5, govScore: 72, sentimentScore: 62, moneyflowScore: 64, catalyst: "Auto & Heavy Equipment Financing",          fcfPositive: true,  sectorTrend: 1 },
  { ticker: "WOMF", name: "Wahana Ottomitra",         sector: "Finance",      mcap: 8,    roe: 12.4, der: 2.2, npm: 10.2, per: 6.5,  divYield: 2.1, spread: 0.6, govScore: 68, sentimentScore: 58, moneyflowScore: 60, catalyst: "Motorcycle Financing",                      fcfPositive: true,  sectorTrend: 0 },

  // ── MINING & BATUBARA (12) ──────────────────────────────────────────────
  { ticker: "PTBA", name: "Bukit Asam",               sector: "Mining",       mcap: 98,   roe: 28.4, der: 0.5, npm: 22.1, per: 7.8,  divYield: 8.5, spread: 0.3, govScore: 78, sentimentScore: 80, moneyflowScore: 82, catalyst: "Coal Export + High Dividend",              fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ADRO", name: "Alamtri Resources",        sector: "Mining",       mcap: 215,  roe: 22.8, der: 0.8, npm: 18.4, per: 6.5,  divYield: 7.2, spread: 0.2, govScore: 75, sentimentScore: 76, moneyflowScore: 78, catalyst: "Coal Price Recovery",                      fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ITMG", name: "Indo Tambangraya Megah",   sector: "Mining",       mcap: 68,   roe: 32.5, der: 0.3, npm: 24.8, per: 6.2,  divYield: 12.5,spread: 0.3, govScore: 76, sentimentScore: 78, moneyflowScore: 80, catalyst: "High Dividend Yield",                      fcfPositive: true,  sectorTrend: 1 },
  { ticker: "HRUM", name: "Harum Energy",             sector: "Mining",       mcap: 42,   roe: 18.2, der: 0.2, npm: 15.4, per: 8.1,  divYield: 6.8, spread: 0.4, govScore: 72, sentimentScore: 72, moneyflowScore: 74, catalyst: "EV Metal Diversification",                 fcfPositive: true,  sectorTrend: 1 },
  { ticker: "DOID", name: "Delta Dunia Makmur",       sector: "Mining",       mcap: 18,   roe: 14.5, der: 1.4, npm: 8.2,  per: 9.2,  divYield: 2.2, spread: 0.5, govScore: 65, sentimentScore: 62, moneyflowScore: 64, catalyst: "Mining Contractor Growth",                 fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ANTM", name: "Aneka Tambang",            sector: "Mining",       mcap: 72,   roe: 8.5,  der: 0.6, npm: 6.8,  per: 15.2, divYield: 2.1, spread: 0.4, govScore: 74, sentimentScore: 68, moneyflowScore: 70, catalyst: "Nikel & Emas BUMN",                        fcfPositive: true,  sectorTrend: 1 },
  { ticker: "TINS", name: "Timah",                    sector: "Mining",       mcap: 28,   roe: 5.2,  der: 0.9, npm: 4.1,  per: 18.5, divYield: 1.2, spread: 0.5, govScore: 68, sentimentScore: 60, moneyflowScore: 62, catalyst: "Tin Price Recovery",                       fcfPositive: false, sectorTrend: 0 },
  { ticker: "INCO", name: "Vale Indonesia",           sector: "Mining",       mcap: 88,   roe: 11.2, der: 0.4, npm: 14.5, per: 12.8, divYield: 3.5, spread: 0.3, govScore: 76, sentimentScore: 72, moneyflowScore: 74, catalyst: "Nikel EV Battery Demand",                  fcfPositive: true,  sectorTrend: 1 },
  { ticker: "MDKA", name: "Merdeka Copper Gold",      sector: "Mining",       mcap: 52,   roe: 7.8,  der: 1.2, npm: 8.5,  per: 22.4, divYield: 0.5, spread: 0.4, govScore: 70, sentimentScore: 68, moneyflowScore: 70, catalyst: "Copper & Gold Production Ramp-Up",         fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ESSA", name: "Surya Esa Perkasa",        sector: "Mining",       mcap: 18,   roe: 12.5, der: 0.8, npm: 18.2, per: 8.5,  divYield: 2.8, spread: 0.6, govScore: 66, sentimentScore: 64, moneyflowScore: 66, catalyst: "LPG & Ammonia Export",                    fcfPositive: true,  sectorTrend: 1 },
  { ticker: "KKGI", name: "Resource Alam Indonesia",  sector: "Mining",       mcap: 8,    roe: 22.5, der: 0.2, npm: 20.1, per: 5.8,  divYield: 10.2,spread: 0.7, govScore: 64, sentimentScore: 62, moneyflowScore: 64, catalyst: "High Dividend Small Cap",                 fcfPositive: true,  sectorTrend: 1 },
  { ticker: "MBSS", name: "Mitrabahtera Segara Sejati",sector: "Mining",      mcap: 6,    roe: 15.2, der: 0.4, npm: 14.8, per: 6.2,  divYield: 8.5, spread: 0.8, govScore: 62, sentimentScore: 60, moneyflowScore: 62, catalyst: "Coal Shipping Demand",                    fcfPositive: true,  sectorTrend: 1 },

  // ── CONSUMER & FMCG (12) ───────────────────────────────────────────────
  { ticker: "UNVR", name: "Unilever Indonesia",       sector: "Consumer",     mcap: 280,  roe: 82.5, der: 0.7, npm: 16.2, per: 24.8, divYield: 6.2, spread: 0.2, govScore: 88, sentimentScore: 50, moneyflowScore: 52, catalyst: "Price Increase Strategy",                 fcfPositive: true,  sectorTrend: 0 },
  { ticker: "ICBP", name: "Indofood CBP",             sector: "Consumer",     mcap: 195,  roe: 16.8, der: 0.9, npm: 11.5, per: 16.2, divYield: 2.8, spread: 0.2, govScore: 80, sentimentScore: 72, moneyflowScore: 74, catalyst: "Indomie Export Growth",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "MYOR", name: "Mayora Indah",             sector: "Consumer",     mcap: 78,   roe: 19.2, der: 0.8, npm: 9.8,  per: 20.5, divYield: 1.5, spread: 0.4, govScore: 78, sentimentScore: 70, moneyflowScore: 72, catalyst: "ASEAN Expansion",                         fcfPositive: true,  sectorTrend: 1 },
  { ticker: "INDF", name: "Indofood Sukses Makmur",   sector: "Consumer",     mcap: 125,  roe: 12.8, der: 1.1, npm: 8.5,  per: 10.2, divYield: 4.8, spread: 0.2, govScore: 78, sentimentScore: 68, moneyflowScore: 70, catalyst: "Bogasari Flour Margin",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SIDO", name: "Industri Jamu Sido Muncul",sector: "Consumer",     mcap: 58,   roe: 28.5, der: 0.1, npm: 18.2, per: 18.5, divYield: 5.2, spread: 0.4, govScore: 82, sentimentScore: 74, moneyflowScore: 76, catalyst: "Herbal Health Trend",                     fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ULTJ", name: "Ultra Jaya Milk",          sector: "Consumer",     mcap: 38,   roe: 16.5, der: 0.2, npm: 12.8, per: 16.8, divYield: 1.2, spread: 0.5, govScore: 78, sentimentScore: 68, moneyflowScore: 70, catalyst: "UHT Milk Market Leader",                  fcfPositive: true,  sectorTrend: 1 },
  { ticker: "GGRM", name: "Gudang Garam",             sector: "Consumer",     mcap: 188,  roe: 10.5, der: 0.5, npm: 8.2,  per: 12.5, divYield: 5.8, spread: 0.3, govScore: 75, sentimentScore: 55, moneyflowScore: 57, catalyst: "Cukai Rokok Stabil",                     fcfPositive: true,  sectorTrend: 0 },
  { ticker: "HMSP", name: "HM Sampoerna",             sector: "Consumer",     mcap: 215,  roe: 72.5, der: 0.3, npm: 12.4, per: 16.8, divYield: 6.5, spread: 0.2, govScore: 82, sentimentScore: 52, moneyflowScore: 54, catalyst: "Premium Cigarette Segment",               fcfPositive: true,  sectorTrend: 0 },
  { ticker: "CPIN", name: "Charoen Pokphand Indonesia",sector: "Consumer",    mcap: 98,   roe: 15.2, der: 0.6, npm: 7.8,  per: 18.2, divYield: 1.8, spread: 0.3, govScore: 76, sentimentScore: 68, moneyflowScore: 70, catalyst: "Poultry Demand Recovery",                 fcfPositive: true,  sectorTrend: 1 },
  { ticker: "JPFA", name: "Japfa Comfeed Indonesia",  sector: "Consumer",     mcap: 42,   roe: 10.8, der: 1.2, npm: 5.4,  per: 12.5, divYield: 1.5, spread: 0.5, govScore: 70, sentimentScore: 62, moneyflowScore: 64, catalyst: "Feed & Poultry Integration",              fcfPositive: true,  sectorTrend: 1 },
  { ticker: "DLTA", name: "Delta Djakarta",           sector: "Consumer",     mcap: 22,   roe: 18.5, der: 0.1, npm: 22.8, per: 14.5, divYield: 4.2, spread: 0.6, govScore: 80, sentimentScore: 62, moneyflowScore: 64, catalyst: "Beverage Premium Segment",                fcfPositive: true,  sectorTrend: 0 },
  { ticker: "ROTI", name: "Nippon Indosari Corpindo", sector: "Consumer",     mcap: 18,   roe: 14.2, der: 0.8, npm: 8.5,  per: 18.8, divYield: 1.2, spread: 0.6, govScore: 72, sentimentScore: 65, moneyflowScore: 67, catalyst: "Bread Market Expansion",                  fcfPositive: true,  sectorTrend: 1 },

  // ── PROPERTY & KONSTRUKSI (10) ─────────────────────────────────────────
  { ticker: "BSDE", name: "Bumi Serpong Damai",       sector: "Property",     mcap: 68,   roe: 8.5,  der: 0.6, npm: 28.5, per: 12.8, divYield: 1.8, spread: 0.4, govScore: 76, sentimentScore: 64, moneyflowScore: 66, catalyst: "BSD City Development",                   fcfPositive: true,  sectorTrend: 0 },
  { ticker: "CTRA", name: "Ciputra Development",      sector: "Property",     mcap: 52,   roe: 10.2, der: 0.8, npm: 22.5, per: 14.5, divYield: 1.2, spread: 0.4, govScore: 74, sentimentScore: 65, moneyflowScore: 67, catalyst: "Landed House Demand",                    fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SMRA", name: "Summarecon Agung",         sector: "Property",     mcap: 28,   roe: 6.8,  der: 1.2, npm: 18.2, per: 16.5, divYield: 0.8, spread: 0.5, govScore: 68, sentimentScore: 58, moneyflowScore: 60, catalyst: "Mixed-Use Development",                  fcfPositive: false, sectorTrend: 0 },
  { ticker: "PWON", name: "Pakuwon Jati",             sector: "Property",     mcap: 38,   roe: 9.5,  der: 0.5, npm: 32.5, per: 11.2, divYield: 1.5, spread: 0.4, govScore: 76, sentimentScore: 66, moneyflowScore: 68, catalyst: "Mall & Apartemen Surabaya",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "DMAS", name: "Puradelta Lestari",        sector: "Property",     mcap: 22,   roe: 12.5, der: 0.2, npm: 45.2, per: 10.8, divYield: 5.2, spread: 0.5, govScore: 74, sentimentScore: 68, moneyflowScore: 70, catalyst: "Industrial Estate Demand",                fcfPositive: true,  sectorTrend: 1 },
  { ticker: "WIKA", name: "Wijaya Karya",             sector: "Property",     mcap: 18,   roe: 3.2,  der: 2.8, npm: 2.5,  per: 22.5, divYield: 0.5, spread: 0.6, govScore: 62, sentimentScore: 48, moneyflowScore: 50, catalyst: "IKN Project Pipeline",                   fcfPositive: false, sectorTrend: 0 },
  { ticker: "WSKT", name: "Waskita Karya",            sector: "Property",     mcap: 8,    roe: -5.2, der: 4.5, npm: -8.5, per: -1,   divYield: 0,   spread: 0.8, govScore: 50, sentimentScore: 35, moneyflowScore: 38, catalyst: "Restrukturisasi Utang",                  fcfPositive: false, sectorTrend: 0 },
  { ticker: "PTPP", name: "PP (Pembangunan Perumahan)",sector: "Property",    mcap: 12,   roe: 4.5,  der: 2.2, npm: 3.8,  per: 15.5, divYield: 1.2, spread: 0.6, govScore: 65, sentimentScore: 52, moneyflowScore: 54, catalyst: "Proyek Infrastruktur Pemerintah",          fcfPositive: false, sectorTrend: 0 },
  { ticker: "DGIK", name: "Nusa Konstruksi Enjiniring",sector: "Property",   mcap: 5,    roe: 8.2,  der: 0.8, npm: 5.5,  per: 10.2, divYield: 0.8, spread: 0.9, govScore: 60, sentimentScore: 55, moneyflowScore: 57, catalyst: "EPC Contract Growth",                    fcfPositive: true,  sectorTrend: 1 },
  { ticker: "JRPT", name: "Jaya Real Property",       sector: "Property",     mcap: 8,    roe: 10.2, der: 0.4, npm: 28.5, per: 8.5,  divYield: 2.5, spread: 0.7, govScore: 70, sentimentScore: 60, moneyflowScore: 62, catalyst: "South Jakarta Premium Housing",           fcfPositive: true,  sectorTrend: 1 },

  // ── TEKNOLOGI & DIGITAL (8) ────────────────────────────────────────────
  { ticker: "GOTO", name: "GoTo Gojek Tokopedia",     sector: "Technology",   mcap: 95,   roe: -8.5, der: 0.4, npm: -5.2, per: -1,   divYield: 0,   spread: 0.5, govScore: 65, sentimentScore: 45, moneyflowScore: 42, catalyst: "Path to Profitability",                  fcfPositive: false, sectorTrend: 0 },
  { ticker: "BUKA", name: "Bukalapak",                sector: "Technology",   mcap: 22,   roe: -12.5,der: 0.2, npm: -18.5,per: -1,   divYield: 0,   spread: 0.6, govScore: 58, sentimentScore: 38, moneyflowScore: 40, catalyst: "O2O & MITRA Expansion",                  fcfPositive: false, sectorTrend: 0 },
  { ticker: "EMTK", name: "Elang Mahkota Teknologi",  sector: "Technology",   mcap: 28,   roe: 5.8,  der: 0.6, npm: 12.5, per: 22.5, divYield: 1.2, spread: 0.5, govScore: 68, sentimentScore: 58, moneyflowScore: 60, catalyst: "Media & Digital Convergence",            fcfPositive: true,  sectorTrend: 1 },
  { ticker: "DMMX", name: "Digital Mediatama Maxima", sector: "Technology",   mcap: 8,    roe: 18.5, der: 0.4, npm: 15.2, per: 28.5, divYield: 0.8, spread: 0.7, govScore: 65, sentimentScore: 62, moneyflowScore: 64, catalyst: "Digital Out-of-Home Advertising",         fcfPositive: true,  sectorTrend: 1 },
  { ticker: "MTDL", name: "Metrodata Electronics",    sector: "Technology",   mcap: 12,   roe: 22.5, der: 0.8, npm: 8.5,  per: 12.5, divYield: 2.8, spread: 0.6, govScore: 72, sentimentScore: 65, moneyflowScore: 67, catalyst: "IT Distribution & Cloud Services",        fcfPositive: true,  sectorTrend: 1 },
  { ticker: "LUCK", name: "Sentral Mitra Informatika", sector: "Technology",  mcap: 5,    roe: 14.5, der: 0.5, npm: 10.2, per: 18.5, divYield: 1.5, spread: 0.8, govScore: 62, sentimentScore: 58, moneyflowScore: 60, catalyst: "IT Services SME Growth",                  fcfPositive: true,  sectorTrend: 1 },
  { ticker: "PTSN", name: "Sat Nusapersada",          sector: "Technology",   mcap: 4,    roe: 8.5,  der: 0.4, npm: 6.8,  per: 14.2, divYield: 1.2, spread: 0.9, govScore: 60, sentimentScore: 55, moneyflowScore: 57, catalyst: "Electronics Manufacturing",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SWAT", name: "Sriwahana Adityakarta",    sector: "Technology",   mcap: 3,    roe: 12.5, der: 0.3, npm: 9.5,  per: 15.2, divYield: 1.8, spread: 0.9, govScore: 58, sentimentScore: 55, moneyflowScore: 57, catalyst: "Packaging & Printing Tech",               fcfPositive: true,  sectorTrend: 1 },

  // ── HEALTHCARE & FARMASI (9) ──────────────────────────────────────────
  { ticker: "KLBF", name: "Kalbe Farma",              sector: "Healthcare",   mcap: 145,  roe: 17.2, der: 0.4, npm: 12.8, per: 21.5, divYield: 2.1, spread: 0.3, govScore: 88, sentimentScore: 74, moneyflowScore: 76, catalyst: "Healthcare Demand + Export",             fcfPositive: true,  sectorTrend: 1 },
  { ticker: "MIKA", name: "Mitra Keluarga Karyasehat",sector: "Healthcare",   mcap: 88,   roe: 22.5, der: 0.2, npm: 20.5, per: 28.5, divYield: 1.8, spread: 0.3, govScore: 85, sentimentScore: 75, moneyflowScore: 77, catalyst: "Hospital Expansion Java",                 fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SILO", name: "Siloam International",     sector: "Healthcare",   mcap: 48,   roe: 12.5, der: 0.8, npm: 8.5,  per: 22.5, divYield: 0.8, spread: 0.4, govScore: 78, sentimentScore: 70, moneyflowScore: 72, catalyst: "Hospital Network Expansion",             fcfPositive: true,  sectorTrend: 1 },
  { ticker: "HEAL", name: "Medikaloka Hermina",       sector: "Healthcare",   mcap: 38,   roe: 14.5, der: 0.6, npm: 10.5, per: 20.5, divYield: 1.2, spread: 0.5, govScore: 76, sentimentScore: 68, moneyflowScore: 70, catalyst: "BPJS Kesehatan Volume",                  fcfPositive: true,  sectorTrend: 1 },
  { ticker: "PHAR", name: "Phapros",                  sector: "Healthcare",   mcap: 12,   roe: 10.5, der: 0.5, npm: 8.2,  per: 15.8, divYield: 2.5, spread: 0.6, govScore: 72, sentimentScore: 63, moneyflowScore: 65, catalyst: "Generic Pharma Growth",                  fcfPositive: true,  sectorTrend: 1 },
  { ticker: "DVLA", name: "Darya-Varia Laboratoria",  sector: "Healthcare",   mcap: 18,   roe: 16.5, der: 0.2, npm: 14.5, per: 16.5, divYield: 3.5, spread: 0.5, govScore: 78, sentimentScore: 66, moneyflowScore: 68, catalyst: "OTC Medicine Market",                    fcfPositive: true,  sectorTrend: 1 },
  { ticker: "PYFA", name: "Pyridam Farma",            sector: "Healthcare",   mcap: 5,    roe: 12.5, der: 0.3, npm: 10.2, per: 18.5, divYield: 1.8, spread: 0.8, govScore: 68, sentimentScore: 60, moneyflowScore: 62, catalyst: "Prescription Drug Growth",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SCPI", name: "Merck Sharp Dohme Pharma", sector: "Healthcare",   mcap: 8,    roe: 18.5, der: 0.4, npm: 12.8, per: 14.5, divYield: 2.8, spread: 0.7, govScore: 74, sentimentScore: 62, moneyflowScore: 64, catalyst: "Innovative Drug Pipeline",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "TSPC", name: "Tempo Scan Pacific",       sector: "Healthcare",   mcap: 22,   roe: 14.2, der: 0.4, npm: 8.5,  per: 14.8, divYield: 3.2, spread: 0.5, govScore: 76, sentimentScore: 65, moneyflowScore: 67, catalyst: "Consumer Health Products",               fcfPositive: true,  sectorTrend: 1 },

  // ── ENERGI & TAMBANG (10) ──────────────────────────────────────────────
  { ticker: "BREN", name: "Barito Renewables",        sector: "Energy",       mcap: 180,  roe: 22.1, der: 0.6, npm: 35.8, per: 28.4, divYield: 1.2, spread: 0.4, govScore: 80, sentimentScore: 82, moneyflowScore: 84, catalyst: "Green Energy Expansion",                 fcfPositive: true,  sectorTrend: 1 },
  { ticker: "PGEO", name: "Pertamina Geothermal",     sector: "Energy",       mcap: 92,   roe: 12.5, der: 0.8, npm: 28.5, per: 22.5, divYield: 2.5, spread: 0.3, govScore: 78, sentimentScore: 72, moneyflowScore: 74, catalyst: "Geothermal Expansion",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "MEDC", name: "Medco Energi Internasional",sector: "Energy",      mcap: 48,   roe: 14.5, der: 1.2, npm: 15.5, per: 8.5,  divYield: 3.8, spread: 0.4, govScore: 74, sentimentScore: 68, moneyflowScore: 70, catalyst: "Oil & Gas Production Growth",            fcfPositive: true,  sectorTrend: 1 },
  { ticker: "PGAS", name: "Perusahaan Gas Negara",    sector: "Energy",       mcap: 82,   roe: 14.2, der: 0.9, npm: 12.5, per: 10.5, divYield: 4.5, spread: 0.3, govScore: 76, sentimentScore: 68, moneyflowScore: 70, catalyst: "Gas Distribution Expansion",             fcfPositive: true,  sectorTrend: 1 },
  { ticker: "AKRA", name: "AKR Corporindo",           sector: "Energy",       mcap: 42,   roe: 18.5, der: 0.8, npm: 8.5,  per: 14.5, divYield: 3.2, spread: 0.4, govScore: 76, sentimentScore: 68, moneyflowScore: 70, catalyst: "Fuel Distribution + KEK Java",           fcfPositive: true,  sectorTrend: 1 },
  { ticker: "RAJA", name: "Rukun Raharja",            sector: "Energy",       mcap: 18,   roe: 22.5, der: 0.5, npm: 18.5, per: 10.5, divYield: 4.2, spread: 0.6, govScore: 70, sentimentScore: 65, moneyflowScore: 67, catalyst: "CNG & Gas Infrastructure",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "CUAN", name: "Petrindo Jaya Kreasi",     sector: "Energy",       mcap: 28,   roe: 15.5, der: 0.8, npm: 12.5, per: 14.5, divYield: 1.5, spread: 0.5, govScore: 68, sentimentScore: 65, moneyflowScore: 67, catalyst: "Coal & Mineral Mining",                  fcfPositive: true,  sectorTrend: 1 },
  { ticker: "BIPI", name: "Astrindo Nusantara Infrastruktur",sector: "Energy",mcap: 12,  roe: 8.5,  der: 1.2, npm: 6.5,  per: 15.5, divYield: 0.8, spread: 0.7, govScore: 62, sentimentScore: 55, moneyflowScore: 57, catalyst: "Coal Logistics Expansion",               fcfPositive: false, sectorTrend: 0 },
  { ticker: "ENRG", name: "Energi Mega Persada",      sector: "Energy",       mcap: 8,    roe: 5.5,  der: 1.8, npm: 5.2,  per: 18.5, divYield: 0.5, spread: 0.8, govScore: 58, sentimentScore: 50, moneyflowScore: 52, catalyst: "Oil Block Development",                  fcfPositive: false, sectorTrend: 0 },
  { ticker: "PTRO", name: "Petrosea",                 sector: "Energy",       mcap: 15,   roe: 18.5, der: 0.6, npm: 10.5, per: 8.5,  divYield: 3.5, spread: 0.6, govScore: 70, sentimentScore: 63, moneyflowScore: 65, catalyst: "Mining Contractor + EPC",                fcfPositive: true,  sectorTrend: 1 },

  // ── TELEKOMUNIKASI (6) ─────────────────────────────────────────────────
  { ticker: "TLKM", name: "Telkom Indonesia",         sector: "Telecom",      mcap: 480,  roe: 18.5, der: 1.1, npm: 20.4, per: 14.8, divYield: 5.1, spread: 0.1, govScore: 85, sentimentScore: 74, moneyflowScore: 76, catalyst: "Fiber Optic + Data Center",              fcfPositive: true,  sectorTrend: 1 },
  { ticker: "EXCL", name: "XL Axiata",                sector: "Telecom",      mcap: 48,   roe: 8.5,  der: 1.8, npm: 6.5,  per: 18.5, divYield: 1.5, spread: 0.4, govScore: 72, sentimentScore: 65, moneyflowScore: 67, catalyst: "Merger Smartfren Synergy",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "ISAT", name: "Indosat Ooredoo Hutchison",sector: "Telecom",      mcap: 82,   roe: 10.5, der: 1.5, npm: 8.5,  per: 15.5, divYield: 2.2, spread: 0.3, govScore: 74, sentimentScore: 68, moneyflowScore: 70, catalyst: "Merger Synergy + 5G Rollout",            fcfPositive: true,  sectorTrend: 1 },
  { ticker: "FREN", name: "Smartfren Telecom",        sector: "Telecom",      mcap: 18,   roe: -5.5, der: 2.5, npm: -8.5, per: -1,   divYield: 0,   spread: 0.6, govScore: 55, sentimentScore: 42, moneyflowScore: 44, catalyst: "Merger XL Akuisisi",                    fcfPositive: false, sectorTrend: 0 },
  { ticker: "TOWR", name: "Sarana Menara Nusantara",  sector: "Telecom",      mcap: 38,   roe: 28.5, der: 2.2, npm: 42.5, per: 18.5, divYield: 3.5, spread: 0.4, govScore: 76, sentimentScore: 70, moneyflowScore: 72, catalyst: "Tower Sharing 5G Demand",                fcfPositive: true,  sectorTrend: 1 },
  { ticker: "TBIG", name: "Tower Bersama Infrastructure",sector: "Telecom",   mcap: 28,   roe: 22.5, der: 3.5, npm: 38.5, per: 16.5, divYield: 2.8, spread: 0.5, govScore: 72, sentimentScore: 66, moneyflowScore: 68, catalyst: "5G Tower Tenancy Growth",                fcfPositive: true,  sectorTrend: 1 },

  // ── AUTOMOTIVE & INDUSTRI (8) ──────────────────────────────────────────
  { ticker: "ASII", name: "Astra International",      sector: "Automotive",   mcap: 620,  roe: 14.8, der: 1.0, npm: 8.9,  per: 12.8, divYield: 3.5, spread: 0.1, govScore: 90, sentimentScore: 82, moneyflowScore: 84, catalyst: "Auto Sales Recovery + EV",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "AUTO", name: "Astra Otoparts",           sector: "Automotive",   mcap: 28,   roe: 12.5, der: 0.5, npm: 6.8,  per: 10.5, divYield: 2.8, spread: 0.4, govScore: 76, sentimentScore: 65, moneyflowScore: 67, catalyst: "Auto Parts Supply Chain",                fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SMSM", name: "Selamat Sempurna",         sector: "Automotive",   mcap: 18,   roe: 28.5, der: 0.3, npm: 14.5, per: 14.5, divYield: 4.8, spread: 0.5, govScore: 78, sentimentScore: 68, moneyflowScore: 70, catalyst: "Filter & Radiator Export",               fcfPositive: true,  sectorTrend: 1 },
  { ticker: "INDS", name: "Indospring",               sector: "Automotive",   mcap: 5,    roe: 15.5, der: 0.2, npm: 12.5, per: 8.5,  divYield: 3.5, spread: 0.8, govScore: 68, sentimentScore: 60, moneyflowScore: 62, catalyst: "Spring Manufacturing Export",             fcfPositive: true,  sectorTrend: 1 },
  { ticker: "GDYR", name: "Goodyear Indonesia",       sector: "Automotive",   mcap: 8,    roe: 10.5, der: 0.8, npm: 5.5,  per: 12.5, divYield: 1.5, spread: 0.7, govScore: 68, sentimentScore: 58, moneyflowScore: 60, catalyst: "Tire Market Recovery",                   fcfPositive: true,  sectorTrend: 1 },
  { ticker: "LPIN", name: "Multi Prima Sejahtera",    sector: "Automotive",   mcap: 3,    roe: 12.5, der: 0.4, npm: 8.5,  per: 10.5, divYield: 2.8, spread: 0.9, govScore: 62, sentimentScore: 55, moneyflowScore: 57, catalyst: "Spark Plug Distribution",                fcfPositive: true,  sectorTrend: 1 },
  { ticker: "SMCB", name: "Solusi Bangun Indonesia",  sector: "Infrastructure",mcap: 22,  roe: 6.5,  der: 1.2, npm: 4.8,  per: 15.5, divYield: 0.8, spread: 0.5, govScore: 68, sentimentScore: 55, moneyflowScore: 57, catalyst: "Semen & Beton IKN",                     fcfPositive: false, sectorTrend: 0 },
  { ticker: "SMGR", name: "Semen Indonesia",          sector: "Infrastructure",mcap: 68,  roe: 8.8,  der: 1.1, npm: 7.2,  per: 12.4, divYield: 1.8, spread: 0.4, govScore: 78, sentimentScore: 62, moneyflowScore: 64, catalyst: "Infrastructure Projects",                fcfPositive: true,  sectorTrend: 1 },
];

export const SECTOR_C = {
  Banking: "#3b82f6",
  Finance: "#60a5fa",
  Consumer: "#10b981",
  Telecom: "#8b5cf6",
  Mining: "#f59e0b",
  Automotive: "#06b6d4",
  Healthcare: "#ec4899",
  Infrastructure: "#84cc16",
  Technology: "#6366f1",
  Energy: "#f97316",
  Property: "#e11d48", // Added missing Property sector color
};

export const PIE_C = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#f97316"];

export const BT_UNIVERSE = [
  { ticker:"BBCA", name:"Bank Central Asia",     sector:"Banking",    roe:18.2, der:0.9, npm:32.1, per:18.5, divYield:2.5, sentimentScore:88, moneyflowScore:90 },
  { ticker:"BBRI", name:"Bank Rakyat Indonesia", sector:"Banking",    roe:17.5, der:1.1, npm:28.4, per:12.8, divYield:4.2, sentimentScore:85, moneyflowScore:88 },
  { ticker:"BMRI", name:"Bank Mandiri",          sector:"Banking",    roe:15.8, der:1.2, npm:26.7, per:11.2, divYield:3.8, sentimentScore:80, moneyflowScore:82 },
  { ticker:"ASII", name:"Astra International",   sector:"Automotive", roe:14.8, der:1.0, npm:8.9,  per:12.8, divYield:3.5, sentimentScore:82, moneyflowScore:84 },
  { ticker:"TLKM", name:"Telkom Indonesia",      sector:"Telecom",    roe:18.5, der:1.1, npm:20.4, per:14.8, divYield:5.1, sentimentScore:74, moneyflowScore:76 },
  { ticker:"KLBF", name:"Kalbe Farma",           sector:"Healthcare", roe:17.2, der:0.4, npm:12.8, per:21.5, divYield:2.1, sentimentScore:74, moneyflowScore:76 },
  { ticker:"PTBA", name:"Bukit Asam",            sector:"Mining",     roe:28.4, der:0.5, npm:22.1, per:7.8,  divYield:8.5, sentimentScore:80, moneyflowScore:82 },
  { ticker:"ADRO", name:"Alamtri Resources",     sector:"Mining",     roe:22.8, der:0.8, npm:18.4, per:6.5,  divYield:7.2, sentimentScore:76, moneyflowScore:78 },
  { ticker:"ICBP", name:"Indofood CBP",          sector:"Consumer",   roe:16.8, der:0.9, npm:11.5, per:16.2, divYield:2.8, sentimentScore:72, moneyflowScore:74 },
  { ticker:"BREN", name:"Barito Renewables",     sector:"Energy",     roe:22.1, der:0.6, npm:35.8, per:28.4, divYield:1.2, sentimentScore:82, moneyflowScore:84 },
  { ticker:"ITMG", name:"Indo Tambangraya",      sector:"Mining",     roe:32.5, der:0.3, npm:24.8, per:6.2,  divYield:12.5,sentimentScore:78, moneyflowScore:80 },
  { ticker:"GOTO", name:"GoTo Gojek Tokopedia",  sector:"Technology", roe:-8.5, der:0.4, npm:-5.2, per:-1,   divYield:0,   sentimentScore:45, moneyflowScore:42 },
  { ticker:"UNVR", name:"Unilever Indonesia",    sector:"Consumer",   roe:82.5, der:0.7, npm:16.2, per:24.8, divYield:6.2, sentimentScore:50, moneyflowScore:52 },
  { ticker:"PGAS", name:"Perusahaan Gas Negara", sector:"Energy",     roe:14.2, der:0.9, npm:12.5, per:10.5, divYield:4.5, sentimentScore:68, moneyflowScore:70 },
  { ticker:"ANTM", name:"Aneka Tambang",         sector:"Mining",     roe:8.5,  der:0.6, npm:6.8,  per:15.2, divYield:2.1, sentimentScore:68, moneyflowScore:70 },
];

export const BT_SECTOR_C = { Banking:"#3b82f6", Consumer:"#10b981", Telecom:"#8b5cf6", Mining:"#f59e0b", Automotive:"#06b6d4", Healthcare:"#ec4899", Property:"#84cc16", Technology:"#6366f1", Energy:"#f97316" };

export const BT_PERIOD_OPTIONS = [
  { label:"6M", days:180 },
  { label:"1Y", days:365 },
  { label:"2Y", days:730 },
  { label:"3Y", days:1095 }
];

export function isMarketOpen(d = new Date()) {
  const day = d.getDay();
  if (day === 0 || day === 6) return false;
  const hr = d.getHours();
  const mn = d.getMinutes();
  const t = hr * 60 + mn;
  // Sesi 1: 09:00 - 12:00
  // Sesi 2: 13:30 - 16:00
  return (t >= 9 * 60 && t <= 12 * 60) || (t >= 13.5 * 60 && t <= 16 * 60);
}
