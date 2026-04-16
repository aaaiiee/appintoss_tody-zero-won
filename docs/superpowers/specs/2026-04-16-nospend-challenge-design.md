# 오늘도 무지출 — Design Spec

- **문서 버전**: v1.0 (2026-04-16)
- **작성 목적**: AppsInToss 비게임 미니앱 "오늘도 무지출" MVP 구현을 위한 설계 스펙
- **범위**: MVP 1차 릴리스 (11개 핵심 기능)
- **작성자**: Product + Eng 공동
- **후속 산출물**: 구현 계획(plan.md)은 별도 작성 — 본 문서는 설계까지만 다룬다.

---

## 1. Product Overview

### 1.1 한 줄 정의
20대 자취생을 위한 **돼지저금통 캐릭터 성장형 무지출 챌린지 미니앱**. 친구방에서 서로의 0원 인증을 공유하며 연속일수(streak)를 쌓는다.

### 1.2 핵심 가치 제안
- **셀프디스 + 귀여움 톤**: "오늘도 0원이라 다행이다 🐷" 같은 자기비하 유머 + 파스텔 핑크 캐릭터
- **캐릭터 성장 욕구**: 꼬물이(아기돼지) → 돼지 → 황금돼지 진화가 streak 유지 동기
- **친구방 사회적 압박**: 4~8명 소규모 방, 누가 실패했는지 실시간으로 보임
- **실제 보상**: 토스포인트(1P=1원) 지급, 보상형 광고 시청으로 5P 추가

### 1.3 타겟 페르소나
- **메인**: 20대 자취생 여성/남성, 월말 잔고 부족, 인스타에서 가계부 인증 보는 사람
- **서브**: 직장인 초년생, 커피값 줄이려는 사람

### 1.4 성공 지표 (MVP)
| 지표 | 목표 |
|------|------|
| D7 리텐션 | ≥ 35% |
| 일일 인증률 (방 참여자 중) | ≥ 60% |
| 평균 친구방 크기 | ≥ 3명 |
| 앱인토스 심사 통과 | 1회 반려 이내 |

---

## 2. MVP 기능 범위

### 2.1 포함 (MVP — 11개)
1. **토스 로그인** (mTLS OAuth + 앱 자체 JWT 발급)
2. **친구방 생성** (방 이름, 최대 8명, 초대 링크 발급)
3. **친구방 초대/참여** (`getTossShareLink()` 기반 공유)
4. **친구방 탈퇴**
5. **일일 인증** (셀프 선언 + 선택적 사진 인증)
6. **연속일수(streak) 카운터** (개인, 00:00 KST 기준 리셋)
7. **전국 연속일수 랭킹** (상위 100위, 본인 순위)
8. **한 줄 일기/피드** (친구방 피드, 인증 시 텍스트 첨부)
9. **푸시 알림** (아침 09:00 격려, 저녁 21:00 인증 리마인드)
10. **포인트 지급** (연속 유지 1P/일, 보상형 광고 시청 시 +5P)
11. **주 1회 면제권** (실패 1회 무효화, 매주 월요일 00:00 리필)

### 2.2 제외 (v2 이후)
- 계좌 연동 기반 자동 인증 (PG 데이터 신뢰성 검증 필요)
- 티어 시스템 (브론즈/실버/골드)
- 월말 잭팟 (월 누적 포인트 추첨)
- 스폰서 챌린지 (B2B)
- 챌린지 타입 다양화 (커피 안 마시기, 배달 안 하기 등)

### 2.3 의도적으로 하지 않는 것
- **외부 결제/링크 유도**: 앱인토스 심사 반려 사유
- **앱 설치 유도 문구**: 반려 사유
- **alert() / confirm()**: 반려 사유 → TDS Dialog 사용
- **자체 상단 헤더/백버튼**: 반려 사유 → 공통 네비게이션바만 사용

---

## 3. 정보 아키텍처 & 화면 구조

### 3.1 네비게이션 구조
```
공통 네비게이션바 (앱인토스 필수, granite.config.ts)
├─ withBackButton: true
├─ withHomeButton: true
└─ 앱 로고: "오늘도 무지출"

앱 내 하단 탭바 (4개)
├─ 🏠 홈         (메인: 내 캐릭터 + 오늘 인증 CTA)
├─ 🏆 랭킹       (전국 Top 100 + 내 순위)
├─ 👥 친구방     (내가 속한 방 리스트 + 피드)
└─ 👤 프로필     (내 기록, 면제권, 설정)
```

