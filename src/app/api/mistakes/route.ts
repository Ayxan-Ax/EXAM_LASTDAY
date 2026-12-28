import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const grouped = await prisma.wrongAnswer.groupBy({
      by: ['questionId'],
      _count: {
        questionId: true,
      },
      orderBy: {
        _count: {
          questionId: 'desc',
        },
      },
    });

    const mistakes = grouped.map((item) => ({
      questionId: item.questionId,
      wrongCount: item._count.questionId,
    }));

    return NextResponse.json(mistakes);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Məlumat oxunarkən xəta baş verdi' }, { status: 500 });
  }
}