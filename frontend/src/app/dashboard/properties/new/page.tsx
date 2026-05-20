import { PropertyForm } from '@/components/property/PropertyForm';
import { mn } from '@/lib/i18n/mn';

export default function NewPropertyPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.property.addNew}</h1>
        <p className="text-sm text-ink-500">Зарын мэдээллийг бүрэн оруулна уу</p>
      </header>
      <PropertyForm />
    </div>
  );
}
