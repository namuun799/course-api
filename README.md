# Course API — Онлайн сургалтын backend

BED411 Backend хөгжүүлэлт · Бие даалт

| | |
|---|---|
| Нэр | _namuun_ |
| Оюутны код | _1011_ |
| Сэдэв | Онлайн сургалт (кодын сүүлийн цифр 1 / 5 / 9) |

Сэдвийн model-ууд:

| Үүрэг | Model | Тайлбар |
|---|---|---|
| A | `Category` | Ангилал (`name` давтагдахгүй) |
| D | `Instructor` | Багш |
| B | `Course` | Сургалт — `categoryId`, `instructorId?` гэсэн хоёр foreign key |
| C | `Lesson` | Курсийн хичээл |

Технологи: Node.js, Express 5, PostgreSQL, Prisma 6, Swagger UI.

## Асаах алхам

Шаардлага: Node.js 20+, PostgreSQL ажиллаж байгаа байх.

```bash
git clone <repo-url> course-api
cd course-api
npm install
cp .env.example .env          # DATABASE_URL дотор өөрийн нууц үгийг бич
npx prisma migrate dev        # course_api database, хүснэгтүүдийг үүсгэнэ
npm run seed                  # 5 ангилал, 6 багш, 25 курс, 60 хичээл
npm run dev                   # http://localhost:3000
```

- Swagger: <http://localhost:3000/docs>
- Health: <http://localhost:3000/health> → `{ "status": "ok" }`
- Postman: `postman_collection.json`-г import хийгээд **Run collection** (52 хүсэлт, 25 нь алдааны тохиолдол). Ажиллуулахын өмнө `npm run seed` хий.

`npm run seed`-ийг хэдэн ч удаа ажиллуулж болно: хүснэгтүүдийг `TRUNCATE ... RESTART IDENTITY` хийгээд дахин дүүргэдэг тул id-ууд үргэлж 1-ээс эхэлнэ.

## Бүтэц

```
prisma/      schema.prisma, migrations/, seed.js
src/
  app.js     Express, Swagger, router-уудыг холбоно
  db.js      Нэг PrismaClient
  routes/        Зөвхөн хаяг -> controller (+ validate)
  controllers/   Бизнес логик, Prisma зөвхөн энд
  middleware/    logger, validate, notFound, errorHandler
openapi.yaml, postman_collection.json
```

- **logger** — хүсэлт бүрт `GET /courses?limit=2 200 4.1ms` хэлбэрээр хэвлэнэ (`res.on("finish")` дээр status, хугацааг авдаг).
- **validate** — POST/PATCH body-г model бүрийн дүрмээр шалгана. Model-д байхгүй талбар (`id`, `createdAt`, `courseId` гэх мэт) → 400. Хоосон / зөвхөн зайтай текст → 400. POST дээр заавал талбар шалгана, PATCH дээр ирсэн талбарыг л шалгана.
- **notFound** — таараагүй хаяг → 404 JSON.
- **errorHandler** — Prisma-ийн алдааг HTTP код болгох цорын ганц газар: `P2002` → 409, `P2025` → 404, `P2003` / Restrict зөрчил → 409, буруу JSON → 400. Бусад нь 500 (мессежид дотоод мэдээлэл гаргахгүй).

Бүх алдаа нэг хэлбэртэй: `{ "message": "...", "field": "rating" }`. `field` нь зөвхөн тодорхой талбартай холбоотой үед л байна.

## Устгалтын дүрэм (onDelete) — яагаад ингэж шийдсэн бэ

| Устгах | Юу болох | Prisma |
|---|---|---|
| Category | Курстай бол устгахгүй, **409** | `onDelete: Restrict` |
| Instructor | Устна. Түүний курсуудын `instructorId` → `null` | `onDelete: SetNull` |
| Course | Устна. Хичээлүүд нь хамт устна | `onDelete: Cascade` |

- **Category → Restrict.** Курс заавал нэг ангилалд харьяалагдах ёстой (`categoryId` заавал). Ангиллыг устгахад курсууд "эзэнгүй" болох эсвэл хамт устах нь хоёулаа буруу — ангилал устгах гэж байгаад олон курсээ алдах аюултай. Тиймээс database өөрөө хориглоно, хэрэглэгч эхлээд курсуудаа өөр ангилалд шилжүүлэх ёстой. Хориглолтыг controller-т `count` хийж биш, database-ийн foreign key-ээр хийсэн тул хоёр хүсэлт зэрэг ирсэн ч алдагдахгүй. PostgreSQL `23001` алдаа шиддэг, үүнийг `errorHandler` 409 болгоно.
- **Instructor → SetNull.** Багш сургуулиас гарсан ч курс, түүний хичээлүүд оюутнуудад хэрэгтэй хэвээр. Тиймээс курс үлдэж, зөвхөн багшийн холбоос тасарна. Үүний тулд `instructorId` нь `Int?` (null байж болно).
- **Course → Cascade.** Хичээл курсгүйгээр утгагүй — курсийн нэг хэсэг. Курс устахад хичээлүүдийг гараар нэг нэгээр устгах шаардлагагүй, database нэг дор устгана.

