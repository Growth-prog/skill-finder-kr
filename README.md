# 나만의 스킬 탐색기
업무 목적을 한글로 검색하는 정적 AI 스킬 탐색기. 초기 16개 스킬의 요약, 업무 예시, 정성 평가, 설치 전 체크리스트를 제공한다. 생성형 AI 실시간 호출과 자동 설치는 없다.

- 시작: index.html을 브라우저에서 연다. GitHub Pages에서는 main 브랜치 / (root)를 배포 소스로 사용한다. 새 전용 저장소를 사용하며, 무료 플랜에서 Pages가 공개되므로 계정정보·개인 파일·키를 커밋하지 않는다.
- 변경: catalog.json, template.html, app.js, style.css 편집 후 python build.py 실행. 편집이 필요 없다면 index.html 및 .nojekyll만 업로드해도 동작한다.
- 인기: GitHub 공개 REST API에서 저장소 단위 별표·pushed_at을 방문 시 하루 한 번 갱신한다. 쿠키나 API 키가 필요하지 않다. 설치 횟수와 최근 인기는 skills.sh 원본 링크로 제공한다. 공개 정적 앱에 인증 토큰을 넣지 않는다. 데이터 수집 실패에도 검색·상세는 동작한다.
- 후보 발굴: 상세 펼침 시 Anthropic 공식 저장소 폴더 목록만 확인하고 최대 7일 캐시한다. 스킬 코드 또는 지시문은 실행하지 않는다. 미검토 목록을 공개 추천이나 안전 판정으로 취급하지 않는다.
- Sheets: 저장 목록 CSV 내보내기 → 비공개 Google Sheets에서 수정 → CSV로 저장 → 앱에서 가져오기. ID, 저장 열만 읽으므로 다른 셀이나 원본 설명은 반영하지 않는다. 저장 목록은 기기 내 브라우저 저장소에 있으며 서버에 전송하지 않는다.
- 출처: github.com/anthropics/skills, github.com/vercel-labs/skills, remotion.dev/docs/ai/skills, skills.sh. 다운로드ㆍ설치는 원본 안내를 따른다.
