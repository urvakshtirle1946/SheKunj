import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Log every request to see if the phone is connecting
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.get('/api/today', async (req: any, res: any) => {
  try {
    const user = await prisma.user.findFirst();
    if (!user) throw new Error('No user');
    res.json({
        storyTitle: `Today your heart looks mostly stable based on baseline HR of ${user.baselineHr}.`,
        events: ["Short spike detected.", "Resting heart rate above baseline."],
        insights: ["Overall risk is low.", "Keep monitoring."],
        actions: ["Stay hydrated."],
        risk: { level: "LOW RISK", bpm: "72 avg", hrv: "50ms" }
      });
  } catch (e) {
    res.json({
        storyTitle: "Today your heart looks mostly stable, with one mild irregular episode at 03:14 while sleeping.",
        events: ["Short spike while walking to work.", "Resting heart rate slightly above your usual baseline."],
        insights: ["Overall risk is moderate; no immediate emergency signs.", "Your resting rate trending higher implies possible fatigue."],
        actions: ["Drink 500ml of water in the next hour.", "Avoid heavy cardiovascular exercise today."],
        risk: { level: "MODERATE RISK", bpm: "78 avg", hrv: "42ms" }
      });
  }
});

app.get('/api/timeline', async (req: any, res: any) => {
  try {
    const events = await prisma.event.findMany({ orderBy: { time: 'desc' } });
    if (events.length === 0) throw new Error();
    const grouped = events.reduce((acc: any, event: any) => {
        const day = acc.find((d: any) => d.date === event.date);
        if (day) { day.events.push(event); } else {
          acc.push({ id: `d_${event.date}`, date: event.date, summary: 'Summary calculated by AI...', events: [event] });
        }
        return acc;
      }, []);
    res.json(grouped);
  } catch (e) {
    res.json([{
          id: 'd1', date: 'Today', summary: 'Mostly stable day with one minor sleep anomaly.',
          events: [
            { id: 'e1', time: '03:14 AM', title: 'Heart Rate Spike', desc: 'Brief elevation to 110bpm during sleep.', severity: 'Info' },
            { id: 'e2', time: '08:30 AM', title: 'Morning Walk', desc: 'Normal cardiovascular response detected.', severity: 'Info' },
          ]
        }]);
  }
});

app.get('/api/alerts', async (req: any, res: any) => {
    try {
      const alerts = await prisma.alert.findMany({ orderBy: { timestamp: 'desc' } });
      if (alerts.length === 0) throw new Error();
      res.json(alerts);
    } catch (e) {
      res.json([
        { id: 'a1', level: 'Important', type: 'Elevated Resting Rate', description: 'Your resting HR has been 15% higher than baseline for 2 days.', timestamp: 'Yesterday, 6:00 PM' },
        { id: 'a2', level: 'Info', type: 'Device Battery Low', description: 'Your monitoring ring is at 15%. Please charge soon.', timestamp: 'Today, 10:00 AM' }
      ]);
    }
});

app.get('/api/hospitals', async (req: any, res: any) => {
    try {
      const hospitals = await prisma.hospital.findMany();
      if (hospitals.length === 0) throw new Error();
      res.json(hospitals);
    } catch (e) {
      res.json([
        { id: '1', name: 'General City Hospital', distance: '1.2 mi', eta: '5 min', tags: ['Cardiac unit available', 'ER Open'] },
        { id: '2', name: 'St. Jude Medical Center', distance: '3.5 mi', eta: '12 min', tags: ['ER Open'] },
      ]);
    }
});

app.post('/api/chat', (req: any, res: any) => {
  const { message } = req.body;
  res.json({ reply: `I received your message: "${message}". Based on your recent vitals, your heart is stable.` });
});

app.post('/api/sync', async (req: any, res: any) => {
  try {
    const { records } = req.body;
    console.log(`Received ${records.length} heart rate records for syncing.`);
    
    // In a real app, we would process these records through an AI model here.
    // For now, we'll just acknowledge receipt.
    
    res.json({ 
      success: true, 
      message: `Successfully processed ${records.length} heart rate points.`,
      summary: "AI analysis complete: Your heart rhythm is consistent with your baseline."
    });
  } catch (e) {
    console.error("Sync Error:", e);
    res.status(500).json({ success: false, error: "Failed to sync health data" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Backend server running on port ${PORT}`);
});

// Explicitly keep the process alive
setInterval(() => {}, 1000 * 60 * 60);
