// Ethio Microcredit Providers S.C - Static and dynamic data fixtures

export const DIGAF_DATA = {
  institution: {
    nameEn: "Ethio Microcredit Providers S.C",
    nameAm: "ኢትዮ የማይክሮክሬዲት አቅራቢዎች አ.ማ",
    taglineEn: "Empowering Ambitions, Fueling Ethiopian Enterprise",
    taglineAm: "ህልሞችን ማጎልበት፣ የኢትዮጵያ ንግዶችን ማሳደግ",
    license: "Licensed & Regulated by the National Bank of Ethiopia (NBE)",
    licenseAm: "በኢትዮጵያ ብሔራዊ ባንክ ፈቃድ የተሰጠው እና የሚተዳደር",
    headquarters: "Refenti Building 2nd Floor, Bole Bulbula, Addis Ababa, Ethiopia",
    headquartersAm: "ሬፌንቲ ህንፃ 2ኛ ፎቅ፣ ቦሌ ቡልቡላ፣ አዲስ አበባ፣ ኢትዮጵያ",
    phone: "+251 11 667 8920",
    hotline: "8920",
    email: "abigya.mesfin@ethiomicrocredit.com",
    supportEmail: "credit@ethiomicrocredit.com",
    investorEmail: "investors@ethiomicrocredit.com",
    workingHours: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 12:30 PM",
    workingHoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 6፡30",
    stats: [
      { labelEn: "Active Borrowers", labelAm: "ተጠቃሚ ደንበኞች", value: "28,500+", icon: "users" },
      { labelEn: "Capital Disbursed", labelAm: "የተሰጠ ብድር", value: "ETB 850M+", icon: "cash" },
      { labelEn: "Repayment Rate", labelAm: "የመመለስ ምጣኔ", value: "98.6%", icon: "trending-up" },
      { labelEn: "Branch Network", labelAm: "የቅርንጫፎች ብዛት", value: "6 Branches", icon: "building" },
      { labelEn: "Women Beneficiaries", labelAm: "የሴት ተጠቃሚዎች", value: "54%", icon: "award" }
    ]
  },

  products: [
    {
      id: "sme-business",
      badgeEn: "Most Popular",
      badgeAm: "ተመራጭ",
      titleEn: "SME & Business Expansion Credit",
      titleAm: "የአነስተኛ እና መካከለኛ ንግድ ማስፋፊያ ብድር",
      summaryEn: "Designed for registered sole proprietors, retail traders, service providers, and growing micro-enterprises requiring working capital or equipment financing.",
      summaryAm: "ለተመዘገቡ የግል ነጋዴዎች፣ ጅምላ እና ችርቻሮ ሻጮች፣ አገልግሎት ሰጪዎች እና የስራ ማስኬጃ ወይም የመሳሪያ ግዢ ለሚያስፈልጋቸው አነስተኛ ድርጅቶች የተዘጋጀ።",
      minAmount: 50000,
      maxAmount: 2000000,
      minTerm: 6,
      maxTerm: 36,
      baseAnnualRate: 14.5,
      processingFeeRate: 1.5,
      icon: "briefcase",
      featuresEn: [
        "Loans from ETB 50,000 up to ETB 2,000,000",
        "Flexible repayment terms up to 36 months",
        "Quick approval turnaround within 72 hours",
        "Competitive declining balance interest rate"
      ],
      featuresAm: [
        "ከብር 50,000 እስከ ብር 2,000,000 የሚደርስ ብድር",
        "እስከ 36 ወራት የሚደርስ አመቺ የመክፈያ ጊዜ",
        "በ72 ሰዓታት ውስጥ ፈጣን የውሳኔ አሰጣጥ",
        "ተወዳዳሪ የቀነሰ ቀሪ ሂሳብ ወለድ ምጣኔ"
      ],
      eligibilityEn: [
        "Valid Ethiopian Resident / Kebele ID or Passport",
        "Valid Business License & TIN Certificate (minimum 6 months operational)",
        "Proof of business cash flow / bank statements",
        "Acceptable physical collateral or creditworthy guarantor"
      ],
      eligibilityAm: [
        "የታደሰ የቀበሌ መታወቂያ ወይም ፓስፖርት",
        "የታደሰ የንግድ ፈቃድ እና የግብር ከፋይ መለያ (TIN) - ቢያንስ 6 ወር የሰራ",
        "የንግድ እንቅስቃሴ የሚያሳይ የባንክ ሂሳብ መግለጫ",
        "ዋስትና (ተቀባይነት ያለው ንብረት ወይም ዋስ)"
      ]
    },
    {
      id: "agricultural-credit",
      badgeEn: "Seasonal Terms",
      badgeAm: "ወቅታዊ ሁኔታዎች",
      titleEn: "Agricultural & Rural Microcredit",
      titleAm: "የግብርና እና የገጠር አነስተኛ ብድር",
      summaryEn: "Tailored to Ethiopian smallholder farmers, dairy producers, and agricultural cooperatives with structured grace periods matching harvest and sales cycles.",
      summaryAm: "ለአነስተኛ ገበሬዎች፣ ለወተት አምራቾች እና ለግብርና ማህበራት ከመኸር እና ሽያጭ ዑደት ጋር የተጣጣመ የእፎይታ ጊዜ ያለው ብድር።",
      minAmount: 20000,
      maxAmount: 750000,
      minTerm: 3,
      maxTerm: 24,
      baseAnnualRate: 13.0,
      processingFeeRate: 1.0,
      icon: "sprout",
      featuresEn: [
        "Funding for fertilizers, improved seeds, livestock, and irrigation pumps",
        "Seasonal balloon/bullet repayment options post-harvest",
        "Dedicated rural field loan officers with technical guidance",
        "Subsidized processing fees for cooperative members"
      ],
      featuresAm: [
        "ለማዳበሪያ፣ ለተመረጡ ዘሮች፣ ለእንስሳት እርባታ እና ለመስኖ ፓምፖች ግዢ",
        "ከምርት አሰባሰብ በኋላ የሚፈጸም ምቹ የመክፈያ ሥርዓት",
        "የቴክኒክ ድጋፍ የሚሰጡ የግብርና ብድር ባለሙያዎች",
        "ለህብረት ስራ ማህበራት አባላት ቅናሽ የተደረገበት ክፍያ"
      ],
      eligibilityEn: [
        "Rural Landholding Certificate (Green Book) or proof of farm lease",
        "Recommendation letter from local Woreda Agriculture Office / Cooperative",
        "Kebele ID of applicant and spouse/co-guarantor",
        "Demonstrated agricultural production experience"
      ],
      eligibilityAm: [
        "የይዞታ ማረጋገጫ ደብተር (አረንጓዴ ደብተር) ወይም የኪራይ ስምምነት",
        "ከወረዳ ግብርና ጽሕፈት ቤት ወይም ከህብረት ስራ ማህበር የድጋፍ ደብዳቤ",
        "የአመልካች እና የትዳር አጋር የታደሰ የቀበሌ መታወቂያ",
        "በግብርና ስራ ላይ በቂ ልምድ"
      ]
    },
    {
      id: "women-entrepreneurship",
      badgeEn: "Concessional Rates",
      badgeAm: "ልዩ ቅናሽ ያለው",
      titleEn: "Women Entrepreneurship Fund (WEF)",
      titleAm: "የሴቶች የስራ ፈጠራ እና የንግድ ብድር",
      summaryEn: "Specialized initiative empowering Ethiopian women business owners with lower collateral hurdles, mentorship workshops, and preferential interest rates.",
      summaryAm: "ሴት የንግድ ባለቤቶችን ለማበረታታት የቀረበ፣ ቀለል ያለ የዋስትና ሁኔታ፣ የአቅም ግንባታ ስልጠና እና ቅናሽ የወለድ ምጣኔ ያለው ብድር።",
      minAmount: 10000,
      maxAmount: 500000,
      minTerm: 3,
      maxTerm: 24,
      baseAnnualRate: 12.0,
      processingFeeRate: 0.75,
      icon: "award",
      featuresEn: [
        "1.5% - 2.5% discount below standard market rates",
        "Peer-group solidarity guarantee accepted (no fixed asset required for Tier 1)",
        "Free business record-keeping and digital bookkeeping training",
        "Direct access to Ethio Microcredit Women Business Networking Circle"
      ],
      featuresAm: [
        "ከተለመደው የወለድ ምጣኔ ከ1.5% እስከ 2.5% ቅናሽ",
        "የቡድን የጋራ ዋስትና ተቀባይነት ያለው (የቋሚ ንብረት ዋስትና አይጠየቅም)",
        "ነፃ የሂሳብ አያያዝ እና የፋይናንስ እውቀት ስልጠና",
        "የኢትዮ ማይክሮክሬዲት የሴት ነጋዴዎች አውታረ መረብ አባልነት"
      ],
      eligibilityEn: [
        "Female entrepreneur or 51%+ female-owned Ethiopian enterprise",
        "Kebele Resident ID",
        "Viable business concept or existing operating micro-business",
        "Willingness to participate in short orientation and peer group"
      ],
      eligibilityAm: [
        "ሴት የንግድ ባለቤት ወይም ከ51% በላይ በሴቶች የተያዘ ንግድ",
        "የታደሰ የቀበሌ መታወቂያ",
        "ተግባራዊ ሊሆን የሚችል የንግድ እቅድ ወይም ነባር አነስተኛ ንግድ",
        "በአጭር የፋይናንስ ኦሬንቴሽን ስልጠና ላይ ለመሳተፍ ፈቃደኛ መሆን"
      ]
    },
    {
      id: "micro-consumer",
      badgeEn: "Express Approval",
      badgeAm: "ፈጣን ውሳኔ",
      titleEn: "Micro-Consumer & Salary Advance",
      titleAm: "የአስቸኳይ እና የደመወዝ ቅድመ ብድር",
      summaryEn: "Instant credit solutions for salaried professionals, educators, health workers, and gig contractors for emergency expenses and essential family investments.",
      summaryAm: "ለደመወዝተኞች፣ ለመምህራን፣ ለጤና ባለሙያዎች እና ለግል ሰራተኞች ለአስቸኳይ ወጪዎችና ለቤተሰብ ፍላጎቶች የሚሰጥ ፈጣን ብድር።",
      minAmount: 5000,
      maxAmount: 150000,
      minTerm: 1,
      maxTerm: 12,
      baseAnnualRate: 15.0,
      processingFeeRate: 2.0,
      icon: "zap",
      featuresEn: [
        "Fast disbursement within 24 hours of document submission",
        "Automatic payroll deduction arrangement available",
        "No heavy collateral required for formal employees",
        "Repayment tenors from 1 to 12 months"
      ],
      featuresAm: [
        "ሰነዶች በተሟሉ በ24 ሰዓታት ውስጥ ፈጣን የገንዘብ ዝውውር",
        "ከደመወዝ በቀጥታ የሚቆረጥበት አመቺ አሰራር",
        "ለቋሚ ሰራተኞች ውስብስብ ንብረት ማስያዝ አያስፈልግም",
        "ከ1 እስከ 12 ወራት የሚደርስ የመክፈያ ጊዜ"
      ],
      eligibilityEn: [
        "Proof of stable employment / Salary slip (last 3 months)",
        "Official letter of undertaking from employing institution",
        "Valid Kebele Identification Card",
        "Active commercial bank account in Ethiopia"
      ],
      eligibilityAm: [
        "የመጨረሻ 3 ወራት የደመወዝ ወረቀት (Salary Slip)",
        "ከቀጣሪው ድርጅት የተጻፈ የድጋፍ እና የተቆራጭነት ደብዳቤ",
        "የታደሰ የቀበሌ መታወቂያ",
        "በኢትዮጵያ ውስጥ የሚሰራ የባንክ ሂሳብ"
      ]
    },
    {
      id: "green-energy",
      badgeEn: "Eco-Friendly",
      badgeAm: "አካባቢ ተስማሚ",
      titleEn: "Green Energy & Clean Tech Credit",
      titleAm: "የንጹህ ኢነርጂ እና ቴክኖሎጂ ብድር",
      summaryEn: "Finance solar home systems, solar water pumps, biodigesters, and energy-efficient processing machinery with subsidized green finance terms.",
      summaryAm: "የፀሐይ ብርሃን ኃይል (ሶላር)፣ የመስኖ ፓምፖች እና ኃይል ቆጣቢ መሳሪያዎችን ለመግዛት የቀረበ ልዩ የአካባቢ ተስማሚ ብድር።",
      minAmount: 15000,
      maxAmount: 600000,
      minTerm: 6,
      maxTerm: 30,
      baseAnnualRate: 11.5,
      processingFeeRate: 0.5,
      icon: "sun",
      featuresEn: [
        "Subsidized interest rate aligned with international green initiatives",
        "Direct procurement partnership with certified solar vendors",
        "Longer repayment horizon up to 30 months",
        "Reduced carbon footprint for off-grid communities"
      ],
      featuresAm: [
        "ከአለም አቀፍ የአየር ንብረት ፈንድ ጋር የተጣጣመ ቅናሽ ወለድ",
        "ከተረጋገጡ የሶላር አቅራቢዎች ጋር ቀጥታ ግንኙነት",
        "እስከ 30 ወራት የሚደርስ ረዘም ያለ የመክፈያ ጊዜ",
        "ለመብራት እና ለመስኖ አስተማማኝ አማራጭ"
      ],
      eligibilityEn: [
        "Kebele ID of applicant",
        "Proforma invoice from approved clean energy hardware vendor",
        "Guarantor or asset hypothecation of acquired system",
        "Proof of baseline residential or small business income"
      ],
      eligibilityAm: [
        "የአመልካች የታደሰ የቀበሌ መታወቂያ",
        "ከተፈቀደላቸው የሶላር እቃዎች አቅራቢዎች የተወሰደ የዋጋ ማቅረቢያ (ፕሮፎርማ)",
        "የመሳሪያው ይዞታ ማስረጃ ወይም ዋስ",
        "መሰረታዊ የገቢ ምንጭ ማስረጃ"
      ]
    }
  ],

  governance: {
    boardMembers: [
      {
        name: "Dr. Yohannes Tadesse",
        nameAm: "ዶ/ር ዮሐንስ ታደሰ",
        roleEn: "Chairman, Board of Directors",
        roleAm: "የዲሬክተሮች ቦርድ ሰብሳቢ",
        bioEn: "PhD in Development Economics from Addis Ababa University. Over 22 years of senior leadership in financial policy formulation, central banking consultancy, and East African microfinance governance.",
        bioAm: "በልማት ኢኮኖሚክስ የዶክትሬት ዲግሪ ያላቸው፤ በፋይናንስ ፖሊሲ፣ በማዕከላዊ ባንክ አማካሪነት እና በምስራቅ አፍሪካ ማይክሮፋይናንስ አስተዳደር የ22 ዓመታት ከፍተኛ ልምድ አላቸው።",
        photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
        educationEn: "PhD Development Economics (AAU), MSc International Finance",
        educationAm: "ፒኤችዲ በልማት ኢኮኖሚክስ፣ ማስተርስ በአለም አቀፍ ፋይናንስ"
      },
      {
        name: "Abigya Mesfin",
        nameAm: "አቢግያ መስፍን",
        roleEn: "Managing Director & CEO",
        roleAm: "ዋና ስራ አስፈፃሚ",
        bioEn: "Distinguished financial executive with 17+ years in commercial banking and inclusive fintech. Spearheaded digital credit transformation and rural MSME capitalization programs across Ethiopia.",
        bioAm: "በንግድ ባንክ እና በአካታች የፋይናንስ ቴክኖሎጂ ከ17 ዓመታት በላይ የሰሩ፤ የዲጂታል ብድር አሰራርን እና የገጠር ጥቃቅን ኢንተርፕራይዞችን በማብቃት ረገድ ጉልህ ሚና የተጫወቱ።",
        photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
        educationEn: "MBA (University of Greenwich), BA Economics",
        educationAm: "ኤምቢኤ (ግሪንዊች ዩኒቨርሲቲ)፣ የመጀመሪያ ዲግሪ በኢኮኖሚክስ"
      },
      {
        name: "Selamawit Bekele",
        nameAm: "ሰላማዊት በቀለ",
        roleEn: "Chief Credit & Operations Officer",
        roleAm: "የብድር እና ኦፕሬሽንስ ዘርፍ ሀላፊ",
        bioEn: "Credit risk expert specializing in agricultural portfolio management, branch network optimization, and borrower underwriting standards.",
        bioAm: "በግብርና የብድር ፖርትፎሊዮ አስተዳደር፣ በቅርንጫፍ አውታረ መረብ መስፋፋት እና በብድር ስጋት ቁጥጥር የረጅም ጊዜ ልምድ ያላቸው ባለሙያ።",
        photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80",
        educationEn: "MSc Banking & Risk Management, BA Accounting",
        educationAm: "ማስተርስ በባንኪንግ እና ስጋት አስተዳደር"
      },
      {
        name: "Dawit Hailu, FCCA",
        nameAm: "ዳዊት ኃይሉ (FCCA)",
        roleEn: "Chief Financial Officer",
        roleAm: "የፋይናንስ ዘርፍ ሀላፊ",
        bioEn: "Fellow Chartered Certified Accountant with extensive track record in statutory IFRS reporting, treasury management, and institutional investor relations.",
        bioAm: "የተመሰከረላቸው የሂሳብ ባለሙያ (FCCA)፤ በIFRS ሪፖርት አቀራረብ፣ በሀብት አስተዳደር እና ከባለሀብቶች ጋር ባሉ ግንኙነቶች የካበተ ልምድ ያላቸው።",
        photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
        educationEn: "FCCA (UK), MSc Accounting & Finance",
        educationAm: "ኤፍሲሲኤ (እንግሊዝ)፣ ማስተርስ በአካውንቲንግ እና ፋይናንስ"
      },
      {
        name: "Bethlehem Girma",
        nameAm: "ቤተልሔም ግርማ",
        roleEn: "Head of Legal & Regulatory Compliance",
        roleAm: "የህግ እና የቁጥጥር ተገዢነት ሀላፊ",
        bioEn: "Senior attorney advising on National Bank of Ethiopia microfinance directives, consumer protection, and corporate governance compliance.",
        bioAm: "በኢትዮጵያ ብሔራዊ ባንክ መመሪያዎች፣ በደንበኞች መብት ጥበቃ እና በድርጅታዊ አስተዳደር ህግጋት ላይ ከፍተኛ የማማከር ልምድ ያላቸው የህግ ባለሙያ።",
        photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        educationEn: "LLM International Commercial Law, LLB (AAU)",
        educationAm: "የህግ ማስተርስ (LLM)፣ የመጀመሪያ ዲግሪ በህግ (አአዩ)"
      },
      {
        name: "Tariku Assefa",
        nameAm: "ታሪኩ አሰፋ",
        roleEn: "Independent Board Member",
        roleAm: "ነፃ የቦርድ አባል",
        bioEn: "Senior Agribusiness Consultant and former Executive Director of Ethiopian Microfinance Institutions Association (AEMFI).",
        bioAm: "የግብርና ንግድ ከፍተኛ አማካሪ እና የቀድሞው የኢትዮጵያ ማይክሮፋይናንስ ተቋማት ማህበር (AEMFI) ስራ አስፈፃሚ።",
        photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
        educationEn: "MSc Agricultural Economics, Post-Grad Microfinance Diploma",
        educationAm: "ማስተርስ በግብርና ኢኮኖሚክስ"
      }
    ],

    documents: [
      {
        id: "doc-fin-2025",
        category: "financials",
        categoryNameEn: "Financial Statements",
        categoryNameAm: "የፋይናንስ ሪፖርቶች",
        titleEn: "Audited Annual Financial Statement FY 2024/25",
        titleAm: "የ2017 ዓ.ም የተመረመረ የኦዲት እና የፋይናንስ ሪፖርት",
        date: "October 2025",
        dateAm: "ጥቅምት 2018 ዓ.ም",
        size: "4.2 MB",
        pages: 58,
        auditor: "Audit Services Corporation / Authorized Chartered Auditors",
        descriptionEn: "Complete independent auditor's report, statement of comprehensive income, balance sheet, cash flows, and NBE capital adequacy ratios.",
        descriptionAm: "የገለልተኛ ኦዲተር ሪፖርት፣ የትርፍና ኪሳራ መግለጫ፣ የሀብት እና እዳ ሚዛን እንዲሁም የብሔራዊ ባንክ የካፒታል ተገዢነት መረጃዎችን የያዘ።",
        fileType: "PDF"
      },
      {
        id: "doc-fin-2024",
        category: "financials",
        categoryNameEn: "Financial Statements",
        categoryNameAm: "የፋይናንስ ሪፖርቶች",
        titleEn: "Audited Annual Financial Statement FY 2023/24",
        titleAm: "የ2016 ዓ.ም የተመረመረ የኦዲት እና የፋይናንስ ሪፖርት",
        date: "September 2024",
        dateAm: "መስከረም 2017 ዓ.ም",
        size: "3.7 MB",
        pages: 52,
        auditor: "Authorized Chartered Auditors & Certified Accountants",
        descriptionEn: "Annual report detailing growth in loan disbursements, deposit mobilization, portfolio at risk (PAR < 2.5%), and shareholder dividend distribution.",
        descriptionAm: "የተሰጠ ብድር ዕድገት፣ የቁጠባ አሰባሰብ እና የባለአክሲዮኖች የትርፍ ድርሻ የተመለከተ ዓመታዊ ሪፖርት።",
        fileType: "PDF"
      },
      {
        id: "doc-gov-charter",
        category: "governance",
        categoryNameEn: "Corporate Governance",
        categoryNameAm: "ድርጅታዊ አስተዳደር",
        titleEn: "Ethio Microcredit Corporate Governance Charter & Code of Ethics",
        titleAm: "የኢትዮ ማይክሮክሬዲት ድርጅታዊ አስተዳደር ቻርተር እና የስነ-ምግባር ደንብ",
        date: "January 2025",
        dateAm: "ጥር 2017 ዓ.ም",
        size: "1.8 MB",
        pages: 34,
        auditor: "Ethio Microcredit Board Governance Committee",
        descriptionEn: "Defines board composition, committee mandates, whistleblower policies, anti-corruption safeguards, and client protection principles.",
        descriptionAm: "የቦርድ አሰራር፣ የኮሚቴዎች ሃላፊነት፣ ሙስናን የመከላከል እና የደንበኞችን መብት የማስጠበቅ መመሪያዎች።",
        fileType: "PDF"
      },
      {
        id: "doc-impact-2025",
        category: "impact",
        categoryNameEn: "ESG & Social Impact",
        categoryNameAm: "ማህበራዊ ተፅእኖ እና ዘላቂነት",
        titleEn: "2025 Social Impact, Gender & Climate Action Report",
        titleAm: "የ2017 ዓ.ም የማህበራዊ ተፅእኖ፣ የሴቶች ተጠቃሚነት እና የአካባቢ ጥበቃ ሪፖርት",
        date: "November 2025",
        dateAm: "ህዳር 2018 ዓ.ም",
        size: "5.1 MB",
        pages: 44,
        auditor: "Sustainability & Social Performance Unit",
        descriptionEn: "Detailed impact evaluation on rural poverty alleviation, jobs created by funded MSMEs, and 54% female beneficiary milestones.",
        descriptionAm: "በገጠር ድህነት ቅነሳ፣ በስራ ዕድል ፈጠራ እና በሴቶች ተጠቃሚነት ላይ የተደረገ ዝርዝር የማህበራዊ ተፅእኖ ጥናት።",
        fileType: "PDF"
      },
      {
        id: "doc-reg-nbe",
        category: "regulatory",
        categoryNameEn: "Regulatory & Compliance",
        categoryNameAm: "የቁጥጥር እና ህጋዊ ተገዢነት",
        titleEn: "NBE Regulatory Directives Compliance & Capital Disclosure",
        titleAm: "የብሔራዊ ባንክ መመሪያዎች ተገዢነት እና የካፒታል መግለጫ",
        date: "December 2025",
        dateAm: "ታህሳስ 2018 ዓ.ም",
        size: "950 KB",
        pages: 18,
        auditor: "Legal & Regulatory Compliance Department",
        descriptionEn: "Institutional summary of compliance with National Bank of Ethiopia Microfinance Directives MFI/31/2020 and minimum paid-up capital requirements.",
        descriptionAm: "የብሔራዊ ባንክ ማይክሮፋይናንስ መመሪያዎችን እና የተከፈለ ካፒታል መስፈርቶችን በተመለከተ የወጣ ይፋዊ መግለጫ።",
        fileType: "PDF"
      }
    ]
  },

  news: [
    {
      id: "news-1",
      tagEn: "Impact Milestone",
      tagAm: "የስኬት ምዕራፍ",
      titleEn: "Ethio Microcredit Surpasses ETB 850 Million in Cumulative Microcredit Disbursed Across Ethiopia",
      titleAm: "ኢትዮ ማይክሮክሬዲት በመላው ኢትዮጵያ ከ850 ሚሊዮን ብር በላይ አጠቃላይ ብድር በማሰራጨት አዲስ ምዕራፍ አስመዘገበ",
      date: "February 18, 2026",
      dateAm: "የካቲት 11፣ 2018 ዓ.ም",
      readTimeEn: "4 min read",
      readTimeAm: "የ4 ደቂቃ ንባብ",
      image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=700&auto=format&fit=crop&q=80",
      summaryEn: "Celebrating an institutional milestone reaching over 28,500 active micro-entrepreneurs and rural farmers with a stellar 98.6% repayment rate.",
      summaryAm: "ከ28,500 በላይ አነስተኛ ነጋዴዎችን እና አርሶ አደሮችን ተጠቃሚ በማድረግ እና 98.6% የመመለስ ምጣኔ በማስመዝገብ የተገኘ ስኬት።",
      contentEn: `Addis Ababa, Ethiopia — Ethio Microcredit Providers S.C announced today that its cumulative credit disbursements have crossed the ETB 850 Million threshold, supporting thousands of grassroots businesses across Ethiopia.

Speaking at the stakeholder symposium in Bole Bulbula, Managing Director Abigya Mesfin emphasized: "Our mission is to bridge the formal finance gap for hardworking Ethiopians. Every loan provided directly translates into inventory on retail shelves, irrigation pumps on smallholder farms, and sustainable household livelihoods."

Key achievements highlighted include:
• Over 54% of credit allocation dedicated directly to female entrepreneurs.
• Maintenance of Non-Performing Loan (NPL) ratios below 1.4%, well below the industry regulatory cap.
• Expansion of mobile repayment integrations with telebirr and major Ethiopian commercial banks.`,
      contentAm: `አዲስ አበባ፣ ኢትዮጵያ — ኢትዮ የማይክሮክሬዲት አቅራቢዎች አ.ማ በመላው ኢትዮጵያ ያሰራጨው አጠቃላይ የብድር መጠን ከ850 ሚሊዮን ብር በላይ መድረሱን ዛሬ በይፋ አስታውቋል።

በቦሌ ቡልቡላ በተካሄደው የባለድርሻ አካላት መድረክ ላይ ዋና ስራ አስኪያጅ አቢጊያ መስፍን እንዳሉት፤ "ዋና ተልዕኳችን ለታታሪ ኢትዮጵያውያን የፋይናንስ ተደራሽነትን ማስፋት ነው። የምንሰጠው እያንዳንዱ ብድር በሱቆች ውስጥ ወደ ንግድ ዕቃ፣ በአርሶ አደሮች ማሳ ላይ ደግሞ ወደ መስኖ ፓምፕና ምርታማነት ይቀየራል።"

ከተመዘገቡት ዋና ዋና ስኬቶች መካከል፡-
• ከጠቅላላው ብድር ከ54% በላይ በቀጥታ ለሴት ስራ ፈጣሪዎች መሰጠቱ፣
• ያልተመለሰ ብድር ምጣኔ (NPL) ከ1.4% በታች መሆኑ፣
• ከቴሌብር እና ከዋና ዋና የኢትዮጵያ ንግድ ባንኮች ጋር የተቀናጀ የሞባይል ክፍያ አገልግሎት መዘርጋቱ ይጠቀሳሉ።`
    },
    {
      id: "news-2",
      tagEn: "Partnership & Innovation",
      tagAm: "አጋርነት እና ፈጠራ",
      titleEn: "Ethio Microcredit Launches Concessional Clean-Tech Credit for Off-Grid Solar Irrigation",
      titleAm: "ኢትዮ ማይክሮክሬዲት ከመስመር ውጭ ለሆኑ የፀሐይ ኃይል መስኖ ፓምፖች የሚሆን ልዩ የብድር አገልግሎት ጀመረ",
      date: "January 24, 2026",
      dateAm: "ጥር 16፣ 2018 ዓ.ም",
      readTimeEn: "3 min read",
      readTimeAm: "የ3 ደቂቃ ንባብ",
      image: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=700&auto=format&fit=crop&q=80",
      summaryEn: "In partnership with renewable energy hardware providers, Ethio Microcredit introduces tailored asset financing for solar home systems and eco-pumps.",
      summaryAm: "ከተረጋገጡ የንፁህ ኢነርጂ አቅራቢዎች ጋር በመተባበር ለፀሐይ ብርሃን መብራቶችና ለመስኖ ፓምፖች የሚሆን አመቺ የብድር አቅርቦት ይፋ ተደረገ።",
      contentEn: `In response to climate adaptation needs among Ethiopian smallholders, Ethio Microcredit has officially launched its Green Energy & Clean Tech Credit facility.

Smallholder farmers in Oromia, Sidama, and Amhara regions can now acquire certified solar irrigation pumps with up to 30 months repayment and seasonal installment matching.`,
      contentAm: `የኢትዮጵያ አርሶ አደሮችን የአየር ንብረት ለውጥ መቋቋም አቅም ለማጠናከር ኢትዮ ማይክሮክሬዲት የንፁህ ኢነርጂ እና ቴክኖሎጂ ብድርን በይፋ ጀምሯል።

በኦሮሚያ፣ በሲዳማ እና በአማራ ክልሎች የሚገኙ አርሶ አደሮች በተመጣጣኝ ወለድ እስከ 30 ወራት በሚደርስ የመክፈያ ጊዜ የተረጋገጡ የፀሐይ ኃይል መስኖ ፓምፖችን ማግኘት ይችላሉ።`
    },
    {
      id: "news-3",
      tagEn: "Network Expansion",
      tagAm: "አገልግሎት ማስፋፊያ",
      titleEn: "New Service Center and Digital Loan Intake Desk Inaugurated in Bole Bulbula",
      titleAm: "በቦሌ ቡልቡላ አዲስ የዲጂታል ብድር መቀበያ እና የደንበኞች አገልግሎት ማዕከል ተመረቀ",
      date: "December 10, 2025",
      dateAm: "ታህሳስ 1፣ 2018 ዓ.ም",
      readTimeEn: "3 min read",
      readTimeAm: "የ3 ደቂቃ ንባብ",
      image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=700&auto=format&fit=crop&q=80",
      summaryEn: "Enhanced branch infrastructure at Refenti Building equips credit officers with tablet underwriting tools to process loans in under 48 hours.",
      summaryAm: "በሬፌንቲ ህንፃ የተከፈተው ዘመናዊ ማዕከል የብድር ባለሙያዎች በዲጂታል ታብሌት በመታገዝ ብድርን በ48 ሰዓታት ውስጥ እንዲያፀድቁ ያስችላቸዋል።",
      contentEn: `Ethio Microcredit has unveiled its modernized service center at Refenti Building 2nd Floor, Bole Bulbula, Addis Ababa.

The expanded headquarters features an integrated client advisory desk, instant digital loan intake processing, and direct investor briefing suites.`,
      contentAm: `ኢትዮ ማይክሮክሬዲት በአዲስ አበባ ቦሌ ቡልቡላ ሬፌንቲ ህንፃ 2ኛ ፎቅ ላይ ያለውን ዘመናዊ የደንበኞች አገልግሎት ማዕከል መርቆ ከፍቷል።

የተስፋፋው ዋና መስሪያ ቤት የተቀናጀ የብድር ምክር አገልግሎት፣ ፈጣን የዲጂታል ማመልከቻ መቀበያ እና የባለሀብቶች መረጃ ማዕከልን ያካትታል።`
    }
  ],

  branches: [
    {
      id: "br-hq",
      nameEn: "Head Office & Main Service Center",
      nameAm: "ዋና መ/ቤት እና ዋና አገልግሎት ማዕከል",
      cityEn: "Addis Ababa",
      cityAm: "አዲስ አበባ",
      addressEn: "Refenti Building 2nd Floor, Bole Bulbula",
      addressAm: "ሬፌንቲ ህንፃ 2ኛ ፎቅ፣ ቦሌ ቡልቡላ",
      phone: "+251 11 667 8920",
      email: "bole@ethiomicrocredit.com",
      hoursEn: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 12:30 PM",
      hoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 6፡30",
      isHQ: true
    },
    {
      id: "br-merkato",
      nameEn: "Merkato Commercial Branch",
      nameAm: "የመርካቶ የንግድ ቅርንጫፍ",
      cityEn: "Addis Ababa",
      cityAm: "አዲስ አበባ",
      addressEn: "Anwar Commercial Center 3rd Floor, Merkato",
      addressAm: "አንዋር የንግድ ማዕከል 3ኛ ፎቅ፣ መርካቶ",
      phone: "+251 11 278 4512",
      email: "merkato@ethiomicrocredit.com",
      hoursEn: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 1:00 PM",
      hoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 7፡00",
      isHQ: false
    },
    {
      id: "br-piassa",
      nameEn: "Piassa Business Center",
      nameAm: "የፒያሳ ንግድ ማዕከል ቅርንጫፍ",
      cityEn: "Addis Ababa",
      cityAm: "አዲስ አበባ",
      addressEn: "Churchill Avenue, Arada Sub-City",
      addressAm: "ቸርችል ጎዳና፣ አራዳ ክፍለ ከተማ",
      phone: "+251 11 155 3290",
      email: "piassa@ethiomicrocredit.com",
      hoursEn: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 12:30 PM",
      hoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 6፡30",
      isHQ: false
    },
    {
      id: "br-hawassa",
      nameEn: "Hawassa Regional Hub",
      nameAm: "የሐዋሳ ቀጣናዊ ማዕከል",
      cityEn: "Hawassa",
      cityAm: "ሐዋሳ",
      addressEn: "Haile Resort Boulevard, Near Commercial Bank Plaza",
      addressAm: "ሀይሌ ሪዞርት መንገድ፣ ከንግድ ባንክ ፕላዛ አጠገብ",
      phone: "+251 46 220 7819",
      email: "hawassa@ethiomicrocredit.com",
      hoursEn: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 12:30 PM",
      hoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 6፡30",
      isHQ: false
    },
    {
      id: "br-adama",
      nameEn: "Adama Agro-Industrial Branch",
      nameAm: "የአዳማ የግብርና እና ንግድ ቅርንጫፍ",
      cityEn: "Adama",
      cityAm: "አዳማ",
      addressEn: "Main Commercial Highway, Posta Bet Area",
      addressAm: "ዋናው የንግድ መንገድ፣ ፖስታ ቤት አካባቢ",
      phone: "+251 22 111 6340",
      email: "adama@ethiomicrocredit.com",
      hoursEn: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 12:30 PM",
      hoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 6፡30",
      isHQ: false
    },
    {
      id: "br-bahirdar",
      nameEn: "Bahir Dar Enterprise Center",
      nameAm: "የባህር ዳር የኢንተርፕራይዝ ማዕከል",
      cityEn: "Bahir Dar",
      cityAm: "ባህር ዳር",
      addressEn: "Kebele 04, Lake Shore Avenue",
      addressAm: "ቀበሌ 04፣ የጣና ሀይቅ ዳርቻ መንገድ",
      phone: "+251 58 226 9102",
      email: "bahirdar@ethiomicrocredit.com",
      hoursEn: "Mon - Fri: 8:00 AM - 5:00 PM | Sat: 8:30 AM - 12:30 PM",
      hoursAm: "ሰኞ - አርብ፡ 2፡00 - 11፡00 | ቅዳሜ፡ 2፡30 - 6፡30",
      isHQ: false
    }
  ],

  sampleApplications: [
    {
      refId: "EMC-2025-0841",
      applicantName: "Alemayehu Bekele Mengistu",
      phone: "+251 91 142 8831",
      email: "alemayehu.b@gmail.com",
      subcity: "Bole Sub-City (Kebele 03)",
      city: "Addis Ababa",
      productNameEn: "SME & Business Expansion Credit",
      productNameAm: "የአነስተኛ እና መካከለኛ ንግድ ማስፋፊያ ብድር",
      loanAmount: 350000,
      termMonths: 18,
      monthlyIncome: 85000,
      purpose: "Inventory expansion for wholesale grain store in Bole Bulbula",
      collateralType: "Commercial inventory & co-guarantor",
      status: "Under Review",
      submissionDate: "2025-02-28 14:22",
      assignedOfficer: "Selamawit Bekele"
    },
    {
      refId: "EMC-2025-0842",
      applicantName: "Hiwot Gebremedhin Teklu",
      phone: "+251 92 384 1092",
      email: "hiwot.g@outlook.com",
      subcity: "Kirkos Sub-City",
      city: "Addis Ababa",
      productNameEn: "Women Entrepreneurship Fund (WEF)",
      productNameAm: "የሴቶች የስራ ፈጠራ እና የንግድ ብድር",
      loanAmount: 180000,
      termMonths: 12,
      monthlyIncome: 45000,
      purpose: "Procurement of specialized sewing machines for garment workshop",
      collateralType: "Peer Solidarity Group Guarantee (Group #14)",
      status: "Approved",
      submissionDate: "2025-03-01 09:45",
      assignedOfficer: "Abigya Mesfin"
    },
    {
      refId: "EMC-2025-0843",
      applicantName: "Chala Tolosa Gudeta",
      phone: "+251 93 511 9024",
      email: "chala.tolosa@ethionet.et",
      subcity: "Adama Outskirts",
      city: "Adama",
      productNameEn: "Agricultural & Rural Microcredit",
      productNameAm: "የግብርና እና የገጠር አነስተኛ ብድር",
      loanAmount: 220000,
      termMonths: 12,
      monthlyIncome: 60000,
      purpose: "Purchasing fertilizer, hybrid seeds & fuel for tractor services",
      collateralType: "Landholding Certificate & Woreda Coop Guarantee",
      status: "Pending Inspection",
      submissionDate: "2025-03-02 11:15",
      assignedOfficer: "Dawit Hailu"
    },
    {
      refId: "EMC-2025-0844",
      applicantName: "Dr. Melaku Zewde Kassaye",
      phone: "+251 91 190 7714",
      email: "melaku.zewde@gmail.com",
      subcity: "Yeka Sub-City",
      city: "Addis Ababa",
      productNameEn: "Micro-Consumer & Salary Advance",
      productNameAm: "የአስቸኳይ እና የደመወዝ ቅድመ ብድር",
      loanAmount: 80000,
      termMonths: 6,
      monthlyIncome: 55000,
      purpose: "Medical equipment purchase for private clinic laboratory",
      collateralType: "Monthly Salary Payroll Deduction Undertaking",
      status: "Disbursed",
      submissionDate: "2025-03-03 16:05",
      assignedOfficer: "Selamawit Bekele"
    }
  ],

  sampleInquiries: [
    {
      ticketId: "TKT-482910",
      fullName: "Dawit Tilahun Bekele",
      phone: "+251 91 204 5518",
      email: "dawit.tilahun@ethionet.et",
      category: "New Loan Consultation",
      message: "Inquiring about collateral requirements and disbursement timeline for an ETB 650,000 SME working capital facility in Bole Bulbula.",
      status: "Open",
      staffNotes: "",
      handledBy: "",
      submissionDate: "2026-02-20 10:15"
    },
    {
      ticketId: "TKT-482874",
      fullName: "Marta Solomon Desta",
      phone: "+251 92 618 3340",
      email: "marta.solomon@gmail.com",
      category: "Investor Relations",
      message: "Requesting institutional share prospectus and FY 2024/25 audited financial statement briefing schedule.",
      status: "Resolved",
      staffNotes: "Sent investor relations briefing pack and FY 2024/25 summary via email.",
      handledBy: "Abigya Mesfin",
      submissionDate: "2026-02-17 14:40"
    }
  ]
};
