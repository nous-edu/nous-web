"use client";

import { useState } from "react";
import { Card, Tabs, type TabItem } from "@/shared/ui";
import { RegisterStudentForm } from "./RegisterStudentForm";
import { RegisterUniversityForm } from "./RegisterUniversityForm";

export type RegistrationRoleTab = "estudiante" | "universidad";

const REGISTER_TABS: TabItem[] = [
  { id: "estudiante", label: "Soy estudiante" },
  { id: "universidad", label: "Soy universidad" },
];

interface RegisterTabsProps {
  initialTab?: RegistrationRoleTab;
}

/**
 * Contenedor con pestañas para alternar entre registro de estudiante y de universidad.
 */
export function RegisterTabs({ initialTab = "estudiante" }: RegisterTabsProps) {
  const [activeTab, setActiveTab] = useState<RegistrationRoleTab>(initialTab);

  return (
    <Card padding="lg" className="space-y-6">
      <Tabs
        items={REGISTER_TABS}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as RegistrationRoleTab)}
      />

      {activeTab === "estudiante" ? (
        <RegisterStudentForm />
      ) : (
        <RegisterUniversityForm />
      )}
    </Card>
  );
}
