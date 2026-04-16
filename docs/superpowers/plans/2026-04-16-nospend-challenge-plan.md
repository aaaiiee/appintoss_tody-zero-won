# 오늘도 무지출 Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** AppsInToss 비게임 미니앱 "오늘도 무지출" MVP(11개 기능)를 심사 통과 가능한 상태로 구현한다.

**Architecture:** React+Vite+TS 클라이언트 + Vercel Serverless Functions 백엔드 + Supabase(Postgres/Storage). 토스 OAuth는 mTLS로 서버 전용, 클라이언트는 앱 자체 JWT만 보유. TDD 우선, 비즈니스 로직(streak/면제권/포인트)부터 작성.

**Tech Stack:** React 18, Vite, TypeScript, TanStack Query, Zustand, TDS Mobile, Supabase, Vercel Functions, @apps-in-toss/web-framework, TossAds, bun test, Playwright

**Spec:** [docs/superpowers/specs/2026-04-16-nospend-challenge-design.md](../specs/2026-04-16-nospend-challenge-design.md)

---

## File Structure

### Client (`src/`)
```
src/
├── main.tsx                     # Vite 진입점
├── App.tsx                      # Router + Provider 셋업
├── config/
│   └── env.ts                   # 환경변수 파싱
├── lib/
│   ├── api.ts                   # fetch wrapper + JWT 주입
│   ├── auth.ts                  # appLogin 호출 + JWT 저장
│   ├── toss-sdk.ts              # SDK dynamic import 헬퍼
│   └── format.ts                # 날짜/숫자 포맷
├── stores/
│   └── auth-store.ts            # Zustand: JWT, user
├── hooks/
│   ├── useMe.ts                 # GET /api/me
│   ├── useCheckin.ts            # POST /api/checkins
│   ├── useRooms.ts              # 친구방 hooks
│   ├── useRanking.ts            # 랭킹
│   └── useAdReward.ts           # 광고 보상
├── screens/
│   ├── IntroScreen.tsx          # S1
│   ├── HomeScreen.tsx           # S3
│   ├── CheckinModal.tsx         # S4
│   ├── RankingScreen.tsx        # S5
│   ├── RoomListScreen.tsx       # S6
│   ├── RoomDetailScreen.tsx     # S7
│   ├── RoomCreateScreen.tsx     # S8
│   ├── InviteAcceptScreen.tsx   # S9
│   └── ProfileScreen.tsx        # S10
├── components/
│   ├── PigCharacter.tsx         # 돼지 캐릭터 + Lv
│   ├── StreakBadge.tsx          # 🔥 N일 연속
│   ├── BottomTabBar.tsx         # 4 탭
│   ├── PointBadge.tsx           # 포인트 표시
│   └── ExemptionTicket.tsx      # 면제권 UI
└── styles/
    └── theme.ts                 # 컬러/타이포 상수
```

### Server (`api/`) — Vercel Serverless
```
api/
├── auth/
│   ├── login.ts                 # POST: code → JWT
│   └── unlink.ts                # POST: 연동 해제 콜백
├── me/
│   └── index.ts                 # GET: 내 프로필
├── checkins/
│   └── index.ts                 # POST/GET
├── rooms/
│   ├── index.ts                 # GET 리스트, POST 생성
│   ├── [id].ts                  # GET 상세
│   ├── [id]/join.ts             # POST
│   └── [id]/leave.ts            # DELETE
├── ranking/
│   └── index.ts                 # GET Top 100
├── ads/
│   └── reward.ts                # POST: 광고 시청 → +5P
└── _lib/
    ├── supabase.ts              # service_role 클라이언트
    ├── jwt.ts                   # sign/verify
    ├── toss-oauth.ts            # mTLS code 교환
    ├── streak.ts                # streak 계산 로직
    ├── points.ts                # 포인트 트랜잭션
    └── auth-middleware.ts       # JWT 검증 헬퍼
```

### Database (`supabase/migrations/`)
```
supabase/
├── migrations/
│   ├── 0001_init_users.sql
│   ├── 0002_init_rooms.sql
│   ├── 0003_init_checkins.sql
│   ├── 0004_init_points.sql
│   ├── 0005_init_ads.sql
│   ├── 0006_rls_policies.sql
│   └── 0007_cron_exemption_refill.sql
└── seed.sql
```

### Tests (`tests/`)
```
tests/
├── unit/
│   ├── streak.test.ts
│   ├── points.test.ts
│   └── exemption.test.ts
├── integration/
│   ├── auth.test.ts
│   ├── checkins.test.ts
│   └── rooms.test.ts
└── e2e/
    └── happy-path.spec.ts
```

### Config
- `granite.config.ts` — navigationBar, brand, scheme
- `index.html` — viewport meta (핀치줌 차단), title
- `vercel.json` — Functions config
- `.env.example` — 필요 키 명시

---

## Chunk 0: Project Bootstrap & 심사 기본 세팅

### Task 0.1: Harness 초기화 검증

**Files:**
- Verify: `granite.config.ts`, `index.html`, `package.json`

- [ ] **Step 1: 현 boilerplate 상태 확인**

```bash
ls -la granite.config.ts index.html package.json
```
Expected: 모두 존재 (앱인토스 보일러플레이트 기준)

- [ ] **Step 2: granite.config.ts 갱신**

```typescript
// granite.config.ts
import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'today-no-spend',
  brand: {
    displayName: '오늘도 무지출',
    primaryColor: '#FF6B9D',
    icon: './assets/icon-600x600.png',
    bridgeColorMode: 'basic',
  },
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
  },
  scheme: 'today-no-spend',
  permissions: [],
  plugins: [],
});
```

- [ ] **Step 3: index.html viewport 고정 (핀치줌 차단)**

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>오늘도 무지출</title>
<meta property="og:title" content="오늘도 무지출">
```

- [ ] **Step 4: 의존성 추가**

```bash
bun add @tanstack/react-query zustand @toss/tds-mobile react-router-dom
bun add -d @types/node
```
Expected: 설치 성공

- [ ] **Step 5: 커밋**

```bash
git add granite.config.ts index.html package.json bun.lockb
git commit -m "chore: bootstrap mini-app config (브랜딩+navbar+viewport)"
```

### Task 0.2: 환경변수 스캐폴딩

**Files:**
- Create: `.env.example`, `src/config/env.ts`

- [ ] **Step 1: .env.example 작성**

```bash
# .env.example
# Toss OAuth (서버 전용)
TOSS_OAUTH_CLIENT_ID=
TOSS_OAUTH_CLIENT_SECRET=
TOSS_MTLS_CERT_PEM=
TOSS_MTLS_KEY_PEM=

# 비즈월렛 (포인트 지급)
TOSS_BIZWALLET_API_KEY=

# Supabase
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# JWT
JWT_SECRET=

# Client (VITE_ prefix)
VITE_API_BASE=/api
VITE_TOSS_ADS_APP_ID=
```

- [ ] **Step 2: src/config/env.ts**

```typescript
export const env = {
  apiBase: import.meta.env.VITE_API_BASE ?? '/api',
  tossAdsAppId: import.meta.env.VITE_TOSS_ADS_APP_ID ?? '',
} as const;

if (!env.tossAdsAppId && import.meta.env.PROD) {
  console.warn('VITE_TOSS_ADS_APP_ID is not set');
}
```

- [ ] **Step 3: 커밋**

```bash
git add .env.example src/config/env.ts
git commit -m "chore: env scaffolding"
```

### Task 0.3: Supabase 로컬 개발 환경

**Files:**
- Create: `supabase/config.toml` (auto), `supabase/seed.sql`

- [ ] **Step 1: Supabase CLI 초기화**

```bash
bunx supabase init
```
Expected: `supabase/` 디렉터리 생성

- [ ] **Step 2: 로컬 supabase 부팅**

```bash
bunx supabase start
```
Expected: `supabase status` URL 출력

- [ ] **Step 3: 커밋**

```bash
git add supabase/
git commit -m "chore: supabase local init"
```

---

## Chunk 1: Database Schema (Migrations)

### Task 1.1: users 테이블

**Files:**
- Create: `supabase/migrations/0001_init_users.sql`

- [ ] **Step 1: 테스트 SQL 작성 (검증용)**

```sql
-- supabase/migrations/0001_init_users.sql
create extension if not exists "uuid-ossp";

