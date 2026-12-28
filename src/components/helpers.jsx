import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const createPageUrl = (pageName) => {
  // Simple implementation if not provided by environment
  if (pageName.startsWith('/')) return pageName;
  return `/${pageName}`;
};

export const toLocalISOString = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const pad = (n) => n < 10 ? '0' + n : n;
  return date.getFullYear() + '-' +
    pad(date.getMonth() + 1) + '-' +
    pad(date.getDate()) + 'T' +
    pad(date.getHours()) + ':' +
    pad(date.getMinutes());
};