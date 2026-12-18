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
  embedded?: boolean;
  onSwitchToLogin?: () => void;
}

/**
 * Contenedor con pestañas para alternar entre registro de estudiante y de universidad.
 */
export function RegisterTabs({
  initialTab = "estudiante",
  embedded = false,
  onSwitchToLogin,
}: RegisterTabsProps) {
  const [activeTab, setActiveTab] = useState<RegistrationRoleTab>(initialTab);

  const body = (
    <div className="space-y-4">
      <Tabs
        items={REGISTER_TABS}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as RegistrationRoleTab)}
      />

      {activeTab === "estudiante" ? (
        <RegisterStudentForm onSwitchToLogin={onSwitchToLogin} />
      ) : (
        <RegisterUniversityForm />
      )}
    </div>
  );

  if (embedded) {
    return body;
  }

  return <Card padding="lg">{body}</Card>;
}