### 3.2 화면 리스트
| # | 화면 | 경로 | 주요 구성 |
|---|------|------|----------|
| S1 | 인트로 | `/` | 로고 + "시작하기" (로그인 진입 전) |
| S2 | 토스 로그인 | (SDK 호출) | appLogin — **사용자 액션 후** 호출 |
| S3 | 홈 | `/home` | 🐷 꼬물이 캐릭터 + streak + "오늘 0원 인증" CTA |
| S4 | 인증 모달 | `/home` 내 모달 | 셀프 선언 + 사진 첨부(선택) + 한줄 일기 |
| S5 | 랭킹 | `/ranking` | 전국 Top 100 리스트 + 내 순위 |
| S6 | 친구방 리스트 | `/rooms` | 내가 속한 방 카드 리스트 + "방 만들기" |
| S7 | 친구방 상세 | `/rooms/:id` | 멤버 오늘 인증 현황 + 피드 + 한줄 일기 |
| S8 | 방 만들기 | `/rooms/new` | 방 이름 + 규칙 미리보기 → 초대 링크 |
| S9 | 방 초대 수락 | `/invite/:code` | 방 정보 미리보기 → 참여 |
| S10 | 프로필 | `/profile` | 내 streak 기록, 면제권 잔량, 포인트, 로그아웃 |
| S11 | 보상형 광고 뷰 | 모달 | +5P 받기 버튼 → TossAds 보상형 |

### 3.3 첫 진입 플로우 (반려 예방 필수)
```
[S1 인트로] → 사용자가 "시작하기" 클릭
          → [S2 토스 로그인] appLogin() 호출
          → [S3 홈] 진입
          → 처음이면 "친구방 만들기" or "코드 입력" 권유 배너
```
**⚠️ 반려 금지 패턴: App mount 직후 appLogin() 호출 금지**

### 3.4 Direction A 확정 비주얼 톤
- **컬러**: Primary `#FF6B9D` (핑크), Secondary `#FFB84D` (황금돼지), Background `#FFF5F7 → #FFE4EC` 그라디언트
- **캐릭터**: 돼지 이모지 기반 MVP (v2에서 일러스트 외주), Lv별 크기/색 변화
- **톤**: 셀프디스 + 귀여움. 예: "오늘도 0원이라 다행이다 🐷", "지갑아 미안해 🙏"

---

## 4. 도메인 모델 & 데이터 스키마

### 4.1 엔티티
```
User
├─ id (PK, uuid)
├─ toss_ci (고유 식별자, Toss OAuth에서 발급)
├─ nickname (string, 기본: 토스 닉네임)
├─ character_level (int, default 1)
├─ character_name (string, default "꼬물이")
├─ total_points (int, default 0)
├─ exemption_tickets (int, default 1)
├─ current_streak (int, default 0)
├─ longest_streak (int, default 0)
├─ last_checkin_date (date, KST)
├─ created_at / updated_at

Room (친구방)
├─ id (PK, uuid)
├─ name (string, max 20자)
├─ invite_code (string, 8자 고유)
├─ owner_id (FK → User)
├─ max_members (int, default 8)
├─ created_at

RoomMember
├─ room_id (FK)
├─ user_id (FK)
├─ joined_at
└─ PK: (room_id, user_id)

Checkin (인증 기록)
├─ id (PK, uuid)
├─ user_id (FK)
├─ date (date, KST, 하루 1건 unique)
├─ status (enum: success | exemption | failed)
├─ photo_url (nullable, Supabase Storage)
├─ diary (string, max 100자, nullable)
├─ created_at
└─ UNIQUE (user_id, date)

PointTransaction
├─ id (PK, uuid)
├─ user_id (FK)
├─ amount (int, +/-)
├─ source (enum: daily_success | ad_reward | signup_bonus | streak_bonus)
├─ toss_payout_id (nullable, 비즈월렛 API 응답)
├─ created_at

AdView (광고 시청 기록, 중복 지급 방지)
├─ id (PK, uuid)
├─ user_id (FK)
├─ ad_type (enum: rewarded)
├─ view_date (date, KST)
├─ points_granted (int)
└─ UNIQUE (user_id, view_date) — 하루 1회 제한
```

