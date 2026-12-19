export type Lang = "ar" | "en";
export type InsuranceType = "comprehensive" | "third_party";
export type VehicleType = "Sedan" | "SUV" | "Coupe";
export type EngineCylinders = 4 | 6 | 8;
export type DriverAge = "25+" | "under_25";
export type LicenseYears = "3+" | "less_3";
export type CarValueRange = "upto_60k" | "60k_100k" | "over_100k";

export interface QuoteFormData {
  insuranceType: InsuranceType | "";
  vehicleType: VehicleType | "";
  engineCylinders: EngineCylinders | null;
  carValue: string;
  carValueRange: CarValueRange | "";
  driverAge: DriverAge | "";
  licenseYears: LicenseYears | "";
  brand: string;
  model: string;
  modelYear: string;
}

export const INITIAL_FORM: QuoteFormData = {
  insuranceType: "",
  vehicleType: "",
  engineCylinders: null,
  carValue: "",
  carValueRange: "",
  driverAge: "",
  licenseYears: "",
  brand: "",
  model: "",
  modelYear: "",
};

export const CAR_BRANDS: Record<string, string[]> = {
  Toyota: ["Camry", "Corolla", "Land Cruiser", "Prado", "Hilux", "Fortuner", "Yaris"],
  Nissan: ["Patrol", "Sunny", "Altima", "X-Trail", "Pathfinder", "Patrol Safari"],
  Lexus: ["ES", "LS", "RX", "LX", "GX", "IS"],
  "Mercedes-Benz": ["S-Class", "E-Class", "C-Class", "G-Class", "GLE", "GLC", "A-Class"],
  BMW: ["7 Series", "5 Series", "3 Series", "X5", "X7", "M5", "X3"],
  Audi: ["A6", "A8", "Q7", "Q8", "RS6", "e-tron", "A4"],
  Hyundai: ["Sonata", "Elantra", "Tucson", "Santa Fe", "Accent", "Palisade"],
  Kia: ["Sportage", "Sorento", "K5", "Picanto", "Telluride", "Cerato"],
  BYD: ["Han", "Tang", "Atto 3", "Seal", "Dolphin", "Song"],
  Jetour: ["Dashing", "X70", "X90", "T2", "T5"],
  Mitsubishi: ["Pajero", "Lancer", "Outlander", "ASX", "L200"],
  Honda: ["Accord", "Civic", "CR-V", "Pilot"],
  "Range Rover": ["Vogue", "Sport", "Evoque", "Velar", "Defender"],
  Porsche: ["911", "Cayenne", "Macan", "Panamera", "Taycan"],
};

export const YEARS: string[] = (() => {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let y = currentYear + 1; y >= currentYear - 25; y--) {
    years.push(String(y));
  }
  return years;
})();

export const CONTACT = {
  phone: "0568051409",
  phoneIntl: "+971568051409",
  whatsapp: "971568051409",
  email: "raoofbanna0@gmail.com",
};

/* ---------- Pricing (AED per year) ---------- */

// Third Party: age 25+ AND license 3+ years (base rates)
const PRICING_TP_BASE: Record<VehicleType, Record<EngineCylinders, number>> = {
  Sedan: { 4: 650, 6: 730, 8: 810 },
  SUV: { 4: 850, 6: 900, 8: 940 },
  Coupe: { 4: 800, 6: 900, 8: 1000 },
};

// Third Party: driver under 25 OR license less than 3 years (surcharge rates)
const PRICING_TP_SURCHARGE: Record<VehicleType, Record<EngineCylinders, number>> = {
  Sedan: { 4: 1250, 6: 1350, 8: 1500 },
  SUV: { 4: 1550, 6: 1850, 8: 1950 },
  Coupe: { 4: 1150, 6: 1350, 8: 1500 },
};

// Comprehensive: fixed prices by vehicle type + value range
// null = no fixed price, needs WhatsApp contact
const PRICING_COMP: Record<VehicleType, Partial<Record<CarValueRange, number | null>>> = {
  Sedan: { upto_60k: 1350, "60k_100k": 1400, over_100k: null },
  SUV: { upto_60k: 1750, "60k_100k": null, over_100k: null },
  Coupe: { upto_60k: null, "60k_100k": null, over_100k: null },
};

export interface PriceResult {
  amount: number;
  isComprehensive: boolean;
  needsContact: boolean;
}

export function calculatePremium(form: QuoteFormData): PriceResult | null {
  if (!form.vehicleType || !form.engineCylinders) return null;
  if (!form.driverAge || !form.licenseYears) return null;

  if (form.insuranceType === "third_party") {
    const isBase = form.driverAge === "25+" && form.licenseYears === "3+";
    const table = isBase ? PRICING_TP_BASE : PRICING_TP_SURCHARGE;
    const amount = table[form.vehicleType][form.engineCylinders];
    if (!amount) return null;
    return { amount, isComprehensive: false, needsContact: false };
  }

  if (form.insuranceType === "comprehensive") {
    if (!form.carValueRange) return null;
    const price = PRICING_COMP[form.vehicleType][form.carValueRange];
    if (price === null || price === undefined) {
      return { amount: 0, isComprehensive: true, needsContact: true };
    }
    return { amount: price, isComprehensive: true, needsContact: false };
  }

  return null;
}

