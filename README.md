# 🏢 Real Estate Platform

Монгол хэл дээрх мэргэжлийн үл хөдлөх хөрөнгийн платформ — агентын CRM, зарын удирдлага, хэрэглэгчийн мессеж, баталгаажуулалт бүхий бүрэн fullstack систем.

---

## 📸 Технологийн стек

### Frontend
| Технологи | Хувилбар | Зориулалт |
|-----------|---------|-----------|
| [Next.js](https://nextjs.org) | 14.2 | React framework, App Router, SSR/SSG |
| [TypeScript](https://www.typescriptlang.org) | 5.5 | Статик төрлийн шалгалт |
| [Tailwind CSS](https://tailwindcss.com) | 3.4 | Utility-first CSS |
| [Zustand](https://zustand-demo.pmnd.rs) | 4.5 | Клиент state удирдлага (auth) |
| [GSAP](https://greensock.com/gsap) | 3.15 | 3D куб анимаци |
| [jose](https://github.com/panva/jose) | 5.4 | JWT decode (client-side) |
| [clsx](https://github.com/lukeed/clsx) | 2.1 | Conditional className |

### Backend
| Технологи | Хувилбар | Зориулалт |
|-----------|---------|-----------|
| [NestJS](https://nestjs.com) | 10.3 | Node.js framework, модульчлагдсан архитектур |
| [MongoDB](https://www.mongodb.com) | — | Мэдээллийн сан |
| [Mongoose](https://mongoosejs.com) | 8.0 | MongoDB ODM |
| [Passport JWT](https://www.passportjs.org) | — | JWT authentication |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | 5.1 | Нууц үг хашлах |
| [class-validator](https://github.com/typestack/class-validator) | 0.14 | DTO validation |
| [Helmet](https://helmetjs.github.io) | 7.1 | HTTP security headers |
| [Multer](https://github.com/expressjs/multer) | — | Файл upload |
| [TypeScript](https://www.typescriptlang.org) | 5.3 | Статик төрлийн шалгалт |

---

## 📁 Төслийн бүтэц

```
real_estate/
├── frontend/                  # Next.js 14 App
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx              # Нүүр хуудас
│   │   │   ├── listings/             # Зарын жагсаалт + дэлгэрэнгүй
│   │   │   ├── agents/               # Нийтийн агентын хуудас
│   │   │   ├── dashboard/            # Хамгаалагдсан хуудсууд
│   │   │   │   ├── my-listings/      # Зарын удирдлага
│   │   │   │   ├── properties/       # Зар нэмэх/засах
│   │   │   │   ├── messages/         # Мессеж
│   │   │   │   ├── inquiries/        # Асуулга
│   │   │   │   ├── leads/            # Lead pipeline
│   │   │   │   ├── favorites/        # Хадгалсан зарууд
│   │   │   │   ├── notifications/    # Мэдэгдэл
│   │   │   │   ├── analytics/        # Аналитик
│   │   │   │   ├── profile/          # Профайл + verification
│   │   │   │   ├── settings/         # Тохиргоо
│   │   │   │   ├── users/            # Хэрэглэгч удирдлага (admin)
│   │   │   │   ├── agents/           # Агент удирдлага (admin)
│   │   │   │   ├── moderation/       # Зар хянах (admin)
│   │   │   │   └── activity/         # Үйл ажиллагааны лог (admin)
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── components/
│   │   │   ├── layout/               # Sidebar, Topbar, NotificationBell
│   │   │   ├── property/             # PropertyCard, PropertyForm, ImageGallery, InquiryForm
│   │   │   ├── agent/                # ReviewSection
│   │   │   ├── public/               # PublicNav, PublicFooter
│   │   │   └── ui/                   # Button, Input, Badge, Toast, Cubes...
│   │   ├── lib/
│   │   │   ├── api.ts                # Fetch wrapper
│   │   │   ├── types.ts              # TypeScript интерфейсүүд
│   │   │   ├── utils.ts              # Туслах функцүүд
│   │   │   └── i18n/mn.ts            # Монгол орчуулга
│   │   └── store/
│   │       └── auth.store.ts         # Zustand auth state
│   ├── public/uploads/               # Upload хийсэн зургууд
│   └── package.json
│
└── backend/                   # NestJS API
    ├── src/
    │   ├── modules/
    │   │   ├── auth/                 # JWT login, register, refresh
    │   │   ├── users/                # Хэрэглэгч CRUD, агентын профайл
    │   │   ├── properties/           # Зар CRUD, зөвшөөрөх/татгалзах
    │   │   ├── messages/             # Харилцан ярианы мессеж
    │   │   ├── inquiries/            # Зарын асуулга
    │   │   ├── leads/                # Агентын lead pipeline
    │   │   ├── notifications/        # Системийн мэдэгдэл
    │   │   ├── reviews/              # Агентын үнэлгээ
    │   │   ├── favorites/            # Хадгалсан зарууд
    │   │   ├── verification/         # Агент баталгаажуулалт
    │   │   ├── upload/               # Зураг upload
    │   │   └── activity-logs/        # Аудит лог
    │   ├── common/                   # Guards, decorators, enums, pagination
    │   ├── config/                   # Env configuration
    │   ├── seed.ts                   # Demo өгөгдөл
    │   └── main.ts                   # Bootstrap
    └── package.json
```

---

## ⚙️ Суулгах заавар

### Шаардлага

Эхлээд дараах программуудыг суулгана уу:

| Программ | Хувилбар | Татах холбоос |
|----------|---------|--------------|
| **Node.js** | v18+ | [nodejs.org](https://nodejs.org) |
| **MongoDB** | v6+ | [mongodb.com](https://www.mongodb.com/try/download/community) |
| **Git** | — | [git-scm.com](https://git-scm.com) |

> MongoDB-ийн оронд [MongoDB Atlas](https://www.mongodb.com/atlas) (үнэгүй cloud) ашиглаж болно.

---

### 1. Репо татах

```bash
git clone https://github.com/yesugdev/real_estate.git
cd real_estate
```

---

### 2. Backend тохиргоо

```bash
cd backend
npm install
```

`backend/.env` файл үүсгэж дараах утгуудыг бичнэ:

```env
# Server
PORT=4000
NODE_ENV=development

# MongoDB — local
MONGODB_URI=mongodb://localhost:27017/real_estate

# MongoDB — Atlas ашиглах бол:
# MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/real_estate

# JWT — production дээр өөр утга ашиглана уу
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# Base URL (зурагны URL үүсгэхэд хэрэглэнэ)
BASE_URL=http://localhost:4000
```

**Demo өгөгдөл seed хийх:**

```bash
npm run seed
```

**Backend ажиллуулах:**

```bash
npm run start:dev
```

✅ Backend `http://localhost:4000` дээр ажиллана.

---

### 3. Frontend тохиргоо

```bash
cd ../frontend
npm install
```

`frontend/.env.local` файл үүсгэж дараах утгыг бичнэ:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

**Frontend ажиллуулах:**

```bash
npm run dev
```

✅ Frontend `http://localhost:3000` дээр нээгдэнэ.

---

### 4. Upload хавтас үүсгэх

```bash
mkdir -p frontend/public/uploads
```

---

## 🔑 Demo нэвтрэх мэдээлэл

Seed хийсний дараа дараах дансуудаар нэвтрэх боломжтой:

| Role | Имэйл | Нууц үг |
|------|-------|---------|
| **Admin** | admin@example.com | password123 |
| **Agent** | agent@example.com | password123 |
| **User** | user@example.com | password123 |

---

## 🌐 Хуудсуудын жагсаалт

### Нийтийн хуудсууд (нэвтрэлтгүй)
| URL | Тайлбар |
|-----|---------|
| `/` | Нүүр хуудас |
| `/listings` | Зарын жагсаалт + шүүлтүүр |
| `/listings/[id]` | Зарын дэлгэрэнгүй |
| `/agents` | Агентуудын жагсаалт |
| `/agents/[id]` | Агентын профайл + reviews |
| `/login` | Нэвтрэх |
| `/register` | Бүртгүүлэх |

### Dashboard (нэвтэрсэн хэрэглэгч)
| URL | Role | Тайлбар |
|-----|------|---------|
| `/dashboard` | Бүгд | Ерөнхий мэдээлэл |
| `/dashboard/messages` | Бүгд | Мессеж |
| `/dashboard/notifications` | Бүгд | Мэдэгдэл |
| `/dashboard/favorites` | Бүгд | Хадгалсан зарууд |
| `/dashboard/inquiries` | Бүгд | Асуулгууд |
| `/dashboard/profile` | Бүгд | Профайл засах |
| `/dashboard/settings` | Бүгд | Тохиргоо |
| `/dashboard/my-listings` | Agent / User | Миний зарууд |
| `/dashboard/properties/new` | Agent / User | Шинэ зар нэмэх |
| `/dashboard/leads` | Agent | Lead pipeline |
| `/dashboard/analytics` | Agent / Admin | Аналитик |
| `/dashboard/properties` | Admin | Бүх зарууд |
| `/dashboard/moderation` | Admin | Зар хянах |
| `/dashboard/users` | Admin | Хэрэглэгч удирдлага |
| `/dashboard/agents` | Admin | Агент удирдлага |
| `/dashboard/activity` | Admin | Үйл ажиллагааны лог |

---

## 🔔 Автомат мэдэгдлийн систем

Дараах үйлдлүүдэд автоматаар мэдэгдэл илгээгдэнэ:

| Үйлдэл | Хүлээн авагч |
|--------|-------------|
| Хэрэглэгч inquiry илгээх | Агент |
| Шинэ review өгөх | Агент |
| Зар нийтлэгдэх / татгалзагдах | Агент |
| Verification зөвшөөрөгдөх / татгалзагдах | Агент |
| Шинэ мессеж ирэх | Хүлээн авагч |

---

## 👥 Role-ийн эрх

| Функц | User | Agent | Admin |
|-------|------|-------|-------|
| Зар харах | ✅ | ✅ | ✅ |
| Зар нэмэх | ✅ | ✅ | ✅ |
| Зар зөвшөөрөх | ❌ | ❌ | ✅ |
| Агент баталгаажуулах | ❌ | ❌ | ✅ |
| Lead pipeline | ❌ | ✅ | ✅ |
| Нийтийн профайл | ❌ | ✅ | ❌ |
| Хэрэглэгч удирдах | ❌ | ❌ | ✅ |
| Аналитик | ❌ | ✅ | ✅ |

---

## 🛠️ Хөгжүүлэлтийн команд

```bash
# Backend
cd backend
npm run start:dev     # Watch mode ажиллуулах
npm run build         # Production build
npm run seed          # Demo өгөгдөл үүсгэх

# Frontend
cd frontend
npm run dev           # Development server
npm run build         # Production build
npm run typecheck     # TypeScript шалгалт
```

---

## 📡 Үндсэн API Endpoints

```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/refresh

GET    /api/properties/public           # Нийтийн зарууд
GET    /api/properties/public/:id       # Зарын дэлгэрэнгүй
POST   /api/properties                  # Зар нэмэх (auth)
PATCH  /api/properties/:id              # Зар засах (auth)
DELETE /api/properties/:id              # Зар устгах (auth)
PATCH  /api/properties/:id/approve      # Зар зөвшөөрөх (admin)

GET    /api/users/agents/public         # Нийтийн агентуудын жагсаалт
GET    /api/users/agents/:id/public     # Агентын дэлгэрэнгүй

GET    /api/messages/conversations      # Харилцан яриа
GET    /api/messages/thread/:userId     # Thread
POST   /api/messages                    # Мессеж илгээх
PATCH  /api/messages/read/:senderId     # Уншсанаар тэмдэглэх

GET    /api/notifications               # Мэдэгдлийн жагсаалт
PATCH  /api/notifications/:id/read      # Уншсанаар тэмдэглэх
POST   /api/notifications/read-all      # Бүгдийг уншсанаар

POST   /api/reviews/agent/:id           # Үнэлгээ өгөх
GET    /api/reviews/agent/:id           # Үнэлгээний жагсаалт

POST   /api/upload                      # Зураг upload
```

---

## 📄 Лиценз

MIT License — чөлөөтэй ашиглаж болно.
