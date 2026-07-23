import { useEffect, useState } from "react";
import { Activity, ArrowLeft, Save, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { userApi } from "../api/userApi";
import type { UserProfileResponse } from "../api/types";
import { getApiErrorMessage } from "../api/client";
import "./ProfilePage.css";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [form, setForm] = useState({
    age: "",
    weightKg: "",
    heightCm: "",
    gender: "",
  });
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    userApi
      .getProfile()
      .then((p) => {
        setProfile(p);
        setForm({
          age: p.age?.toString() ?? "",
          weightKg: p.weightKg?.toString() ?? "",
          heightCm: p.heightCm?.toString() ?? "",
          gender: p.gender ?? "",
        });
      })
      .catch((e) => setMessage(getApiErrorMessage(e, "Không thể tải hồ sơ")))
      .finally(() => setBusy(false));
  }, []);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const p = await userApi.updateProfile({
        age: form.age ? Number(form.age) : undefined,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        heightCm: form.heightCm ? Number(form.heightCm) : undefined,
        gender: form.gender || undefined,
      });
      setProfile(p);
      setMessage("Đã lưu hồ sơ");
    } catch (e) {
      setMessage(getApiErrorMessage(e, "Không thể lưu hồ sơ"));
    } finally {
      setSaving(false);
    }
  };
  if (busy)
    return (
      <div className="profile-page">
        <Loader2 className="spinner" />
      </div>
    );
  return (
    <div className="profile-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} /> Quay lại bảng điều khiển
      </Link>
      <div className="profile-card glass-panel">
        <div className="profile-heading">
          <Activity size={32} />
          <div>
            <h1>Hồ sơ vận động viên</h1>
            <p>
              {profile?.username} · {profile?.email}
            </p>
          </div>
        </div>
        <form onSubmit={save} className="profile-form">
          {[
            ["age", "Tuổi"],
            ["weightKg", "Cân nặng (kg)"],
            ["heightCm", "Chiều cao (cm)"],
          ].map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                className="glass-input"
                type="number"
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
          <label>
            Giới tính
            <select
              className="glass-input"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="">Chưa chọn</option>
              <option value="Male">Nam</option>
              <option value="Female">Nữ</option>
            </select>
          </label>
          <button className="btn-primary" disabled={saving}>
            {saving ? <Loader2 className="spinner" /> : <Save size={18} />} Lưu
            thay đổi
          </button>
          {message && <p className="profile-message">{message}</p>}
        </form>
        <div className="profile-stats">
          <span>
            Trình độ: <b>{profile?.athleticLevel || "Chưa đánh giá"}</b>
          </span>
          <span>
            Nhu cầu: <b>{profile?.computedBiomechanicalNeeds?.length || 0}</b>
          </span>
        </div>
        <Link to="/onboarding" className="btn-secondary">
          Cập nhật đánh giá thể lực
        </Link>
      </div>
    </div>
  );
}
