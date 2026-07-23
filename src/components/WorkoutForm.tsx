import { useState } from 'react';
import ModernSelect from './ModernSelect';

interface WorkoutFormProps {
    onSubmit: (prompt: string, equipment: string) => void;
    isLoading: boolean;
}

export default function WorkoutForm({ onSubmit, isLoading }: WorkoutFormProps) {
    const [prompt, setPrompt] = useState('Tôi muốn bật nhảy cao hơn');
    const [equipment, setEquipment] = useState('Box');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim() === '') return;
        onSubmit(prompt, equipment);
    };

    return (
        <form onSubmit={handleSubmit} className="workout-form">
            <div className="input-group">
                <label htmlFor="prompt">Mục tiêu thể hình của bạn là gì?</label>
                <input
                    id="prompt"
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ví dụ: Tăng sức mạnh thân trên"
                    disabled={isLoading}
                />
            </div>

            <div className="input-group">
                <label htmlFor="equipment">Thiết bị hiện có</label>
                <ModernSelect
                    id="equipment"
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                    disabled={isLoading}
                >
                    <option value="Box">Hộp tập</option>
                    <option value="Bodyweight">Trọng lượng cơ thể</option>
                    <option value="Dumbbells">Tạ đơn</option>
                </ModernSelect>
            </div>

            <button type="submit" disabled={isLoading} className="generate-btn">
                {isLoading ? 'Đang tham vấn AI...' : 'Tạo bài tập'}
            </button>
        </form>
    );
}




