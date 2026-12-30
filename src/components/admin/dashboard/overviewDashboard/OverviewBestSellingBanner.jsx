import React from 'react';
import { Plus, UtensilsCrossed, CupSoda, LayoutGrid } from 'lucide-react';

const BannerCard = ({ icon, title, subtitle, items, emptyMsg }) => (
  <div className="bg-slate-50 rounded-md border border-slate-200 p-4 flex flex-col gap-2.5 min-w-[200px] flex-1">
    <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
      <span className="p-1.5 rounded bg-white border border-slate-200 text-slate-600">{icon}</span>
      {title}
    </div>
    <p className="text-[11px] font-medium text-slate-500 m-0">{subtitle}</p>
    {items?.length ? (
      <div className="flex flex-col gap-1 mt-1">
        {items.slice(0, 5).map((row, index) => (
          <div key={row._id || index} className="flex items-center justify-between py-1 px-2 rounded bg-white border border-slate-100">
            <span className="text-xs font-medium text-slate-700 truncate">
              {index + 1}. {row.name || row._id}
            </span>
            <span className="text-xs font-bold text-slate-900 tabular-nums">{row.qty || row.total || 0}</span>
          </div>
        ))}
      </div>
    ) : (
      <div className="flex items-center justify-center py-6 text-xs font-medium text-slate-400">{emptyMsg}</div>
    )}
  </div>
);

const OverviewBestSellingBanner = ({ bestSelling }) => (
  <div className="rounded-md bg-white border border-slate-200 p-5">
    <div className="flex flex-col lg:flex-row gap-5">
      {/* Left CTA */}
      <div className="flex flex-col gap-2.5 justify-center lg:w-60 shrink-0">
        <h3 className="text-base font-bold text-slate-900 leading-snug m-0">
          Best-Selling Menu Insights
        </h3>
        <p className="text-xs font-medium text-slate-500 m-0">
          Top 5 best selling dishes, categories, and add-ons for this branch.
        </p>
        <button className="flex items-center gap-1.5 w-fit px-3.5 py-1.5 bg-orange-600 text-white text-xs font-semibold rounded hover:bg-orange-700 transition-colors">
          <Plus size={13} />
          Add New Dish
        </button>
      </div>

      {/* Cards Row */}
      <div className="flex gap-3.5 flex-1 overflow-x-auto pb-1">
        <BannerCard
          icon={<UtensilsCrossed size={14} />}
          title="Top Selling Dishes"
          subtitle="Most ordered dishes."
          items={bestSelling?.dishes}
          emptyMsg="No Dishes Sold Yet!"
        />
        <BannerCard
          icon={<CupSoda size={14} />}
          title="Top Selling Add-Ons"
          subtitle="Most added extras."
          items={bestSelling?.addons}
          emptyMsg="No Add-Ons Sold Yet!"
        />
        <BannerCard
          icon={<LayoutGrid size={14} />}
          title="Top Selling Category"
          subtitle="Highest volume categories."
          items={bestSelling?.categories}
          emptyMsg="No Categories Sold Yet!"
        />
      </div>
    </div>
  </div>
);

export default OverviewBestSellingBanner;
