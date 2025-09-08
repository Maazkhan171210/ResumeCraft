import { useEffect, useRef } from "react";
import { ResumeData } from "../types/resume";
import { apiRequest } from "../lib/queryClient";

export function useAutoSave(resumeData: ResumeData, sessionId: string, setAutoSaveStatus?: (status: string) => void) {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSaveRef = useRef<string>("");

  useEffect(() => {
    const dataString = JSON.stringify(resumeData);
    
    // Only save if data has actually changed
    if (dataString === lastSaveRef.current) {
      return;
    }

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Show saving status
    if (setAutoSaveStatus) {
      setAutoSaveStatus("Saving...");
    }

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(async () => {
      try {
        await apiRequest("POST", "/api/autosave", {
          sessionId,
          data: resumeData
        });
        lastSaveRef.current = dataString;
        console.log("Auto-saved successfully");
        if (setAutoSaveStatus) {
          setAutoSaveStatus("All changes saved");
        }
      } catch (error) {
        console.error("Auto-save failed:", error);
        if (setAutoSaveStatus) {
          setAutoSaveStatus("Save failed");
        }
      }
    }, 1000);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [resumeData, sessionId]);

  // Load saved data on mount
  useEffect(() => {
    // This effect doesn't need to return anything for cleanup
  }, [sessionId]);
}
