/* =========================================================
   2026 부산대 직무연수 안내 — 공통 로직 (F1 로드 · 유틸)
   데이터는 코드에 넣지 않고 구글 시트에서 실시간 로드한다.
   ========================================================= */

/* 구글 시트 gviz CSV — 반드시 &headers=1 로 헤더 1행을 강제해야 정상 파싱됨 */
const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1EXoSx0P8tWqRGWQVshRFH-CUbtpoN4dc7jg2sjXVn5M/gviz/tq?tqx=out:csv&sheet=data&headers=1";

/* 분야 → 카드/그룹 좌측 컬러 바 색상 (편람 카테고리 색) */
const FIELD_COLORS = {
  "법정의무교육": "#B23B2E",
  "직무공통·문서": "#2C63E6",
  "예산·회계·계약": "#1F7A5A",
  "인사·노무": "#7A4FB5",
  "정보화·AI·데이터": "#0E7C86",
  "대학행정 특화": "#0A2A66",
  "소통·CS·민원": "#C2792B",
  "리더십·역량": "#A63A6B",
  "안전·보건": "#B5561F",
  "어학·글로벌": "#3C6E47",
};
const fieldColor = (name) => FIELD_COLORS[name] || "#0A2A66";

/* 이수구분 → 배지 클래스 */
const BADGE_CLASS = {
  "필수": "badge--req",
  "필수(해당자)": "badge--req-cond",
  "권장": "badge--rec",
  "선택": "badge--opt",
};
const badgeClass = (v) => BADGE_CLASS[v] || "badge--opt";

/* 정렬 우선순위 */
const ORDER_이수 = ["필수", "필수(해당자)", "권장", "선택"];

/* F1. 시트 로드 + PapaParse 파싱 → 과정 객체 배열 */
async function loadCourses() {
  const res = await fetch(SHEET_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("시트를 불러오지 못했습니다 (HTTP " + res.status + ")");
  const text = await res.text();
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  const rows = parsed.data
    .map((row) => {
      const clean = {};
      for (const k in row) clean[String(k).trim()] = (row[k] ?? "").toString().trim();
      return clean;
    })
    .filter((r) => r["과정코드"]);
  if (!rows.length) throw new Error("불러온 과정이 없습니다.");
  return rows;
}

/* 데이터에서 필터 옵션 자동 추출 (하드코딩 금지) */
function distinctValues(courses, key, order) {
  const seen = [];
  for (const c of courses) {
    const v = (c[key] || "").trim();
    if (v && !seen.includes(v)) seen.push(v);
  }
  if (order) {
    seen.sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }
  return seen;
}

/* 항목 리스트 분해.
   시트는 가운뎃점을 두 가지로 쓴다:
   - 항목 구분자: 앞뒤 공백이 있는 " · "
   - 항목 내부 연결: 공백 없는 "·" (예: "데이터 분석·시각화")
   따라서 앞뒤 공백이 있는 가운뎃점(또는 슬래시)에서만 나눈다. */
function splitList(text) {
  return (text || "")
    .split(/\s+[·•/]\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/* 안전한 텍스트 삽입 */
function esc(s) {
  return (s ?? "").replace(/[&<>"']/g, (m) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])
  );
}