### 4.2 비즈니스 규칙
- **Streak 계산**: `last_checkin_date`가 어제면 연속 유지, 오늘이면 이미 인증됨, 그 이전이면 초기화 (면제권 제외)
- **면제권 사용**: `status = exemption`으로 기록, streak 유지. 주당 1회 제한
- **리필**: cron 매주 월요일 00:00 KST → 모든 User `exemption_tickets = max(1, exemption_tickets + 1)` (최대 3 스택)
- **포인트 지급**: `status = success` → +1P, 광고 시청 → +5P (하루 1회), 7일/30일 연속 보너스 v2

### 4.3 인덱스
- `checkins(user_id, date DESC)` — 개인 히스토리 조회
- `users(current_streak DESC)` — 랭킹
- `room_members(room_id)` — 방 멤버 조회

---

## 5. 시스템 아키텍처

### 5.1 스택
| Layer | 선택 | 이유 |
|-------|------|------|
| Client | React 18 + Vite + TypeScript | AppsInToss 보일러플레이트 표준 |
| State | TanStack Query + Zustand | 서버 상태/로컬 상태 분리 |
| Design | TDS Mobile (@toss/tds-mobile) | 비게임 미니앱 권장(UX 일관성) |
| Backend | Vercel Serverless Functions | 간단한 REST, 초기 스케일 대응 |
| DB | Supabase (Postgres) | RLS로 멀티테넌시, Storage 내장 |
| Storage | Supabase Storage | 사진 인증 업로드 |
| Auth | Toss OAuth mTLS + 앱 자체 JWT | 심사 규칙 준수 (토스 토큰 서버 전용) |
| Push | AppsInToss SDK 푸시 | 미니앱 내장 |
| Ads | TossAds (보상형 + 배너) | IntegratedAd v2 |
| Payout | 비즈월렛 Promotion API | 토스포인트 지급 |

### 5.2 고수준 다이어그램
```
[앱인토스 SDK]         [Client React+Vite]
     │                       │
     │── appLogin ────────── ▼
     │              ┌────────────────┐
     │              │  JWT (앱 자체)  │
     │              └────────────────┘
     │                       │
     │              [Vercel Functions /api/*]
     │                       │
     │         ┌─────────────┼─────────────┐
     │         ▼             ▼             ▼
     │    [Supabase DB]  [Toss OAuth]  [비즈월렛]
     │    (Postgres +    (mTLS, 서버    (포인트
     │     Storage +      전용)          지급)
     │     RLS)
     │
     └── [TossAds SDK] ──────┐
                             ▼
                         [광고 서버]
```

### 5.3 인증 흐름 (심사 필수 패턴)
```
1. [S1 인트로] → 사용자 "시작하기" 클릭
2. Client: dynamic import('@apps-in-toss/web-framework')
           → appLogin.isSupported() 체크
           → appLogin() 호출 (authorization code 획득)
3. Client → POST /api/auth/login { code }
4. Server:
   a. Toss OAuth token endpoint에 code 교환 (mTLS)
   b. AccessToken/RefreshToken을 서버 DB에만 저장 (절대 클라이언트 전달 금지)
   c. user_info 조회 → users 테이블 upsert
   d. 앱 자체 JWT 발급 (payload: user_id, exp: 14d)
5. Client: JWT 저장 (localStorage), 이후 모든 /api 호출에 Authorization: Bearer <jwt>
```

### 5.4 API 엔드포인트 (MVP)
| Method | Path | 설명 |
|--------|------|------|
| POST | /api/auth/login | 토스 OAuth code → 앱 JWT |
| POST | /api/auth/unlink | 연동 해제 콜백 |
| GET | /api/me | 내 프로필 + streak + points |
| POST | /api/checkins | 오늘 인증 (photo, diary, useExemption) |
| GET | /api/checkins?month=YYYY-MM | 내 월간 히스토리 |
| POST | /api/rooms | 친구방 생성 |
| GET | /api/rooms | 내가 속한 방 리스트 |
| GET | /api/rooms/:id | 방 상세 + 멤버 오늘 현황 + 피드 |
| POST | /api/rooms/:id/join | 초대 코드로 참여 |
| DELETE | /api/rooms/:id/leave | 탈퇴 |
| GET | /api/ranking | 전국 Top 100 + 내 순위 |
| POST | /api/ads/reward | 광고 시청 완료 → +5P |
| POST | /api/points/payout | 포인트 토스포인트 환급 (v2에서 자동, MVP는 누적만) |

