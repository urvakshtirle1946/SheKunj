import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  // Clear existing data
  await prisma.hospital.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  // Create User
  const user = await prisma.user.create({
    data: {
      name: 'John Doe',
      baselineHr: 65,
      events: {
        create: [
          { date: 'Today', time: '03:14 AM', title: 'Heart Rate Spike', description: 'Brief elevation to 110bpm during sleep.', severity: 'Info' },
          { date: 'Today', time: '08:30 AM', title: 'Morning Walk', description: 'Normal cardiovascular response detected.', severity: 'Info' },
          { date: 'Yesterday', time: '06:00 PM', title: 'Elevated Resting HR', description: 'Sustained 90bpm while seated.', severity: 'Important' },
        ]
      },
      alerts: {
        create: [
          { level: 'Important', type: 'Elevated Resting Rate', description: 'Your resting HR has been 15% higher than baseline for 2 days.', timestamp: 'Yesterday, 6:00 PM' },
          { level: 'Info', type: 'Device Battery Low', description: 'Your monitoring ring is at 15%. Please charge soon.', timestamp: 'Today, 10:00 AM' }
        ]
      }
    }
  });

  // Create Hospitals
  await prisma.hospital.create({
    data: { name: 'General City Hospital', distance: '1.2 mi', eta: '5 min', tags: ['Cardiac unit available', 'ER Open'] }
  });
  await prisma.hospital.create({
    data: { name: 'St. Jude Medical Center', distance: '3.5 mi', eta: '12 min', tags: ['ER Open'] }
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
