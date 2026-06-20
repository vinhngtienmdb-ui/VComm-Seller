import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import * as Icons from "lucide-react";
import { CATEGORIES } from "../../data/mock";

interface HomeCategoriesProps {
  categoryFilter: string;
}

export const HomeCategories: React.FC<HomeCategoriesProps> = ({ categoryFilter }) => {
  return (
    <>
      {/* Desktop Categories */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-white p-6 rounded-2xl shadow-sm hidden md:block border border-gray-50"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-gray-900 font-display font-black uppercase text-sm tracking-widest flex items-center gap-2">
            <span className="w-1 h-4 bg-[#ee4d2d] rounded-full"></span>
            Khám Phá Danh Mục
          </h2>
        </div>
        <motion.div 
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.03
              }
            }
          }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-4 lg:grid-cols-8 gap-6"
        >
          {CATEGORIES.map((cat, index) => {
            const IconName = cat.icon as keyof typeof Icons;
            const Icon = (Icons[IconName] as React.ElementType) || Icons.Box;
            const isSelected = categoryFilter === cat.id;

            const bgColors = [
              "bg-pink-50 text-pink-600",
              "bg-blue-50 text-blue-600",
              "bg-green-50 text-green-600",
              "bg-yellow-50 text-yellow-600",
              "bg-purple-50 text-purple-600",
              "bg-cyan-50 text-cyan-600",
              "bg-rose-50 text-rose-600",
              "bg-emerald-50 text-emerald-600"
            ];
            const colorClass = bgColors[index % bgColors.length];

            return (
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  show: { opacity: 1, y: 0 }
                }}
                key={cat.id}
              >
                <Link
                  to={`/?cat=${cat.id}`}
                  className="flex flex-col items-center group"
                >
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg ${isSelected ? "bg-[#ee4d2d] text-white shadow-[#ee4d2d]/20" : colorClass + " group-hover:bg-white"}`}
                  >
                    <Icon size={28} strokeWidth={1.5} />
                  </div>
                  <span
                    className={`text-[11px] text-center leading-tight transition-colors duration-300 ${isSelected ? "text-[#ee4d2d] font-bold" : "text-gray-600 font-semibold group-hover:text-[#ee4d2d]"}`}
                  >
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Mobile Categories */}
      <div className="bg-white px-3 py-5 md:hidden overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-3 snap-x snap-mandatory shadow-sm mb-4 border-b border-gray-100">
        {CATEGORIES.map((cat, index) => {
          const IconName = cat.icon as keyof typeof Icons;
          const Icon = (Icons[IconName] as React.ElementType) || Icons.Box;
          const isSelected = categoryFilter === cat.id;

          const colors = [
              "bg-pink-50 text-pink-600 border-pink-100",
              "bg-blue-50 text-blue-600 border-blue-100",
              "bg-green-50 text-green-600 border-green-100",
              "bg-yellow-50 text-yellow-600 border-yellow-100",
              "bg-purple-50 text-purple-600 border-purple-100",
              "bg-cyan-50 text-cyan-600 border-cyan-100",
              "bg-rose-50 text-rose-600 border-rose-100",
              "bg-emerald-50 text-emerald-600 border-emerald-100"
          ];
          const colorClass = colors[index % colors.length];

          return (
            <Link
              to={`/?cat=${cat.id}`}
              key={cat.id}
              className="flex flex-col items-center flex-shrink-0 w-[80px] snap-center group"
            >
              <div
                className={`w-14 h-14 border-2 rounded-2xl flex items-center justify-center mb-2 shadow-sm transition-all active:scale-95 ${isSelected ? "bg-[#ee4d2d] text-white border-transparent shadow-[#ee4d2d]/20" : colorClass}`}
              >
                <Icon size={24} className="opacity-100" strokeWidth={1.5} />
              </div>
              <span
                className={`text-[11px] text-center whitespace-normal leading-tight font-bold px-1 uppercase tracking-tighter ${isSelected ? "text-[#ee4d2d]" : "text-gray-600"}`}
              >
                {cat.name}
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
};
