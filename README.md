
# 🧭 하자루트 (Haja-Route)
**PM 업무 효율화를 위한 업무 자동화 및 트래킹 시스템**

## 🚀 Vercel 배포 방법

1. **GitHub 저장소 생성**: 이 파일들을 GitHub 저장소에 푸시합니다.
2. **Vercel 프로젝트 연결**: Vercel 대시보드에서 `Import Project`를 선택하고 해당 저장소를 연결합니다.
3. **환경 변수 설정 (중요)**:
   - 프로젝트 설정의 **Environment Variables** 섹션으로 이동합니다.
   - 키 이름을 `API_KEY`로 설정하고, [Google AI Studio](https://aistudio.google.com/app/apikey)에서 발급받은 Gemini API Key를 값으로 입력합니다.
4. **Deploy**: 배포 버튼을 누르면 자동으로 빌드 및 배포가 완료됩니다.

## 🛠 로컬 개발 환경 구축

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build
```

## 📝 주요 기능
- **√ 업무 트래킹**: 카테고리별 업무 내역 시트 관리
- **√ 업무 매뉴얼**: AI 기반 업무 프로세스 초안 생성
- **√ 업무 회고**: 4Ls 프레임워크 기반 AI 요약 및 인사이트 제공
- **√ To-do**: 직관적인 업무 우선순위 관리
