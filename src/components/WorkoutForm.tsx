import { useState } from 'react';

interface WorkoutFormProps {
    onSubmit: (prompt: string, equipment: string) => void;
    isLoading: boolean;
}

export default function WorkoutForm({ onSubmit, isLoading }: WorkoutFormProps) {
    const [prompt, setPrompt] = useState('I want to jump higher');
    const [equipment, setEquipment] = useState('Box');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim() === '') return;
        onSubmit(prompt, equipment);
    };

    return (
        <form onSubmit={handleSubmit} className="workout-form">
            <div className="input-group">
                <label htmlFor="prompt">What is your fitness goal?</label>
                <input
                    id="prompt"
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., Build upper body strength"
                    disabled={isLoading}
                />
            </div>

            <div className="input-group">
                <label htmlFor="equipment">Available Equipment</label>
                <select
                    id="equipment"
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                    disabled={isLoading}
                >
                    <option value="Box">Box</option>
                    <option value="Bodyweight">Bodyweight</option>
                    <option value="Dumbbells">Dumbbels</option>
                </select>
            </div>

            <button type="submit" disabled={isLoading} className="generate-btn">
                {isLoading ? 'Consulting AI...' : 'Generate Routine'}
            </button>
        </form>
    );
}




