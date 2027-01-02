import { CONTACT_EMAIL, LEGAL_VERSION } from "../lib";

export const Shell = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <main className="mx-auto max-w-190 px-4 py-10">
    <a
      className="inline-flex min-h-9.5 items-center rounded-xl border border-line px-3.5 text-[13px] font-semibold hover:bg-panel"
      href="#"
    >
      ← К тренажёру
    </a>
    <h1 className="mt-6 mb-1 text-[26px] font-extrabold tracking-[-0.03em]">
      {title}
    </h1>
    <p className="mb-6 text-[13px] text-muted">Редакция {LEGAL_VERSION}</p>
    <div className="flex flex-col gap-4 text-[15px] leading-relaxed">
      {children}
    </div>
    <p className="mt-8 text-[13px] text-muted">
      Вопросы:{" "}
      <a className="underline" href={"mailto:" + CONTACT_EMAIL}>
        {CONTACT_EMAIL}
      </a>
    </p>
  </main>
);
