import { CONTACT_EMAIL, LEGAL_VERSION } from "../lib";

const Shell = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <main className="mx-auto max-w-[760px] px-4 py-10">
    <a
      className="inline-flex min-h-[38px] items-center rounded-xl border border-line px-3.5 text-[13px] font-semibold hover:bg-panel"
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

export const PrivacyPage = () => (
  <Shell title="Политика конфиденциальности">
    <p>
      Сервис «English Trainer» хранит словарь пользователя в браузере
      (localStorage) и, при включённой синхронизации, в файле
      app:/english-trainer.json в папке приложения на Яндекс.Диске самого
      пользователя.
    </p>
    <p>
      Оператор сервиса не имеет доступа к содержимому этого файла и не хранит
      персональные данные на собственных серверах.
    </p>
    <p>
      При входе через Яндекс ID обрабатываются идентификатор аккаунта, логин и,
      при наличии согласия, адрес почты. Они используются только для подписи
      запросов к API Диска и отображаются в интерфейсе.
    </p>
    <p>
      Данные удаляются по нажатию «Удалить данные»: файл словаря стирается с
      Диска, локальная копия и токен удаляются из браузера.
    </p>
  </Shell>
);

export const TermsPage = () => (
  <Shell title="Пользовательское соглашение">
    <p>
      Сервис предоставляется «как есть», без гарантий сохранности данных.
      Рекомендуется периодически пользоваться кнопкой «Экспорт».
    </p>
    <p>
      Пользователь сам отвечает за содержимое своего словаря и за сохранность
      доступа к аккаунту Яндекса.
    </p>
  </Shell>
);
