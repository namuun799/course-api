-- Lesson-д rating (1–5) талбар нэмнэ.
-- Хүснэгтэд өмнөх өгөгдөл байгаа тул эхлээд 5 гэж бөглөөд, дараа нь default-ийг авна.
ALTER TABLE "Lesson" ADD COLUMN "rating" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "Lesson" ALTER COLUMN "rating" DROP DEFAULT;
