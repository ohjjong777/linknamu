"use client";

import { useState } from "react";
import { MENU_MAX_LENGTH } from "@/data/meals";

type Props = {
  label: string;
  /** 화면 낭독기용 이름. 예: "12월 15일 아침" */
  fullLabel: string;
  value: string;
  menus: string[];
  disabled: boolean;
  onChange: (menu: string) => void;
};

// 글자가 16px보다 작으면 iOS가 입력할 때 화면을 확대하므로 모바일에서는 text-base를 씁니다.
const fieldClass =
  "w-full min-w-0 rounded-xl border border-stone-900/10 bg-white/70 px-2.5 py-2 text-base text-stone-800 focus-visible:outline-2 focus-visible:outline-orange-400 disabled:opacity-50 sm:text-sm dark:border-white/10 dark:bg-stone-800 dark:text-stone-100";

// 한 끼: 콤보박스에서 고르거나, 텍스트박스에 입력하면 그 메뉴가 콤보박스에 추가되고 선택됩니다.
export default function MealSlot({ label, fullLabel, value, menus, disabled, onChange }: Props) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    const menu = draft.trim();
    setDraft("");
    if (menu && menu !== value) onChange(menu);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        commit();
      }}
      className="flex flex-col gap-1.5"
    >
      <span className="text-xs font-semibold text-stone-600 dark:text-stone-400">{label}</span>
      <select
        aria-label={`${fullLabel} 메뉴 선택`}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      >
        <option value="">선택 안 함</option>
        {menus.map((menu) => (
          <option key={menu} value={menu}>
            {menu}
          </option>
        ))}
      </select>
      <input
        type="text"
        aria-label={`${fullLabel} 메뉴 직접 입력`}
        placeholder="직접 입력"
        value={draft}
        maxLength={MENU_MAX_LENGTH}
        disabled={disabled}
        enterKeyHint="done"
        autoComplete="off"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        className={`${fieldClass} placeholder:text-stone-500 dark:placeholder:text-stone-400`}
      />
    </form>
  );
}
