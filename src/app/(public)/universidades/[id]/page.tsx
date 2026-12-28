import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getUniversityDetail,
  UniversityDetailView,
} from "@/features/universities";

interface UniversityPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: UniversityPageProps): Promise<Metadata> {
  const { id } = await params;
  const university = await getUniversityDetail(id);

  if (!university) {
    return { title: "Universidad no encontrada" };
  }

  return {
    title: university.name,
    description: university.description,
  };
}

export default async function UniversityDetailPage({
  params,
}: UniversityPageProps) {
  const { id } = await params;
  const university = await getUniversityDetail(id);

  if (!university) {
    notFound();
  }

  return <UniversityDetailView university={university} />;
}
