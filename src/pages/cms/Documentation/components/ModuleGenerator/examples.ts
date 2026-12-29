/** Contoh perintah di halaman ini. Diperiksa oleh `scripts/make-module.test.mjs` supaya selalu bisa dijalankan. */
export const COMMANDS = {
  basic: "npm run make:module products",
  custom:
    "npm run make:module products name:text:unique price:number level:select:low/high notes:textarea:optional",
  allTypes:
    "npm run make:module events title:text:unique description:textarea:optional email:email:unique phone:phone:optional quota:number price:rupiah level:select:basic/pro/vip starts_at:date publish_at:datetime is_active:switch",
  articles:
    "npm run make:module articles title:text:unique summary:textarea content:textarea status:select:draft/published published_at:date:optional",
  employees:
    "npm run make:module employees name:text employee_number:text:unique department:select:finance/marketing/it joined_at:date is_active:switch",
  coupons:
    "npm run make:module coupons code:text:unique discount:number quota:number:optional starts_at:date ends_at:date is_active:switch",
  news: "npm run make:module news/news-item title:text content:textarea",
  group: "npm run make:module products name:text:unique price:number -- --group=Sales",
  nestedGroup: "npm run make:module brands -- --group=Sales/Retail/components",
};
