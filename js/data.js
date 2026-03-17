const PATIENTS = [
  {
    id: 1,
    name: "Margaret Robinson",
    initials: "MR",
    dob: "04/12/1958",
    avatar: "avatar-teal",
    insurance: "Medicare Part B + Medigap Plan F",
    provider: "Dr. James Chen, DPM",
    visitType: "Follow-up",
    date: "03/16/2026",
    copayCollectedAtCheckIn: false,
    priorBalance: 0,
    followUp: "4 weeks",
    charges: [
      { id: 1, item: "Office visit, established patient", category: "Copay", categoryTag: "tag-copay", code: "99213", billedTo: "Insurance", amount: 50.00, amountLabel: "Copay: $50.00", estimated: false, removable: false },
      { id: 2, item: "Wound debridement", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "11042", billedTo: "Insurance", amount: 34.00, amountLabel: "Est. coinsurance: $34.00", estimated: true, removable: false },
      { id: 3, item: "CAM Walker boot, prefab", category: "DME", categoryTag: "tag-dme", code: "L4361", billedTo: "Insurance", amount: 28.00, amountLabel: "Est. coinsurance: $28.00", estimated: true, removable: false },
      { id: 4, item: "Custom orthotic fitting", category: "DME (Auth req'd)", categoryTag: "tag-dme-auth", code: "L3000", billedTo: "Insurance", amount: 0, amountLabel: "$0 today (pending auth)", estimated: false, removable: false },
      { id: 5, item: "Laser nail treatment (cosmetic)", category: "Cash Pay", categoryTag: "tag-cashpay", code: "—", billedTo: "Patient", amount: 250.00, amountLabel: "$250.00", estimated: false, removable: false },
      { id: 6, item: "Wound care kit", category: "OTC", categoryTag: "tag-otc", code: "—", billedTo: "Patient", amount: 18.99, amountLabel: "$18.99", estimated: false, removable: true },
      { id: 7, item: "Diabetic socks (2 pair)", category: "OTC", categoryTag: "tag-otc", code: "—", billedTo: "Patient", amount: 24.00, amountLabel: "$24.00", estimated: false, removable: true }
    ],
    dmeToDispense: [
      { name: "CAM Walker Boot", code: "L4361", size: "Medium", lotNumber: "WB-2026-0342", inStock: true },
      { name: "Custom Orthotic (order placed)", code: "L3000", size: "Cast taken — pending lab", lotNumber: "—", inStock: false, pendingAuth: true }
    ],
    recommendations: [
      { name: "Wound Care Kit", price: 18.99, inCart: true },
      { name: "Diabetic Socks (2-pack)", price: 24.00, inCart: true },
      { name: "Foot Moisturizer Cream", price: 14.99, inCart: false }
    ]
  },
  {
    id: 2,
    name: "Robert Chen",
    initials: "RC",
    dob: "11/03/1972",
    avatar: "avatar-blue",
    insurance: "Blue Cross PPO",
    provider: "Dr. Lisa Park, DPM",
    visitType: "New Patient",
    date: "03/16/2026",
    copayCollectedAtCheckIn: true,
    priorBalance: 0,
    followUp: "2 weeks",
    charges: [
      { id: 1, item: "New patient visit, comprehensive", category: "Copay", categoryTag: "tag-copay", code: "99204", billedTo: "Insurance", amount: 60.00, amountLabel: "Copay: $60.00 (collected at check-in)", estimated: false, removable: false },
      { id: 2, item: "X-ray, foot, 3 views", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "73630", billedTo: "Insurance", amount: 18.00, amountLabel: "Est. coinsurance: $18.00", estimated: true, removable: false },
      { id: 3, item: "Ankle brace, prefab", category: "DME", categoryTag: "tag-dme", code: "L1906", billedTo: "Insurance", amount: 22.00, amountLabel: "Est. coinsurance: $22.00", estimated: true, removable: false }
    ],
    dmeToDispense: [
      { name: "Ankle Brace", code: "L1906", size: "Large", lotNumber: "AB-2026-0198", inStock: true }
    ],
    recommendations: [
      { name: "Cold Therapy Wrap", price: 22.99, inCart: false }
    ]
  },
  {
    id: 3,
    name: "Dorothy Williams",
    initials: "DW",
    dob: "07/22/1945",
    avatar: "avatar-purple",
    insurance: "Medicare Part B",
    provider: "Dr. James Chen, DPM",
    visitType: "Follow-up",
    date: "03/16/2026",
    copayCollectedAtCheckIn: false,
    priorBalance: 45.00,
    followUp: "6 weeks",
    charges: [
      { id: 1, item: "Office visit, established patient", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "99213", billedTo: "Insurance", amount: 22.00, amountLabel: "Est. coinsurance: $22.00", estimated: true, removable: false },
      { id: 2, item: "Nail debridement, 5 nails", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "11721", billedTo: "Insurance", amount: 14.00, amountLabel: "Est. coinsurance: $14.00", estimated: true, removable: false }
    ],
    dmeToDispense: [],
    recommendations: [
      { name: "Antifungal Nail Solution", price: 16.99, inCart: false },
      { name: "Diabetic Socks (2-pack)", price: 24.00, inCart: false }
    ]
  },
  {
    id: 4,
    name: "James Martinez",
    initials: "JM",
    dob: "01/15/1985",
    avatar: "avatar-orange",
    insurance: "Aetna HMO",
    provider: "Dr. Lisa Park, DPM",
    visitType: "Procedure",
    date: "03/16/2026",
    copayCollectedAtCheckIn: true,
    priorBalance: 0,
    followUp: "1 week",
    charges: [
      { id: 1, item: "Office visit, established patient", category: "Copay", categoryTag: "tag-copay", code: "99213", billedTo: "Insurance", amount: 45.00, amountLabel: "Copay: $45.00 (collected at check-in)", estimated: false, removable: false },
      { id: 2, item: "Ingrown nail removal", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "11750", billedTo: "Insurance", amount: 42.00, amountLabel: "Est. coinsurance: $42.00", estimated: true, removable: false },
      { id: 3, item: "Post-op shoe", category: "DME", categoryTag: "tag-dme", code: "L3260", billedTo: "Insurance", amount: 15.00, amountLabel: "Est. coinsurance: $15.00", estimated: true, removable: false }
    ],
    dmeToDispense: [
      { name: "Post-Op Shoe", code: "L3260", size: "Size 10", lotNumber: "PS-2026-0087", inStock: true }
    ],
    recommendations: [
      { name: "Wound Care Kit", price: 18.99, inCart: false },
      { name: "Antibiotic Ointment Tube", price: 8.99, inCart: false }
    ]
  },
  {
    id: 5,
    name: "Susan Park",
    initials: "SP",
    dob: "09/28/1990",
    avatar: "avatar-pink",
    insurance: "Self-Pay",
    provider: "Dr. James Chen, DPM",
    visitType: "Consultation",
    date: "03/16/2026",
    copayCollectedAtCheckIn: false,
    priorBalance: 0,
    followUp: null,
    charges: [
      { id: 1, item: "Office visit, self-pay", category: "Cash Pay", categoryTag: "tag-cashpay", code: "99213", billedTo: "Patient", amount: 125.00, amountLabel: "$125.00", estimated: false, removable: false },
      { id: 2, item: "Laser nail treatment, bilateral", category: "Cash Pay", categoryTag: "tag-cashpay", code: "—", billedTo: "Patient", amount: 450.00, amountLabel: "$450.00", estimated: false, removable: false }
    ],
    dmeToDispense: [],
    recommendations: [
      { name: "Antifungal Nail Solution", price: 16.99, inCart: false },
      { name: "Tea Tree Oil Foot Soak", price: 12.99, inCart: false }
    ]
  },
  {
    id: 6,
    name: "William Thompson",
    initials: "WT",
    dob: "03/04/1968",
    avatar: "avatar-green",
    insurance: "United Healthcare PPO",
    provider: "Dr. Lisa Park, DPM",
    visitType: "Follow-up",
    date: "03/16/2026",
    copayCollectedAtCheckIn: false,
    priorBalance: 120.00,
    followUp: "3 weeks",
    charges: [
      { id: 1, item: "Office visit, established patient", category: "Copay", categoryTag: "tag-copay", code: "99214", billedTo: "Insurance", amount: 55.00, amountLabel: "Copay: $55.00", estimated: false, removable: false },
      { id: 2, item: "Injection, corticosteroid", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "20610", billedTo: "Insurance", amount: 38.00, amountLabel: "Est. coinsurance: $38.00", estimated: true, removable: false },
      { id: 3, item: "Prefab orthotic inserts", category: "DME", categoryTag: "tag-dme", code: "L3040", billedTo: "Insurance", amount: 32.00, amountLabel: "Est. coinsurance: $32.00", estimated: true, removable: false }
    ],
    dmeToDispense: [
      { name: "Prefab Orthotic Inserts", code: "L3040", size: "Size 11", lotNumber: "OI-2026-0456", inStock: true }
    ],
    recommendations: [
      { name: "Heel Cushion Pads", price: 9.99, inCart: false }
    ]
  },
  {
    id: 7,
    name: "Patricia Davis",
    initials: "PD",
    dob: "12/19/1952",
    avatar: "avatar-red",
    insurance: "Medicare Part B + Supplemental",
    provider: "Dr. James Chen, DPM",
    visitType: "Wound Care",
    date: "03/16/2026",
    copayCollectedAtCheckIn: false,
    priorBalance: 0,
    followUp: "1 week",
    charges: [
      { id: 1, item: "Office visit, established patient", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "99214", billedTo: "Insurance", amount: 28.00, amountLabel: "Est. coinsurance: $28.00", estimated: true, removable: false },
      { id: 2, item: "Wound debridement, 10 sq cm", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "97597", billedTo: "Insurance", amount: 24.00, amountLabel: "Est. coinsurance: $24.00", estimated: true, removable: false },
      { id: 3, item: "Wound dressing application", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "97602", billedTo: "Insurance", amount: 16.00, amountLabel: "Est. coinsurance: $16.00", estimated: true, removable: false }
    ],
    dmeToDispense: [],
    recommendations: [
      { name: "Wound Care Kit", price: 18.99, inCart: false },
      { name: "Compression Socks", price: 28.00, inCart: false }
    ]
  },
  {
    id: 8,
    name: "Michael Johnson",
    initials: "MJ",
    dob: "06/30/1979",
    avatar: "avatar-indigo",
    insurance: "Cigna PPO",
    provider: "Dr. Lisa Park, DPM",
    visitType: "Follow-up",
    date: "03/16/2026",
    copayCollectedAtCheckIn: true,
    priorBalance: 0,
    followUp: "4 weeks",
    charges: [
      { id: 1, item: "Office visit, established patient", category: "Copay", categoryTag: "tag-copay", code: "99213", billedTo: "Insurance", amount: 40.00, amountLabel: "Copay: $40.00 (collected at check-in)", estimated: false, removable: false },
      { id: 2, item: "Strapping, ankle", category: "Coinsurance", categoryTag: "tag-coinsurance", code: "29540", billedTo: "Insurance", amount: 18.00, amountLabel: "Est. coinsurance: $18.00", estimated: true, removable: false }
    ],
    dmeToDispense: [],
    recommendations: []
  }
];

