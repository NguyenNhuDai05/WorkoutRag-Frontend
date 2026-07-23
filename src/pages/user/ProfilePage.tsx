import { useEffect, useState, type FormEvent } from "react";
import { Activity, ArrowLeft, Loader2, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { userApi } from "../../api/userApi";
import type { UserProfileResponse } from "../../api/types";
import { getApiErrorMessage } from "../../api/client";
import ModernSelect from "../../components/ModernSelect";
import { useLanguage } from "../../context/LanguageContext";
import "./ProfilePage.css";

type ProfileForm = {
  age: string;
  weightKg: string;
  heightCm: string;
  gender: string;
};

const emptyForm: ProfileForm = {
  age: "",
  weightKg: "",
  heightCm: "",
  gender: "",
};

export default function ProfilePage() {
  const { text } = useLanguage();
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    userApi
      .getProfile()
      .then((data) => {
        setProfile(data);
        setForm({
          age: data.age?.toString() ?? "",
          weightKg: data.weightKg?.toString() ?? "",
          heightCm: data.heightCm?.toString() ?? "",
          gender: data.gender ?? "",
        });
      })
      .catch((error) =>
        setMessage(
          getApiErrorMessage(
            error,
            text("Không thể tải hồ sơ", "Unable to load profile"),
          ),
        ),
      )
      .finally(() => setBusy(false));
  }, [text]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const updated = await userApi.updateProfile({
        age: form.age ? Number(form.age) : undefined,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        heightCm: form.heightCm ? Number(form.heightCm) : undefined,
        gender: form.gender || undefined,
      });
      setProfile(updated);
      setMessage(text("Đã lưu hồ sơ", "Profile saved"));
    } catch (error) {
      setMessage(
        getApiErrorMessage(
          error,
          text("Không thể lưu hồ sơ", "Unable to save profile"),
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  if (busy) {
    return (
      <div className="profile-page">
        <Loader2 className="spinner" />
      </div>
    );
  }

  const numberFields: Array<
    [keyof Pick<ProfileForm, "age" | "weightKg" | "heightCm">, string]
  > = [
    ["age", text("Tuổi", "Age")],
    ["weightKg", text("Cân nặng (kg)", "Weight (kg)")],
    ["heightCm", text("Chiều cao (cm)", "Height (cm)")],
  ];

  return (
    <div className="profile-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} /> {text("Quay lại bảng điều khiển", "Back to dashboard")}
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

        <form onSubmit={save} className="profile-form">
          {numberFields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                className="glass-input"
                type="number"
                value={form[key]}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    [key]: event.target.value,
                  }))
                }
              />
            </label>
          ))}
          <label>
            {text("Giới tính", "Gender")}
            <ModernSelect
              value={form.gender}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  gender: event.target.value,
                }))
              }
              aria-label={text("Giới tính", "Gender")}
            >
              <option value="">{text("Chưa chọn", "Not selected")}</option>
              <option value="Male">{text("Nam", "Male")}</option>
              <option value="Female">{text("Nữ", "Female")}</option>
            </ModernSelect>
          </label>
          <button className="btn-primary" disabled={saving}>
            {saving ? <Loader2 className="spinner" /> : <Save size={18} />}
            {text("Lưu thay đổi", "Save changes")}
          </button>
          {message && <p className="profile-message">{message}</p>}
        </form>

        <div className="profile-stats">
          <span>
            {text("Trình độ", "Level")}:{" "}
            <b>{profile?.athleticLevel || text("Chưa đánh giá", "Not assessed")}</b>
          </span>
          <span>
            {text("Nhu cầu", "Needs")}:{" "}
            <b>{profile?.computedBiomechanicalNeeds?.length || 0}</b>
          </span>
        </div>
        <Link to="/onboarding" className="btn-secondary">
          {text("Cập nhật đánh giá thể lực", "Update fitness assessment")}
        </Link>
      </div>
    </div>
  );
}
