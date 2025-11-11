import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Role } from '../modules/roles/entities/role.entity';
import { User } from '../modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);

  console.log('🌱 Starting database seed...');

  const roles = ['Admin', 'Customer', 'Support'];
  for (const name of roles) {
    const exists = await roleRepo.findOne({ where: { name } });
    if (!exists) {
      const newRole = roleRepo.create({ name });
      await roleRepo.save(newRole);
      console.log(`Role "${name}" created.`);
    } else {
      console.log(`Role "${name}" already exists, skipping.`);
    }
  }

  const adminExists = await userRepo.findOne({
    where: [{ email: 'admin@codenight.com' }, { mobile: '09120000000' }],
  });

  if (!adminExists) {
    const adminRole = await roleRepo.findOne({ where: { name: 'Admin' } });
    const passwordHash = await bcrypt.hash('Admin@123', 10);

    const admin = userRepo.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@codenight.com',
      mobile: '09120000000',
      passwordHash,
      isActive: true,
      roles: adminRole ? [adminRole] : [],
    });

    await userRepo.save(admin);
    console.log('Admin user created → email: admin@example.com / pass: Admin@123');
  } else {
    console.log('Admin already exists, skipping user creation.');
  }

  console.log('Seeding complete!');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
