import React from 'react';
import { Badge } from "@/components/ui/badge";

const categoryStyles = {
  work: "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200",
  personal: "bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200",
  health: "bg-green-100 text-green-700 border-green-200 hover:bg-green-200",
  finance: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200",
  social: "bg-pink-100 text-pink-700 border-pink-200 hover:bg-pink-200",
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