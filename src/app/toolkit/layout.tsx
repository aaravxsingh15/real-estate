import ToolkitNav from "@/components/ToolkitNav";

export default function ToolkitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1200px] px-[max(16px,4vw)] py-10">
      <ToolkitNav />
      {children}
    </div>
  );
}
