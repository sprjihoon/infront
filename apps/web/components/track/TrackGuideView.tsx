"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { GuideSection, GuideTab } from "@/lib/track-guide";

const FOLDED_SECTIONS = new Set(["조회가 안 될 때", "자주 묻는 질문", "EMS 참고 자료", "EMS 규격·요금 참고 자료"]);

function placeCell(value: string) {
  const match = value.match(/^([A-Z]{2})\s+(.+)$/);
  if (!match) return value;
  return (
    <span>
      <span className="font-bold text-gray-900">{match[1]}</span>
      <span className="ml-1">{match[2]}</span>
    </span>
  );
}

function TabBody({ tab, foldCards = false }: { tab: GuideTab; foldCards?: boolean }) {
  let number = 0;
  return (
    <div className="space-y-4">
      {tab.groups.map((item, groupIndex) => {
        const numbered = Boolean(item.title);
        if (numbered) number += 1;
        return (
          <div key={`${item.title}-${groupIndex}`} className="space-y-2">
            {numbered && (
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                  {number}
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">{item.title}</p>
                  {item.subtitle && <p className="text-[11px] text-gray-400">{item.subtitle}</p>}
                </div>
              </div>
            )}
            {item.cards.map((entry, cardIndex) => (
              foldCards ? (
                <details key={`${entry.title}-${cardIndex}`} className="group/card rounded-xl border border-gray-100 px-3 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">{entry.title}</span>
                      {entry.badge && (
                        <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">
                          {entry.badge}
                        </span>
                      )}
                    </span>
                    <ChevronDown size={14} className="shrink-0 text-gray-400 transition-transform group-open/card:rotate-180" />
                  </summary>
                  {entry.body && <p className="mt-2 text-xs leading-relaxed text-gray-500">{entry.body}</p>}
                </details>
              ) : (
                <div key={`${entry.title}-${cardIndex}`} className="rounded-xl border border-gray-100 px-3 py-3">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{entry.title}</p>
                    {entry.badge && (
                      <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">
                        {entry.badge}
                      </span>
                    )}
                  </div>
                  {entry.body && <p className="mt-1 text-xs leading-relaxed text-gray-500">{entry.body}</p>}
                </div>
              )
            ))}
          </div>
        );
      })}
      {tab.table && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400">
                {tab.table.headers.map((header, index) => (
                  <th key={index} className="py-2 pr-3 font-semibold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tab.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-gray-50 text-gray-700">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="py-2 pr-3 align-top">{placeCell(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab.note && <p className="text-[11px] leading-relaxed text-gray-400">{tab.note}</p>}
    </div>
  );
}

function Section({ section }: { section: GuideSection }) {
  const visibleTabs = section.tabs.filter((item) => item.label || section.tabs.length > 1);
  const [index, setIndex] = useState(0);
  const current = section.tabs[index] ?? section.tabs[0];
  if (!current) return null;
  const tabs = visibleTabs.length > 1 && (
    <div className="flex gap-1 overflow-x-auto rounded-full bg-gray-100 p-1">
      {section.tabs.map((item, tabIndex) => (
        <button
          key={`${item.label}-${tabIndex}`}
          type="button"
          onClick={() => setIndex(tabIndex)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
            tabIndex === index ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
  const intro = section.intro && <p className="text-xs leading-relaxed text-gray-500">{section.intro}</p>;
  const nestedTabs = visibleTabs.length > 1 && section.tabs.every((item) => item.label);
  if (FOLDED_SECTIONS.has(section.title)) {
    return (
      <section className="rounded-2xl bg-white shadow-sm">
        <details className="group/section">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
            <h2 className="text-base font-bold text-gray-900">{section.title}</h2>
            <ChevronDown size={16} className="shrink-0 text-gray-400 transition-transform group-open/section:rotate-180" />
          </summary>
          <div className="space-y-3 px-4 pb-4">
            {intro}
            {nestedTabs ? (
              section.tabs.map((item, tabIndex) => (
                <details key={`${item.label}-${tabIndex}`} className="group/card rounded-xl border border-gray-100">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
                    <span className="text-sm font-semibold text-gray-900">{item.label}</span>
                    <ChevronDown size={14} className="shrink-0 text-gray-400 transition-transform group-open/card:rotate-180" />
                  </summary>
                  <div className="px-3 pb-3">
                    <TabBody tab={item} />
                  </div>
                </details>
              ))
            ) : (
              <TabBody tab={current} foldCards />
            )}
          </div>
        </details>
      </section>
    );
  }
  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="text-base font-bold text-gray-900">{section.title}</h2>
      {intro}
      {tabs}
      <TabBody tab={current} />
    </section>
  );
}

export default function TrackGuideView({ sections }: { sections: GuideSection[] }) {
  return (
    <div className="space-y-3">
      {sections.map((section) => (
        <Section key={section.title} section={section} />
      ))}
    </div>
  );
}
