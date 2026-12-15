"use client";

import { useEffect, useRef, useState } from "react";
import MealSlot from "@/components/MealSlot";
import { defaultMenus, mealTypes, type DayMeals, type MealType } from "@/data/meals";
import { datesOfWeek, weekStartsOfMonth } from "@/lib/week";

const weekdays = ["월", "화", "수", "목", "금", "토", "일"];

const shortDate = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;
const longDate = (date: string) => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;

const selectClass =
  "rounded-xl border border-white/70 bg-white/60 px-3 py-2.5 text-base font-semibold text-stone-800 focus-visible:outline-2 focus-visible:outline-orange-400 sm:text-sm dark:border-white/10 dark:bg-stone-800 dark:text-stone-100";

export default function MealPlanner({ today }: { today: string }) {
  const thisYear = Number(today.slice(0, 4));
  const thisMonth = Number(today.slice(5, 7));

  const [year, setYear] = useState(thisYear);
  const [month, setMonth] = useState(thisMonth);
  const [weekIndex, setWeekIndex] = useState(() =>
    weekStartsOfMonth(thisYear, thisMonth).findLastIndex((start) => start <= today),
  );
  const weekStarts = weekStartsOfMonth(year, month);
  const start = weekStarts[weekIndex];
  const dates = datesOfWeek(start);

  const [meals, setMeals] = useState<Record<string, DayMeals>>({});
  const [menus, setMenus] = useState(defaultMenus);
  const [load, setLoad] = useState<{ start: string; ok: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saveError, setSaveError] = useState(false);

  // 저장은 누른 순서대로 하나씩 보내고, 조회는 앞선 저장이 끝난 뒤에 합니다.
  const pendingSave = useRef<Promise<void>>(Promise.resolve());
  const weekRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let cancelled = false;
    pendingSave.current
      .then(() => fetch(`/api/meals?start=${start}`, { cache: "no-store" }))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: { meals: Record<string, DayMeals>; menus: string[] }) => {
        if (cancelled) return;
        setMeals(data.meals);
        setMenus(data.menus);
        setLoad({ start, ok: true });
      })
      .catch(() => {
        if (!cancelled) setLoad({ start, ok: false });
      });
    return () => {
      cancelled = true;
      setLoad(null); // 다시 조회하는 동안에는 입력을 막습니다.
    };
  }, [start, attempt]);

  // 좁은 화면에서는 가로로 스크롤되므로, 오늘이 있는 주라면 오늘 칸부터 보여 줍니다.
  useEffect(() => {
    const list = weekRef.current;
    if (!list) return;
    const day = list.querySelector<HTMLElement>("[aria-current=date]");
    list.scrollLeft = day ? day.offsetLeft - list.offsetLeft : 0;
  }, [start]);

  const loaded = load?.start === start && load.ok;
  const loadFailed = load?.start === start && !load.ok;

  const changeMeal = (date: string, type: MealType, menu: string) => {
    const previous = meals[date]?.[type] ?? "";
    const setMeal = (value: string) =>
      setMeals((prev) => ({ ...prev, [date]: { ...prev[date], [type]: value } }));

    setMeal(menu);
    if (menu) setMenus((prev) => (prev.includes(menu) ? prev : [...prev, menu]));
    setSaveError(false);

    pendingSave.current = pendingSave.current.then(async () => {
      try {
        const res = await fetch("/api/meals", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date, type, menu }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        // 그사이 다른 메뉴로 바꾸지 않았다면 저장 전 값으로 되돌립니다.
        setMeals((prev) =>
          prev[date]?.[type] === menu
            ? { ...prev, [date]: { ...prev[date], [type]: previous } }
            : prev,
        );
        setSaveError(true);
      }
    });
  };

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        <select
          aria-label="년"
          value={year}
          onChange={(event) => {
            setYear(Number(event.target.value));
            setWeekIndex(0);
          }}
          className={selectClass}
        >
          {[-2, -1, 0, 1, 2].map((offset) => (
            <option key={offset} value={thisYear + offset}>
              {thisYear + offset}년
            </option>
          ))}
        </select>
        <select
          aria-label="월"
          value={month}
          onChange={(event) => {
            setMonth(Number(event.target.value));
            setWeekIndex(0);
          }}
          className={selectClass}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((value) => (
            <option key={value} value={value}>
              {value}월
            </option>
          ))}
        </select>
        <select
          aria-label="주차"
          value={weekIndex}
          onChange={(event) => setWeekIndex(Number(event.target.value))}
          className={selectClass}
        >
          {weekStarts.map((weekStart, index) => (
            <option key={weekStart} value={index}>
              {index + 1}주차 ({shortDate(weekStart)}~{shortDate(datesOfWeek(weekStart)[6])})
            </option>
          ))}
        </select>
      </div>

      <div role="status" className="mt-3 min-h-6 text-sm text-stone-600 dark:text-stone-400">
        {!loaded && !loadFailed && "불러오는 중…"}
        {loadFailed && (
          <span className="text-red-700 dark:text-red-400">
            식단을 불러오지 못했습니다.{" "}
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="font-semibold underline"
            >
              다시 시도
            </button>
          </span>
        )}
        {loaded && saveError && (
          <span className="text-red-700 dark:text-red-400">
            저장하지 못해 이전 값으로 되돌렸습니다. 잠시 후 다시 시도해 주세요.
          </span>
        )}
      </div>

      <ol
        ref={weekRef}
        className="-mx-5 mt-2 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0"
      >
        {dates.map((date, i) => (
          <li
            key={date}
            aria-current={date === today ? "date" : undefined}
            className="w-40 shrink-0 snap-start rounded-2xl border border-white/70 bg-white/45 p-3 aria-[current=date]:border-orange-400 lg:w-auto lg:min-w-0 dark:border-white/10 dark:bg-white/5 dark:aria-[current=date]:border-orange-400"
          >
            <h2 className="text-center text-[15px] font-bold text-stone-900 tabular-nums dark:text-stone-50">
              {shortDate(date)} ({weekdays[i]})
            </h2>
            <div className="mt-3 flex flex-col gap-4">
              {mealTypes.map(({ id, label }) => (
                <MealSlot
                  key={id}
                  label={label}
                  fullLabel={`${longDate(date)} ${label}`}
                  value={(loaded && meals[date]?.[id]) || ""}
                  menus={menus}
                  disabled={!loaded}
                  onChange={(menu) => changeMeal(date, id, menu)}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