create table users (
  id uuid primary key default uuid_generate_v4(),
  toss_ci text unique not null,
  nickname text not null,
  character_level int not null default 1,
  character_name text not null default '꼬물이',
  total_points int not null default 0,
  exemption_tickets int not null default 1,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_checkin_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index users_streak_idx on users (current_streak desc);
create index users_toss_ci_idx on users (toss_ci);
```

- [ ] **Step 2: 마이그레이션 적용**

```bash
bunx supabase db reset
```
Expected: `0001_init_users` applied 출력

- [ ] **Step 3: 커밋**

```bash
git add supabase/migrations/0001_init_users.sql
git commit -m "feat(db): users table"
```

### Task 1.2: rooms / room_members 테이블

**Files:**
- Create: `supabase/migrations/0002_init_rooms.sql`

- [ ] **Step 1: SQL 작성**

```sql
create table rooms (
  id uuid primary key default uuid_generate_v4(),
  name text not null check (char_length(name) <= 20),
  invite_code text unique not null,
  owner_id uuid not null references users(id) on delete cascade,
  max_members int not null default 8,
  created_at timestamptz not null default now()
);

create table room_members (
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index room_members_room_idx on room_members(room_id);
create index room_members_user_idx on room_members(user_id);
create index rooms_invite_code_idx on rooms(invite_code);
```

- [ ] **Step 2: 적용**

```bash
bunx supabase db reset
```

- [ ] **Step 3: 커밋**

```bash
git add supabase/migrations/0002_init_rooms.sql
git commit -m "feat(db): rooms + room_members"
```

### Task 1.3: checkins 테이블

**Files:**
- Create: `supabase/migrations/0003_init_checkins.sql`

- [ ] **Step 1: SQL 작성**

```sql
create type checkin_status as enum ('success', 'exemption', 'failed');

create table checkins (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  date date not null,
  status checkin_status not null,
  photo_url text,
  diary text check (char_length(diary) <= 100),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index checkins_user_date_idx on checkins(user_id, date desc);
```

- [ ] **Step 2: 적용 + 커밋**

```bash
bunx supabase db reset
git add supabase/migrations/0003_init_checkins.sql
git commit -m "feat(db): checkins table"
```

### Task 1.4: point_transactions / ad_views

**Files:**
- Create: `supabase/migrations/0004_init_points.sql`, `0005_init_ads.sql`

- [ ] **Step 1: 0004 작성**

```sql
create type point_source as enum ('daily_success', 'ad_reward', 'signup_bonus', 'streak_bonus');

create table point_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  amount int not null,
  source point_source not null,
  toss_payout_id text,
  created_at timestamptz not null default now()
);

create index point_tx_user_idx on point_transactions(user_id, created_at desc);
```

- [ ] **Step 2: 0005 작성**

```sql
create type ad_type as enum ('rewarded');

create table ad_views (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  ad_type ad_type not null,
  view_date date not null,
  points_granted int not null,
  created_at timestamptz not null default now(),
  unique (user_id, view_date)
);
```

- [ ] **Step 3: 적용 + 커밋**

```bash
bunx supabase db reset
git add supabase/migrations/0004_init_points.sql supabase/migrations/0005_init_ads.sql
git commit -m "feat(db): points + ad_views"
```

### Task 1.5: RLS 정책

**Files:**
- Create: `supabase/migrations/0006_rls_policies.sql`

- [ ] **Step 1: 작성**

```sql
alter table users enable row level security;
alter table rooms enable row level security;
alter table room_members enable row level security;
alter table checkins enable row level security;
alter table point_transactions enable row level security;
alter table ad_views enable row level security;

-- 모든 INSERT/UPDATE/DELETE는 service_role(서버)만
-- SELECT는 본인 + 같은 방 멤버까지 허용

create policy users_select_self on users
  for select using (auth.uid()::text = id::text);

create policy rooms_select_member on rooms
  for select using (
    exists (
      select 1 from room_members
      where room_members.room_id = rooms.id
      and room_members.user_id::text = auth.uid()::text
    )
  );

create policy room_members_select_member on room_members
  for select using (
    exists (
      select 1 from room_members rm2
      where rm2.room_id = room_members.room_id
      and rm2.user_id::text = auth.uid()::text
    )
  );

create policy checkins_select_room_mate on checkins
  for select using (
    user_id::text = auth.uid()::text
    or exists (
      select 1 from room_members rm
      where rm.user_id = checkins.user_id
      and rm.room_id in (
        select room_id from room_members where user_id::text = auth.uid()::text
      )
    )
  );

create policy point_tx_select_self on point_transactions
  for select using (user_id::text = auth.uid()::text);

create policy ad_views_select_self on ad_views
  for select using (user_id::text = auth.uid()::text);
```

- [ ] **Step 2: 적용 + 커밋**

```bash
bunx supabase db reset
git add supabase/migrations/0006_rls_policies.sql
git commit -m "feat(db): RLS policies"
```

---

## Chunk 2: 비즈니스 로직 (TDD 우선)

### Task 2.1: streak 계산

**Files:**
- Create: `api/_lib/streak.ts`, `tests/unit/streak.test.ts`

- [ ] **Step 1: 실패 테스트 작성**

```typescript
// tests/unit/streak.test.ts
import { describe, it, expect } from 'bun:test';
import { computeNextStreak } from '../../api/_lib/streak';

describe('computeNextStreak', () => {
  it('returns 1 when no previous checkin', () => {
    expect(computeNextStreak({ lastDate: null, current: 0, today: '2026-04-16' })).toBe(1);
  });

  it('increments when last checkin was yesterday', () => {
    expect(computeNextStreak({ lastDate: '2026-04-15', current: 5, today: '2026-04-16' })).toBe(6);
  });

  it('keeps current when last checkin is today (idempotent)', () => {
    expect(computeNextStreak({ lastDate: '2026-04-16', current: 5, today: '2026-04-16' })).toBe(5);
  });

  it('resets to 1 when gap > 1 day', () => {
    expect(computeNextStreak({ lastDate: '2026-04-13', current: 9, today: '2026-04-16' })).toBe(1);
  });
});
```

- [ ] **Step 2: 실행 → FAIL 확인**

```bash
bun test tests/unit/streak.test.ts
```
Expected: `Cannot find module` 또는 `is not a function`

- [ ] **Step 3: 최소 구현**

```typescript
// api/_lib/streak.ts
export function computeNextStreak(args: {
  lastDate: string | null;
  current: number;
  today: string;
}): number {
  const { lastDate, current, today } = args;
  if (!lastDate) return 1;
  if (lastDate === today) return current;
  const last = new Date(lastDate);
  const now = new Date(today);
  const diffDays = Math.round((now.getTime() - last.getTime()) / 86400000);
  if (diffDays === 1) return current + 1;
  return 1;
}
```

- [ ] **Step 4: 통과 확인**

```bash
bun test tests/unit/streak.test.ts
```
Expected: 4 pass

- [ ] **Step 5: 커밋**

```bash
git add api/_lib/streak.ts tests/unit/streak.test.ts
git commit -m "feat(server): streak computation (TDD)"
```

### Task 2.2: 면제권 적용

**Files:**
- Create: `api/_lib/exemption.ts`, `tests/unit/exemption.test.ts`

- [ ] **Step 1: 실패 테스트**

```typescript
// tests/unit/exemption.test.ts
import { describe, it, expect } from 'bun:test';
import { applyExemption } from '../../api/_lib/exemption';

describe('applyExemption', () => {
  it('keeps streak when ticket available', () => {
    const r = applyExemption({ tickets: 1, currentStreak: 7 });
    expect(r.tickets).toBe(0);
    expect(r.streak).toBe(7);
    expect(r.status).toBe('exemption');
  });

  it('resets streak when no ticket', () => {
    const r = applyExemption({ tickets: 0, currentStreak: 7 });
    expect(r.tickets).toBe(0);
    expect(r.streak).toBe(0);
    expect(r.status).toBe('failed');
  });
});
```

- [ ] **Step 2: 실행 → FAIL**

```bash
bun test tests/unit/exemption.test.ts
```

- [ ] **Step 3: 구현**

```typescript
// api/_lib/exemption.ts
export type ExemptionResult = {
  tickets: number;
  streak: number;
  status: 'exemption' | 'failed';
};

export function applyExemption(args: { tickets: number; currentStreak: number }): ExemptionResult {
  if (args.tickets > 0) {
    return { tickets: args.tickets - 1, streak: args.currentStreak, status: 'exemption' };
  }
  return { tickets: 0, streak: 0, status: 'failed' };
}
```

- [ ] **Step 4: 통과 + 커밋**

```bash
bun test tests/unit/exemption.test.ts
git add api/_lib/exemption.ts tests/unit/exemption.test.ts
git commit -m "feat(server): exemption logic (TDD)"
```

### Task 2.3: 캐릭터 레벨업

**Files:**
- Create: `api/_lib/character.ts`, `tests/unit/character.test.ts`

- [ ] **Step 1: 실패 테스트**

```typescript
import { describe, it, expect } from 'bun:test';
import { computeLevel } from '../../api/_lib/character';

describe('computeLevel', () => {
  it('Lv1 꼬물이 at streak 0-2', () => {
    expect(computeLevel(0)).toEqual({ level: 1, name: '꼬물이' });
    expect(computeLevel(2)).toEqual({ level: 1, name: '꼬물이' });
  });
  it('Lv2 새끼돼지 at streak 3-9', () => {
    expect(computeLevel(3)).toEqual({ level: 2, name: '새끼돼지' });
  });
  it('Lv3 돼지 at streak 10-29', () => {
    expect(computeLevel(10)).toEqual({ level: 3, name: '돼지' });
  });
  it('Lv4 황금돼지 at streak >= 30', () => {
    expect(computeLevel(30)).toEqual({ level: 4, name: '황금돼지' });
  });
});
```

- [ ] **Step 2-3: 구현**

```typescript
// api/_lib/character.ts
const TIERS: Array<{ min: number; level: number; name: string }> = [
  { min: 30, level: 4, name: '황금돼지' },
  { min: 10, level: 3, name: '돼지' },
  { min: 3, level: 2, name: '새끼돼지' },
  { min: 0, level: 1, name: '꼬물이' },
];

export function computeLevel(streak: number) {
  const tier = TIERS.find((t) => streak >= t.min)!;
  return { level: tier.level, name: tier.name };
}
```

- [ ] **Step 4: 통과 + 커밋**

```bash
bun test tests/unit/character.test.ts
git add api/_lib/character.ts tests/unit/character.test.ts
git commit -m "feat(server): character level (TDD)"
```

---

## Chunk 3: Auth Pipeline

### Task 3.1: JWT sign/verify

**Files:**
- Create: `api/_lib/jwt.ts`, `tests/unit/jwt.test.ts`

- [ ] **Step 1: 의존성**

```bash
bun add jose
```

- [ ] **Step 2: 실패 테스트**

```typescript
import { describe, it, expect } from 'bun:test';
import { signJwt, verifyJwt } from '../../api/_lib/jwt';

describe('jwt', () => {
  it('round-trips userId', async () => {
    process.env.JWT_SECRET = 'test-secret-32-bytes-long-xxxxxx';
    const token = await signJwt({ userId: 'u1' });
    const payload = await verifyJwt(token);
    expect(payload.userId).toBe('u1');
  });
});
```

- [ ] **Step 3: 구현**

```typescript
// api/_lib/jwt.ts
import { SignJWT, jwtVerify } from 'jose';

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET!);

export async function signJwt(payload: { userId: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')
    .sign(secret());
}

export async function verifyJwt(token: string): Promise<{ userId: string }> {
  const { payload } = await jwtVerify(token, secret());
  return { userId: payload.userId as string };
}
```

- [ ] **Step 4: 통과 + 커밋**

```bash
bun test tests/unit/jwt.test.ts
git add api/_lib/jwt.ts tests/unit/jwt.test.ts package.json bun.lockb
git commit -m "feat(server): JWT sign/verify (TDD)"
```

### Task 3.2: Toss OAuth code 교환 (mTLS)

**Files:**
- Create: `api/_lib/toss-oauth.ts`

- [ ] **Step 1: 구현 (mTLS는 외부 의존이므로 직접 fetch)**

```typescript
// api/_lib/toss-oauth.ts
import https from 'node:https';

export type TossTokens = { accessToken: string; refreshToken: string; tossCi: string; nickname: string };

export async function exchangeCode(code: string): Promise<TossTokens> {
  const agent = new https.Agent({
    cert: process.env.TOSS_MTLS_CERT_PEM!,
    key: process.env.TOSS_MTLS_KEY_PEM!,
  });

  const tokenRes = await fetch('https://oauth2.cert.toss.im/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    // @ts-expect-error node fetch agent
    agent,
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: process.env.TOSS_OAUTH_CLIENT_ID!,
      client_secret: process.env.TOSS_OAUTH_CLIENT_SECRET!,
    }),
  });
  if (!tokenRes.ok) throw new Error(`Toss token exchange failed: ${tokenRes.status}`);
  const tokens = await tokenRes.json();

  const userRes = await fetch('https://oauth2.cert.toss.im/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
    // @ts-expect-error
    agent,
  });
  const user = await userRes.json();

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    tossCi: user.ci,
    nickname: user.nickname,
  };
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/_lib/toss-oauth.ts
git commit -m "feat(server): toss OAuth mTLS code exchange"
```

> ⚠️ 실 mTLS 인증서는 토스 콘솔에서 발급. 통합 테스트는 mock 또는 staging 환경에서.

### Task 3.3: Supabase 서버 클라이언트

**Files:**
- Create: `api/_lib/supabase.ts`

- [ ] **Step 1: 의존성**

```bash
bun add @supabase/supabase-js
```

- [ ] **Step 2: 구현**

```typescript
// api/_lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
```

- [ ] **Step 3: 커밋**

```bash
git add api/_lib/supabase.ts package.json bun.lockb
git commit -m "feat(server): supabase service-role client"
```

### Task 3.4: POST /api/auth/login

**Files:**
- Create: `api/auth/login.ts`, `tests/integration/auth.test.ts`

- [ ] **Step 1: 통합 테스트 작성 (mock)**

```typescript
// tests/integration/auth.test.ts
import { describe, it, expect, mock, beforeAll } from 'bun:test';

