import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = ["Програмчлал", "Өгөгдлийн шинжлэх ухаан", "Дизайн", "Бизнес", "Гадаад хэл"];

const instructors = [
  { name: "Батболд Ганзориг", birthYear: 1985 },
  { name: "Сарангэрэл Түмэнбаяр", birthYear: 1990 },
  { name: "Энхжаргал Мөнхбат", birthYear: 1979 },
  { name: "Төгөлдөр Баасанжав", birthYear: 1993 },
  { name: "Номин-Эрдэнэ Пүрэвсүрэн", birthYear: null },
  { name: "Ганбаатар Цэрэндорж", birthYear: 1972 },
];

// [title, year, durationMin, isPublished, categoryIndex, instructorIndex|null, description, lessons[]]
const courses = [
  ["JavaScript эхлэгчдэд", 2021, 540, true, 0, 0, "Хувьсагч, функц, массив, объектоос эхлээд DOM хүртэл.", ["Хувьсагч ба өгөгдлийн төрөл", "Нөхцөл ба давталт", "Функц"]],
  ["Node.js ба Express-ээр backend", 2023, 720, true, 0, 0, "REST API бичих, middleware, алдаа боловсруулах.", ["Express-ийн суурь", "Middleware", "REST дүрэм"]],
  ["PostgreSQL ба Prisma", 2024, 480, true, 0, 3, "Хүснэгт, холбоос, migration, Prisma ORM.", ["SQL-ийн суурь", "Prisma schema", "Migration"]],
  ["React-ийн үндэс", 2022, 600, true, 0, 3, "Component, state, props, hooks.", ["JSX ба component", "useState", "useEffect"]],
  ["Python програмчлал", 2020, 660, true, 0, 2, "Python хэлний суурь мэдлэг ба практик даалгавар.", ["Python суулгах", "Жагсаалт ба толь бичиг", "Файлтай ажиллах"]],
  ["Git ба GitHub", 2021, 180, true, 0, null, "Хувилбарын удирдлага, branch, pull request.", ["Commit ба history", "Branch ба merge", "Pull request"]],
  ["Алгоритм ба өгөгдлийн бүтэц", 2019, 900, true, 0, 2, "Эрэмбэлэлт, хайлт, мод, граф.", ["Big O", "Эрэмбэлэх алгоритмууд", "Граф"]],
  ["TypeScript практик", 2025, 360, false, 0, 0, "Төрөл, interface, generic-ийг төсөл дээр.", ["Төрлийн систем", "Generic", "Төсөлд нэвтрүүлэх"]],
  ["Pandas-аар өгөгдөл боловсруулах", 2022, 420, true, 1, 1, "DataFrame, цэвэрлэгээ, бүлэглэлт.", ["DataFrame", "Өгөгдөл цэвэрлэх", "groupby"]],
  ["Машин сургалтын оршил", 2023, 780, true, 1, 1, "Регресс, ангилал, загвар үнэлэх.", ["Шугаман регресс", "Ангилал", "Загвар үнэлэх"]],
  ["Статистикийн суурь", 2018, 480, true, 1, 5, "Дундаж, тархалт, таамаглал шалгах.", ["Тодорхойлох статистик", "Магадлалын тархалт"]],
  ["Өгөгдлийн дүрслэл", 2021, 300, true, 1, 1, "Matplotlib болон Seaborn ашиглан график зурах.", ["Matplotlib", "Seaborn"]],
  ["SQL-ээр шинжилгээ хийх", 2024, 360, false, 1, null, "JOIN, GROUP BY, window функц.", ["JOIN", "Window функц"]],
  ["UI/UX дизайны үндэс", 2022, 420, true, 2, 4, "Хэрэглэгчийн судалгаа, wireframe, прототип.", ["Хэрэглэгчийн судалгаа", "Wireframe"]],
  ["Figma-д мэргэших", 2023, 300, true, 2, 4, "Auto layout, component, дизайн систем.", ["Auto layout", "Component ба variant"]],
  ["Графикийн дизайн", 2020, 540, true, 2, 4, "Өнгө, үсгийн хэв, найруулга.", ["Өнгөний онол", "Типографи"]],
  ["Лого бүтээх нь", 2019, 240, false, 2, null, "Брэндийн танигдах тэмдэг зохиох арга.", ["Санаа олох", "Векторжуулах"]],
  ["Стартап эхлүүлэх", 2021, 360, true, 3, 5, "Санаанаас бизнес загвар хүртэл.", ["Бизнес загвар", "Санхүүжилт"]],
  ["Дижитал маркетинг", 2022, 480, true, 3, 5, "Сошиал медиа, SEO, зар сурталчилгаа.", ["SEO", "Сошиал медиа"]],
  ["Төслийн менежмент", 2020, 420, true, 3, 2, "Agile, Scrum, Kanban аргачлал.", ["Agile", "Scrum"]],
  ["Санхүүгийн бичиг үсэг", 2024, 240, true, 3, 5, "Төсөв, хуримтлал, хөрөнгө оруулалтын суурь.", ["Төсөв зохиох", "Хуримтлал"]],
  ["Англи хэл — Анхан шат", 2019, 1200, true, 4, 3, "Өдөр тутмын харилцан яриа, дүрэм.", ["Өөрийгөө танилцуулах", "Present Simple"]],
  ["IELTS бэлтгэл", 2023, 960, true, 4, 1, "Listening, Reading, Writing, Speaking.", ["Listening стратеги", "Writing Task 2"]],
  ["Япон хэл — Хирагана", 2022, 300, false, 4, 4, "Хирагана, катакана үсэг ба энгийн үг.", ["Хирагана", "Катакана"]],
  ["Бизнес англи хэл", 2025, 480, true, 4, 3, "Имэйл, уулзалт, илтгэл.", ["Албан имэйл", "Уулзалт удирдах"]],
];

async function main() {
  // Дахин ажиллуулахад алдаа гарахгүйн тулд бүх өгөгдлийг цэвэрлэж, id-г 1-ээс эхлүүлнэ
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Lesson", "Course", "Instructor", "Category" RESTART IDENTITY CASCADE'
  );

  const cats = [];
  for (const name of categories) cats.push(await prisma.category.create({ data: { name } }));

  const insts = [];
  for (const i of instructors) insts.push(await prisma.instructor.create({ data: i }));

  let lessonCount = 0;
  for (const [title, year, durationMin, isPublished, ci, ii, description, lessonTitles] of courses) {
    const lessons = lessonTitles.map((t, idx) => ({
      title: t,
      position: idx + 1,
      durationMin: 10 + ((title.length + idx * 7) % 40),
      rating: 1 + ((title.length * 3 + idx * 2) % 5), // 1–5
      content: `${title} — ${t} сэдвийн видео ба даалгавар.`,
    }));
    lessonCount += lessons.length;

    await prisma.course.create({
      data: {
        title,
        year,
        durationMin,
        isPublished,
        description,
        categoryId: cats[ci].id,
        instructorId: ii === null ? null : insts[ii].id,
        lessons: { create: lessons },
      },
    });
  }

  console.log(
    `Seed: ${cats.length} category, ${insts.length} instructor, ${courses.length} course, ${lessonCount} lesson`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
