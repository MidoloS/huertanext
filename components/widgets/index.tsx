import { FC, ReactNode } from "react";

type Props = {
  title: string;
  value: string | number;
  detalle?: string;
  icon: ReactNode;
};

export const Widget: FC<Props> = ({ title, value, detalle, icon }) => (
  <div className="relative p-4 md:p-6 rounded-md bg-white border-zinc-200 border shadow-sm w-full min-w-0">
    <div className="flex justify-between items-start gap-2">
      <h2 className="text-zinc-500 font-medium text-sm md:text-base leading-tight">{title}</h2>
      {icon}
    </div>
    <p className="text-2xl md:text-3xl text-zinc-950 font-bold mt-2 mb-1">{value}</p>
    {detalle && <small className="text-zinc-500">{detalle}</small>}
  </div>
);