---

## 6. 주요 유저 플로우

### 6.1 일일 인증 플로우
```
[S3 홈] "오늘 0원 인증하기" 탭
  → [S4 인증 모달]
      ├─ 필수: "오늘 0원 썼어요" 체크
      ├─ 선택: 사진 첨부 (Supabase Storage)
      ├─ 선택: 한 줄 일기 (100자)
      └─ "인증하기" 탭
  → POST /api/checkins
      ├─ UNIQUE (user_id, date) 위반 시 이미 인증
      ├─ streak 계산 및 업데이트
      ├─ +1P 지급
      └─ character_level 상승 체크
  → 성공 화면: "🎉 Lv.3 꼬물이로 진화했어요!" (TDS Dialog)
  → 홈 리턴, 친구방에 자동 반영
```

### 6.2 실패 처리 플로우
```
23:59 지남 (KST) → 서버 cron 00:05 실행
  → 어제 인증 없는 user 조회
      ├─ exemption_tickets > 0 → 자동 사용? NO, 사용자 선택
      └─ 다음날 앱 진입 시 "어제 깜빡하셨네요" 모달
          ├─ "면제권 쓰기" → status=exemption, streak 유지
          └─ "괜찮아, 다시 시작" → streak = 0
```

### 6.3 친구방 초대 플로우 (앱인토스 공유 API 필수)
```
[S7 친구방 상세] "친구 초대" 탭
  → getTossShareLink({ path: '/invite/:code' })
  → share API 호출 (토스 공유 시트)
  → 친구가 링크 클릭 → 앱인토스 열림
  → [S9 방 초대 수락] 방 미리보기 + "참여하기"
  → POST /api/rooms/:id/join
  → [S7 친구방 상세] 진입
```

### 6.4 광고 보상 플로우
```
[S3 홈] "광고 보고 +5P" 배너 탭 (하루 1회만 노출)
  → TossAds.loadFullScreenAd() ← 필수 순서
  → TossAds.showFullScreenAd()
  → userEarnedReward 이벤트 수신
  → POST /api/ads/reward
      ├─ UNIQUE (user_id, view_date) 체크
      └─ +5P 지급
  → "5P 받았어요!" TDS Dialog
```

---

## 7. 앱인토스 심사 준수 체크 (설계 레벨)

### 7.1 NEVER (이번 설계에 반영 완료)
- [x] alert/confirm/prompt 미사용 → TDS Dialog / shadcn AlertDialog
- [x] 자체 헤더/백버튼 없음 → 공통 네비게이션바만
- [x] 핀치줌 차단 → index.html viewport meta 고정
- [x] appLogin 앱 시작 시 호출 안 함 → S1 인트로 후 사용자 액션
- [x] 토스 OAuth 토큰 클라이언트 노출 안 함 → 서버 DB 전용
- [x] 외부 브라우저/앱 유도 없음 → 전부 인앱 완결
- [x] 앱 설치 유도 문구 없음
- [x] 모노톤 액세서리 아이콘만 (초대 공유 아이콘 모노톤)

### 7.2 ALWAYS (필수 이행)
- [x] `navigationBar.withBackButton: true`, `withHomeButton: true`
- [x] S1 인트로 화면에서 백버튼 = 앱 종료 (리프레시 X)
- [x] 브랜드명 "오늘도 무지출" 전 위치 통일 (granite.config.ts, index.html title/og, 공유 메시지)
- [x] Primary color `#FF6B9D` (6자리 hex)
- [x] 앱인토스 연동 해제 콜백 구현 (`/api/auth/unlink`)
- [x] 권한 요청 없음 (카메라는 OS 기본 파일 선택기 사용 — 권한 바텀시트 불필요)

### 7.3 CONDITIONAL (해당 기능 구현 시)
- [ ] 광고: `loadFullScreenAd` → `showFullScreenAd` 순서 준수 (구현 단계에서 검증)
- [ ] 공유: `getTossShareLink` → `share` API 사용

---

## 8. 에러 처리 & 엣지 케이스

