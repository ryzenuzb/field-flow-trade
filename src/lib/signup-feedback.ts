type SignupResult = {
  user: { identities?: unknown[] } | null;
  session: unknown | null;
};

export function signupFeedback({ user, session }: SignupResult) {
  if (!user || user.identities?.length === 0) {
    return {
      title: "Hisobingizni tekshiring",
      description: "Agar bu email bilan avval ro'yxatdan o'tgan bo'lsangiz, Kirish bo'limidan foydalaning. Parolingiz esdan chiqqan bo'lsa, uni tiklang. Bu javob yangi tasdiqlash xati yuborilganini bildirmaydi.",
    };
  }
  if (session) {
    return {
      title: "Hisob tayyor",
      description: "Hisobingizga kirdingiz. Qo'shimcha tasdiqlash xati kerak emas.",
    };
  }
  return {
    title: "Emailingizni tasdiqlang",
    description: "Gmail pochtangizdan tasdiqlash havolasini qidiring. Spam va Barcha xatlar bo'limlarini ham tekshiring. Xat topilmasa, uni qayta yuboring.",
  };
}