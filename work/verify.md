# 데이터 검증 메모 (2026-07-10)

## 확인 사항
- 원본 gviz URL 그대로 로드 시: 헤더 + 첫 13개 과정(001~301)이 **한 레코드로 뭉쳐짐** → 파싱 깨짐.
- 원인: gviz의 자동 헤더 행 추론 오류.
- **해결**: URL에 `&headers=1` 추가 → 헤더 1행 + 데이터 32행 + 17열 정상 파싱.

## 정상 URL
```
https://docs.google.com/spreadsheets/d/1EXoSx0P8tWqRGWQVshRFH-CUbtpoN4dc7jg2sjXVn5M/gviz/tq?tqx=out:csv&sheet=data&headers=1
```

## 검증 결과
- 과정 수: 32
- 컬럼(17): 과정코드, 과정명, 분야, 대상, 이수구분, 교육방식, 교육시간, 정원, 교육기간, 신청기간, 담당부서, 한줄소개, 상세소개, 학습목표, 주요내용, 신청링크, 문의
- distinct 값은 `작업기획서.md` §1 참조.
- `data-sample.csv`: 위 URL로 받은 정상 파싱본 (참고용, 코드에는 넣지 않음).