mock.module('../../api/_lib/toss-oauth', () => ({
  exchangeCode: async () => ({
    accessToken: 'a', refreshToken: 'r', tossCi: 'ci-test', nickname: '테스터',
  }),
}));

describe('POST /api/auth/login', () => {
  it('upserts user and returns JWT', async () => {
    process.env.JWT_SECRET = 'test-secret-32-bytes-long-xxxxxx';
    const handler = (await import('../../api/auth/login')).default;
    const req = new Request('http://x/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ code: 'c1' }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(typeof body.token).toBe('string');
    expect(body.user.nickname).toBe('테스터');
  });
});
```

- [ ] **Step 2: 핸들러 구현**

```typescript
// api/auth/login.ts
import { exchangeCode } from '../_lib/toss-oauth';
import { supabase } from '../_lib/supabase';
import { signJwt } from '../_lib/jwt';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const { code } = await req.json();
  if (!code) return new Response('code required', { status: 400 });

  const tokens = await exchangeCode(code);
  const sb = supabase();

  const { data: existing } = await sb.from('users').select('*').eq('toss_ci', tokens.tossCi).maybeSingle();

  let user = existing;
  if (!user) {
    const ins = await sb.from('users').insert({
      toss_ci: tokens.tossCi,
      nickname: tokens.nickname,
    }).select().single();
    user = ins.data;
  }

  await sb.from('toss_tokens').upsert({
    user_id: user!.id,
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });

  const token = await signJwt({ userId: user!.id });
  return Response.json({ token, user: { id: user!.id, nickname: user!.nickname } });
}
```

> Note: `toss_tokens` 테이블은 다음 스텝에서 추가.

- [ ] **Step 3: toss_tokens 마이그레이션 추가**

```sql
-- supabase/migrations/0008_toss_tokens.sql
create table toss_tokens (
  user_id uuid primary key references users(id) on delete cascade,
  access_token text not null,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);
