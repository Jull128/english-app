import type { ChangeEvent } from "react";
import { useVerbsImport } from "~/hooks";

const SELECT =
  "min-h-[46px] min-w-0 cursor-pointer rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full";

const CODE = "rounded-md bg-panel px-1.5 py-0.5 font-mono text-xs";

export const ImportPanel = () => {
  const { formDelim, setFormDelim, setRuDelim, ruDelim, pickFile } =
    useVerbsImport();

  return (
    <details className="group mb-4 rounded-[22px] border border-line bg-card shadow-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[22px] p-4.5 after:h-2.25 after:w-2.25 after:shrink-0 after:rotate-45 after:border-r-2 after:border-b-2 after:border-muted after:transition-transform after:content-[''] group-open:after:rotate-[225deg] desk:px-6 desk:py-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-bold">Загрузить список из файла</span>
          <span className="block text-[13px] text-muted">
            Три формы и перевод — из .txt или .rtf
          </span>
        </span>
      </summary>

      <div className="px-4.5 pb-4.5 desk:px-6 desk:pb-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex min-h-11.5 flex-none cursor-pointer items-center justify-center rounded-[14px] border border-line bg-transparent px-5 py-2.5 text-[15px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px max-[520px]:flex-1 max-[520px]:basis-full">
            Выбрать файл
            <input
              type="file"
              accept=".txt,.rtf,.text,text/plain,application/rtf,text/rtf"
              hidden
              onChange={(e: ChangeEvent<HTMLInputElement>) => void pickFile(e)}
            />
          </label>

          <select
            className={SELECT}
            value={formDelim}
            onChange={(e) => setFormDelim(e.target.value)}
            aria-label="Разделитель между формами"
          >
            <option value="auto">Формы: авто</option>
            <option value="—">Формы: тире —</option>
            <option value="–">Формы: тире –</option>
            <option value="-">Формы: дефис -</option>
            <option value=",">Формы: запятая</option>
            <option value="/">Формы: слэш</option>
            <option value=";">Формы: точка с запятой</option>
            <option value="|">Формы: вертикальная черта</option>
          </select>

          <select
            className={SELECT}
            value={ruDelim}
            onChange={(e) => setRuDelim(e.target.value)}
            aria-label="Разделитель между формами и переводом"
          >
            <option value="auto">Перевод: авто</option>
            <option value="—">Перевод: тире —</option>
            <option value="–">Перевод: тире –</option>
            <option value="-">Перевод: дефис -</option>
            <option value="=">Перевод: равно =</option>
            <option value={"\t"}>Перевод: табуляция</option>
          </select>
        </div>

        <p className="mt-3 text-[13px] text-muted">
          Одна строка — один глагол:{" "}
          <code className={CODE}>go, went, gone — идти</code>,{" "}
          <code className={CODE}>take / took / taken = брать</code> или{" "}
          <code className={CODE}>be — был — было</code> с табуляцией. В режиме
          «авто» разделители подбираются автоматически: тот вариант, который
          разбирает больше строк. Нумерация в начале строки отбрасывается,
          строки без трёх форм и перевода пропускаются, дубликаты не
          добавляются. Кодировка .txt: UTF-8 или Windows-1251.
        </p>
      </div>
    </details>
  );
};
