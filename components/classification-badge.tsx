"use client";

import { Classification } from "@/types";

const DEPARTMENT_ICONS: Record<string, string> = {
  "응급실": "🚨",
  "이비인후과": "👂",
  "호흡기내과": "🫁",
  "소화기내과": "🫃",
  "정형외과": "🦴",
  "피부과": "🩺",
  "신경과": "🧠",
  "순환기내과": "❤️",
  "소아청소년과": "👶",
  "산부인과": "👩",
  "안과": "👁️",
  "정신건강의학과": "🧘",
  "일반내과": "🏥",
};

const URGENCY_CONFIG = {
  "즉시": { bg: "bg-red-100", text: "text-red-700", border: "border-red-300", label: "🚨 즉시 방문" },
  "당일": { bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-300", label: "⚡ 당일 방문" },
  "수일내": { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-300", label: "📅 수일 내 방문" },
  "일반": { bg: "bg-green-100", text: "text-green-700", border: "border-green-300", label: "✅ 일반 방문" },
};

interface ClassificationBadgeProps {
  classification: Classification;
}

export default function ClassificationBadge({ classification }: ClassificationBadgeProps) {
  const urgency = URGENCY_CONFIG[classification.urgency_level];
  const deptIcon = DEPARTMENT_ICONS[classification.recommended_department] ?? "🏥";

  return (
    <div className="mt-3 p-3 bg-white border border-gray-200 rounded-xl space-y-2 text-sm">
      {classification.is_emergency && (
        <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-lg">🚨</span>
          <span className="font-semibold text-red-700">응급 상황입니다! 즉시 119에 연락하거나 응급실을 방문하세요.</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border font-medium ${urgency.bg} ${urgency.text} ${urgency.border}`}>
          {urgency.label}
        </span>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
          {deptIcon} {classification.recommended_department}
        </span>
      </div>

      {classification.symptoms.length > 0 && (
        <div className="flex flex-wrap gap-1">
          <span className="text-gray-500 text-xs mr-1 self-center">감지된 증상:</span>
          {classification.symptoms.map((s, i) => (
            <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs border border-gray-200">
              {s}
            </span>
          ))}
        </div>
      )}

      {classification.suspected_conditions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          <span className="text-gray-500 text-xs mr-1 self-center">의심 질환:</span>
          {classification.suspected_conditions.map((c, i) => (
            <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full text-xs border border-purple-200">
              {c}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