alter table toss_tokens enable row level security;
-- service_role 외 접근 차단 (정책 미정의 = 차단)
```

```bash
bunx supabase db reset
```

- [ ] **Step 4: 테스트 통과 + 커밋**

```bash
bun test tests/integration/auth.test.ts
git add api/auth/login.ts tests/integration/auth.test.ts supabase/migrations/0008_toss_tokens.sql
git commit -m "feat(server): POST /api/auth/login"
```

### Task 3.5: Auth middleware

**Files:**
- Create: `api/_lib/auth-middleware.ts`

- [ ] **Step 1: 구현**

```typescript
// api/_lib/auth-middleware.ts
import { verifyJwt } from './jwt';

export async function requireUser(req: Request): Promise<string> {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) throw new Response('Unauthorized', { status: 401 });
  const token = auth.slice(7);
  const { userId } = await verifyJwt(token);
  return userId;
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/_lib/auth-middleware.ts
git commit -m "feat(server): JWT auth middleware"
```

### Task 3.6: POST /api/auth/unlink

**Files:**
- Create: `api/auth/unlink.ts`

- [ ] **Step 1: 구현**

```typescript
// api/auth/unlink.ts
import { supabase } from '../_lib/supabase';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  const { tossCi, referrer } = await req.json();
  if (!tossCi) return new Response('tossCi required', { status: 400 });

  const sb = supabase();
  const { data: user } = await sb.from('users').select('id').eq('toss_ci', tossCi).maybeSingle();
  if (!user) return Response.json({ ok: true });

  await sb.from('toss_tokens').delete().eq('user_id', user.id);
  // soft delete: 7일 유예 후 cron으로 삭제 (v2)
  return Response.json({ ok: true, referrer });
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/auth/unlink.ts
git commit -m "feat(server): unlink callback handler"
```

---

## Chunk 4: Core API (Checkins, Me, Points)

### Task 4.1: GET /api/me

**Files:**
- Create: `api/me/index.ts`

- [ ] **Step 1: 구현**

```typescript
// api/me/index.ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const { data } = await sb.from('users').select('*').eq('id', userId).single();
    return Response.json(data);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/me/index.ts
git commit -m "feat(server): GET /api/me"
```

### Task 4.2: POST /api/checkins (TDD 핵심)

**Files:**
- Create: `api/checkins/index.ts`, `tests/integration/checkins.test.ts`

- [ ] **Step 1: 통합 테스트 (in-memory mocked supabase)**

```typescript
// tests/integration/checkins.test.ts
import { describe, it, expect, beforeEach, mock } from 'bun:test';

let users: any[] = [];
let checkins: any[] = [];
let pointTx: any[] = [];

mock.module('../../api/_lib/supabase', () => ({
  supabase: () => ({
    from: (table: string) => mockTable(table),
  }),
}));

function mockTable(table: string) { /* 간단 in-memory 구현 */ /* ... */ }

beforeEach(() => { users = [{ id: 'u1', current_streak: 5, last_checkin_date: '2026-04-15', exemption_tickets: 1, total_points: 0 }]; checkins = []; pointTx = []; });

describe('POST /api/checkins', () => {
  it('rejects without auth', async () => {
    const handler = (await import('../../api/checkins/index')).default;
    const res = await handler(new Request('http://x/api/checkins', { method: 'POST', body: '{}' }));
    expect(res.status).toBe(401);
  });
  // ...추가 케이스: success / duplicate / exemption
});
```

> 실제 in-memory mock 구현은 작성 시 expand. 핵심은 4가지 케이스: 첫 인증, 연속 인증, 같은 날 중복, 면제권 사용.

- [ ] **Step 2: 핸들러 구현**

```typescript
// api/checkins/index.ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';
import { computeNextStreak } from '../_lib/streak';
import { applyExemption } from '../_lib/exemption';
import { computeLevel } from '../_lib/character';

