import * as Icons from "lucide-react";
import { Code } from "lucide-react";

export type DBCourse = {
  id: string;
  title: string;
  short_desc: string;
  full_desc: string;
  price: string;
  price_amount: number;
  duration: string;
  students: string;
  tag: string;
  gradient: string;
  icon: string;
  cover_image?: string;
  semesters: any;
  instructors: any;
  demo_classes: any;
  features: any;
  sort_order: number;
  published: boolean;
  is_free?: boolean;
};

export const iconFor = (name: string) => (Icons as any)[name] || Code;

export const adaptCourse = (c: DBCourse) => ({
  id: c.id,
  title: c.title,
  desc: c.short_desc,
  fullDesc: c.full_desc,
  price: c.price,
  priceAmount: Number(c.price_amount) || 0,
  duration: c.duration,
  students: c.students,
  tag: c.tag,
  gradient: c.gradient,
  coverImage: c.cover_image || "",
  icon: iconFor(c.icon),
  iconName: c.icon,
  isFree: !!(c as any).is_free || Number(c.price_amount) === 0,
  semesters: Array.isArray(c.semesters) ? c.semesters : [],
  instructors: Array.isArray(c.instructors) ? c.instructors : [],
  demoClasses: Array.isArray(c.demo_classes) ? c.demo_classes : [],
  features: Array.isArray(c.features) ? c.features : [],
});

export type AdaptedCourse = ReturnType<typeof adaptCourse>;