const RECENT_CHECKOUTS = [
  { patient: "Linda Foster", provider: "Dr. Chen", visitType: "Follow-up", totalCharged: "$285.00", collected: "$285.00", method: "Card", time: "2:45 PM" },
  { patient: "Thomas Brown", provider: "Dr. Park", visitType: "Procedure", totalCharged: "$512.43", collected: "$512.43", method: "Card + Cash", time: "2:12 PM" },
  { patient: "Nancy Lee", provider: "Dr. Chen", visitType: "New Patient", totalCharged: "$175.00", collected: "$175.00", method: "HSA", time: "1:30 PM" },
  { patient: "Gary Wilson", provider: "Dr. Park", visitType: "Follow-up", totalCharged: "$92.00", collected: "$92.00", method: "Cash", time: "12:45 PM" },
  { patient: "Barbara Hall", provider: "Dr. Chen", visitType: "Wound Care", totalCharged: "$340.00", collected: "$290.00", method: "Card", time: "11:50 AM" },
  { patient: "Richard Moore", provider: "Dr. Park", visitType: "Follow-up", totalCharged: "$156.00", collected: "$156.00", method: "Check", time: "11:15 AM" }
];

const OTC_PRODUCTS = [
  { id: 101, name: "Wound Care Kit", price: 18.99, taxable: true, stock: 24 },
  { id: 102, name: "Diabetic Socks (2-pack)", price: 24.00, taxable: false, stock: 36 },
  { id: 103, name: "Foot Moisturizer Cream", price: 14.99, taxable: true, stock: 18 },
  { id: 104, name: "Antifungal Nail Solution", price: 16.99, taxable: true, stock: 12 },
  { id: 105, name: "Tea Tree Oil Foot Soak", price: 12.99, taxable: true, stock: 8 },
  { id: 106, name: "Heel Cushion Pads", price: 9.99, taxable: true, stock: 30 },
  { id: 107, name: "Callus Remover Kit", price: 11.99, taxable: true, stock: 15 },
  { id: 108, name: "Compression Socks", price: 28.00, taxable: false, stock: 20 },
  { id: 109, name: "Antibiotic Ointment Tube", price: 8.99, taxable: true, stock: 42 },
  { id: 110, name: "Cold Therapy Wrap", price: 22.99, taxable: true, stock: 10 },
  { id: 111, name: "Toe Separators (set)", price: 6.99, taxable: true, stock: 25 },
  { id: 112, name: "Nail Care Kit", price: 19.99, taxable: true, stock: 14 }
];

