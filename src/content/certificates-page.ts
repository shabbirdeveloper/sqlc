import type { Locale } from "@/i18n/config";

export type CertificatesCopy = {
  eyebrow: string;
  title: string;
  description: string;
  viewSample: string;
  verifyAction: string;
  typesTitle: string;
  types: { title: string; description: string }[];
  includesTitle: string;
  includes: { title: string; description: string }[];
  stepsTitle: string;
  steps: { title: string; description: string }[];
  verifyTitle: string;
  verifyDescription: string;
  verifyLabel: string;
  verifyPlaceholder: string;
  verifyButton: string;
  samplePrint: string;
  sampleBack: string;
  sampleNote: string;
  result: {
    validTitle: string;
    sampleTitle: string;
    sampleDescription: string;
    notFoundTitle: string;
    notFoundDescription: string;
    invalidTitle: string;
    invalidDescription: string;
    recipient: string;
    course: string;
    issued: string;
    certificateId: string;
    tryAgain: string;
    revokedTitle: string;
    revokedDescription: string;
    revokedOn: string;
    unavailableTitle: string;
    unavailableDescription: string;
  };
};

export const certificatesCopy: Record<Locale, CertificatesCopy> = {
  en: {
    eyebrow: "Student achievements",
    title: "Certificates that honour every milestone",
    description:
      "When a student completes a course, the academy issues a digital certificate they can download as a PDF, print and share. Outstanding effort is recognised with an achievement award.",
    viewSample: "View sample certificate",
    verifyAction: "Verify a certificate",
    typesTitle: "Two ways we celebrate learning",
    types: [
      {
        title: "Certificate of Completion",
        description: "Issued when a student completes a course, recording the course name and the date it was awarded.",
      },
      {
        title: "Certificate of Achievement",
        description: "An award for outstanding effort, such as excellence in Tajweed or a memorisation milestone.",
      },
    ],
    includesTitle: "What every certificate includes",
    includes: [
      { title: "Academy logo", description: "The official Shia Quran Learning Center mark." },
      { title: "Official seal", description: "The academy's gold seal on every certificate." },
      { title: "Authorised signature", description: "Signed by an authorised academy signatory." },
      { title: "Unique certificate ID", description: "A one-of-a-kind ID such as SQLC-2026-7K3QX9P2." },
      { title: "QR verification", description: "Scan the code to confirm the certificate is genuine." },
      { title: "Digital PDF", description: "A print-ready A4 PDF to download, print or share." },
    ],
    stepsTitle: "How students receive their certificate",
    steps: [
      { title: "Complete the course", description: "The student finishes the course with their teacher." },
      { title: "The academy issues it", description: "Our admin team prepares and issues the certificate." },
      { title: "Download and share", description: "The family receives a PDF to keep, print and share." },
    ],
    verifyTitle: "Verify a certificate",
    verifyDescription: "Enter the certificate ID printed under the QR code, or simply scan the code with a phone camera.",
    verifyLabel: "Certificate ID",
    verifyPlaceholder: "SQLC-2026-XXXXXXXX",
    verifyButton: "Verify",
    samplePrint: "Download PDF",
    sampleBack: "Back to certificates",
    sampleNote: "This is a sample. Choose “Save as PDF” in the print window to keep a copy.",
    result: {
      validTitle: "Certificate verified",
      sampleTitle: "Sample certificate",
      sampleDescription: "This ID belongs to the design sample. It was not issued to a student.",
      notFoundTitle: "Certificate not found",
      notFoundDescription: "We could not find a certificate with this ID. Check the ID and try again, or contact the academy.",
      invalidTitle: "This is not a valid certificate ID",
      invalidDescription: "Certificate IDs look like SQLC-2026-7K3QX9P2. Check the ID and try again.",
      recipient: "Awarded to",
      course: "Course",
      issued: "Issued on",
      certificateId: "Certificate ID",
      tryAgain: "Verify another certificate",
      revokedTitle: "Certificate revoked",
      revokedDescription: "The academy has revoked this certificate. It is no longer valid. Contact the academy if you have questions.",
      revokedOn: "Revoked on",
      unavailableTitle: "Verification is temporarily unavailable",
      unavailableDescription: "We could not check this certificate right now. Please try again in a few minutes.",
    },
  },
  ur: {
    eyebrow: "طلبہ کی کامیابیاں",
    title: "ہر سنگِ میل کو سراہنے والی اسناد",
    description:
      "جب طالب علم کورس مکمل کرتا ہے تو اکیڈمی ڈیجیٹل سند جاری کرتی ہے جسے PDF کی صورت میں ڈاؤن لوڈ، پرنٹ اور شیئر کیا جا سکتا ہے۔ نمایاں محنت پر کامیابی کا اعزاز دیا جاتا ہے۔",
    viewSample: "نمونہ سند دیکھیں",
    verifyAction: "سند کی تصدیق کریں",
    typesTitle: "تعلیم کو سراہنے کے دو انداز",
    types: [
      { title: "تکمیلِ کورس کی سند", description: "کورس مکمل ہونے پر جاری ہوتی ہے، جس میں کورس کا نام اور اجرا کی تاریخ درج ہوتی ہے۔" },
      { title: "کامیابی کی سند", description: "نمایاں محنت پر اعزاز، جیسے تجوید میں مہارت یا حفظ کا کوئی سنگِ میل۔" },
    ],
    includesTitle: "ہر سند میں شامل",
    includes: [
      { title: "اکیڈمی کا لوگو", description: "Shia Quran Learning Center کا سرکاری نشان۔" },
      { title: "سرکاری مہر", description: "ہر سند پر اکیڈمی کی سنہری مہر۔" },
      { title: "مجاز دستخط", description: "اکیڈمی کے مجاز نمائندے کے دستخط۔" },
      { title: "منفرد سند نمبر", description: "ہر سند کا الگ نمبر، جیسے SQLC-2026-7K3QX9P2۔" },
      { title: "QR تصدیق", description: "کوڈ اسکین کر کے سند کے اصل ہونے کی تصدیق کریں۔" },
      { title: "ڈیجیٹل PDF", description: "پرنٹ کے لیے تیار A4 PDF جسے محفوظ، پرنٹ یا شیئر کیا جا سکے۔" },
    ],
    stepsTitle: "طلبہ کو سند کیسے ملتی ہے",
    steps: [
      { title: "کورس مکمل کریں", description: "طالب علم اپنے استاد کے ساتھ کورس مکمل کرتا ہے۔" },
      { title: "اکیڈمی سند جاری کرتی ہے", description: "ہماری انتظامیہ سند تیار کر کے جاری کرتی ہے۔" },
      { title: "ڈاؤن لوڈ اور شیئر کریں", description: "خاندان کو محفوظ رکھنے، پرنٹ اور شیئر کرنے کے لیے PDF ملتی ہے۔" },
    ],
    verifyTitle: "سند کی تصدیق کریں",
    verifyDescription: "QR کوڈ کے نیچے درج سند نمبر لکھیں، یا فون کے کیمرے سے کوڈ اسکین کریں۔",
    verifyLabel: "سند نمبر",
    verifyPlaceholder: "SQLC-2026-XXXXXXXX",
    verifyButton: "تصدیق کریں",
    samplePrint: "PDF ڈاؤن لوڈ کریں",
    sampleBack: "اسناد کے صفحے پر واپس",
    sampleNote: "یہ نمونہ ہے۔ کاپی محفوظ کرنے کے لیے پرنٹ ونڈو میں “Save as PDF” منتخب کریں۔",
    result: {
      validTitle: "سند کی تصدیق ہو گئی",
      sampleTitle: "نمونہ سند",
      sampleDescription: "یہ نمبر ڈیزائن کے نمونے کا ہے، کسی طالب علم کو جاری نہیں ہوا۔",
      notFoundTitle: "سند نہیں ملی",
      notFoundDescription: "اس نمبر کی کوئی سند نہیں ملی۔ نمبر دوبارہ دیکھیں یا اکیڈمی سے رابطہ کریں۔",
      invalidTitle: "یہ درست سند نمبر نہیں",
      invalidDescription: "سند نمبر اس طرح ہوتا ہے: SQLC-2026-7K3QX9P2۔ نمبر دوبارہ دیکھیں۔",
      recipient: "عطا کردہ",
      course: "کورس",
      issued: "تاریخِ اجرا",
      certificateId: "سند نمبر",
      tryAgain: "کسی اور سند کی تصدیق کریں",
      revokedTitle: "سند منسوخ کر دی گئی",
      revokedDescription: "اکیڈمی نے یہ سند منسوخ کر دی ہے، اب یہ معتبر نہیں۔ سوال ہو تو اکیڈمی سے رابطہ کریں۔",
      revokedOn: "تاریخِ منسوخی",
      unavailableTitle: "تصدیق عارضی طور پر دستیاب نہیں",
      unavailableDescription: "اس وقت سند کی جانچ نہیں ہو سکی۔ چند منٹ بعد دوبارہ کوشش کریں۔",
    },
  },
  ar: {
    eyebrow: "إنجازات الطلاب",
    title: "شهادات تحتفي بكل إنجاز",
    description:
      "عندما يُتمّ الطالب دورة، تصدر الأكاديمية شهادة رقمية يمكن تنزيلها بصيغة PDF وطباعتها ومشاركتها، ويُكرَّم الجهد المتميز بجائزة إنجاز.",
    viewSample: "عرض نموذج الشهادة",
    verifyAction: "التحقق من شهادة",
    typesTitle: "طريقتان للاحتفاء بالتعلّم",
    types: [
      { title: "شهادة إتمام", description: "تصدر عند إتمام الدورة، وتتضمن اسم الدورة وتاريخ منحها." },
      { title: "شهادة إنجاز", description: "جائزة للجهد المتميز، مثل التفوق في التجويد أو بلوغ مرحلة في الحفظ." },
    ],
    includesTitle: "ما تتضمنه كل شهادة",
    includes: [
      { title: "شعار الأكاديمية", description: "الشعار الرسمي لـ Shia Quran Learning Center." },
      { title: "الختم الرسمي", description: "ختم الأكاديمية الذهبي على كل شهادة." },
      { title: "توقيع معتمد", description: "موقّعة من ممثل معتمد للأكاديمية." },
      { title: "رقم شهادة فريد", description: "رقم لا يتكرر مثل SQLC-2026-7K3QX9P2." },
      { title: "التحقق عبر QR", description: "امسح الرمز للتأكد من صحة الشهادة." },
      { title: "ملف PDF رقمي", description: "ملف A4 جاهز للطباعة والحفظ والمشاركة." },
    ],
    stepsTitle: "كيف يحصل الطلاب على شهاداتهم",
    steps: [
      { title: "إتمام الدورة", description: "يُنهي الطالب الدورة مع معلمه." },
      { title: "إصدار الأكاديمية", description: "يُعدّ فريق الإدارة الشهادة ويصدرها." },
      { title: "التنزيل والمشاركة", description: "تتسلم الأسرة ملف PDF للحفظ والطباعة والمشاركة." },
    ],
    verifyTitle: "التحقق من شهادة",
    verifyDescription: "أدخل رقم الشهادة المطبوع أسفل رمز QR، أو امسح الرمز بكاميرا الهاتف.",
    verifyLabel: "رقم الشهادة",
    verifyPlaceholder: "SQLC-2026-XXXXXXXX",
    verifyButton: "تحقق",
    samplePrint: "تنزيل PDF",
    sampleBack: "العودة إلى الشهادات",
    sampleNote: "هذا نموذج. اختر “Save as PDF” في نافذة الطباعة لحفظ نسخة.",
    result: {
      validTitle: "تم التحقق من الشهادة",
      sampleTitle: "نموذج شهادة",
      sampleDescription: "هذا الرقم خاص بنموذج التصميم، ولم يُمنح لأي طالب.",
      notFoundTitle: "لم يتم العثور على الشهادة",
      notFoundDescription: "لم نجد شهادة بهذا الرقم. تحقق من الرقم وحاول مجددًا أو تواصل مع الأكاديمية.",
      invalidTitle: "هذا ليس رقم شهادة صالحًا",
      invalidDescription: "تبدو أرقام الشهادات هكذا: SQLC-2026-7K3QX9P2. تحقق من الرقم وحاول مجددًا.",
      recipient: "مُنحت إلى",
      course: "الدورة",
      issued: "تاريخ الإصدار",
      certificateId: "رقم الشهادة",
      tryAgain: "التحقق من شهادة أخرى",
      revokedTitle: "الشهادة ملغاة",
      revokedDescription: "ألغت الأكاديمية هذه الشهادة ولم تعد صالحة. تواصل مع الأكاديمية إن كانت لديك أسئلة.",
      revokedOn: "تاريخ الإلغاء",
      unavailableTitle: "التحقق غير متاح مؤقتًا",
      unavailableDescription: "تعذر التحقق من الشهادة الآن. حاول مرة أخرى بعد دقائق.",
    },
  },
  fa: {
    eyebrow: "دستاوردهای دانش‌آموزان",
    title: "گواهی‌هایی برای ارج نهادن به هر دستاورد",
    description:
      "وقتی دانش‌آموز دوره‌ای را به پایان می‌رساند، آکادمی گواهی دیجیتال صادر می‌کند که می‌توان آن را به صورت PDF دریافت، چاپ و به اشتراک گذاشت. تلاش برجسته با جایزه دستاورد قدردانی می‌شود.",
    viewSample: "مشاهده نمونه گواهی",
    verifyAction: "استعلام گواهی",
    typesTitle: "دو شیوه برای قدردانی از یادگیری",
    types: [
      { title: "گواهی پایان دوره", description: "پس از پایان دوره صادر می‌شود و نام دوره و تاریخ صدور را ثبت می‌کند." },
      { title: "گواهی دستاورد", description: "جایزه‌ای برای تلاش برجسته، مانند مهارت در تجوید یا رسیدن به مرحله‌ای از حفظ." },
    ],
    includesTitle: "آنچه هر گواهی دارد",
    includes: [
      { title: "نشان آکادمی", description: "نشان رسمی Shia Quran Learning Center." },
      { title: "مهر رسمی", description: "مهر طلایی آکادمی روی هر گواهی." },
      { title: "امضای مجاز", description: "امضا شده توسط نماینده مجاز آکادمی." },
      { title: "شناسه یکتای گواهی", description: "شناسه‌ای منحصربه‌فرد مانند SQLC-2026-7K3QX9P2." },
      { title: "استعلام با QR", description: "کد را اسکن کنید تا اصالت گواهی تأیید شود." },
      { title: "PDF دیجیتال", description: "فایل A4 آماده چاپ برای ذخیره، چاپ یا اشتراک‌گذاری." },
    ],
    stepsTitle: "دانش‌آموزان چگونه گواهی می‌گیرند",
    steps: [
      { title: "پایان دوره", description: "دانش‌آموز دوره را همراه استاد خود به پایان می‌رساند." },
      { title: "صدور توسط آکادمی", description: "تیم مدیریت گواهی را آماده و صادر می‌کند." },
      { title: "دریافت و اشتراک", description: "خانواده فایل PDF را برای نگهداری، چاپ و اشتراک دریافت می‌کند." },
    ],
    verifyTitle: "استعلام گواهی",
    verifyDescription: "شناسه چاپ‌شده زیر کد QR را وارد کنید، یا کد را با دوربین گوشی اسکن کنید.",
    verifyLabel: "شناسه گواهی",
    verifyPlaceholder: "SQLC-2026-XXXXXXXX",
    verifyButton: "استعلام",
    samplePrint: "دریافت PDF",
    sampleBack: "بازگشت به گواهی‌ها",
    sampleNote: "این یک نمونه است. برای ذخیره، در پنجره چاپ گزینه “Save as PDF” را انتخاب کنید.",
    result: {
      validTitle: "گواهی تأیید شد",
      sampleTitle: "نمونه گواهی",
      sampleDescription: "این شناسه متعلق به نمونه طراحی است و به هیچ دانش‌آموزی صادر نشده است.",
      notFoundTitle: "گواهی یافت نشد",
      notFoundDescription: "گواهی با این شناسه پیدا نشد. شناسه را بررسی کنید یا با آکادمی تماس بگیرید.",
      invalidTitle: "این شناسه گواهی معتبر نیست",
      invalidDescription: "شناسه گواهی به این شکل است: SQLC-2026-7K3QX9P2. شناسه را بررسی کنید.",
      recipient: "اعطا شده به",
      course: "دوره",
      issued: "تاریخ صدور",
      certificateId: "شناسه گواهی",
      tryAgain: "استعلام گواهی دیگر",
      revokedTitle: "گواهی باطل شده است",
      revokedDescription: "آکادمی این گواهی را باطل کرده و دیگر معتبر نیست. در صورت پرسش با آکادمی تماس بگیرید.",
      revokedOn: "تاریخ ابطال",
      unavailableTitle: "استعلام موقتاً در دسترس نیست",
      unavailableDescription: "اکنون امکان بررسی این گواهی نیست. چند دقیقه دیگر دوباره تلاش کنید.",
    },
  },
};