Нэмж: `Lesson` дээр `@@unique([courseId, title])` — нэг курст ижил нэртэй хичээл хоёр удаа байж болохгүй. Энэ нь database түвшний хязгаарлалт тул давхцал → `P2002` → 409.

## GET /courses параметрүүд

Бүгдийг хамт хэрэглэж болно. Буруу утгыг алгасахгүй, 400 буцаана.

| Параметр | Дүрэм |
|---|---|
| `q` | `title` эсвэл `description`-д орсон, том жижиг үсэг ялгахгүй |
| `categoryId`, `instructorId` | Эерэг бүхэл тоо |
| `hasInstructor` | `true` / `false` (`false` → багшгүй курсууд) |
| `minYear`, `maxYear` | Бүхэл тоо, `minYear > maxYear` бол 400 |
| `isPublished` | `true` / `false` |
| `sort` | `title`, `year`, `durationMin`, `createdAt` (анхдагч `createdAt`) |
| `order` | `asc` / `desc` (анхдагч `desc`) |
| `page` | ≥ 1 (анхдагч 1) |
| `limit` | 1–50 (анхдагч 10) |
| `minRating` | **Нэмэлт.** 1–5 тоо (3.5 гэх мэт бутархай болно). Хичээлүүдийн дундаж үнэлгээ энэ утгаас багагүй курсууд |

Хариу: `{ data: [...], meta: { page, limit, total, pages } }`. `total` нь шүүлтүүрийн дараах тоо. Бусад жагсаалт ч яг ийм хэлбэртэй.

## Сэдэвт тохируулсан өөрчлөлтүүд

Удирдамж Кино сэдвээр бичигдсэн тул Онлайн сургалтад дараах байдлаар буулгасан:

| Кино | Онлайн сургалт |
|---|---|
| `Movie.isShowing` | `Course.isPublished` |
| `Review.rating` (1–5) | `Lesson.rating` (1–5), мөн `Lesson.position`, `Lesson.durationMin` |
| `Review.authorName`, `@@unique([movieId, authorName])` | `Lesson.title`, `@@unique([courseId, title])` |
| `/movies/:id/reviews` — `rating`/`createdAt`-аар эрэмбэ | `/courses/:id/lessons` — `position`/`rating`/`createdAt`-аар эрэмбэ (анхдагч `position asc`) |
| `GET /movies/:id` — сэтгэгдлийн тоо | `GET /courses/:id` — `lessonCount`, `totalLessonMin`, `avgRating` |

## Нэмэлт даалгавар (+5)

- **`GET /courses/:id` → `avgRating`.** `prisma.lesson.aggregate({ _avg: { rating: true } })`-ээр курсийн хичээлүүдийн дундаж үнэлгээг тооцож, 2 оронтой бутархай болгож буцаана. Хичээлгүй курст `null`.
- **`GET /courses?minRating=4`.** Prisma-ийн `where` дотор aggregate (дундаж) ашиглаж болдоггүй. Тиймээс эхлээд `prisma.lesson.groupBy({ by: ["courseId"], having: { rating: { _avg: { gte: 4 } } } })`-ээр дундаж нь 4-өөс багагүй курсуудын id-г олоод, дараа нь `where.id = { in: [...] }` гэж бусад шүүлтүүртэй хамт хэрэглэнэ. Тиймээс `total` нь бусад шүүлтүүрийнх шиг зөв тоологдоно.
- `rating` талбарыг нэмэх migration: хүснэгтэд өгөгдөл байсан тул эхлээд `DEFAULT 5`-аар нэмээд, дараа нь default-ийг авсан (`prisma/migrations/*_add_lesson_rating`).

## Мэдэж байгаа дутагдал

- Нэвтрэлт (auth) байхгүй — хэн ч өгөгдөл өөрчилж чадна.
- `position` давтагдахыг хориглоогүй (зөвхөн нэр давтагдахгүй). Хичээлийн дарааллыг автоматаар зохицуулдаггүй.
- `?minRating` ашиглахад нэг ч хичээлгүй курс үр дүнд орохгүй (дундаж үнэлгээ нь тодорхойгүй).
- `Course.durationMin` нь хичээлүүдийн нийлбэртэй автоматаар уялдахгүй (`totalLessonMin`-ийг тусад нь тооцдог).
- Автомат тест (Jest гэх мэт) байхгүй, Postman collection-оор шалгадаг.
- Unknown query параметр (`?foo=1`)-ийг алдаа гэж үзэхгүй, үл тоомсорлоно.