function todayKST(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  return kst.toISOString().slice(0, 10);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const body = await req.json() as { photoUrl?: string; diary?: string; useExemption?: boolean };
    const sb = supabase();
    const today = todayKST();

    const { data: user } = await sb.from('users').select('*').eq('id', userId).single();
    if (!user) return new Response('Not Found', { status: 404 });

    let status: 'success' | 'exemption' = 'success';
    let nextStreak = computeNextStreak({ lastDate: user.last_checkin_date, current: user.current_streak, today });
    let nextTickets = user.exemption_tickets;

    if (body.useExemption) {
      const r = applyExemption({ tickets: user.exemption_tickets, currentStreak: user.current_streak });
      if (r.status === 'failed') return new Response('No exemption ticket', { status: 400 });
      status = 'exemption';
      nextStreak = r.streak + (user.last_checkin_date === today ? 0 : 1);
      nextTickets = r.tickets;
    }

    const ins = await sb.from('checkins').insert({
      user_id: userId, date: today, status, photo_url: body.photoUrl ?? null, diary: body.diary ?? null,
    });
    if (ins.error?.code === '23505') return new Response('Already checked in', { status: 409 });
    if (ins.error) throw ins.error;

    const lvl = computeLevel(nextStreak);

    await sb.from('users').update({
      current_streak: nextStreak,
      longest_streak: Math.max(user.longest_streak, nextStreak),
      last_checkin_date: today,
      exemption_tickets: nextTickets,
      character_level: lvl.level,
      character_name: lvl.name,
      total_points: user.total_points + 1,
      updated_at: new Date().toISOString(),
    }).eq('id', userId);

    await sb.from('point_transactions').insert({ user_id: userId, amount: 1, source: 'daily_success' });

    return Response.json({ status, streak: nextStreak, level: lvl, pointsEarned: 1 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 3: 테스트 통과 + 커밋**

```bash
bun test tests/integration/checkins.test.ts
git add api/checkins/index.ts tests/integration/checkins.test.ts
git commit -m "feat(server): POST /api/checkins (success/dup/exemption)"
```

### Task 4.3: GET /api/checkins?month=YYYY-MM

**Files:**
- Modify: `api/checkins/index.ts` (GET 분기 추가)

- [ ] **Step 1: 분기 추가**

```typescript
// api/checkins/index.ts 상단에 추가
if (req.method === 'GET') {
  const userId = await requireUser(req);
  const url = new URL(req.url);
  const month = url.searchParams.get('month') ?? todayKST().slice(0, 7);
  const start = `${month}-01`;
  const end = `${month}-31`;
  const { data } = await supabase().from('checkins').select('*').eq('user_id', userId).gte('date', start).lte('date', end).order('date');
  return Response.json(data);
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/checkins/index.ts
git commit -m "feat(server): GET /api/checkins (monthly)"
```

---

## Chunk 5: Rooms API

### Task 5.1: POST /api/rooms (생성)

**Files:**
- Create: `api/rooms/index.ts`

- [ ] **Step 1: 구현**

```typescript
// api/rooms/index.ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';

function genCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

export default async function handler(req: Request): Promise<Response> {
  try {
    const userId = await requireUser(req);
    const sb = supabase();

    if (req.method === 'POST') {
      const { name } = await req.json();
      if (!name || name.length > 20) return new Response('invalid name', { status: 400 });
      const room = await sb.from('rooms').insert({ name, invite_code: genCode(), owner_id: userId }).select().single();
      await sb.from('room_members').insert({ room_id: room.data!.id, user_id: userId });
      return Response.json(room.data);
    }

    if (req.method === 'GET') {
      const { data } = await sb
        .from('room_members').select('rooms(*)').eq('user_id', userId);
      return Response.json(data?.map((r: any) => r.rooms) ?? []);
    }

    return new Response('Method Not Allowed', { status: 405 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/rooms/index.ts
git commit -m "feat(server): POST/GET /api/rooms"
```

### Task 5.2: GET /api/rooms/[id] (상세)

**Files:**
- Create: `api/rooms/[id].ts`

- [ ] **Step 1: 구현**

```typescript
// api/rooms/[id].ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';

function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export default async function handler(req: Request, ctx: { params: { id: string } }): Promise<Response> {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const roomId = ctx.params.id;

    const { data: membership } = await sb.from('room_members').select('*').eq('room_id', roomId).eq('user_id', userId).maybeSingle();
    if (!membership) return new Response('Forbidden', { status: 403 });

    const { data: room } = await sb.from('rooms').select('*').eq('id', roomId).single();
    const { data: members } = await sb.from('room_members')
      .select('user_id, users(id, nickname, current_streak, character_name)').eq('room_id', roomId);

    const memberIds = members?.map((m: any) => m.user_id) ?? [];
    const today = todayKST();
    const { data: todays } = await sb.from('checkins')
      .select('user_id, status, diary, photo_url').in('user_id', memberIds).eq('date', today);

    return Response.json({ room, members, todays });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/rooms/\[id\].ts
git commit -m "feat(server): GET /api/rooms/:id"
```

### Task 5.3: POST /api/rooms/[id]/join

**Files:**
- Create: `api/rooms/[id]/join.ts`

- [ ] **Step 1: 구현**

```typescript
// api/rooms/[id]/join.ts
import { requireUser } from '../../_lib/auth-middleware';
import { supabase } from '../../_lib/supabase';

export default async function handler(req: Request, ctx: { params: { id: string } }): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const { invite_code } = await req.json();

    const { data: room } = await sb.from('rooms').select('*').eq('invite_code', invite_code).maybeSingle();
    if (!room) return new Response('Invalid invite', { status: 404 });

    const { count } = await sb.from('room_members').select('*', { count: 'exact', head: true }).eq('room_id', room.id);
    if ((count ?? 0) >= room.max_members) return new Response('Room full', { status: 409 });

    const { error } = await sb.from('room_members').insert({ room_id: room.id, user_id: userId });
    if (error?.code === '23505') return new Response('Already member', { status: 409 });
    if (error) throw error;

    return Response.json({ roomId: room.id });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/rooms/\[id\]/join.ts
git commit -m "feat(server): POST /api/rooms/:id/join"
```

### Task 5.4: DELETE /api/rooms/[id]/leave

**Files:**
- Create: `api/rooms/[id]/leave.ts`

- [ ] **Step 1: 구현**

```typescript
// api/rooms/[id]/leave.ts
import { requireUser } from '../../_lib/auth-middleware';
import { supabase } from '../../_lib/supabase';

export default async function handler(req: Request, ctx: { params: { id: string } }): Promise<Response> {
  if (req.method !== 'DELETE') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const roomId = ctx.params.id;

    await sb.from('room_members').delete().eq('room_id', roomId).eq('user_id', userId);

    const { count } = await sb.from('room_members').select('*', { count: 'exact', head: true }).eq('room_id', roomId);
    if (count === 0) {
      await sb.from('rooms').delete().eq('id', roomId);
    } else {
      const { data: room } = await sb.from('rooms').select('owner_id').eq('id', roomId).single();
      if (room?.owner_id === userId) {
        const { data: oldest } = await sb.from('room_members').select('user_id').eq('room_id', roomId).order('joined_at').limit(1).single();
        if (oldest) await sb.from('rooms').update({ owner_id: oldest.user_id }).eq('id', roomId);
      }
    }
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/rooms/\[id\]/leave.ts
git commit -m "feat(server): DELETE /api/rooms/:id/leave (owner 승계)"
```

---

## Chunk 6: Ranking & Ads APIs

### Task 6.1: GET /api/ranking

**Files:**
- Create: `api/ranking/index.ts`

- [ ] **Step 1: 구현**

```typescript
// api/ranking/index.ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();

    const { data: top } = await sb.from('users')
      .select('id, nickname, current_streak, character_name')
      .order('current_streak', { ascending: false })
      .limit(100);

    const { data: me } = await sb.from('users').select('current_streak').eq('id', userId).single();
    const { count: better } = await sb.from('users')
      .select('*', { count: 'exact', head: true })
      .gt('current_streak', me!.current_streak);
    const myRank = (better ?? 0) + 1;

    return Response.json({ top, myRank });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: 커밋**

```bash
git add api/ranking/index.ts
git commit -m "feat(server): GET /api/ranking"
```

### Task 6.2: POST /api/ads/reward

**Files:**
- Create: `api/ads/reward.ts`

- [ ] **Step 1: 구현**

```typescript
// api/ads/reward.ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';

function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const today = todayKST();

    const { error } = await sb.from('ad_views').insert({
      user_id: userId, ad_type: 'rewarded', view_date: today, points_granted: 5,
    });
    if (error?.code === '23505') return new Response('Already claimed today', { status: 409 });
    if (error) throw error;

    await sb.rpc('add_points', { p_user: userId, p_amount: 5 });
    await sb.from('point_transactions').insert({ user_id: userId, amount: 5, source: 'ad_reward' });

    return Response.json({ pointsEarned: 5 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 2: add_points RPC 마이그레이션**

```sql
-- supabase/migrations/0009_add_points_rpc.sql
create or replace function add_points(p_user uuid, p_amount int)
returns void as $$
  update users set total_points = total_points + p_amount, updated_at = now()
  where id = p_user;
$$ language sql security definer;
```

```bash
bunx supabase db reset
```

- [ ] **Step 3: 커밋**

```bash
git add api/ads/reward.ts supabase/migrations/0009_add_points_rpc.sql
git commit -m "feat(server): POST /api/ads/reward (1/day)"
```

### Task 6.3: 면제권 cron (주 1회 리필)

**Files:**
- Create: `supabase/migrations/0010_exemption_refill_cron.sql`

- [ ] **Step 1: 마이그레이션**

```sql
-- supabase/migrations/0010_exemption_refill_cron.sql
create extension if not exists pg_cron;

select cron.schedule(
  'exemption-refill-weekly',
  '0 15 * * 0',  -- KST 월 00:00 = UTC 일 15:00
  $$ update users set exemption_tickets = least(exemption_tickets + 1, 3); $$
);
```

- [ ] **Step 2: 적용 + 커밋**

```bash
bunx supabase db reset
git add supabase/migrations/0010_exemption_refill_cron.sql
git commit -m "feat(db): weekly exemption refill cron"
```

---

## Chunk 7: Client Foundation

### Task 7.1: Toss SDK 헬퍼

**Files:**
- Create: `src/lib/toss-sdk.ts`

- [ ] **Step 1: 구현 (dynamic import + isSupported)**

```typescript
// src/lib/toss-sdk.ts
export async function loadAppLogin() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.appLogin.isSupported() !== true) return null;
  return m.appLogin;
}

export async function loadShare() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.share.isSupported() !== true) return null;
  return { share: m.share, getTossShareLink: m.getTossShareLink };
}

export async function loadTossAds() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.TossAds.isSupported() !== true) return null;
  return m.TossAds;
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/lib/toss-sdk.ts
git commit -m "feat(client): SDK dynamic import helpers"
```

### Task 7.2: API client + Auth store

**Files:**
- Create: `src/lib/api.ts`, `src/stores/auth-store.ts`

- [ ] **Step 1: auth-store**

```typescript
// src/stores/auth-store.ts
import { create } from 'zustand';

type AuthState = {
  token: string | null;
  user: { id: string; nickname: string } | null;
  setAuth: (token: string, user: AuthState['user']) => void;
  clear: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem('jwt'),
  user: null,
  setAuth: (token, user) => {
    localStorage.setItem('jwt', token);
    set({ token, user });
  },
  clear: () => {
    localStorage.removeItem('jwt');
    set({ token: null, user: null });
  },
}));
```

- [ ] **Step 2: api wrapper**

```typescript
// src/lib/api.ts
import { useAuth } from '../stores/auth-store';
import { env } from '../config/env';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = useAuth.getState().token;
  const res = await fetch(`${env.apiBase}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    useAuth.getState().clear();
    throw new Error('Unauthorized');
  }
  if (!res.ok) throw new Error(`API ${path} ${res.status}`);
  return res.json();
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/lib/api.ts src/stores/auth-store.ts
git commit -m "feat(client): api wrapper + auth store"
```

### Task 7.3: auth.ts (로그인 플로우)

**Files:**
- Create: `src/lib/auth.ts`

- [ ] **Step 1: 구현**

```typescript
// src/lib/auth.ts
import { loadAppLogin } from './toss-sdk';
import { api } from './api';
import { useAuth } from '../stores/auth-store';

export async function login() {
  const appLogin = await loadAppLogin();
  if (!appLogin) {
    console.warn('appLogin not supported (브라우저)');
    useAuth.getState().setAuth('mock-token', { id: 'mock', nickname: '테스터' });
    return;
  }
  const { authorizationCode } = await appLogin();
  const { token, user } = await api<{ token: string; user: any }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ code: authorizationCode }),
  });
  useAuth.getState().setAuth(token, user);
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/lib/auth.ts
git commit -m "feat(client): login flow"
```

### Task 7.4: App.tsx + Router

**Files:**
- Create/Modify: `src/App.tsx`, `src/main.tsx`

- [ ] **Step 1: App.tsx**

```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './stores/auth-store';
import { IntroScreen } from './screens/IntroScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RankingScreen } from './screens/RankingScreen';
import { RoomListScreen } from './screens/RoomListScreen';
import { RoomDetailScreen } from './screens/RoomDetailScreen';
import { RoomCreateScreen } from './screens/RoomCreateScreen';
import { InviteAcceptScreen } from './screens/InviteAcceptScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { BottomTabBar } from './components/BottomTabBar';

const qc = new QueryClient();

export default function App() {
  const token = useAuth((s) => s.token);
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        {!token ? (
          <Routes>
            <Route path="*" element={<IntroScreen />} />
          </Routes>
        ) : (
          <>
            <Routes>
              <Route path="/" element={<Navigate to="/home" />} />
              <Route path="/home" element={<HomeScreen />} />
              <Route path="/ranking" element={<RankingScreen />} />
              <Route path="/rooms" element={<RoomListScreen />} />
              <Route path="/rooms/new" element={<RoomCreateScreen />} />
              <Route path="/rooms/:id" element={<RoomDetailScreen />} />
              <Route path="/invite/:code" element={<InviteAcceptScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
            </Routes>
            <BottomTabBar />
          </>
        )}
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/App.tsx src/main.tsx
git commit -m "feat(client): router + provider scaffolding"
```

---

## Chunk 8: Client Screens (Direction A 비주얼)

### Task 8.1: IntroScreen (S1) — 반려 예방 핵심

**Files:**
- Create: `src/screens/IntroScreen.tsx`

- [ ] **Step 1: 구현 (appLogin은 사용자 액션 후에만)**

```typescript
// src/screens/IntroScreen.tsx
import { login } from '../lib/auth';

export function IntroScreen() {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg,#FFF5F7,#FFE4EC)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ fontSize: 120 }}>🐷</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111', marginTop: 16 }}>오늘도 무지출</h1>
      <p style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>친구들과 함께 0원 챌린지 시작!</p>
      <button
        onClick={login}
        style={{ marginTop: 32, background: '#FF6B9D', color: '#fff', padding: '16px 48px', borderRadius: 14, fontSize: 16, fontWeight: 700, border: 'none', boxShadow: '0 6px 16px rgba(255,107,157,0.4)' }}
      >
        시작하기
      </button>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/screens/IntroScreen.tsx
git commit -m "feat(client): IntroScreen (S1) — 사용자 액션 후 로그인"
```

### Task 8.2: HomeScreen (S3) + PigCharacter

**Files:**
- Create: `src/screens/HomeScreen.tsx`, `src/components/PigCharacter.tsx`, `src/components/StreakBadge.tsx`, `src/hooks/useMe.ts`

- [ ] **Step 1: hooks/useMe**

```typescript
// src/hooks/useMe.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: () => api<any>('/me') });
}
```

- [ ] **Step 2: components**

```typescript
// src/components/PigCharacter.tsx
export function PigCharacter({ level, name, streak }: { level: number; name: string; streak: number }) {
  const sizes = [100, 130, 160, 200];
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: sizes[level - 1], lineHeight: 1 }}>🐷</div>
      <div style={{ fontWeight: 700, color: '#374151', marginTop: 8 }}>{name} · Lv.{level}</div>
    </div>
  );
}
```

```typescript
// src/components/StreakBadge.tsx
export function StreakBadge({ days }: { days: number }) {
  return <div style={{ color: '#FF6B9D', fontWeight: 700 }}>🔥 {days}일 연속</div>;
}
```

- [ ] **Step 3: HomeScreen**

```typescript
// src/screens/HomeScreen.tsx
import { useState } from 'react';
import { useMe } from '../hooks/useMe';
import { PigCharacter } from '../components/PigCharacter';
import { StreakBadge } from '../components/StreakBadge';
import { CheckinModal } from './CheckinModal';

