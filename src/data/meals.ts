// 식단 화면에서 쓰는 끼니 종류와 기본 메뉴

export const mealTypes = [
  { id: "breakfast", label: "아침" },
  { id: "lunch", label: "점심" },
  { id: "dinner", label: "저녁" },
] as const;

export type MealType = (typeof mealTypes)[number]["id"];

/** 하루 식단. 정하지 않은 끼니는 키가 없습니다. */
export type DayMeals = Partial<Record<MealType, string>>;

/** 처음부터 콤보박스에 나오는 메뉴. 직접 입력한 메뉴는 DB에 저장되어 이 뒤에 붙습니다. */
export const defaultMenus = [
  "김치찌개",
  "된장찌개",
  "비빔밥",
  "불고기",
  "볶음밥",
  "샐러드",
  "샌드위치",
  "외식",
];

export const MENU_MAX_LENGTH = 30;
