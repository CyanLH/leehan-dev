# 이한 · 프론트엔드 엔지니어

설산과 타이포그래피를 겹친 Ridgeline이 홈 화면이다. 대표 사례에서는 LAKUS와 enbrix의 성능 개선을, 전체 프로젝트 색인에서는 AI-Kive를 포함한 아홉 서비스의 구현 기록을 읽을 수 있다.

## 실행

검증 환경은 Node.js 24.24.0이다. 저장소 루트에서 잠금 파일로 설치한다.

```sh
npm ci
npm run dev
```

## 프로덕션 검증

```sh
npm run build
npm run typecheck
npm run lint
npm run format:check
npm run test:unit
npm audit --omit=dev
npm audit
npx playwright install chrome webkit
npm run test:e2e
```

브라우저 테스트는 기본적으로 로컬 3250번 포트에서 프로덕션 서버를 띄운다. 기존 서버를 사용하려면 `PORTFOLIO_TEST_URL`을 지정한다. 프로덕션 서버 실행 명령은 `npm run start`다. 공개용 사진과 폰트는 `public/`에 있다. 촬영 원본, 로컬 검토 자료, 환경 파일 없이 빌드할 수 있다.

## Liquid Glass 유지보수

[MIT 라이선스 원본](https://github.com/bilalgursen/liquid-glass)의 셰이더와 광학 상수는 유지한다. UI SDK 두 패키지는 같은 `0.1.0-beta.13`을 사용한다. 아래 파일에는 로컬 수정이 있다. 표의 SHA-256 앞 16자리는 패치 전 registry 사본 기준이다.

| 파일              | 원본 식별값        | 변경 이유                                                                           |
| ----------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `engine.ts`       | `204cd470a79e5655` | 엔진 소유의 전역 구독과 프레임을 손실 시 종료하고 포인터 해제 시 DOM 참조를 비운다. |
| `glass-layer.tsx` | `753e76d20341a800` | 레이어의 이미지 대기와 측정 작업을 엔진 수명에 맞춘다.                              |
| `glass-lens.tsx`  | `3eea7db919cba35a` | 렌즈의 입력 구독과 색상 갱신 타이머를 정리한다.                                     |
| `glass-popup.tsx` | `a3c67faf6c6d0a4e` | 선택기와 팝업의 뷰를 해제하고 복구 시 다시 연결한다.                                |
| `dom-snapshot.ts` | `b3a0eadfa044915a` | 원래 이미지의 반응형 후보를 기다리고 뷰가 사라지면 대기 중인 콜백을 취소한다.       |

앱에서 엔진 내부의 캔버스, 미디어 쿼리, 이미지 복사 캐시를 해제할 수 없어 해당 코드 안에서 수명을 관리한다. 손실 시 CSS로 전환한다. 브라우저가 복구하면 같은 캔버스에 재연결하고, 새 뷰 마운트가 먼저 발생하면 이전 복구 구독을 해제한 뒤 새 엔진 하나를 공유한다.

업데이트할 때는 원본과 로컬 변경을 파일별로 비교한다. 상류에서 해결된 부분은 중복 패치를 제거하고 나머지만 이식한다. TypeScript 검사와 두 브라우저의 `tests/e2e/material.spec.mjs`를 실행한 뒤, 반복 손실과 페이지 왕복에서 GC 후 엔진 수와 리스너가 늘지 않는지 확인한다.
