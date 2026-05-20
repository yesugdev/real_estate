import Link from 'next/link';
import { mn } from '@/lib/i18n/mn';
import { ToastViewport } from '@/components/ui/Toast';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-10 bg-ink-950 text-white relative overflow-hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-white text-ink-950 grid place-items-center text-sm font-bold">Ү</span>
          <div className="text-sm font-semibold">{mn.brand}</div>
        </Link>
        <div>
          <h2 className="text-3xl font-semibold leading-tight max-w-sm">
            Мэргэжлийн агентууд, шилдэг үйлчилгээ
          </h2>
          <p className="mt-3 text-sm text-ink-300 max-w-md">
            CRM, lead удирдлага, inquiry хяналт — бүгд нэг платформоор.
          </p>
        </div>
        <p className="text-xs text-ink-400">© {new Date().getFullYear()} {mn.brand}</p>
        <div className="absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
      </div>
      <div className="flex items-center justify-center p-6 lg:p-12 bg-white">
        <div className="w-full max-w-sm">{children}</div>
      </div>
      <ToastViewport />
    </div>
  );
}
