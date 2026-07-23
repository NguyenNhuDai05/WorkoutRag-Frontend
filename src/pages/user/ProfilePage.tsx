import { type FormEvent } from "react";
import { Activity, ArrowLeft, Loader2, Save } from "lucide-react";
import { Link } from "react-router-dom";
import "./ProfilePage.css";
import ModernSelect from "@/components/ModernSelect";
import { useProfile } from "@/features/profile/hooks/useProfile";
import type { ProfileForm } from "@/features/profile/model/profileForm";
import { useLanguage } from "@/context/LanguageContext";

const numberFields: Array<
  [keyof Pick<ProfileForm, "age" | "weightKg" | "heightCm">, string, string]
> = [
  ["age", "Tuổi", "Age"],
  ["weightKg", "Cân nặng (kg)", "Weight (kg)"],
  ["heightCm", "Chiều cao (cm)", "Height (cm)"],
];

export default function ProfilePage() {
  const {
    profile,
    form,
    isLoading,
    isSaving,
    message,
    updateField,
    saveProfile,
  } = useProfile();

  const { text } = useLanguage();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void saveProfile();
  };

  if (isLoading) {
    return (
      <div className="profile-page">
        <Loader2 className="spinner" />
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} />{" "}
        {text("Quay lại bảng điều khiển", "Back to dashboard")}
      </Link>

      <div className="profile-card glass-panel">
        <div className="profile-heading">
          <Activity size={32} />
          <div>
            <h1>{text("Hồ sơ vận động viên", "Athlete profile")}</h1>
            <p>
              {profile?.username} · {profile?.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          {numberFields.map(([key, viLabel, enLabel]) => (
            <label key={key}>
              {text(viLabel, enLabel)}
              <input
                className="glass-input"
                type="number"
                value={form[key]}
                onChange={(event) => updateField(key, event.target.value)}
              />
            </label>
          ))}

          <label>
            {text("Giới tính", "Gender")}
            <ModernSelect
              value={form.gender}
              onChange={(event) => updateField("gender", event.target.value)}
              aria-label={text("Giới tính", "Gender")}
            >
              <option value="">{text("Chưa chọn", "Not selected")}</option>
              <option value="Male">{text("Nam", "Male")}</option>
              <option value="Female">{text("Nữ", "Female")}</option>
            </ModernSelect>
          </label>

          <button className="btn-primary" disabled={isSaving}>
            {isSaving ? <Loader2 className="spinner" /> : <Save size={18} />}
            {text("Lưu thay đổi", "Save changes")}
          </button>
          {message && <p className="profile-message">{message}</p>}
        </form>

        <div className="profile-stats">
          <span>
            {text("Trình độ", "Level")}:{" "}
            <b>
              {profile?.athleticLevel || text("Chưa đánh giá", "Not assessed")}
            </b>
          </span>
        </div>

        <Link to="/onboarding" className="btn-secondary">
          {text("Cập nhật đánh giá thể lực", "Update fitness assessment")}
        </Link>
      </div>
    </div>
  );
}
