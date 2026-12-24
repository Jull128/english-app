import { CatFace } from "../../assets";

export const Brand = () => (
  <div className="flex min-w-0 flex-1 items-center gap-3 desk:mb-6 desk:flex-none desk:px-1.5">
    <span className="grid size-[46px] flex-none place-items-center rounded-[15px] bg-accent-soft text-accent">
      <CatFace width={30} height={30} />
    </span>
    <h1 className="m-0 text-[17px] leading-[1.2] font-extrabold tracking-[-0.02em]">
      Тренажёр иностранных слов
    </h1>
  </div>
);
