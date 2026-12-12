import type { Locale } from "@/i18n/config";

type Copy = {
  classesTitle: string;
  classesDescription: { student: string; parent: string; teacher: string };
  upcoming: string;
  past: string;
  noUpcoming: string;
  noPast: string;
  courses: string;
  noCourses: string;
  join: string;
  teacher: string;
  student: string;
  started: string;
  completed: string;
  attendance: { present: string; late: string; absent: string; excused: string; pending: string };
  classStatus: { scheduled: string; completed: string; cancelled: string };
  enrollmentStatus: { active: string; paused: string; completed: string; withdrawn: string };
  certificatesTitle: string;
  certificatesDescription: string;
  noCertificates: string;
  noCertificatesHint: string;
  completion: string;
  achievement: string;
  issued: string;
  view: string;
  revoked: string;
  notReady: string;
  timesShownIn: string;
};

export const myAcademicsCopy: Record<Locale, Copy> = {
  en: {
    classesTitle: "Classes",
    classesDescription: {
      student: "Your upcoming lessons, join links and attendance.",
      parent: "Your children's lessons and attendance.",
      teacher: "Lessons you teach. Mark attendance once a class has started.",
    },
    upcoming: "Upcoming",
    past: "Last 30 days",
    noUpcoming: "No classes scheduled yet. The academy will add them here.",
    noPast: "No classes in the last 30 days.",
    courses: "Courses",
    noCourses: "No course enrollments yet.",
    join: "Join class",
    teacher: "Teacher",
    student: "Student",
    started: "Started",
    completed: "Completed",
    attendance: { present: "Present", late: "Late", absent: "Absent", excused: "Excused", pending: "Attendance pending" },
    classStatus: { scheduled: "Scheduled", completed: "Completed", cancelled: "Cancelled" },
    enrollmentStatus: { active: "Active", paused: "Paused", completed: "Completed", withdrawn: "Withdrawn" },
    certificatesTitle: "Certificates",
    certificatesDescription: "Certificates and awards issued by the academy. Each one can be checked online with its ID or QR code.",
    noCertificates: "No certificates yet",
    noCertificatesHint: "Certificates appear here once the academy issues them.",
    completion: "Course completion",
    achievement: "Achievement award",
    issued: "Issued",
    view: "View and download",
    revoked: "Revoked",
    notReady: "This section is not available yet. Please check again later.",
    timesShownIn: "Times are shown in",
  },
  ur: {
    classesTitle: "کلاسز",
    classesDescription: {
      student: "آپ کی آنے والی کلاسز، شمولیت کے لنک اور حاضری۔",
      parent: "آپ کے بچوں کی کلاسز اور حاضری۔",
      teacher: "آپ کی پڑھائی جانے والی کلاسز۔ کلاس شروع ہونے کے بعد حاضری لگائیں۔",
    },
    upcoming: "آنے والی",
    past: "پچھلے 30 دن",
    noUpcoming: "ابھی کوئی کلاس طے نہیں۔ اکیڈمی یہاں شامل کرے گی۔",
    noPast: "پچھلے 30 دن میں کوئی کلاس نہیں۔",
    courses: "کورسز",
    noCourses: "ابھی کسی کورس میں داخلہ نہیں۔",
    join: "کلاس میں شامل ہوں",
    teacher: "استاد",
    student: "طالب علم",
    started: "آغاز",
    completed: "مکمل",
    attendance: { present: "حاضر", late: "تاخیر", absent: "غیر حاضر", excused: "رخصت", pending: "حاضری باقی" },
    classStatus: { scheduled: "طے شدہ", completed: "مکمل", cancelled: "منسوخ" },
    enrollmentStatus: { active: "جاری", paused: "موقوف", completed: "مکمل", withdrawn: "خارج" },
    certificatesTitle: "اسناد",
    certificatesDescription: "اکیڈمی کی جاری کردہ اسناد اور اعزازات۔ ہر سند اپنی آئی ڈی یا QR کوڈ سے آن لائن جانچی جا سکتی ہے۔",
    noCertificates: "ابھی کوئی سند نہیں",
    noCertificatesHint: "اکیڈمی کے جاری کرنے پر اسناد یہاں نظر آئیں گی۔",
    completion: "تکمیلِ کورس",
    achievement: "اعزاز",
    issued: "تاریخِ اجرا",
    view: "دیکھیں اور ڈاؤن لوڈ کریں",
    revoked: "منسوخ",
    notReady: "یہ حصہ ابھی دستیاب نہیں۔ کچھ دیر بعد دوبارہ دیکھیں۔",
    timesShownIn: "اوقات اس ٹائم زون میں ہیں:",
  },
  ar: {
    classesTitle: "الحصص",
    classesDescription: {
      student: "حصصك القادمة وروابط الانضمام والحضور.",
      parent: "حصص أبنائك وحضورهم.",
      teacher: "الحصص التي تدرّسها. سجّل الحضور بعد بدء الحصة.",
    },
    upcoming: "القادمة",
    past: "آخر 30 يومًا",
    noUpcoming: "لا توجد حصص مجدولة بعد. ستضيفها الأكاديمية هنا.",
    noPast: "لا توجد حصص في آخر 30 يومًا.",
    courses: "الدورات",
    noCourses: "لا توجد تسجيلات في دورات بعد.",
    join: "انضم إلى الحصة",
    teacher: "المعلم",
    student: "الطالب",
    started: "البداية",
    completed: "الإتمام",
    attendance: { present: "حاضر", late: "متأخر", absent: "غائب", excused: "بعذر", pending: "الحضور غير مسجل" },
    classStatus: { scheduled: "مجدولة", completed: "مكتملة", cancelled: "ملغاة" },
    enrollmentStatus: { active: "نشط", paused: "متوقف", completed: "مكتمل", withdrawn: "منسحب" },
    certificatesTitle: "الشهادات",
    certificatesDescription: "الشهادات والجوائز الصادرة عن الأكاديمية. يمكن التحقق من كل منها عبر رقمها أو رمز QR.",
    noCertificates: "لا توجد شهادات بعد",
    noCertificatesHint: "ستظهر الشهادات هنا عند إصدارها من الأكاديمية.",
    completion: "إتمام دورة",
    achievement: "جائزة تميّز",
    issued: "تاريخ الإصدار",
    view: "عرض وتنزيل",
    revoked: "ملغاة",
    notReady: "هذا القسم غير متاح بعد. يرجى المحاولة لاحقًا.",
    timesShownIn: "الأوقات معروضة بتوقيت",
  },
  fa: {
    classesTitle: "کلاس‌ها",
    classesDescription: {
      student: "کلاس‌های پیش رو، پیوند ورود و حضور شما.",
      parent: "کلاس‌ها و حضور فرزندان شما.",
      teacher: "کلاس‌هایی که تدریس می‌کنید. پس از شروع کلاس حضور را ثبت کنید.",
    },
    upcoming: "پیش رو",
    past: "۳۰ روز گذشته",
    noUpcoming: "هنوز کلاسی برنامه‌ریزی نشده است. آکادمی آن‌ها را اینجا اضافه می‌کند.",
    noPast: "در ۳۰ روز گذشته کلاسی نبوده است.",
    courses: "دوره‌ها",
    noCourses: "هنوز در دوره‌ای ثبت‌نام نشده است.",
    join: "ورود به کلاس",
    teacher: "استاد",
    student: "دانش‌آموز",
    started: "شروع",
    completed: "پایان",
    attendance: { present: "حاضر", late: "با تأخیر", absent: "غایب", excused: "موجه", pending: "حضور ثبت نشده" },
    classStatus: { scheduled: "برنامه‌ریزی‌شده", completed: "برگزار شد", cancelled: "لغو شد" },
    enrollmentStatus: { active: "فعال", paused: "متوقف", completed: "تکمیل‌شده", withdrawn: "انصراف" },
    certificatesTitle: "گواهی‌ها",
    certificatesDescription: "گواهی‌ها و جوایز صادرشده از سوی آکادمی. هر کدام با شناسه یا کد QR به‌صورت آنلاین قابل استعلام است.",
    noCertificates: "هنوز گواهی‌ای نیست",
    noCertificatesHint: "گواهی‌ها پس از صدور توسط آکادمی اینجا نمایش داده می‌شوند.",
    completion: "پایان دوره",
    achievement: "جایزه افتخار",
    issued: "تاریخ صدور",
    view: "مشاهده و دریافت",
    revoked: "باطل‌شده",
    notReady: "این بخش هنوز در دسترس نیست. لطفاً بعداً دوباره سر بزنید.",
    timesShownIn: "زمان‌ها به وقت",
  },
};
