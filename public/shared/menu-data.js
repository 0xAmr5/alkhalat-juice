export const FULL_CATEGORIES = [
  { id: "cat-fresh", name: "العصاير الفريش", order: 1 },
  { id: "cat-cocktail", name: "كوكتيل الخلاط", order: 2 },
  { id: "cat-milkshake", name: "ميلك شيك", order: 3 },
  { id: "cat-avocado", name: "الأفوكادو", order: 4 },
  { id: "cat-zabady", name: "زبادي الخلاط", order: 5 },
  { id: "cat-qashtouta", name: "قشطوطة", order: 6 },
  { id: "cat-imperial", name: "إمبريال", order: 7 },
  { id: "cat-smoothie", name: "سموزي", order: 8 },
  { id: "cat-mojito", name: "موهيتو وفريش صودا", order: 9 },
  { id: "cat-icecream", name: "آيس كريم", order: 10 },
  { id: "cat-waffle", name: "الوافل", order: 11 },
  { id: "cat-omali", name: "طواجن أم علي", order: 12 },
  { id: "cat-coldcoffee", name: "مشروبات باردة", order: 13 },
  { id: "cat-hot", name: "مشروبات ساخنة", order: 14 },
  { id: "cat-addons", name: "إضافات", order: 15 }
];

export const FULL_ITEMS = [
  // 1. العصاير الفريش
  { id: "f-1", categoryId: "cat-fresh", name: "برتقال", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 1 },
  { id: "f-2", categoryId: "cat-fresh", name: "عنب", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 2 },
  { id: "f-3", categoryId: "cat-fresh", name: "بطيخ", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 3 },
  { id: "f-4", categoryId: "cat-fresh", name: "تفاح", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 4 },
  { id: "f-5", categoryId: "cat-fresh", name: "رمان", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 5 },
  { id: "f-6", categoryId: "cat-fresh", name: "رمان (حليب)", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 6 },
  { id: "f-7", categoryId: "cat-fresh", name: "ليمون سادة", sizeSmallLabel: "M", price: 25, sizeLargeLabel: "L", priceLarge: 35, order: 7 },
  { id: "f-8", categoryId: "cat-fresh", name: "ليمون نعناع", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 8 },
  { id: "f-9", categoryId: "cat-fresh", name: "ليمون (حليب)", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 9 },
  { id: "f-10", categoryId: "cat-fresh", name: "جوافة", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 10 },
  { id: "f-11", categoryId: "cat-fresh", name: "جوافة (حليب)", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 11 },
  { id: "f-12", categoryId: "cat-fresh", name: "فراولة (حليب)", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 12 },
  { id: "f-13", categoryId: "cat-fresh", name: "كنتالوب", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 13 },
  { id: "f-14", categoryId: "cat-fresh", name: "مانجو عصير", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, featured: true, order: 14 },
  { id: "f-15", categoryId: "cat-fresh", name: "فراولة عصير", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 15 },
  { id: "f-16", categoryId: "cat-fresh", name: "بلح (حليب)", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 16 },
  { id: "f-17", categoryId: "cat-fresh", name: "موز (حليب)", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 17 },
  { id: "f-18", categoryId: "cat-fresh", name: "أناناس (حليب)", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 18 },
  { id: "f-19", categoryId: "cat-fresh", name: "خوخ (حليب)", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 19 },
  { id: "f-20", categoryId: "cat-fresh", name: "كيوي (حليب)", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 20 },
  { id: "f-21", categoryId: "cat-fresh", name: "كيوي سادة", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 21 },

  // 2. كوكتيل الخلاط
  { id: "c-1", categoryId: "cat-cocktail", name: "كوكتيل فخفخينا", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, featured: true, order: 22 },
  { id: "c-2", categoryId: "cat-cocktail", name: "كوكتيل فواكه بالآيس كريم", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 65, order: 23 },
  { id: "c-3", categoryId: "cat-cocktail", name: "كوكتيل الخلاط X", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 70, featured: true, order: 24 },
  { id: "c-4", categoryId: "cat-cocktail", name: "كوكتيل فلوريدا", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 25 },
  { id: "c-5", categoryId: "cat-cocktail", name: "كوكتيل هاواي", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 26 },
  { id: "c-6", categoryId: "cat-cocktail", name: "كوكتيل سوبر جيم", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 70, order: 27 },
  { id: "c-7", categoryId: "cat-cocktail", name: "رمان + كيوي + أناناس", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 28 },
  { id: "c-8", categoryId: "cat-cocktail", name: "عوار قلب", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 65, description: "مانجو - فراولة - فانيليا - آيس كريم", featured: true, order: 29 },
  { id: "c-9", categoryId: "cat-cocktail", name: "مانجو + كيوي", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 30 },
  { id: "c-10", categoryId: "cat-cocktail", name: "مانجو + خوخ", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 31 },
  { id: "c-11", categoryId: "cat-cocktail", name: "مانجو + آيس كريم", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 32 },
  { id: "c-12", categoryId: "cat-cocktail", name: "كوكتيل شوكولاتة", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 33 },
  { id: "c-13", categoryId: "cat-cocktail", name: "مشروع الطاقة", sizeSmallLabel: "M", price: 60, sizeLargeLabel: "L", priceLarge: 75, description: "موز - تمر - عسل - مكسرات", order: 34 },

  // 3. ميلك شيك
  { id: "ms-1", categoryId: "cat-milkshake", name: "ميلك شيك فانيليا", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 35 },
  { id: "ms-2", categoryId: "cat-milkshake", name: "ميلك شيك شوكولاتة", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 36 },
  { id: "ms-3", categoryId: "cat-milkshake", name: "ميلك شيك كراميل", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 37 },
  { id: "ms-4", categoryId: "cat-milkshake", name: "ميلك شيك مانجو", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 38 },
  { id: "ms-5", categoryId: "cat-milkshake", name: "ميلك شيك كنتالوب", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 39 },
  { id: "ms-6", categoryId: "cat-milkshake", name: "ميلك شيك أناناس", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 40 },
  { id: "ms-7", categoryId: "cat-milkshake", name: "ميلك شيك بطيخ", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 41 },
  { id: "ms-8", categoryId: "cat-milkshake", name: "ميلك شيك كيوي", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 42 },
  { id: "ms-9", categoryId: "cat-milkshake", name: "ميلك شيك توت", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 43 },
  { id: "ms-10", categoryId: "cat-milkshake", name: "ميلك شيك خوخ", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 44 },
  { id: "ms-11", categoryId: "cat-milkshake", name: "ميلك شيك نوتيلا", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 65, featured: true, order: 45 },
  { id: "ms-12", categoryId: "cat-milkshake", name: "ميلك شيك جوز هند", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 46 },
  { id: "ms-13", categoryId: "cat-milkshake", name: "ميلك شيك سنيكرز", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 65, order: 47 },
  { id: "ms-14", categoryId: "cat-milkshake", name: "ميلك شيك موكا", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 48 },
  { id: "ms-15", categoryId: "cat-milkshake", name: "ميلك شيك أوريو", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 49 },
  { id: "ms-16", categoryId: "cat-milkshake", name: "ميلك شيك توينكيز", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 50 },
  { id: "ms-17", categoryId: "cat-milkshake", name: "ميلك شيك هوهوز", sizeSmallLabel: "M", price: 50, sizeLargeLabel: "L", priceLarge: 60, order: 51 },
  { id: "ms-18", categoryId: "cat-milkshake", name: "ميلك شيك لوتس", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 65, order: 52 },
  { id: "ms-19", categoryId: "cat-milkshake", name: "ميلك شيك كيت كات", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 65, order: 53 },
  { id: "ms-20", categoryId: "cat-milkshake", name: "ميلك شيك كيندر", sizeSmallLabel: "M", price: 60, sizeLargeLabel: "L", priceLarge: 70, order: 54 },
  { id: "ms-21", categoryId: "cat-milkshake", name: "ميلك شيك جلاكسي", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 65, order: 55 },
  { id: "ms-22", categoryId: "cat-milkshake", name: "ميلك شيك فستق", sizeSmallLabel: "M", price: 65, sizeLargeLabel: "L", priceLarge: 80, order: 56 },

  // 4. الأفوكادو
  { id: "av-1", categoryId: "cat-avocado", name: "أفوكادو سادة", sizeSmallLabel: "كوب", price: 80, order: 57 },
  { id: "av-2", categoryId: "cat-avocado", name: "أفوكادو سوداني", sizeSmallLabel: "كوب", price: 90, order: 58 },
  { id: "av-3", categoryId: "cat-avocado", name: "أفوكادو بندق", sizeSmallLabel: "كوب", price: 100, order: 59 },
  { id: "av-4", categoryId: "cat-avocado", name: "أفوكادو كاجو", sizeSmallLabel: "كوب", price: 100, order: 60 },
  { id: "av-5", categoryId: "cat-avocado", name: "أفوكادو مكسرات", sizeSmallLabel: "كوب", price: 105, featured: true, order: 61 },

  // 5. زبادي الخلاط
  { id: "zb-1", categoryId: "cat-zabady", name: "زبادي سادة", sizeSmallLabel: "M", price: 25, sizeLargeLabel: "L", priceLarge: 35, order: 62 },
  { id: "zb-2", categoryId: "cat-zabady", name: "زبادي عسل", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 63 },
  { id: "zb-3", categoryId: "cat-zabady", name: "زبادي مانجو", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 64 },
  { id: "zb-4", categoryId: "cat-zabady", name: "زبادي خوخ", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 65 },
  { id: "zb-5", categoryId: "cat-zabady", name: "زبادي ليمون", sizeSmallLabel: "M", price: 30, sizeLargeLabel: "L", priceLarge: 40, order: 66 },
  { id: "zb-6", categoryId: "cat-zabady", name: "زبادي ليمون نعناع", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 67 },
  { id: "zb-7", categoryId: "cat-zabady", name: "زبادي آيس كريم", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 68 },
  { id: "zb-8", categoryId: "cat-zabady", name: "زبادي توت", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 69 },
  { id: "zb-9", categoryId: "cat-zabady", name: "زبادي موز", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 70 },
  { id: "zb-10", categoryId: "cat-zabady", name: "زبادي فراولة", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 71 },
  { id: "zb-11", categoryId: "cat-zabady", name: "زبادي جوافة", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 72 },
  { id: "zb-12", categoryId: "cat-zabady", name: "زبادي فواكه", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 73 },

  // 6. قشطوطة
  { id: "qs-1", categoryId: "cat-qashtouta", name: "قشطوطة كاجو", sizeSmallLabel: "طبق", price: 100, order: 74 },
  { id: "qs-2", categoryId: "cat-qashtouta", name: "قشطوطة فستق", sizeSmallLabel: "طبق", price: 130, featured: true, order: 75 },
  { id: "qs-3", categoryId: "cat-qashtouta", name: "قشطوطة ميكس مكسرات", sizeSmallLabel: "طبق", price: 120, order: 76 },
  { id: "qs-4", categoryId: "cat-qashtouta", name: "قشطوطة بندق", sizeSmallLabel: "طبق", price: 100, order: 77 },
  { id: "qs-5", categoryId: "cat-qashtouta", name: "قشطوطة سوداني", sizeSmallLabel: "طبق", price: 80, order: 78 },
  { id: "qs-6", categoryId: "cat-qashtouta", name: "قشطوطة مانجو", sizeSmallLabel: "طبق", price: 70, order: 79 },
  { id: "qs-7", categoryId: "cat-qashtouta", name: "قشطوطة لوتس", sizeSmallLabel: "طبق", price: 75, order: 80 },
  { id: "qs-8", categoryId: "cat-qashtouta", name: "قشطوطة نوتيلا", sizeSmallLabel: "طبق", price: 75, order: 81 },

  // 7. إمبريال
  { id: "im-1", categoryId: "cat-imperial", name: "إمبريال مانجو", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 70, order: 82 },
  { id: "im-2", categoryId: "cat-imperial", name: "إمبريال فراولة", sizeSmallLabel: "M", price: 55, sizeLargeLabel: "L", priceLarge: 70, order: 83 },
  { id: "im-3", categoryId: "cat-imperial", name: "إمبريال نوتيلا", sizeSmallLabel: "M", price: 60, sizeLargeLabel: "L", priceLarge: 75, order: 84 },
  { id: "im-4", categoryId: "cat-imperial", name: "إمبريال لوتس", sizeSmallLabel: "M", price: 60, sizeLargeLabel: "L", priceLarge: 75, order: 85 },
  { id: "im-5", categoryId: "cat-imperial", name: "إمبريال فستق", sizeSmallLabel: "M", price: 70, sizeLargeLabel: "L", priceLarge: 85, order: 86 },

  // 8. سموزي
  { id: "sm-1", categoryId: "cat-smoothie", name: "سموزي مانجو", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 87 },
  { id: "sm-2", categoryId: "cat-smoothie", name: "سموزي خوخ", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 88 },
  { id: "sm-3", categoryId: "cat-smoothie", name: "سموزي فراولة ليمون", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 89 },
  { id: "sm-4", categoryId: "cat-smoothie", name: "سموزي ليمون نعناع", sizeSmallLabel: "M", price: 35, sizeLargeLabel: "L", priceLarge: 45, order: 90 },
  { id: "sm-5", categoryId: "cat-smoothie", name: "سموزي جوافة", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 91 },
  { id: "sm-6", categoryId: "cat-smoothie", name: "سموزي توت", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 92 },

  // 9. موهيتو وفريش صودا
  { id: "mj-1", categoryId: "cat-mojito", name: "موهيتو نعناع", sizeSmallLabel: "M", price: 40, sizeLargeLabel: "L", priceLarge: 50, order: 93 },
  { id: "mj-2", categoryId: "cat-mojito", name: "موهيتو توت نعناع ليمون", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 94 },
  { id: "mj-3", categoryId: "cat-mojito", name: "موهيتو باشن فروت", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 95 },
  { id: "mj-4", categoryId: "cat-mojito", name: "موهيتو ليمون توت", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 96 },
  { id: "mj-5", categoryId: "cat-mojito", name: "ريد بول موهيتو", sizeSmallLabel: "L", price: 75, order: 97 },
  { id: "mj-6", categoryId: "cat-mojito", name: "صن شاين", sizeSmallLabel: "M", price: 45, sizeLargeLabel: "L", priceLarge: 55, order: 98 },

  // 10. آيس كريم
  { id: "ic-1", categoryId: "cat-icecream", name: "آيس كريم 1 بولة", sizeSmallLabel: "S", price: 25, order: 99 },
  { id: "ic-2", categoryId: "cat-icecream", name: "آيس كريم 2 بولة", sizeSmallLabel: "M", price: 35, order: 100 },
  { id: "ic-3", categoryId: "cat-icecream", name: "آيس كريم جامبو", sizeSmallLabel: "L", price: 60, order: 101 },
  { id: "ic-4", categoryId: "cat-icecream", name: "بنانا سبليت", sizeSmallLabel: "L", price: 70, order: 102 },
  { id: "ic-5", categoryId: "cat-icecream", name: "صنداي نوتيلا ومكسرات", sizeSmallLabel: "L", price: 65, order: 103 },

  // 11. الوافل
  { id: "wf-1", categoryId: "cat-waffle", name: "وافل سادة", sizeSmallLabel: "واحد", price: 45, order: 104 },
  { id: "wf-2", categoryId: "cat-waffle", name: "وافل دارك شوكولاتة", sizeSmallLabel: "واحد", price: 55, order: 105 },
  { id: "wf-3", categoryId: "cat-waffle", name: "وافل وايت شوكولاتة", sizeSmallLabel: "واحد", price: 55, order: 106 },
  { id: "wf-4", categoryId: "cat-waffle", name: "وافل سنيكرز", sizeSmallLabel: "واحد", price: 65, order: 107 },
  { id: "wf-5", categoryId: "cat-waffle", name: "وافل نوتيلا", sizeSmallLabel: "واحد", price: 60, featured: true, order: 108 },
  { id: "wf-6", categoryId: "cat-waffle", name: "وافل موز ونوتيلا", sizeSmallLabel: "واحد", price: 70, order: 109 },
  { id: "wf-7", categoryId: "cat-waffle", name: "وافل فراولة ونوتيلا", sizeSmallLabel: "واحد", price: 70, order: 110 },
  { id: "wf-8", categoryId: "cat-waffle", name: "وافل كراميل", sizeSmallLabel: "واحد", price: 55, order: 111 },
  { id: "wf-9", categoryId: "cat-waffle", name: "وافل لوتس", sizeSmallLabel: "واحد", price: 65, order: 112 },
  { id: "wf-10", categoryId: "cat-waffle", name: "وافل فستق", sizeSmallLabel: "واحد", price: 75, order: 113 },
  { id: "wf-11", categoryId: "cat-waffle", name: "وافل آيس كريم", sizeSmallLabel: "واحد", price: 70, order: 114 },
  { id: "wf-12", categoryId: "cat-waffle", name: "وافل ميكس مكسرات", sizeSmallLabel: "واحد", price: 85, order: 115 },
  { id: "wf-13", categoryId: "cat-waffle", name: "وافل فور سيزون", sizeSmallLabel: "واحد", price: 90, featured: true, order: 116 },

  // 12. طواجن أم علي
  { id: "om-1", categoryId: "cat-omali", name: "أم علي سادة", sizeSmallLabel: "طاجن", price: 55, order: 117 },
  { id: "om-2", categoryId: "cat-omali", name: "أم علي قشطة", sizeSmallLabel: "طاجن", price: 65, order: 118 },
  { id: "om-3", categoryId: "cat-omali", name: "أم علي مكسرات", sizeSmallLabel: "طاجن", price: 80, featured: true, order: 119 },
  { id: "om-4", categoryId: "cat-omali", name: "أم علي فستق", sizeSmallLabel: "طاجن", price: 100, order: 120 },
  { id: "om-5", categoryId: "cat-omali", name: "أم علي نوتيلا", sizeSmallLabel: "طاجن", price: 75, order: 121 },
  { id: "om-6", categoryId: "cat-omali", name: "أم علي لوتس", sizeSmallLabel: "طاجن", price: 75, order: 122 },
  { id: "om-7", categoryId: "cat-omali", name: "أم علي آيس كريم", sizeSmallLabel: "طاجن", price: 75, order: 123 },

  // 13. مشروبات باردة (ركن الكافيه)
  { id: "cc-1", categoryId: "cat-coldcoffee", name: "آيس موكا", sizeSmallLabel: "كوب", price: 70, order: 124 },
  { id: "cc-2", categoryId: "cat-coldcoffee", name: "آيس لاتيه", sizeSmallLabel: "كوب", price: 70, order: 125 },
  { id: "cc-3", categoryId: "cat-coldcoffee", name: "آيس كوفي", sizeSmallLabel: "كوب", price: 70, order: 126 },
  { id: "cc-4", categoryId: "cat-coldcoffee", name: "آيس كابتشينو", sizeSmallLabel: "كوب", price: 80, order: 127 },
  { id: "cc-5", categoryId: "cat-coldcoffee", name: "آيس سبانش لاتيه", sizeSmallLabel: "كوب", price: 80, order: 128 },
  { id: "cc-6", categoryId: "cat-coldcoffee", name: "فرابتشينو", sizeSmallLabel: "كوب", price: 70, order: 129 },
  { id: "cc-7", categoryId: "cat-coldcoffee", name: "فرابتشينو كراميل", sizeSmallLabel: "كوب", price: 80, order: 130 },

  // 14. مشروبات ساخنة
  { id: "ht-1", categoryId: "cat-hot", name: "قهوة تركي سنجل", sizeSmallLabel: "فنجان", price: 30, order: 131 },
  { id: "ht-2", categoryId: "cat-hot", name: "قهوة تركي دبل", sizeSmallLabel: "فنجان", price: 40, order: 132 },
  { id: "ht-3", categoryId: "cat-hot", name: "قهوة فرنساوي", sizeSmallLabel: "فنجان", price: 40, order: 133 },
  { id: "ht-4", categoryId: "cat-hot", name: "إسبريسو", sizeSmallLabel: "فنجان", price: 40, order: 134 },
  { id: "ht-5", categoryId: "cat-hot", name: "ميكاتو", sizeSmallLabel: "فنجان", price: 45, order: 135 },
  { id: "ht-6", categoryId: "cat-hot", name: "هوت سيدر", sizeSmallLabel: "مج", price: 40, order: 136 },
  { id: "ht-7", categoryId: "cat-hot", name: "سبانش لاتيه ساخن", sizeSmallLabel: "مج", price: 65, order: 137 },
  { id: "ht-8", categoryId: "cat-hot", name: "لاتيه موكا", sizeSmallLabel: "مج", price: 65, order: 138 },
  { id: "ht-9", categoryId: "cat-hot", name: "لاتيه فانيليا / كراميل", sizeSmallLabel: "مج", price: 65, order: 139 },
  { id: "ht-10", categoryId: "cat-hot", name: "نسكافيه", sizeSmallLabel: "مج", price: 40, order: 140 },
  { id: "ht-11", categoryId: "cat-hot", name: "كابتشينو", sizeSmallLabel: "مج", price: 50, order: 141 },
  { id: "ht-12", categoryId: "cat-hot", name: "هوت أوريو", sizeSmallLabel: "مج", price: 60, order: 142 },
  { id: "ht-13", categoryId: "cat-hot", name: "هوت شوكليت", sizeSmallLabel: "مج", price: 60, order: 143 },
  { id: "ht-14", categoryId: "cat-hot", name: "سحلب سادة", sizeSmallLabel: "مج", price: 40, order: 144 },
  { id: "ht-15", categoryId: "cat-hot", name: "سحلب مكسرات", sizeSmallLabel: "مج", price: 60, order: 145 },
  { id: "ht-16", categoryId: "cat-hot", name: "سحلب شوكولاتة / لوتس / أوريو", sizeSmallLabel: "مج", price: 60, order: 146 },

  // 15. إضافات
  { id: "ad-1", categoryId: "cat-addons", name: "إضافة بولة آيس كريم", sizeSmallLabel: "إضافة", price: 15, order: 147 },
  { id: "ad-2", categoryId: "cat-addons", name: "إضافة صوص (نوتيلا / لوتس / كراميل)", sizeSmallLabel: "إضافة", price: 15, order: 148 },
  { id: "ad-3", categoryId: "cat-addons", name: "إضافة مكسرات مشكلة", sizeSmallLabel: "إضافة", price: 20, order: 149 },
  { id: "ad-4", categoryId: "cat-addons", name: "إضافة عسل أبيض وقشطة", sizeSmallLabel: "إضافة", price: 15, order: 150 }
];

export const DEFAULT_OFFERS = [
  {
    id: "off-1",
    title: "عرض الصحاب — 2 عوار قلب + 1 ميلك شيك نوتيلا",
    price: 170,
    oldPrice: 205,
    badge: "عرض الخلاط",
    description: "أقوى ميكس فريش للشلة",
    active: true
  },
  {
    id: "off-2",
    title: "بوكس السعادة — طاجن أم علي مكسرات + وافل نوتيلا",
    price: 130,
    oldPrice: 155,
    badge: "الأكثر طلباً",
    description: "تحلية سخنة وفريش",
    active: true
  }
];