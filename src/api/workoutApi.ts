export interface GenerateWorkoutRequest {
  goal: string;
  availableEquipment: string;
  previousWorkoutJson?: string;
  userFeedback?: string;
}

export interface WorkoutHistory {
  id: string;
  date: string;
  generatedJson: string; // The raw JSON string returned by the AI
}

export interface WorkoutPlan {
  workoutName: string;
  exercises: Array<{
    name: string;
    sets: number;
    reps?: string;
    time_minutes?: number;
  }>;
}

export interface SaveWorkoutRequest{
  prompt: string;
  equipment: string;
  workoutJson: string;
}

export const generateWorkout = async (request: GenerateWorkoutRequest): Promise<WorkoutPlan> => {
  const token = sessionStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/workout/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request),
  });
  
  if (!response.ok){
    throw new Error(await response.text());
  }
  return response.json();
};

export const getWorkoutHistory = async (): Promise<WorkoutHistory[]> => {
  const token = sessionStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/workout/history', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    throw new Error(await response.text());
  }
  const data = await response.json();
  //Map backend fields names (createdAt, rawAiJson) to the frontend expectations (date, generatedJson)
  return data.map((item: any) =>({
    id: item.id,
    date: item.createdAt || item.CreatedAt || '',
    generatedJson: item.rawAiJson || item.rawAiJson || ''
  }));
};

export const saveWorkout = async (request: SaveWorkoutRequest): Promise<void> => {
  const token = sessionStorage.getItem('token');
  const response =  await fetch('http://localhost:5000/api/workout/save',{
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(request)
  });
  if(!response.ok) throw new Error(await response.text());
};
