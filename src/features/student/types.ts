export interface StudyTask {
  id: string;
  title: string;
  dueAt: number | null;
  completed: boolean;
}

export interface StudyBlock {
  id: string;
  startsAt: number;
  endsAt: number;
  taskIds: string[];
  pauseForSalah: boolean;
}
