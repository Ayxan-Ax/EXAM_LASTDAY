import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { subject = 'felsefe', range, mode, total, correct, wrong, wrongAnswers } = body;

    const attempt = await prisma.quizAttempt.create({
      data: {
        subject,
        range,
        mode,
        total,
        correct,
        wrong,
        wrongAnswers: {
          create: wrongAnswers.map((w: { questionId: number; selectedOpt: string; correctOpt: string }) => ({
            questionId: w.questionId,
            selectedOpt: w.selectedOpt,
            correctOpt: w.correctOpt,
          })),
        },
      },
    });

    return NextResponse.json({ id: attempt.id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Bazaya yazılarkən xəta baş verdi' }, { status: 500 });
  }
}