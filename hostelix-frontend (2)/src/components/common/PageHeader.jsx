import UserNav from "../owner/UserNav";

const PageHeader = ({ title, subtitle, action }) => {
  return (
    <div className="sticky top-0 z-40 bg-slate-50/80 backdrop-blur-md mb-6 py-6 px-2 -mx-2">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">{title}</h1>
          {subtitle && (
            <p className="text-slate-400 font-bold text-lg">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-col items-end gap-3">
          <UserNav />
          {action && (
            <div className="hidden md:block">
              {action}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageHeader;
