import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CareerDetailView, getCareerDetail } from "@/features/programs";

interface CareerPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CareerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const career = await getCareerDetail(slug);

  if (!career) {
    return { title: "Carrera no encontrada" };
  }

  return {
    title: career.name,
    description: career.description,
  };
}

export default async function CareerDetailPage({ params }: CareerPageProps) {
  const { slug } = await params;
  const career = await getCareerDetail(slug);

  if (!career) {
    notFound();
  }

  return <CareerDetailView career={career} />;
}
