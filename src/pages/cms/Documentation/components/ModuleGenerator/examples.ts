/** Contoh perintah di halaman ini. Diperiksa oleh `scripts/make-module.test.mjs` supaya selalu bisa dijalankan. */
export const COMMANDS = {
  basic: "npm run make:module products",
  custom:
    "npm run make:module products name:text:unique price:number level:select:low/high notes:textarea:optional",
  allTypes:
    "npm run make:module events title:text:unique description:textarea:optional email:email:unique phone:phone:optional quota:number price:rupiah level:select:basic/pro/vip starts_at:date publish_at:datetime is_active:switch",
  advanced:
    "npm run make:module galleries title:text:unique body:richtext tag_id:relation:tags photo:image attachment:file:optional channels:multiselect:web/store/partner keywords:tags:optional score:rating approval:signature",
  pickers:
    "npm run make:module trips title:text:unique city:select2:bandung/jakarta/medan/surabaya branches:multiselect2:bandung/medan:optional due_on:datepicker leave_dates:daterange holidays:dates:optional",
  clientTable: "npm run make:module branches name:text:unique city:text is_active:switch -- --table=client",
  hidden: "npm run make:module audit-logs title:text -- --no-menu",
  uuid: "npm run make:module clients name:text:unique -- --id=uuid",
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
