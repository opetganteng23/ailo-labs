import { getBooks, getTeam } from "@/site/data";
import { booksHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Books", description: "Books written by AILO lecturers and researchers." };

export default async function BooksPage() {
  const [BOOKS, { rows: TEAM }] = await Promise.all([getBooks(), getTeam()]);
  return (
    <Shell
      active="/books"
      css={["base/inner", "pages/rooms", "base/forms", "components/bookshelf", "components/flipbook"]}
      js={["core/dots", "core/book-figures", "core/flipbook", "core/bookshelf", "pages/books"]}
      data={{ BOOKS, TEAM }}
      links={BOOKS.map((b) => [b.title, b.pdf || b.url || `/books?id=${encodeURIComponent(b.id)}`])}
    >
      <Markup html={booksHtml} />
    </Shell>
  );
}
