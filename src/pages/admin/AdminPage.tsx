import { useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Dumbbell,
  LayoutDashboard,
  Pencil,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type {
  AdminExercise,
  AdminExerciseRequest,
  AdminUser,
} from "@/features/admin/types";
import type { UserRole } from "@/features/auth/types";
import EditableCombobox from "@/components/EditableCombobox";
import ModernSelect from "@/components/ModernSelect";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import "./AdminPage.css";
import {
  DEFAULT_EXERCISE_SUGGESTIONS,
  EMPTY_EXERCISE,
  EMPTY_EXERCISE_FILTERS,
  type AdminTab,
  type ExerciseSuggestionField,
} from "@/features/admin/model/adminModel";
import { countBy } from "@/features/admin/model/adminSelectors";
import { useAdminData } from "@/features/admin/hooks/useAdminData";
import { ExpandableDescription } from "@/features/admin/components/ExpandableDescription";
import {
  AdminSidebar,
  type AdminNavigationItem,
} from "@/features/admin/components/AdminSidebar";
import { AdminTopbar } from "@/features/admin/components/AdminTopbar";
import { useAdminFilters } from "@/features/admin/hooks/useAdminFilters";
import { UsersSection } from "@/features/admin/components/UsersSection";
import { WorkoutsSection } from "@/features/admin/components/WorkoutsSection";

export default function AdminPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { text, language } = useLanguage();
  const [tab, setTab] = useState<AdminTab>("overview");
  const {
    users,
    exercises,
    workouts,
    isLoading: loading,
    error,
    reload: load,
    updateUserRole,
    removeUser,
    saveExercise: persistExercise,
    removeExercise,
  } = useAdminData({
    load: text("Không thể tải dữ liệu quản trị.", "Unable to load admin data."),
    updateRole: text("Không thể cập nhật vai trò.", "Unable to update role."),
    deleteUser: text("Không thể xóa người dùng.", "Unable to delete user."),
    saveExercise: text("Không thể lưu bài tập.", "Unable to save exercise."),
    deleteExercise: text("Không thể xóa bài tập.", "Unable to delete exercise."),
  });
  const [form, setForm] = useState<AdminExerciseRequest>(EMPTY_EXERCISE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const {
    search,
    setSearch,
    clearSearch,
    exerciseFilters,
    setExerciseFilters,
    updateExerciseFilter,
    userRoleFilter,
    setUserRoleFilter,
    userLevelFilter,
    setUserLevelFilter,
    userSort,
    setUserSort,
    workoutEquipmentFilter,
    setWorkoutEquipmentFilter,
    workoutPeriod,
    setWorkoutPeriod,
    workoutSort,
    setWorkoutSort,
  } = useAdminFilters();
  const [overviewNow] = useState(() => Date.now());
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(
    () => new Set(),
  );

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users
      .filter((user) => {
        const matchesSearch =
          !query ||
          `${user.username} ${user.email}`.toLowerCase().includes(query);
        const matchesRole = !userRoleFilter || user.role === userRoleFilter;
        const matchesLevel =
          !userLevelFilter || user.athleticLevel === userLevelFilter;
        return matchesSearch && matchesRole && matchesLevel;
      })
      .sort((a, b) => {
        if (userSort === "name") return a.username.localeCompare(b.username);
        const difference =
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return userSort === "newest" ? difference : -difference;
      });
  }, [users, search, userRoleFilter, userLevelFilter, userSort]);

  const userLevels = useMemo(
    () =>
      [
        ...new Set(users.map((user) => user.athleticLevel).filter(Boolean)),
      ].sort(),
    [users],
  );

  const userSummary = useMemo(
    () => ({
      total: users.length,
      customers: users.filter((user) => user.role === "customer").length,
      admins: users.filter((user) => user.role === "admin").length,
      recent: users.filter(
        (user) =>
          overviewNow - new Date(user.createdAt).getTime() <=
          30 * 24 * 60 * 60 * 1000,
      ).length,
    }),
    [users, overviewNow],
  );

  const workoutEquipment = useMemo(
    () =>
      [
        ...new Set(
          workouts.map((workout) => workout.equipmentFilter).filter(Boolean),
        ),
      ].sort(),
    [workouts],
  );

  const filteredWorkouts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const today = new Date(overviewNow);
    today.setHours(0, 0, 0, 0);
    const periodStart =
      workoutPeriod === "today"
        ? today.getTime()
        : workoutPeriod === "7days"
          ? overviewNow - 7 * 24 * 60 * 60 * 1000
          : workoutPeriod === "30days"
            ? overviewNow - 30 * 24 * 60 * 60 * 1000
            : 0;

    return workouts
      .filter((workout) => {
        const searchable =
          `${workout.username} ${workout.email} ${workout.userPrompt} ${workout.equipmentFilter}`.toLowerCase();
        return (
          (!query || searchable.includes(query)) &&
          (!workoutEquipmentFilter ||
            workout.equipmentFilter
              .toLowerCase()
              .includes(workoutEquipmentFilter.toLowerCase())) &&
          new Date(workout.createdAt).getTime() >= periodStart
        );
      })
      .sort((a, b) => {
        if (workoutSort === "user") return a.username.localeCompare(b.username);
        const difference =
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return workoutSort === "newest" ? difference : -difference;
      });
  }, [
    workouts,
    search,
    workoutEquipmentFilter,
    workoutPeriod,
    workoutSort,
    overviewNow,
  ]);

  const workoutSummary = useMemo(
    () => ({
      total: workouts.length,
      recent: workouts.filter(
        (workout) =>
          overviewNow - new Date(workout.createdAt).getTime() <=
          7 * 24 * 60 * 60 * 1000,
      ).length,
      creators: new Set(
        workouts.map((workout) => workout.userId || workout.email),
      ).size,
      completed: workouts.filter((workout) =>
        Boolean(workout.rawAiJson?.trim()),
      ).length,
    }),
    [workouts, overviewNow],
  );

  const filteredExercises = useMemo(() => {
    const query = search.trim().toLowerCase();
    return exercises.filter((exercise) => {
      const searchableText = [
        exercise.name,
        exercise.description,
        exercise.equipment,
        exercise.difficultyLevel,
        exercise.movementPattern,
        exercise.exerciseType,
        ...exercise.musclesTargeted,
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || searchableText.includes(query);
      const matchesFilters = (
        Object.keys(exerciseFilters) as ExerciseSuggestionField[]
      ).every(
        (field) =>
          !exerciseFilters[field] || exercise[field] === exerciseFilters[field],
      );
      return matchesSearch && matchesFilters;
    });
  }, [exercises, search, exerciseFilters]);

  const exerciseSuggestions = useMemo(() => {
    const build = (field: ExerciseSuggestionField) => [
      ...new Set([
        ...DEFAULT_EXERCISE_SUGGESTIONS[field],
        ...exercises.map((exercise) => exercise[field]),
      ]),
    ];
    return {
      equipment: build("equipment"),
      difficultyLevel: build("difficultyLevel"),
      movementPattern: build("movementPattern"),
      exerciseType: build("exerciseType"),
    };
  }, [exercises]);

  const exerciseFilterOptions = useMemo(() => {
    const values = (field: ExerciseSuggestionField) =>
      [
        ...new Set(
          exercises.map((exercise) => exercise[field]).filter(Boolean),
        ),
      ].sort();
    return {
      equipment: values("equipment"),
      difficultyLevel: values("difficultyLevel"),
      movementPattern: values("movementPattern"),
      exerciseType: values("exerciseType"),
    };
  }, [exercises]);

  const overview = useMemo(() => {
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const workoutDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(overviewNow);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      return {
        key: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString(language === "vi" ? "vi-VN" : "en-US", {
          weekday: "short",
        }),
        count: workouts.filter((workout) => {
          const createdAt = new Date(workout.createdAt).getTime();
          return createdAt >= date.getTime() && createdAt < nextDate.getTime();
        }).length,
      };
    });
    const completedWorkouts = workouts.filter((workout) =>
      Boolean(workout.rawAiJson?.trim()),
    ).length;
    return {
      admins: users.filter((user) => user.role === "admin").length,
      customers: users.filter((user) => user.role === "customer").length,
      newUsers: users.filter(
        (user) =>
          overviewNow - new Date(user.createdAt).getTime() <= thirtyDays,
      ).length,
      recentWorkoutCount: workouts.filter(
        (workout) =>
          overviewNow - new Date(workout.createdAt).getTime() <= sevenDays,
      ).length,
      athleticLevels: countBy(
        users,
        (user) => user.athleticLevel,
        text("Chưa xác định", "Unknown"),
      ),
      difficulties: countBy(
        exercises,
        (exercise) => exercise.difficultyLevel,
        text("Chưa xác định", "Unknown"),
      ),
      equipment: countBy(
        exercises,
        (exercise) => exercise.equipment,
        text("Chưa xác định", "Unknown"),
      ).slice(0, 5),
      movementPatterns: countBy(
        exercises,
        (exercise) => exercise.movementPattern,
        text("Chưa xác định", "Unknown"),
      ).slice(0, 4),
      workoutDays,
      completedWorkouts,
      completionRate: workouts.length
        ? Math.round((completedWorkouts / workouts.length) * 100)
        : 0,
      activeCreators: new Set(
        workouts.map((workout) => workout.userId || workout.email),
      ).size,
      topEquipment: countBy(
        workouts,
        (workout) => workout.equipmentFilter,
        text("Chưa xác định", "Unknown"),
      )[0],
      recentWorkouts: [...workouts]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 4),
    };
  }, [users, exercises, workouts, overviewNow, text, language]);

  const updateRole = async (user: AdminUser, role: UserRole) => {
    await updateUserRole(user.id, role);
  };

  const deleteUser = async (user: AdminUser) => {
    if (
      !window.confirm(
        text(
          `Xóa người dùng ${user.username}?`,
          `Delete user ${user.username}?`,
        ),
      )
    )
      return;
    await removeUser(user.id);
  };

  const saveExercise = async (event: FormEvent) => {
    event.preventDefault();
    const saved = await persistExercise(editingId, form);
    if (saved) {
      setForm(EMPTY_EXERCISE);
      setEditingId(null);
    }
  };

  const deleteExercise = async (exercise: AdminExercise) => {
    if (
      !window.confirm(
        text(
          `Xóa bài tập ${exercise.name}?`,
          `Delete exercise ${exercise.name}?`,
        ),
      )
    )
      return;
    await removeExercise(exercise.id);
  };

  const updateExerciseField = (
    field: ExerciseSuggestionField,
    value: string,
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleDescription = (exerciseId: string) => {
    setExpandedDescriptions((current) => {
      const next = new Set(current);
      if (next.has(exerciseId)) next.delete(exerciseId);
      else next.add(exerciseId);
      return next;
    });
  };

  const tabs: AdminNavigationItem[] = [
    ["overview", text("Tổng quan", "Overview"), LayoutDashboard],
    ["users", text("Người dùng", "Users"), Users],
    ["exercises", text("Bài tập", "Exercises"), BookOpen],
    ["workouts", text("Lịch sử workout", "Workout history"), ClipboardList],
  ];

  const renderContent = () => {
    if (loading)
      return (
        <div className="admin-panel">
          {text("Đang tải dữ liệu...", "Loading data...")}
        </div>
      );

    if (tab === "overview") {
      const maxAthleticLevel = Math.max(
        ...overview.athleticLevels.map((item) => item.count),
        1,
      );
      const maxDifficulty = Math.max(
        ...overview.difficulties.map((item) => item.count),
        1,
      );
      const maxWorkoutDay = Math.max(
        ...overview.workoutDays.map((item) => item.count),
        1,
      );
      return (
        <section className="admin-overview">
          <div className="admin-stats">
            <div className="admin-stat">
              <Users />
              <span>
                {text("Người dùng", "Users")}
                <h2>{users.length}</h2>
                <small>
                  <UserPlus size={13} /> {overview.newUsers}{" "}
                  {text("mới trong 30 ngày", "new in 30 days")}
                </small>
              </span>
            </div>
            <div className="admin-stat">
              <BookOpen />
              <span>
                {text("Bài tập", "Exercises")}
                <h2>{exercises.length}</h2>
                <small>
                  <Dumbbell size={13} /> {overview.equipment.length}{" "}
                  {text("nhóm thiết bị phổ biến", "popular equipment groups")}
                </small>
              </span>
            </div>
            <div className="admin-stat">
              <ClipboardList />
              <span>
                {text("Workout đã tạo", "Generated workouts")}
                <h2>{workouts.length}</h2>
                <small>
                  <Clock3 size={13} /> {overview.recentWorkoutCount}{" "}
                  {text("trong 7 ngày", "in 7 days")}
                </small>
              </span>
            </div>
          </div>

          <div className="admin-overview-pulse">
            <article className="admin-panel admin-weekly-card">
              <div className="admin-pulse-heading">
                <span>
                  <TrendingUp size={17} />
                </span>
                <div>
                  <strong>{text("Hoạt động 7 ngày", "7-day activity")}</strong>
                  <small>
                    {text(
                      "Số workout được tạo theo ngày",
                      "Workouts generated by day",
                    )}
                  </small>
                </div>
              </div>
              <div className="admin-weekly-chart">
                {overview.workoutDays.map((day) => (
                  <div key={day.key}>
                    <strong>{day.count}</strong>
                    <i>
                      <span
                        style={{
                          height: `${Math.max((day.count / maxWorkoutDay) * 100, day.count ? 18 : 4)}%`,
                        }}
                      />
                    </i>
                    <small>{day.label}</small>
                  </div>
                ))}
              </div>
            </article>

            <div className="admin-overview-insights">
              <article>
                <span>
                  <CheckCircle2 size={16} />
                </span>
                <div>
                  <small>{text("Tỷ lệ có kết quả AI", "AI result rate")}</small>
                  <strong>{overview.completionRate}%</strong>
                </div>
              </article>
              <article>
                <span>
                  <Target size={16} />
                </span>
                <div>
                  <small>
                    {text("Người dùng đã tạo workout", "Workout creators")}
                  </small>
                  <strong>
                    {overview.activeCreators}/{users.length}
                  </strong>
                </div>
              </article>
              <article>
                <span>
                  <Sparkles size={16} />
                </span>
                <div>
                  <small>
                    {text(
                      "Thiết bị được yêu cầu nhiều",
                      "Most requested equipment",
                    )}
                  </small>
                  <strong>{overview.topEquipment?.label || "—"}</strong>
                </div>
              </article>
            </div>
          </div>

          <div className="admin-overview-grid">
            <article className="admin-panel admin-overview-card">
              <div className="admin-card-heading">
                <div>
                  <BarChart3 size={18} />
                  <span>
                    <h3>
                      {text("Trình độ người dùng", "User fitness levels")}
                    </h3>
                    <p>
                      {text(
                        "Phân bố athletic level hiện tại",
                        "Current athletic level distribution",
                      )}
                    </p>
                  </span>
                </div>
                <small>
                  {users.length} {text("tài khoản", "accounts")}
                </small>
              </div>
              <div className="admin-chart-list">
                {overview.athleticLevels.length > 0 ? (
                  overview.athleticLevels.map((item) => (
                    <div className="admin-chart-row" key={item.label}>
                      <span>{item.label}</span>
                      <div>
                        <i
                          style={{
                            width: `${(item.count / maxAthleticLevel) * 100}%`,
                          }}
                        />
                      </div>
                      <strong>{item.count}</strong>
                    </div>
                  ))
                ) : (
                  <p className="admin-empty-state">
                    {text(
                      "Chưa có dữ liệu trình độ.",
                      "No fitness level data yet.",
                    )}
                  </p>
                )}
              </div>
              <div className="admin-role-summary">
                <span>
                  <i className="role-dot admin-dot" /> Admin{" "}
                  <strong>{overview.admins}</strong>
                </span>
                <span>
                  <i className="role-dot customer-dot" /> Customer{" "}
                  <strong>{overview.customers}</strong>
                </span>
              </div>
            </article>

            <article className="admin-panel admin-overview-card">
              <div className="admin-card-heading">
                <div>
                  <Dumbbell size={18} />
                  <span>
                    <h3>{text("Kho bài tập", "Exercise library")}</h3>
                    <p>
                      {text(
                        "Độ khó và thiết bị phổ biến",
                        "Popular difficulty and equipment",
                      )}
                    </p>
                  </span>
                </div>
                <small>
                  {exercises.length} {text("bài tập", "exercises")}
                </small>
              </div>
              <div className="admin-chart-list compact">
                {overview.difficulties.map((item) => (
                  <div className="admin-chart-row" key={item.label}>
                    <span>{item.label}</span>
                    <div>
                      <i
                        style={{
                          width: `${(item.count / maxDifficulty) * 100}%`,
                        }}
                      />
                    </div>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
              <div className="admin-chip-list">
                {overview.equipment.map((item) => (
                  <span key={item.label}>
                    {item.label}
                    <b>{item.count}</b>
                  </span>
                ))}
              </div>
              <div className="admin-pattern-list">
                <small>
                  {text(
                    "Kiểu chuyển động phổ biến",
                    "Popular movement patterns",
                  )}
                </small>
                <div>
                  {overview.movementPatterns.map((item) => (
                    <span key={item.label}>
                      {item.label}
                      <b>{item.count}</b>
                    </span>
                  ))}
                </div>
              </div>
            </article>

            <article className="admin-panel admin-overview-card admin-activity-card">
              <div className="admin-card-heading">
                <div>
                  <Activity size={18} />
                  <span>
                    <h3>{text("Hoạt động gần đây", "Recent activity")}</h3>
                    <p>
                      {text(
                        "Các workout mới được tạo",
                        "Recently generated workouts",
                      )}
                    </p>
                  </span>
                </div>
                <button type="button" onClick={() => setTab("workouts")}>
                  {text("Xem tất cả", "View all")}
                </button>
              </div>
              <div className="admin-activity-list">
                {overview.recentWorkouts.length > 0 ? (
                  overview.recentWorkouts.map((workout) => (
                    <div className="admin-activity-item" key={workout.id}>
                      <span className="admin-activity-avatar">
                        {workout.username.slice(0, 1).toUpperCase()}
                      </span>
                      <span>
                        <strong>{workout.username}</strong>
                        <small>
                          {workout.userPrompt ||
                            text("Workout cá nhân hóa", "Personalized workout")}
                        </small>
                      </span>
                      <time>
                        {new Date(workout.createdAt).toLocaleDateString(
                          language === "vi" ? "vi-VN" : "en-US",
                        )}
                      </time>
                    </div>
                  ))
                ) : (
                  <p className="admin-empty-state">
                    {text(
                      "Chưa có workout nào được tạo.",
                      "No workouts have been generated yet.",
                    )}
                  </p>
                )}
              </div>
            </article>
          </div>
        </section>
      );
    }

    if (tab === "users") {
      return (
        <UsersSection
          users={users}
          filteredUsers={filteredUsers}
          summary={userSummary}
          levels={userLevels}
          search={search}
          roleFilter={userRoleFilter}
          levelFilter={userLevelFilter}
          sort={userSort}
          onSearchChange={setSearch}
          onRoleFilterChange={setUserRoleFilter}
          onLevelFilterChange={setUserLevelFilter}
          onSortChange={setUserSort}
          onClearFilters={() => {
            setSearch("");
            setUserRoleFilter("");
            setUserLevelFilter("");
            setUserSort("newest");
          }}
          onRoleChange={(user, role) => void updateRole(user, role)}
          onDelete={(user) => void deleteUser(user)}
        />
      );
    }

    if (tab === "exercises") {
      return (
        <section className="admin-exercise-layout">
          <form className="admin-panel admin-form" onSubmit={saveExercise}>
            <h2>
              {editingId
                ? text("Sửa bài tập", "Edit exercise")
                : text("Thêm bài tập", "Add exercise")}
            </h2>

            <label className="admin-form-full">
              {text("Tên bài tập", "Exercise name")}
              <input
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label className="admin-form-full admin-description-field">
              {text("Mô tả", "Description")}
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label>
              {text("Thiết bị", "Equipment")}
              <EditableCombobox
                value={form.equipment}
                suggestions={exerciseSuggestions.equipment}
                onChange={(value) => updateExerciseField("equipment", value)}
                required
              />
            </label>
            <label>
              {text("Độ khó", "Difficulty")}
              <EditableCombobox
                value={form.difficultyLevel}
                suggestions={exerciseSuggestions.difficultyLevel}
                onChange={(value) =>
                  updateExerciseField("difficultyLevel", value)
                }
                required
              />
            </label>
            <label>
              {text("Kiểu chuyển động", "Movement pattern")}
              <EditableCombobox
                value={form.movementPattern}
                suggestions={exerciseSuggestions.movementPattern}
                onChange={(value) =>
                  updateExerciseField("movementPattern", value)
                }
                required
              />
            </label>
            <label>
              {text("Loại bài tập", "Exercise type")}
              <EditableCombobox
                value={form.exerciseType}
                suggestions={exerciseSuggestions.exerciseType}
                onChange={(value) => updateExerciseField("exerciseType", value)}
                required
              />
            </label>

            <label className="admin-form-full">
              {text("Nhóm cơ tác động", "Target muscles")}
              <input
                value={form.musclesTargeted.join(", ")}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    musclesTargeted: event.target.value
                      .split(",")
                      .map((value) => value.trim())
                      .filter(Boolean),
                  }))
                }
                placeholder={text(
                  "Ví dụ: Ngực, tay sau, vai",
                  "e.g. Chest, Triceps, Shoulders",
                )}
              />
            </label>

            <div className="admin-form-actions">
              <button className="btn-primary" type="submit">
                {editingId
                  ? text("Cập nhật", "Update")
                  : text("Thêm bài tập", "Add exercise")}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_EXERCISE);
                  }}
                >
                  {text("Hủy", "Cancel")}
                </button>
              )}
            </div>
          </form>

          <div className="admin-panel">
            <div className="admin-toolbar">
              <div>
                <h2>
                  {text("Kho bài tập", "Exercise library")} (
                  {filteredExercises.length})
                </h2>
                <small>
                  {filteredExercises.length === exercises.length
                    ? text("Hiển thị toàn bộ bài tập", "Showing all exercises")
                    : `${filteredExercises.length}/${exercises.length} ${text("kết quả phù hợp", "matching results")}`}
                </small>
              </div>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={text(
                  "Tìm tên, mô tả, nhóm cơ...",
                  "Search name, description, muscles...",
                )}
              />
            </div>
            <div className="admin-exercise-filters">
              <ModernSelect
                containerClassName="admin-filter-select"
                value={exerciseFilters.difficultyLevel}
                onChange={(event) =>
                  updateExerciseFilter("difficultyLevel", event.target.value)
                }
                aria-label={text("Lọc theo độ khó", "Filter by difficulty")}
              >
                <option value="">
                  {text("Tất cả độ khó", "All difficulties")}
                </option>
                {exerciseFilterOptions.difficultyLevel.map((value) => (
                  <option value={value} key={value}>
                    {value}
                  </option>
                ))}
              </ModernSelect>
              <ModernSelect
                containerClassName="admin-filter-select"
                value={exerciseFilters.equipment}
                onChange={(event) =>
                  updateExerciseFilter("equipment", event.target.value)
                }
                aria-label={text("Lọc theo thiết bị", "Filter by equipment")}
              >
                <option value="">
                  {text("Tất cả thiết bị", "All equipment")}
                </option>
                {exerciseFilterOptions.equipment.map((value) => (
                  <option value={value} key={value}>
                    {value}
                  </option>
                ))}
              </ModernSelect>
              <ModernSelect
                containerClassName="admin-filter-select"
                value={exerciseFilters.movementPattern}
                onChange={(event) =>
                  updateExerciseFilter("movementPattern", event.target.value)
                }
                aria-label={text("Lọc theo chuyển động", "Filter by movement")}
              >
                <option value="">
                  {text("Tất cả chuyển động", "All movements")}
                </option>
                {exerciseFilterOptions.movementPattern.map((value) => (
                  <option value={value} key={value}>
                    {value}
                  </option>
                ))}
              </ModernSelect>
              <ModernSelect
                containerClassName="admin-filter-select"
                value={exerciseFilters.exerciseType}
                onChange={(event) =>
                  updateExerciseFilter("exerciseType", event.target.value)
                }
                aria-label={text(
                  "Lọc theo loại bài tập",
                  "Filter by exercise type",
                )}
              >
                <option value="">
                  {text("Tất cả loại bài", "All exercise types")}
                </option>
                {exerciseFilterOptions.exerciseType.map((value) => (
                  <option value={value} key={value}>
                    {value}
                  </option>
                ))}
              </ModernSelect>
              {(search || Object.values(exerciseFilters).some(Boolean)) && (
                <button
                  type="button"
                  className="admin-clear-filters"
                  onClick={() => {
                    setSearch("");
                    setExerciseFilters(EMPTY_EXERCISE_FILTERS);
                  }}
                >
                  {text("Xóa bộ lọc", "Clear filters")}
                </button>
              )}
            </div>
            <div className="admin-exercise-list">
              {filteredExercises.length > 0 ? (
                filteredExercises.map((exercise) => (
                  <article key={exercise.id} className="admin-exercise-item">
                    <div>
                      <h3>{exercise.name}</h3>
                      <ExpandableDescription
                        description={exercise.description}
                        expanded={expandedDescriptions.has(exercise.id)}
                        onToggle={() => toggleDescription(exercise.id)}
                      />
                      <small>
                        {exercise.equipment} · {exercise.difficultyLevel} ·{" "}
                        {exercise.movementPattern}
                      </small>
                      <div className="admin-exercise-muscles">
                        <span>{text("Nhóm cơ", "Muscles")}</span>
                        <div>
                          {exercise.musclesTargeted.length > 0 ? (
                            exercise.musclesTargeted.map((muscle) => (
                              <em key={muscle}>{muscle}</em>
                            ))
                          ) : (
                            <em className="is-empty">
                              {text("Chưa cập nhật", "Not specified")}
                            </em>
                          )}
                        </div>
                      </div>
                    </div>
                    <div>
                      <button
                        className="icon-button"
                        onClick={() => {
                          setEditingId(exercise.id);
                          setForm({ ...exercise });
                        }}
                        title={text("Chỉnh sửa", "Edit")}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="icon-danger"
                        onClick={() => void deleteExercise(exercise)}
                        title={text("Xóa", "Delete")}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="admin-filter-empty">
                  <BookOpen size={30} />
                  <strong>
                    {text("Không tìm thấy bài tập", "No exercises found")}
                  </strong>
                  <p>
                    {text(
                      "Hãy thử từ khóa khác hoặc xóa bớt điều kiện lọc.",
                      "Try another keyword or remove some filters.",
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setExerciseFilters(EMPTY_EXERCISE_FILTERS);
                    }}
                  >
                    {text("Xóa bộ lọc", "Clear filters")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    if (tab === "workouts") {
      return (
        <WorkoutsSection
          workouts={workouts}
          filteredWorkouts={filteredWorkouts}
          summary={workoutSummary}
          equipmentOptions={workoutEquipment}
          search={search}
          equipmentFilter={workoutEquipmentFilter}
          period={workoutPeriod}
          sort={workoutSort}
          onSearchChange={setSearch}
          onEquipmentFilterChange={setWorkoutEquipmentFilter}
          onPeriodChange={setWorkoutPeriod}
          onSortChange={setWorkoutSort}
          onClearFilters={() => {
            setSearch("");
            setWorkoutEquipmentFilter("");
            setWorkoutPeriod("all");
          }}
        />
      );
    }

    return null;
  };

  return (
    <div className="admin-page">
      <AdminSidebar
        activeTab={tab}
        items={tabs}
        counts={{
          users: users.length,
          exercises: exercises.length,
          workouts: workouts.length,
        }}
        onTabChange={(nextTab) => {
          setTab(nextTab);
          clearSearch();
        }}
        onOpenSettings={() => navigate("/settings")}
        onLogout={() => {
          logout();
          navigate("/", { replace: true });
        }}
      />

      <section className="admin-shell">
        <AdminTopbar
          title={tabs.find(([value]) => value === tab)?.[1]}
          onRefresh={() => void load()}
        />
        <main className="admin-container">
          {error && <div className="admin-error">{error}</div>}
          {renderContent()}
        </main>
      </section>
    </div>
  );
}
