import { StatsGrid } from "@/components/dashboard/stats-grid";
import { OrganizationsTable } from "@/components/dashboard/organizations-table";
import { ChartsShowcase } from "@/components/dashboard/charts-showcase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProfileCompletionModal from "@/components/profile/ProfileCompletionModal";
import peopleBackground from "/images/material-persons.jpg";
import { useState, useEffect } from "react";
import { useAuth } from "@/auth/AuthContext";
import { getUserAccount } from "@/store/userRequests";
import { isProfileIncomplete } from "@/utils/profileUtils";

export default function Dashboard() {
  const { user } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);

  useEffect(() => {
    const checkProfileCompletion = async () => {
      if (!user || profileChecked) return;

      try {
        const response = await getUserAccount();
        if (response.success && response.user) {
          const isIncomplete = isProfileIncomplete(response.user);
          if (isIncomplete) {
            setShowProfileModal(true);
          }
        }
      } catch (error) {
        console.error("Error checking profile completion:", error);
      } finally {
        setProfileChecked(true);
      }
    };

    checkProfileCompletion();
  }, [user, profileChecked]);

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <StatsGrid />
      <OrganizationsTable />
      <ChartsShowcase />

      {/* Profile Completion Modal */}
      <ProfileCompletionModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </div>
  );
}