export function HomeScreen() {
  const { data: me, isLoading } = useMe();
  const [modal, setModal] = useState(false);
  if (isLoading || !me) return null;

  return (
    <div style={{ background: 'linear-gradient(180deg,#FFF5F7,#FFE4EC)', minHeight: '100vh', padding: 20, paddingBottom: 100 }}>
      <StreakBadge days={me.current_streak} />
      <div style={{ marginTop: 24 }}>
        <PigCharacter level={me.character_level} name={me.character_name} streak={me.current_streak} />
      </div>
      <button
        onClick={() => setModal(true)}
        style={{ marginTop: 32, width: '100%', background: '#FF6B9D', color: '#fff', padding: 16, borderRadius: 14, fontWeight: 700, fontSize: 15, border: 'none' }}
      >
        오늘 0원 인증하기 💸
      </button>
      {modal && <CheckinModal onClose={() => setModal(false)} />}
    </div>
  );
}
```

- [ ] **Step 4: 커밋**

```bash
git add src/screens/HomeScreen.tsx src/components/PigCharacter.tsx src/components/StreakBadge.tsx src/hooks/useMe.ts
git commit -m "feat(client): HomeScreen (S3) + PigCharacter"
```

### Task 8.3: CheckinModal (S4)

**Files:**
- Create: `src/screens/CheckinModal.tsx`, `src/hooks/useCheckin.ts`

- [ ] **Step 1: hook**

```typescript
// src/hooks/useCheckin.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useCheckin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { photoUrl?: string; diary?: string; useExemption?: boolean }) =>
      api('/checkins', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}
```

- [ ] **Step 2: modal (TDS Dialog 사용 — alert 절대 금지)**

```typescript
// src/screens/CheckinModal.tsx
import { useState } from 'react';
import { useCheckin } from '../hooks/useCheckin';

