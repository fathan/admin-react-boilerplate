import eventReminder from "./event-reminder.html?raw";
import invoice from "./invoice.html?raw";
import newLogin from "./new-login.html?raw";
import otpCode from "./otp-code.html?raw";
import paymentReceipt from "./payment-receipt.html?raw";
import resetPassword from "./reset-password.html?raw";
import teamInvitation from "./team-invitation.html?raw";
import verifyEmail from "./verify-email.html?raw";
import weeklyReport from "./weekly-report.html?raw";
import welcome from "./welcome.html?raw";

export interface EmailTemplate {
  /** Sama dengan nama file `.html`-nya. */
  id: string;
  name: string;
  /** Kapan email ini dikirim. */
  usage: string;
  html: string;
}

export const EMAIL_TEMPLATES: [EmailTemplate, ...EmailTemplate[]] = [
  { id: "welcome", name: "Selamat Datang", usage: "Dikirim setelah akun baru aktif.", html: welcome },
  { id: "verify-email", name: "Verifikasi Email", usage: "Dikirim setelah pengguna mendaftar.", html: verifyEmail },
  { id: "otp-code", name: "Kode OTP", usage: "Dikirim saat login butuh kode sekali pakai.", html: otpCode },
  { id: "reset-password", name: "Reset Password", usage: "Dikirim saat pengguna lupa password.", html: resetPassword },
  { id: "new-login", name: "Login Perangkat Baru", usage: "Dikirim saat akun dibuka dari perangkat yang belum dikenal.", html: newLogin },
  { id: "team-invitation", name: "Undangan Tim", usage: "Dikirim saat seseorang diundang bergabung.", html: teamInvitation },
  { id: "invoice", name: "Tagihan", usage: "Dikirim saat tagihan baru terbit.", html: invoice },
  { id: "payment-receipt", name: "Bukti Pembayaran", usage: "Dikirim setelah pembayaran diterima.", html: paymentReceipt },
  { id: "event-reminder", name: "Pengingat Acara", usage: "Dikirim sehari sebelum rapat atau acara.", html: eventReminder },
  { id: "weekly-report", name: "Laporan Mingguan", usage: "Dikirim rutin berisi ringkasan data.", html: weeklyReport },
];