const DME_INVENTORY = [
  { id: 201, name: "CAM Walker Boot", hcpcs: "L4361", category: "boot", sizes: "S, M, L, XL", stock: 14, reorderAt: 5, insurancePrice: 240.00, retailPrice: 185.00, status: "ok" },
  { id: 202, name: "Short CAM Walker", hcpcs: "L4360", category: "boot", sizes: "S, M, L, XL", stock: 8, reorderAt: 4, insurancePrice: 210.00, retailPrice: 165.00, status: "ok" },
  { id: 203, name: "Prefab Orthotic Inserts", hcpcs: "L3040", category: "orthotic", sizes: "6-8, 8-10, 10-12, 12-14", stock: 22, reorderAt: 8, insurancePrice: 90.00, retailPrice: 65.00, status: "ok" },
  { id: 204, name: "Custom Orthotic (cast)", hcpcs: "L3000", category: "orthotic", sizes: "Custom molded", stock: 0, reorderAt: 0, insurancePrice: 450.00, retailPrice: 350.00, status: "ok" },
  { id: 205, name: "Ankle Brace, Lace-Up", hcpcs: "L1906", category: "brace", sizes: "S, M, L, XL", stock: 10, reorderAt: 4, insurancePrice: 120.00, retailPrice: 85.00, status: "ok" },
  { id: 206, name: "Ankle Brace, Rigid", hcpcs: "L1940", category: "brace", sizes: "S, M, L", stock: 3, reorderAt: 4, insurancePrice: 180.00, retailPrice: 140.00, status: "low" },
  { id: 207, name: "Post-Op Shoe", hcpcs: "L3260", category: "shoe", sizes: "S, M, L, XL", stock: 12, reorderAt: 5, insurancePrice: 90.00, retailPrice: 65.00, status: "ok" },
  { id: 208, name: "Night Splint", hcpcs: "L4396", category: "brace", sizes: "S/M, L/XL", stock: 6, reorderAt: 3, insurancePrice: 140.00, retailPrice: 95.00, status: "ok" },
  { id: 209, name: "Compression Stockings, Knee", hcpcs: "A6531", category: "compression", sizes: "S, M, L, XL", stock: 2, reorderAt: 6, insurancePrice: 45.00, retailPrice: 38.00, status: "low" },
  { id: 210, name: "Compression Stockings, Thigh", hcpcs: "A6533", category: "compression", sizes: "S, M, L", stock: 4, reorderAt: 4, insurancePrice: 55.00, retailPrice: 45.00, status: "low" },
  { id: 211, name: "Heel Lift, Prefab", hcpcs: "L3300", category: "orthotic", sizes: "S, M, L", stock: 18, reorderAt: 6, insurancePrice: 40.00, retailPrice: 28.00, status: "ok" },
  { id: 212, name: "Toe Crest Pad", hcpcs: "L3463", category: "orthotic", sizes: "S, M, L", stock: 20, reorderAt: 8, insurancePrice: 25.00, retailPrice: 18.00, status: "ok" }
];

const TAX_RATE = 0.08;
