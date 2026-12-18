import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('demo1234', 10);
  const user = await prisma.user.upsert({
    where: { email: 'gabriel@financeflow.app' },
    update: {},
    create: { name: 'Gabriel', email: 'gabriel@financeflow.app', passwordHash },
  });

  await prisma.category.createMany({
    data: [
      { name: 'Salário', kind: 'income', color: '#059669', userId: user.id },
      { name: 'Freelance', kind: 'income', color: '#10b981', userId: user.id },
      { name: 'Alimentação', kind: 'expense', color: '#e11d48', userId: user.id },
      { name: 'Moradia', kind: 'expense', color: '#f43f5e', userId: user.id },
      { name: 'Transporte', kind: 'expense', color: '#fb7185', userId: user.id },
    ],
    skipDuplicates: true,
  });

  await prisma.account.createMany({
    data: [
      { name: 'Conta Corrente', type: 'checking', initialBalance: 3200, color: '#059669', userId: user.id },
      { name: 'Poupança', type: 'savings', initialBalance: 12000, color: '#6366f1', userId: user.id },
    ],
    skipDuplicates: true,
  });

  console.log('Seed concluído para', user.email);
}

main().finally(() => prisma.$disconnect());
