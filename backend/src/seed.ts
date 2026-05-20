import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { UsersService } from './modules/users/users.service';
import { Role } from './common/enums/role.enum';

const DEMO = [
  { fullName: 'Системийн Админ', email: 'admin@demo.mn', password: 'Admin@12345', role: Role.ADMIN },
  { fullName: 'Бат Агент', email: 'agent@demo.mn', password: 'Agent@12345', role: Role.AGENT, phone: '+976 9911-0001' },
  { fullName: 'Туяа Хэрэглэгч', email: 'user@demo.mn', password: 'User@12345', role: Role.USER, phone: '+976 9911-0002' },
];

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
  const users = app.get(UsersService);
  const log = new Logger('Seed');

  for (const u of DEMO) {
    const existing = await users.findByEmailWithSecrets(u.email);
    if (existing) {
      // Force-reset password so demo credentials are always valid
      const bcrypt = await import('bcrypt');
      const passwordHash = await bcrypt.hash(u.password, 12);
      await existing.updateOne({ $set: { passwordHash, isActive: true, deletedAt: null, role: u.role } });
      log.log(`↺ Нууц үг шинэчилсэн: ${u.email} / ${u.password}  [${u.role}]`);
      continue;
    }
    await users.create(u);
    log.log(`✓ Үүсгэлээ: ${u.email} / ${u.password}  [${u.role}]`);
  }

  log.log('Бүх demo бүртгэл бэлэн.');
  await app.close();
  process.exit(0);
}

run().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
