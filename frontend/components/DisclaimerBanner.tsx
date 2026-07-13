import { Info } from "lucide-react";

type DisclaimerBannerProps = {
  text: string;
};

export default function DisclaimerBanner({ text }: DisclaimerBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800">
      <Info className="mt-0.5 shrink-0" size={18} />
      <p>{text}</p>
    </div>
  );
}