export const fmtAed = (n: number, lang: Lang) => {
  if (lang === "ar") {
    return n.toLocaleString("ar-EG", { maximumFractionDigits: 0 }) + " د.إ";
  }
  return "AED " + n.toLocaleString("en-AE", { maximumFractionDigits: 0 });
};

/* ---------- Translations ---------- */
export const T: Record<Lang, Record<string, string>> = {
  ar: {
    brandName: "حيّاك",
    brandTagline: "لخدمات تسجيل المركبات",
    heroTitle: "احصل على عرض سعر تأمين خلال دقائق",
    heroSubtitle: "عروض من جميع شركات التأمين بأسعار تنافسية",
    langToggle: "English",
    formTitle: "طلب عرض سعر",
    insuranceType: "نوع التأمين",
    comprehensive: "شامل",
    thirdParty: "ضد الغير",
    vehicleType: "نوع السيارة",
    engineCylinders: "عدد السلندرات",
    carValue: "قيمة السيارة (للشامل فقط)",
    carValuePlaceholder: "مثال: 120000",
    carValueRange: "قيمة السيارة",
    upto60k: "حتى 60,000 درهم",
    "60kTo100k": "60,001 - 100,000 درهم",
    over100k: "أكثر من 100,000 درهم",
    driverAge: "العمر",
    age25Plus: "25 سنة فما فوق",
    ageUnder25: "أقل من 25 سنة",
    licenseYears: "مدة الرخصة",
    lic3Plus: "3 سنوات أو أكثر",
    licLess3: "أقل من 3 سنوات",
    brand: "الماركة",
    selectBrand: "اختر الماركة",
    model: "الموديل",
    selectModel: "اختر الموديل",
    chooseBrandFirst: "اختر الماركة أولاً",
    modelYear: "سنة الصنع",
    selectYear: "اختر السنة",
    getPrice: "احصل على السعر",
    yourPrice: "سعرك التقديري",
    perYear: "/ سنوياً",
    contactForPrice: "يرجى التواصل معنا عبر واتساب للحصول على أفضل عرض",
    whatsappUs: "تواصل عبر واتساب",
    enterVehicleValue: "أدخل قيمة السيارة لحساب السعر",
    selectAllFields: "يرجى تعبئة جميع الحقول المطلوبة",
    cylinders: "سلندر",
    /* Document upload page */
    docsTitle: "رفع المستندات",
    docsSubtitle: "لإتمام طلبك، يرجى رفع المستندات التالية",
    drivingLicense: "رخصة القيادة",
    emiratesId: "الهوية الإماراتية",
    carOwnership: "ملكية السيارة",
    uploadFile: "اضغط لرفع الملف",
    fileUploaded: "تم رفع الملف",
    changeFile: "تغيير",
    fullName: "الاسم الكامل",
    fullNamePlaceholder: "الاسم الكامل",
    phoneNumber: "رقم الهاتف",
    phonePlaceholder: "05X XXX XXXX",
    email: "البريد الإلكتروني",
    emailPlaceholder: "your@email.com",
    submitRequest: "إرسال الطلب",
    submitting: "جاري الإرسال...",
    submitSuccess: "تم إرسال طلبك بنجاح! سنتواصل معك قريبًا.",
    submitError: "حدث خطأ. يرجى المحاولة مرة أخرى أو التواصل عبر واتساب.",
    backToForm: "العودة للنموذج",
    requiredDocs: "المستندات المطلوبة (3)",
    contactInfo: "بيانات التواصل",
    newQuote: "طلب جديد",
    /* About section */
    aboutTitle: "من نحن",
    aboutText: "حيّاك لخدمات تسجيل المركبات هو وسيط تأمين معتمد في الإمارات، نوفر عروضًا من جميع شركات التأمين بأسعار تنافسية، ونساعد العميل في اختيار أفضل تغطية وأسرع خدمات تسجيل المركبات.",
    /* Bottom bar */
    callNow: "اتصال",
    whatsappBottom: "واتساب",
    getQuoteBottom: "احصل على السعر",
    /* Footer */
    rightsReserved: "جميع الحقوق محفوظة",
    fileTooBig: "حجم الملف كبير جدًا (الحد الأقصى 5 ميجابايت)",
    /* Admin dashboard */
    adminTitle: "لوحة تحكم المشرف",
    adminSubtitle: "إدارة فيديو الخلفية",
    adminPassword: "كلمة المرور",
    adminSignIn: "تسجيل الدخول",
    adminSignInFailed: "بيانات الدخول غير صحيحة، أو هذا الحساب ليس مشرفًا.",
    adminSignOut: "خروج",
    adminCurrentVideo: "الفيديو الحالي",
    adminNoVideo: "لا يوجد فيديو مرفوع — يتم عرض الفيديو الافتراضي",
    adminUploadNew: "رفع فيديو جديد",
    adminChooseFile: "اختر ملف فيديو",
    adminUploadHint: "MP4 أو WebM — بحد أقصى 200 ميجابايت",
    adminUploadOk: "تم رفع الفيديو وتنشيطه بنجاح!",
    adminUploadFailed: "فشل الرفع. حاول مرة أخرى.",
    adminLoadFailed: "تعذر تحميل الإعدادات. أعد المحاولة.",
    adminActionFailed: "تعذر تنفيذ العملية. حاول مرة أخرى.",
    adminActivateOk: "تم تنشيط الفيديو!",
    adminFiles: "الملفات المرفوعة",
    adminNoFiles: "لا توجد ملفات مرفوعة بعد",
    adminActivate: "تنشيط",
    adminActive: "النشط",
    adminDelete: "حذف",
  },
  en: {
    brandName: "HAYYAK",
    brandTagline: "VEHICLE REGISTRATION SERVICES",
    heroTitle: "Get an insurance quote in minutes",
    heroSubtitle: "Competitive offers from all insurance companies",
    langToggle: "العربية",
    formTitle: "Request a Quote",
    insuranceType: "Insurance Type",
    comprehensive: "Comprehensive",
    thirdParty: "Third Party",
    vehicleType: "Vehicle Type",
    engineCylinders: "Number of Cylinders",
    carValue: "Car Value (comprehensive only)",
    carValuePlaceholder: "e.g. 120,000",
    carValueRange: "Vehicle Value",
    upto60k: "Up to AED 60,000",
    "60kTo100k": "AED 60,001 – 100,000",
    over100k: "More than AED 100,000",
    driverAge: "Driver Age",
    age25Plus: "25 years and above",
    ageUnder25: "Under 25 years",
    licenseYears: "License Duration",
    lic3Plus: "3 years or more",
    licLess3: "Less than 3 years",
    brand: "Brand",
    selectBrand: "Select brand",
    model: "Model",
    selectModel: "Select model",
    chooseBrandFirst: "Select brand first",
    modelYear: "Year",
    selectYear: "Select year",
    getPrice: "Get Price",
    yourPrice: "Your Estimated Price",
    perYear: "/ year",
    contactForPrice: "Please contact us via WhatsApp for the best offer",
    whatsappUs: "Contact via WhatsApp",
    enterVehicleValue: "Enter car value to calculate price",
    selectAllFields: "Please fill in all required fields",
    cylinders: "cyl",
    docsTitle: "Upload Documents",
    docsSubtitle: "To complete your request, please upload the following documents",
    drivingLicense: "Driving License",
    emiratesId: "Emirates ID",
    carOwnership: "Car Ownership",
    uploadFile: "Click to upload",
    fileUploaded: "File uploaded",
    changeFile: "Change",
    fullName: "Full Name",
    fullNamePlaceholder: "Full name",
    phoneNumber: "Phone Number",
    phonePlaceholder: "05X XXX XXXX",
    email: "Email",
    emailPlaceholder: "your@email.com",
    submitRequest: "Submit Request",
    submitting: "Submitting...",
    submitSuccess: "Your request has been submitted successfully! We will contact you soon.",
    submitError: "An error occurred. Please try again or contact us via WhatsApp.",
    backToForm: "Back to form",
    requiredDocs: "Required Documents (3)",
    contactInfo: "Contact Information",
    newQuote: "New Quote",
    aboutTitle: "About Us",
    aboutText: "HAYYAK VEHICLE REGISTRATION SERVICES is a licensed insurance broker in the UAE, providing offers from all insurance companies at competitive prices, and helping customers choose the best coverage and fastest vehicle registration services.",
    callNow: "Call",
    whatsappBottom: "WhatsApp",
    getQuoteBottom: "Get Quote",
    rightsReserved: "All rights reserved",
    fileTooBig: "File is too large (max 5MB)",
    /* Admin dashboard */
    adminTitle: "Admin Dashboard",
    adminSubtitle: "Manage the background video",
    adminPassword: "Password",
    adminSignIn: "Sign In",
    adminSignInFailed: "Incorrect credentials, or this account is not an administrator.",
    adminSignOut: "Sign Out",
    adminCurrentVideo: "Current video",
    adminNoVideo: "No video uploaded yet — the built-in default is showing",
    adminUploadNew: "Upload a new video",
    adminChooseFile: "Choose video file",
    adminUploadHint: "MP4 or WebM — up to 200MB",
    adminUploadOk: "Video uploaded and activated successfully!",
    adminUploadFailed: "Upload failed. Please try again.",
    adminLoadFailed: "Could not load settings. Please retry.",
    adminActionFailed: "Action failed. Please try again.",
    adminActivateOk: "Video activated!",
    adminFiles: "Uploaded files",
    adminNoFiles: "No files uploaded yet",
    adminActivate: "Activate",
    adminActive: "Active",
    adminDelete: "Delete",
  },
};