export function CheckinModal({ onClose }: { onClose: () => void }) {
  const [diary, setDiary] = useState('');
  const m = useCheckin();

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', width: '100%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>오늘도 0원 썼어요 🐷</h2>
        <textarea
          value={diary}
          onChange={(e) => setDiary(e.target.value.slice(0, 100))}
          placeholder="한 줄 일기 (선택)"
          style={{ width: '100%', minHeight: 80, padding: 12, borderRadius: 12, border: '1px solid #E5E7EB' }}
        />
        <button
          disabled={m.isPending}
          onClick={() => m.mutate({ diary }, { onSuccess: onClose })}
          style={{ width: '100%', marginTop: 16, background: '#FF6B9D', color: '#fff', padding: 14, borderRadius: 12, fontWeight: 700, border: 'none' }}
        >
          {m.isPending ? '인증 중...' : '인증하기'}
        </button>
        <button onClick={onClose} style={{ width: '100%', marginTop: 8, background: 'transparent', color: '#6B7280', padding: 12, border: 'none' }}>
          닫기
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/screens/CheckinModal.tsx src/hooks/useCheckin.ts
git commit -m "feat(client): CheckinModal (S4)"
```

### Task 8.4: BottomTabBar

**Files:**
- Create: `src/components/BottomTabBar.tsx`

- [ ] **Step 1: 구현**

```typescript
// src/components/BottomTabBar.tsx
import { Link, useLocation } from 'react-router-dom';

const TABS = [
  { to: '/home', icon: '🏠', label: '홈' },
  { to: '/ranking', icon: '🏆', label: '랭킹' },
  { to: '/rooms', icon: '👥', label: '친구방' },
  { to: '/profile', icon: '👤', label: '프로필' },
];

export function BottomTabBar() {
  const { pathname } = useLocation();
  return (
    <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', padding: '12px 0 20px', display: 'flex', justifyContent: 'space-around', borderTop: '1px solid #F3F4F6' }}>
      {TABS.map((t) => (
        <Link key={t.to} to={t.to} style={{ textAlign: 'center', textDecoration: 'none', color: pathname.startsWith(t.to) ? '#FF6B9D' : '#9CA3AF', fontSize: 10, fontWeight: pathname.startsWith(t.to) ? 700 : 400 }}>
          <div style={{ fontSize: 18 }}>{t.icon}</div>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/BottomTabBar.tsx
git commit -m "feat(client): BottomTabBar"
```

### Task 8.5: RankingScreen (S5)

**Files:**
- Create: `src/screens/RankingScreen.tsx`, `src/hooks/useRanking.ts`

- [ ] **Step 1: hook + 화면**

```typescript
// src/hooks/useRanking.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
export function useRanking() {
  return useQuery({ queryKey: ['ranking'], queryFn: () => api<{ top: any[]; myRank: number }>('/ranking') });
}
```

```typescript
// src/screens/RankingScreen.tsx
import { useRanking } from '../hooks/useRanking';

export function RankingScreen() {
  const { data } = useRanking();
  if (!data) return null;
  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>전국 랭킹</h2>
      <div style={{ marginTop: 8, color: '#6B7280' }}>내 순위: {data.myRank}위</div>
      <div style={{ marginTop: 16 }}>
        {data.top.map((u, i) => (
          <div key={u.id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 32, fontWeight: 700 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{u.nickname}</div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>{u.character_name}</div>
            </div>
            <div style={{ color: '#FF6B9D', fontWeight: 700 }}>🔥 {u.current_streak}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/screens/RankingScreen.tsx src/hooks/useRanking.ts
git commit -m "feat(client): RankingScreen (S5)"
```

### Task 8.6: Room screens (S6/S7/S8/S9)

**Files:**
- Create: `src/hooks/useRooms.ts`, `src/screens/RoomListScreen.tsx`, `src/screens/RoomCreateScreen.tsx`, `src/screens/RoomDetailScreen.tsx`, `src/screens/InviteAcceptScreen.tsx`

- [ ] **Step 1: useRooms**

```typescript
// src/hooks/useRooms.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useMyRooms() {
  return useQuery({ queryKey: ['rooms'], queryFn: () => api<any[]>('/rooms') });
}

export function useRoom(id: string) {
  return useQuery({ queryKey: ['rooms', id], queryFn: () => api<any>(`/rooms/${id}`), enabled: !!id });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => api<any>('/rooms', { method: 'POST', body: JSON.stringify({ name }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

export function useJoinRoom() {
  return useMutation({
    mutationFn: (invite_code: string) => api<{ roomId: string }>(`/rooms/0/join`, { method: 'POST', body: JSON.stringify({ invite_code }) }),
  });
}

export function useLeaveRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/rooms/${id}/leave`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}
```

- [ ] **Step 2: RoomListScreen**

```typescript
// src/screens/RoomListScreen.tsx
import { Link } from 'react-router-dom';
import { useMyRooms } from '../hooks/useRooms';

export function RoomListScreen() {
  const { data } = useMyRooms();
  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>친구방</h2>
      <Link to="/rooms/new" style={{ display: 'block', marginTop: 16, background: '#FF6B9D', color: '#fff', padding: 14, borderRadius: 12, textAlign: 'center', textDecoration: 'none', fontWeight: 700 }}>
        + 새 친구방 만들기
      </Link>
      <div style={{ marginTop: 16 }}>
        {data?.map((r) => (
          <Link key={r.id} to={`/rooms/${r.id}`} style={{ display: 'block', background: '#fff', padding: 16, borderRadius: 12, marginBottom: 8, textDecoration: 'none', color: '#111' }}>
            <div style={{ fontWeight: 700 }}>{r.name}</div>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>코드: {r.invite_code}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: RoomCreateScreen**

```typescript
// src/screens/RoomCreateScreen.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateRoom } from '../hooks/useRooms';

export function RoomCreateScreen() {
  const [name, setName] = useState('');
  const m = useCreateRoom();
  const nav = useNavigate();
  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>방 만들기</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 20))}
        placeholder="방 이름 (최대 20자)"
        style={{ width: '100%', marginTop: 16, padding: 14, borderRadius: 12, border: '1px solid #E5E7EB' }}
      />
      <button
        disabled={!name || m.isPending}
        onClick={() => m.mutate(name, { onSuccess: (r) => nav(`/rooms/${r.id}`) })}
        style={{ width: '100%', marginTop: 16, background: '#FF6B9D', color: '#fff', padding: 14, borderRadius: 12, fontWeight: 700, border: 'none' }}
      >
        만들기
      </button>
    </div>
  );
}
```

- [ ] **Step 4: RoomDetailScreen + 공유**

```typescript
// src/screens/RoomDetailScreen.tsx
import { useParams } from 'react-router-dom';
import { useRoom } from '../hooks/useRooms';
import { loadShare } from '../lib/toss-sdk';

export function RoomDetailScreen() {
  const { id } = useParams();
  const { data } = useRoom(id!);
  if (!data) return null;
  const { room, members, todays } = data;
  const checked = new Set(todays.map((t: any) => t.user_id));

  async function invite() {
    const s = await loadShare();
    if (!s) return;
    const link = await s.getTossShareLink({ path: `/invite/${room.invite_code}` });
    await s.share({ url: link, message: `같이 무지출 챌린지 해요! 🐷` });
  }

  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800 }}>{room.name}</h2>
      <button onClick={invite} style={{ marginTop: 12, background: '#3182F6', color: '#fff', padding: 12, borderRadius: 12, border: 'none', fontWeight: 700 }}>
        친구 초대하기
      </button>
      <div style={{ marginTop: 24, fontSize: 14, color: '#6B7280' }}>오늘 인증 현황</div>
      {members.map((m: any) => (
        <div key={m.user_id} style={{ background: '#fff', padding: 12, borderRadius: 12, marginTop: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 24 }}>🐷</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{m.users.nickname}</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>🔥 {m.users.current_streak}일</div>
          </div>
          <div style={{ color: checked.has(m.user_id) ? '#10B981' : '#9CA3AF' }}>
            {checked.has(m.user_id) ? '✓' : '·'}
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: InviteAcceptScreen**

```typescript
// src/screens/InviteAcceptScreen.tsx
import { useParams, useNavigate } from 'react-router-dom';
import { useJoinRoom } from '../hooks/useRooms';

export function InviteAcceptScreen() {
  const { code } = useParams();
  const m = useJoinRoom();
  const nav = useNavigate();
  return (
    <div style={{ padding: 20, textAlign: 'center' }}>
      <div style={{ fontSize: 80 }}>🐷</div>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>친구방 초대</h2>
      <p style={{ color: '#6B7280', marginTop: 8 }}>초대 코드: {code}</p>
      <button
        onClick={() => m.mutate(code!, { onSuccess: (r) => nav(`/rooms/${r.roomId}`) })}
        style={{ width: '100%', marginTop: 24, background: '#FF6B9D', color: '#fff', padding: 14, borderRadius: 12, fontWeight: 700, border: 'none' }}
      >
        참여하기
      </button>
    </div>
  );
}
```

- [ ] **Step 6: 커밋**

```bash
git add src/screens/RoomListScreen.tsx src/screens/RoomCreateScreen.tsx src/screens/RoomDetailScreen.tsx src/screens/InviteAcceptScreen.tsx src/hooks/useRooms.ts
git commit -m "feat(client): Room screens (S6/S7/S8/S9) + share"
```

### Task 8.7: ProfileScreen (S10) + 광고

**Files:**
- Create: `src/screens/ProfileScreen.tsx`, `src/hooks/useAdReward.ts`

- [ ] **Step 1: hook**

```typescript
// src/hooks/useAdReward.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { loadTossAds } from '../lib/toss-sdk';

export function useAdReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const ads = await loadTossAds();
      if (!ads) throw new Error('Ads not supported');
      await ads.loadFullScreenAd();
      const result = await ads.showFullScreenAd();
      if (!result.userEarnedReward) throw new Error('No reward');
      return api<{ pointsEarned: number }>('/ads/reward', { method: 'POST' });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}
```

- [ ] **Step 2: ProfileScreen**

```typescript
// src/screens/ProfileScreen.tsx
import { useMe } from '../hooks/useMe';
import { useAdReward } from '../hooks/useAdReward';
import { useAuth } from '../stores/auth-store';

export function ProfileScreen() {
  const { data: me } = useMe();
  const ad = useAdReward();
  const clear = useAuth((s) => s.clear);
  if (!me) return null;
  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>{me.nickname}</h2>
      <div style={{ marginTop: 16, background: '#fff', padding: 16, borderRadius: 12 }}>
        <div>최고 연속: {me.longest_streak}일</div>
        <div style={{ marginTop: 4 }}>현재 연속: {me.current_streak}일</div>
        <div style={{ marginTop: 4 }}>면제권: {me.exemption_tickets}개</div>
        <div style={{ marginTop: 4 }}>포인트: {me.total_points}P</div>
      </div>
      <button
        onClick={() => ad.mutate()}
        disabled={ad.isPending}
        style={{ width: '100%', marginTop: 16, background: '#FFB84D', color: '#111', padding: 14, borderRadius: 12, fontWeight: 700, border: 'none' }}
      >
        {ad.isPending ? '광고 재생 중...' : '광고 보고 +5P'}
      </button>
      <button
        onClick={clear}
        style={{ width: '100%', marginTop: 16, background: 'transparent', color: '#EF4444', padding: 14, border: 'none' }}
      >
        로그아웃
      </button>
    </div>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/screens/ProfileScreen.tsx src/hooks/useAdReward.ts
git commit -m "feat(client): ProfileScreen (S10) + ad reward"
```

---

## Chunk 9: 심사 검증 & E2E

### Task 9.1: 사진 업로드 (Supabase Storage)

**Files:**
- Modify: `src/screens/CheckinModal.tsx`, Create: `src/lib/upload.ts`

- [ ] **Step 1: 헬퍼**

```typescript
// src/lib/upload.ts
export async function compressImage(file: File, maxBytes = 3 * 1024 * 1024): Promise<File> {
  if (file.size <= maxBytes) return file;
  // canvas로 리사이즈 → blob 변환
  const img = await createImageBitmap(file);
  const canvas = new OffscreenCanvas(Math.min(img.width, 1024), Math.min(img.height, 1024) * (img.height / img.width));
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
  return new File([blob], file.name, { type: 'image/jpeg' });
}
```

- [ ] **Step 2: 업로드 API 추가**

```typescript
// api/uploads/sign.ts — Storage signed URL 발급
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const { fileName } = await req.json();
    const path = `${userId}/${Date.now()}-${fileName}`;
    const { data } = await supabase().storage.from('checkins').createSignedUploadUrl(path);
    return Response.json({ uploadUrl: data!.signedUrl, path });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 3: CheckinModal에 사진 첨부 추가, 커밋**

```bash
git add src/lib/upload.ts api/uploads/sign.ts src/screens/CheckinModal.tsx
git commit -m "feat: photo upload via signed URL"
```

### Task 9.2: 푸시 알림 등록

**Files:**
- Create: `src/lib/push.ts`

- [ ] **Step 1: 구현 (앱인토스 Push SDK)**

```typescript
// src/lib/push.ts
export async function registerPushToken() {
  const { messaging } = await import('@apps-in-toss/web-framework');
  if (messaging.isSupported() !== true) return;
  const token = await messaging.getToken();
  await fetch('/api/push/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${localStorage.getItem('jwt')}` },
    body: JSON.stringify({ token }),
  });
}
```

- [ ] **Step 2: 서버 + 마이그레이션 + cron 알림 설정**

```sql
-- 0011_push_tokens.sql
create table push_tokens (
  user_id uuid primary key references users(id) on delete cascade,
  token text not null,
  updated_at timestamptz not null default now()
);
```

```typescript
// api/push/register.ts
import { requireUser } from '../_lib/auth-middleware';
import { supabase } from '../_lib/supabase';
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const { token } = await req.json();
    await supabase().from('push_tokens').upsert({ user_id: userId, token });
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}
```

- [ ] **Step 3: 커밋**

```bash
bunx supabase db reset
git add src/lib/push.ts api/push/register.ts supabase/migrations/0011_push_tokens.sql
git commit -m "feat: push token registration"
```

### Task 9.3: E2E (happy path)

**Files:**
- Create: `tests/e2e/happy-path.spec.ts`, `playwright.config.ts`

- [ ] **Step 1: Playwright 설치**

```bash
bun add -d @playwright/test
bunx playwright install chromium
```

- [ ] **Step 2: 테스트**

```typescript
// tests/e2e/happy-path.spec.ts
import { test, expect } from '@playwright/test';

test('intro → home → checkin', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await expect(page.getByText('오늘도 무지출')).toBeVisible();
  await page.getByText('시작하기').click();
  await expect(page.getByText(/일 연속/)).toBeVisible();
  await page.getByText(/0원 인증하기/).click();
  await page.getByText('인증하기').click();
  await expect(page.getByText(/일 연속/)).toBeVisible();
});
```

- [ ] **Step 3: 실행 + 커밋**

```bash
bunx playwright test
git add tests/e2e/ playwright.config.ts package.json bun.lockb
git commit -m "test(e2e): happy path"
```

### Task 9.4: 심사 사전 점검 (`/appintoss-nongame-launch-checklist`)

- [ ] **Step 1: grep 자체 검증**

```bash
grep -rn "alert(" src/ && echo "❌ alert 발견" || echo "✅ alert 없음"
grep -rn "confirm(" src/ && echo "❌ confirm 발견" || echo "✅ confirm 없음"
grep -rni "앱.*설치\|다운로드.*받\|마켓.*링크" src/ && echo "❌ 설치 유도 의심" || echo "✅ 설치 유도 없음"
```
Expected: 모두 ✅

- [ ] **Step 2: viewport 검증**

```bash
grep "user-scalable=no" index.html && echo "✅ 핀치줌 차단" || echo "❌"
```

- [ ] **Step 3: 브랜드명 일치 검증**

```bash
grep -c "오늘도 무지출" granite.config.ts index.html
```
Expected: 각 1 이상

- [ ] **Step 4: 스킬 실행**

```bash
# Claude Code에서 /appintoss-nongame-launch-checklist 호출
```

- [ ] **Step 5: 커밋 (검증 결과 보고서)**

```bash
git add docs/superpowers/launch-check-2026-04-16.md  # 결과 문서
git commit -m "docs: launch checklist 1차 결과"
```

---

## Chunk 10: 마무리

### Task 10.1: README 갱신

**Files:**
- Modify: `README.md`

- [ ] **Step 1: 사용법, 환경변수, 배포 가이드 추가**

- [ ] **Step 2: 커밋**

```bash
git add README.md
git commit -m "docs: README for 오늘도 무지출"
```

### Task 10.2: Vercel 배포

- [ ] **Step 1: vercel.json 설정**

```json
{
  "functions": { "api/**/*.ts": { "runtime": "@vercel/node@5" } }
}
```

- [ ] **Step 2: 환경변수 등록 + 배포**

```bash
bunx vercel --prod
```

- [ ] **Step 3: 앱인토스 콘솔 등록 (Web Hook URL, 스킴, 연동 해제 콜백)**

- [ ] **Step 4: 커밋**

```bash
git add vercel.json
git commit -m "chore: vercel deployment config"
```

---

## Definition of Done

- [ ] 모든 unit 테스트 통과 (`bun test`)
- [ ] E2E happy path 통과
- [ ] grep 기반 NEVER 위반 0건
- [ ] `/appintoss-nongame-launch-checklist` 11단계 통과
- [ ] Vercel 프로덕션 배포 + 앱인토스 콘솔 등록 완료
- [ ] 실기기에서 5분간 수동 QA: 로그인 → 인증 → 친구방 생성 → 초대 → 랭킹 확인 → 광고 보상

---

## 실행 순서 권장
Chunk 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 (선형 진행)

각 Chunk 끝나면 plan-document-reviewer 또는 사용자 검수 받고 다음 Chunk로 진행.
