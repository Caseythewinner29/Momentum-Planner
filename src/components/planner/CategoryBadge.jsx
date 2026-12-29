import React from 'react';
import { Badge } from "@/components/ui/badge";

const categoryStyles = {
  work: "bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200",
  personal: "bg-[#EDF2F9] text-[#35507A] border-[#D3DEEC] hover:bg-[#E4ECF7]",
  health: "bg-[#EDF2EA] text-[#3D5A80] border-[#D9E3F0] hover:bg-[#E1EAF5]",
  finance: "bg-[#F5EFE3] text-[#8A6D3B] border-[#E8DCC4] hover:bg-[#EFE5D0]",
  social: "bg-[#F3E9E4] text-[#8C5A4A] border-[#E6D5CC] hover:bg-[#EDDDD4]",
  default: "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
};

export default function CategoryBadge({ category }) {
  const style = categoryStyles[category?.toLowerCase()] || categoryStyles.default;
  
  return (
    <Badge variant="outline" className={`capitalize font-medium px-2.5 py-0.5 transition-colors ${style}`}>
      {category}
    </Badge>
  );
}