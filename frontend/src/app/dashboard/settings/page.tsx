'use client';

import { mn } from '@/lib/i18n/mn';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.settings}</h1>
        <p className="text-sm text-ink-500">Хувийн тохиргоо</p>
      </header>

      <Card>
        <CardHeader title="Хэл" description="Системийн интерфэйсийн хэл" />
        <div className="flex items-center justify-between rounded-lg border border-ink-200 px-4 py-3">
          <span className="text-sm">Монгол</span>
          <Badge tone="success">Идэвхтэй</Badge>
        </div>
      </Card>

      <Card>
        <CardHeader title="Аюулгүй байдал" description="Нууц үг, сесс" />
        <ul className="space-y-2 text-sm text-ink-700">
          <li>· Нууц үг солих — удахгүй</li>
          <li>· Хоёр түвшний баталгаажуулалт — удахгүй</li>
          <li>· Идэвхтэй сессүүд — удахгүй</li>
        </ul>
      </Card>

      <Card>
        <CardHeader title="Мэдэгдэл" description="Имэйл, push" />
        <p className="text-sm text-ink-500">Мэдэгдлийн тохиргоо удахгүй нэмэгдэнэ.</p>
      </Card>
    </div>
  );
}
