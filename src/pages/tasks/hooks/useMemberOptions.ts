import { useEffect, useState } from "react";
import { getTaskMembers, type TaskMember } from "@/services/tasks.service";

export function useMemberOptions() {
  const [membros, setMembros] = useState<TaskMember[]>([]);

  useEffect(() => {
    let active = true;
    getTaskMembers()
      .then((lista) => {
        if (active) setMembros(lista);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return membros;
}
