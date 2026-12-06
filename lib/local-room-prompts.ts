export function getLocalRoomExitConfirmation({
  hosting,
  guestCount,
}: {
  hosting: boolean;
  guestCount: number;
}) {
  return hosting
    ? {
        title: "إنهاء الغرفة المحلية؟",
        message: `سيُقطع اتصال ${guestCount} من المشاركين وقد تتوقف عمليات نقل الملفات الجارية.`,
        destructiveLabel: "إنهاء الغرفة",
      }
    : {
        title: "مغادرة الغرفة المحلية؟",
        message:
          "ستنقطع من الغرفة وقد تتوقف عمليات نقل الملفات الجارية على هذا الجهاز.",
        destructiveLabel: "مغادرة",
      };
}
