const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.vote.deleteMany();
  await prisma.pollOption.deleteMany();
  await prisma.poll.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({ data: { name: 'Alice', email: 'alice@example.com', passwordHash: 'alice' } });
  const bob = await prisma.user.create({ data: { name: 'Bob', email: 'bob@example.com', passwordHash: 'bob' } });

  const poll = await prisma.poll.create({
    data: {
      question: 'Favorite programming language?',
      isPublished: true,
      creator: { connect: { id: alice.id } },
      options: { create: [{ text: 'JavaScript' }, { text: 'Python' }, { text: 'Go' }] }
    },
    include: { options: true }
  });

  console.log('Seed finished.');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
