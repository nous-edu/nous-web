import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCareerDetail,
  getProgramDetail,
  ProgramDetailView,
} from "@/features/programs";

interface ProgramPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProgramPageProps): Promise<Metadata> {
  const { id } = await params;
  const program = await getProgramDetail(id);

  if (!program) {
    return { title: "Programa no encontrado" };
  }

  return {
    title: `${program.title} · ${program.university.name}`,
    description: program.admissionRequirements,
  };
}

export default async function ProgramDetailPage({ params }: ProgramPageProps) {
  const { id } = await params;
  const program = await getProgramDetail(id);

  if (!program) {
    notFound();
  }

  const career = await getCareerDetail(program.career.slug);

  return <ProgramDetailView program={program} career={career} />;
}