### 8.1 공통 에러 전략
- 네트워크 실패: TanStack Query 재시도 3회, 최종 실패 시 TDS Toast "네트워크가 불안정해요"
- 401 JWT 만료: 자동 재로그인 플로우 (S2로 이동)
- 500: TDS Dialog "잠시 후 다시 시도해주세요" + Sentry 로깅

### 8.2 도메인 엣지 케이스
| 상황 | 처리 |
|------|------|
| 같은 날 인증 2회 시도 | UNIQUE 제약 → 409 Conflict → "오늘은 이미 인증했어요" Toast |
| 자정 경계 인증 (23:59 → 00:00) | 서버 시간(KST) 기준 판단, 클라이언트 시간 무시 |
| 친구방 정원(8명) 초과 | 409 → "방이 가득 찼어요" Dialog |
| 방 소유자 탈퇴 | 다음 오래된 멤버가 자동 owner 승계, 멤버 0명이면 방 삭제 |
| 사진 업로드 실패 | 텍스트만으로 인증 완료 처리, 재업로드 버튼 제공 |
| 면제권 0개 + 실패 | streak 리셋 후 "다시 시작" 격려 화면 |
| 광고 로딩 실패 | "광고를 불러올 수 없어요" Toast, 포인트 미지급 |
| 토스 OAuth 연동 해제 | webhook 수신 → DB soft delete (탈퇴 7일 유예) |

---

## 9. 테스팅 전략

### 9.1 레이어별
- **단위(Unit)**: streak 계산 로직, 면제권 적용 로직, 포인트 트랜잭션 → bun test
- **통합(Integration)**: API 엔드포인트 × Supabase 테스트 DB
- **E2E**: Playwright — 로그인 → 인증 → 친구방 생성 → 랭킹 확인 플로우 1개
- **심사 예비 검증**: `/appintoss-nongame-launch-checklist` 스킬 최종 실행

### 9.2 TDD 우선순위
1. streak/면제권/포인트 계산 (비즈니스 로직 핵심)
2. 친구방 멤버십 RLS
3. UNIQUE 제약 기반 중복 방지

### 9.3 수동 QA (앱인토스 심사 시뮬레이션)
- 앱 설치 유도 문구 grep
- 모든 스킴 URL 수동 검증 (404 없음)
- 첫 진입 백버튼 → 앱 종료 확인
- 핀치줌 차단 실기기 확인

---

## 10. 보안 & 프라이버시

### 10.1 토큰 관리
- Toss AccessToken/RefreshToken: Supabase `toss_tokens` 테이블, RLS 차단, 서버 함수만 접근
- 앱 자체 JWT: HS256, secret은 Vercel env, 14일 만료, refresh는 재로그인

### 10.2 데이터 최소 수집
- 수집: toss_ci, 닉네임, 인증 사진(사용자 업로드), 한줄 일기
- 미수집: 실명, 주민번호, 금융정보

### 10.3 RLS 정책 (Supabase)
- `users`: 본인 레코드만 SELECT/UPDATE
- `checkins`: 본인 + 같은 방 멤버만 SELECT
- `rooms`, `room_members`: 멤버만 SELECT
- 모든 INSERT/DELETE는 서버 function에서 service_role 경유

---

## 11. 성능 목표
- 홈 초기 로드: < 2초 (3G 기준)
- 인증 API: p95 < 500ms
- 사진 업로드: 3MB 이하 강제 (클라이언트 리사이즈)
- 번들 크기: < 300KB gzip (main chunk)

---

## 12. 런칭 후 지표 수집
- AppsInToss 애널리틱스 (내장)
- Supabase Edge Functions 로그 → Sentry
- 포인트 지급 감사 로그 (`PointTransaction` 테이블)

---

## 13. Open Questions (v2 논의 대상)
- 친구방 최대 인원 확장 (8 → 15?)
- 챌린지 종료 조건 (현재 무한, 시즌제 도입?)
- 포인트 환급 UX (토스포인트 즉시 vs 누적 버튼)
- 캐릭터 일러스트 외주 비용/타임라인
- 구독형 프리미엄(광고 제거) — 심사 영향 검토

---

## 14. 변경 이력
| 날짜 | 버전 | 변경 | 작성자 |
|------|------|------|--------|
| 2026-04-16 | v1.0 | 초안 작성 (MVP 11개 기능, Direction A 확정) | brainstorming session |
