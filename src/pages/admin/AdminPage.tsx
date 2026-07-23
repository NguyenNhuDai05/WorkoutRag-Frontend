import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Database,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Pencil,
  Settings,
  Shield,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { adminApi } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import type {
  AdminExercise,
  AdminExerciseRequest,
  AdminUser,
  AdminWorkout,
  UserRole,
} from "../../api/types";
import EditableCombobox from "../../components/EditableCombobox";
import ModernSelect from "../../components/ModernSelect";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import "./AdminPage.css";

type Tab = "overview" | "users" | "exercises" | "workouts";
type ExerciseSuggestionField =
  | "equipment"
  | "difficultyLevel"
  | "movementPattern"
  | "exerciseType";
type ExerciseFilters = Record<ExerciseSuggestionField, string>;
type UserSort = "newest" | "oldest" | "name";
type WorkoutPeriod = "all" | "today" | "7days" | "30days";
type WorkoutSort = "newest" | "oldest" | "user";

const emptyExercise: AdminExerciseRequest = {
  name: "",
  description: "",
  equipment: "Bodyweight",
  difficultyLevel: "Beginner",
  movementPattern: "Push",
  exerciseType: "Compound",
  musclesTargeted: [],
};

const defaultSuggestions: Record<ExerciseSuggestionField, string[]> = {
  equipment: [
    "Bodyweight",
    "Dumbbell",
    "Barbell",
    "Resistance Band",
    "Kettlebell",
    "Cable",
    "Machine",
    "Bench",
    "Box",
  ],
  difficultyLevel: ["Beginner", "Intermediate", "Advanced", "Elite"],
  movementPattern: [
    "Push",
    "Pull",
    "Squat",
    "Hinge",
    "Lunge",
    "Carry",
    "Core",
    "Rotation",
    "Locomotion",
  ],
  exerciseType: [
    "Compound",
    "Isolation",
    "Mobility",
    "Plyometric",
    "Cardio",
    "Corrective",
    "Warm-up",
  ],
};

const emptyExerciseFilters: ExerciseFilters = {
  equipment: "",
  difficultyLevel: "",
  movementPattern: "",
  exerciseType: "",
};

const countBy = <T,>(
  items: T[],
  getValue: (item: T) => string,
  unknownLabel = "Unknown",
) =>
  [
    ...items.reduce((counts, item) => {
      const value = getValue(item) || unknownLabel;
      counts.set(value, (counts.get(value) ?? 0) + 1);
      return counts;
    }, new Map<string, number>()),
  ]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

function ExpandableDescription({
  description,
  expanded,
  onToggle,
}: {
  description: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { text } = useLanguage();
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = descriptionRef.current;
    if (!element) return;
    const measure = () => {
      if (!expanded) {
        setIsOverflowing(element.scrollHeight > element.clientHeight + 1);
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [description, expanded]);

  return (
    <>
      <p ref={descriptionRef} className={expanded ? "is-expanded" : ""}>
        {description}
      </p>
      {(isOverflowing || expanded) && (
        <button
          type="button"
          className="admin-description-toggle"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {expanded
            ? text("Thu gọn", "Show less")
            : text("Xem thêm", "Show more")}
        </button>
      )}
    </>
  );
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { text, language } = useLanguage();
  const [tab, setTab] = useState<Tab>("overview");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [exercises, setExercises] = useState<AdminExercise[]>([]);
  const [workouts, setWorkouts] = useState<AdminWorkout[]>([]);
  const [form, setForm] = useState<AdminExerciseRequest>(emptyExercise);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overviewNow] = useState(() => Date.now());
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(
    () => new Set(),
  );
  const [exerciseFilters, setExerciseFilters] =
    useState<ExerciseFilters>(emptyExerciseFilters);
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userLevelFilter, setUserLevelFilter] = useState("");
  const [userSort, setUserSort] = useState<UserSort>("newest");
  const [workoutEquipmentFilter, setWorkoutEquipmentFilter] = useState("");
  const [workoutPeriod, setWorkoutPeriod] = useState<WorkoutPeriod>("all");
  const [workoutSort, setWorkoutSort] = useState<WorkoutSort>("newest");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userData, exerciseData, workoutData] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getExercises(),
        adminApi.getWorkouts(),
      ]);
      setUsers(userData);
      setExercises(exerciseData);
      setWorkouts(workoutData);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          text("Không thể tải dữ liệu quản trị.", "Unable to load admin data."),
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [text]);

  // Admin data is loaded once when this protected page mounts.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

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
        ...defaultSuggestions[field],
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
    try {
      const updated = await adminApi.updateUserRole(user.id, role);
      setUsers((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          text("Không thể cập nhật vai trò.", "Unable to update role."),
        ),
      );
    }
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
    try {
      await adminApi.deleteUser(user.id);
      setUsers((items) => items.filter((item) => item.id !== user.id));
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          text("Không thể xóa người dùng.", "Unable to delete user."),
        ),
      );
    }
  };

  const saveExercise = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (editingId) {
        const updated = await adminApi.updateExercise(editingId, form);
        setExercises((items) =>
          items.map((item) => (item.id === updated.id ? updated : item)),
        );
      } else {
        const created = await adminApi.createExercise(form);
        setExercises((items) => [created, ...items]);
      }
      setForm(emptyExercise);
      setEditingId(null);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          text("Không thể lưu bài tập.", "Unable to save exercise."),
        ),
      );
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
    try {
      await adminApi.deleteExercise(exercise.id);
      setExercises((items) => items.filter((item) => item.id !== exercise.id));
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          text("Không thể xóa bài tập.", "Unable to delete exercise."),
        ),
      );
    }
  };

  const updateExerciseField = (
    field: ExerciseSuggestionField,
    value: string,
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateExerciseFilter = (
    field: ExerciseSuggestionField,
    value: string,
  ) => {
    setExerciseFilters((current) => ({ ...current, [field]: value }));
  };

  const toggleDescription = (exerciseId: string) => {
    setExpandedDescriptions((current) => {
      const next = new Set(current);
      if (next.has(exerciseId)) next.delete(exerciseId);
      else next.add(exerciseId);
      return next;
    });
  };

  const tabs: Array<[Tab, string, typeof Shield]> = [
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
        <section className="admin-users-layout">
          <div className="admin-user-summary">
            <div>
              <span>
                <Users size={17} />
              </span>
              <small>{text("Tổng người dùng", "Total users")}</small>
              <strong>{userSummary.total}</strong>
            </div>
            <div>
              <span>
                <UserPlus size={17} />
              </span>
              <small>{text("Khách hàng", "Customers")}</small>
              <strong>{userSummary.customers}</strong>
            </div>
            <div>
              <span>
                <Shield size={17} />
              </span>
              <small>Admin</small>
              <strong>{userSummary.admins}</strong>
            </div>
            <div>
              <span>
                <Clock3 size={17} />
              </span>
              <small>{text("Mới trong 30 ngày", "New in 30 days")}</small>
              <strong>{userSummary.recent}</strong>
            </div>
          </div>

          <section className="admin-panel admin-users-panel">
            <div className="admin-toolbar">
              <div>
                <h2>{text("Danh sách người dùng", "User directory")}</h2>
                <small>
                  {filteredUsers.length}/{users.length}{" "}
                  {text("tài khoản", "accounts")}
                </small>
              </div>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={text(
                  "Tìm username hoặc email",
                  "Search username or email",
                )}
              />
            </div>
            <div className="admin-user-filters">
              <ModernSelect
                value={userRoleFilter}
                onChange={(event) => setUserRoleFilter(event.target.value)}
                aria-label={text("Lọc theo vai trò", "Filter by role")}
              >
                <option value="">{text("Tất cả vai trò", "All roles")}</option>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </ModernSelect>
              <ModernSelect
                value={userLevelFilter}
                onChange={(event) => setUserLevelFilter(event.target.value)}
                aria-label={text("Lọc theo trình độ", "Filter by level")}
              >
                <option value="">
                  {text("Tất cả trình độ", "All levels")}
                </option>
                {userLevels.map((level) => (
                  <option value={level} key={level}>
                    {level}
                  </option>
                ))}
              </ModernSelect>
              <ModernSelect
                value={userSort}
                onChange={(event) =>
                  setUserSort(event.target.value as UserSort)
                }
                aria-label={text("Sắp xếp người dùng", "Sort users")}
              >
                <option value="newest">{text("Mới nhất", "Newest")}</option>
                <option value="oldest">{text("Cũ nhất", "Oldest")}</option>
                <option value="name">{text("Tên A–Z", "Name A–Z")}</option>
              </ModernSelect>
              {(search ||
                userRoleFilter ||
                userLevelFilter ||
                userSort !== "newest") && (
                <button
                  type="button"
                  className="admin-clear-filters"
                  onClick={() => {
                    setSearch("");
                    setUserRoleFilter("");
                    setUserLevelFilter("");
                    setUserSort("newest");
                  }}
                >
                  {text("Xóa bộ lọc", "Clear filters")}
                </button>
              )}
            </div>
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{text("Người dùng", "User")}</th>
                    <th>Email</th>
                    <th>{text("Cấp độ", "Level")}</th>
                    <th>{text("Vai trò", "Role")}</th>
                    <th>{text("Ngày tham gia", "Joined")}</th>
                    <th>{text("Thao tác", "Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-user-cell">
                          <span>{user.username.slice(0, 1).toUpperCase()}</span>
                          <strong>{user.username}</strong>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span
                          className={`admin-level-badge level-${user.athleticLevel.toLowerCase()}`}
                        >
                          {user.athleticLevel ||
                            text("Chưa đánh giá", "Not assessed")}
                        </span>
                      </td>
                      <td>
                        <ModernSelect
                          value={user.role}
                          onChange={(event) =>
                            void updateRole(
                              user,
                              event.target.value as UserRole,
                            )
                          }
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </ModernSelect>
                      </td>
                      <td>
                        <time className="admin-joined-date">
                          {new Date(user.createdAt).toLocaleDateString(
                            language === "vi" ? "vi-VN" : "en-US",
                          )}
                        </time>
                      </td>
                      <td>
                        <button
                          className="icon-danger"
                          onClick={() => void deleteUser(user)}
                          title={text("Xóa", "Delete")}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredUsers.length === 0 && (
              <div className="admin-users-empty">
                <Users size={28} />
                <strong>
                  {text("Không tìm thấy người dùng", "No users found")}
                </strong>
                <p>
                  {text(
                    "Hãy thử thay đổi từ khóa hoặc điều kiện lọc.",
                    "Try changing the search or filters.",
                  )}
                </p>
              </div>
            )}
          </section>
        </section>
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
                    setForm(emptyExercise);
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
                    setExerciseFilters(emptyExerciseFilters);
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
                      setExerciseFilters(emptyExerciseFilters);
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

    const hasWorkoutFilters = Boolean(
      search || workoutEquipmentFilter || workoutPeriod !== "all",
    );
    return (
      <section className="admin-workout-layout">
        <div className="admin-user-summary admin-workout-summary">
          <article>
            <span>
              <ClipboardList size={18} />
            </span>
            <div>
              <small>{text("Tổng workout", "Total workouts")}</small>
              <strong>{workoutSummary.total}</strong>
            </div>
          </article>
          <article>
            <span>
              <CalendarDays size={18} />
            </span>
            <div>
              <small>{text("Trong 7 ngày", "Last 7 days")}</small>
              <strong>{workoutSummary.recent}</strong>
            </div>
          </article>
          <article>
            <span>
              <Users size={18} />
            </span>
            <div>
              <small>{text("Người dùng đã tạo", "Active creators")}</small>
              <strong>{workoutSummary.creators}</strong>
            </div>
          </article>
          <article>
            <span>
              <Database size={18} />
            </span>
            <div>
              <small>{text("Có kết quả AI", "With AI result")}</small>
              <strong>{workoutSummary.completed}</strong>
            </div>
          </article>
        </div>

        <section className="admin-panel admin-workout-panel">
          <div className="admin-toolbar admin-workout-toolbar">
            <div>
              <h2>{text("Lịch sử workout", "Workout history")}</h2>
              <p>
                {text(
                  `Hiển thị ${filteredWorkouts.length} trong ${workouts.length} workout`,
                  `Showing ${filteredWorkouts.length} of ${workouts.length} workouts`,
                )}
              </p>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={text(
                "Tìm người dùng, prompt hoặc thiết bị",
                "Search user, prompt or equipment",
              )}
            />
          </div>

          <div className="admin-workout-filters">
            <EditableCombobox
              value={workoutEquipmentFilter}
              onChange={setWorkoutEquipmentFilter}
              suggestions={workoutEquipment}
              placeholder={text(
                "Nhập hoặc chọn thiết bị",
                "Type or select equipment",
              )}
            />
            <ModernSelect
              value={workoutPeriod}
              onChange={(event) =>
                setWorkoutPeriod(event.target.value as WorkoutPeriod)
              }
              aria-label={text("Lọc theo thời gian", "Filter by time")}
            >
              <option value="all">{text("Mọi thời gian", "All time")}</option>
              <option value="today">{text("Hôm nay", "Today")}</option>
              <option value="7days">{text("7 ngày qua", "Last 7 days")}</option>
              <option value="30days">
                {text("30 ngày qua", "Last 30 days")}
              </option>
            </ModernSelect>
            <ModernSelect
              value={workoutSort}
              onChange={(event) =>
                setWorkoutSort(event.target.value as WorkoutSort)
              }
              aria-label={text("Sắp xếp workout", "Sort workouts")}
            >
              <option value="newest">{text("Mới nhất", "Newest first")}</option>
              <option value="oldest">{text("Cũ nhất", "Oldest first")}</option>
              <option value="user">
                {text("Tên người dùng A–Z", "User name A–Z")}
              </option>
            </ModernSelect>
            {hasWorkoutFilters && (
              <button
                type="button"
                className="admin-clear-filters"
                onClick={() => {
                  setSearch("");
                  setWorkoutEquipmentFilter("");
                  setWorkoutPeriod("all");
                }}
              >
                {text("Xóa bộ lọc", "Clear filters")}
              </button>
            )}
          </div>

          <div className="admin-workout-list">
            {filteredWorkouts.length > 0 ? (
              filteredWorkouts.map((workout) => (
                <article key={workout.id} className="admin-workout-item">
                  <div className="admin-workout-avatar">
                    {workout.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="admin-workout-main">
                    <div className="admin-workout-user">
                      <h3>{workout.username}</h3>
                      <span>{workout.email}</span>
                    </div>
                    <p>
                      {workout.userPrompt ||
                        text("Không có nội dung yêu cầu", "No prompt provided")}
                    </p>
                    <div className="admin-workout-meta">
                      <span>
                        <Dumbbell size={13} />
                        {workout.equipmentFilter ||
                          text("Không xác định", "Not specified")}
                      </span>
                      <span>
                        <Clock3 size={13} />
                        {new Date(workout.createdAt).toLocaleString(
                          language === "vi" ? "vi-VN" : "en-US",
                        )}
                      </span>
                      <span
                        className={
                          workout.rawAiJson ? "has-result" : "no-result"
                        }
                      >
                        {workout.rawAiJson
                          ? text("Đã tạo thành công", "Generated")
                          : text("Không có kết quả", "No result")}
                      </span>
                    </div>
                  </div>
                  <details className="admin-workout-json">
                    <summary>
                      {text("Xem kết quả JSON", "View JSON result")}
                    </summary>
                    <pre>
                      {workout.rawAiJson || text("Không có dữ liệu", "No data")}
                    </pre>
                  </details>
                </article>
              ))
            ) : (
              <div className="admin-filter-empty">
                <ClipboardList size={30} />
                <strong>
                  {text("Không tìm thấy workout", "No workouts found")}
                </strong>
                <p>
                  {text(
                    "Hãy thử thay đổi từ khóa hoặc điều kiện lọc.",
                    "Try changing the search or filters.",
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setWorkoutEquipmentFilter("");
                    setWorkoutPeriod("all");
                  }}
                >
                  {text("Xóa bộ lọc", "Clear filters")}
                </button>
              </div>
            )}
          </div>
        </section>
      </section>
    );
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <Activity size={27} />
          <div>
            <strong>WorkoutRag</strong>
            <small>Admin Console</small>
          </div>
        </Link>

        <p className="admin-sidebar-label">{text("QUẢN LÝ", "MANAGEMENT")}</p>
        <nav className="admin-side-nav">
          {tabs.map(([value, label, Icon]) => (
            <button
              key={value}
              className={tab === value ? "active" : ""}
              onClick={() => {
                setTab(value);
                setSearch("");
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
              {value === "users" && <small>{users.length}</small>}
              {value === "exercises" && <small>{exercises.length}</small>}
              {value === "workouts" && <small>{workouts.length}</small>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={() => navigate("/settings")}>
            <Settings size={19} />
            <span>{text("Cài đặt", "Settings")}</span>
          </button>
          <button
            className="admin-logout"
            onClick={() => {
              logout();
              navigate("/", { replace: true });
            }}
          >
            <LogOut size={19} />
            <span>{text("Đăng xuất", "Log out")}</span>
          </button>
        </div>
      </aside>

      <section className="admin-shell">
        <header className="admin-topbar">
          <div>
            <p className="admin-kicker">
              {text("KHU VỰC QUẢN TRỊ", "ADMIN AREA")}
            </p>
            <h1>{tabs.find(([value]) => value === tab)?.[1]}</h1>
          </div>
          <div className="admin-topbar-actions">
            <button className="btn-secondary" onClick={() => void load()}>
              {text("Làm mới", "Refresh")}
            </button>
            <Link to="/dashboard" className="btn-secondary">
              {text("Về dashboard", "Back to dashboard")}
            </Link>
          </div>
        </header>
        <main className="admin-container">
          {error && <div className="admin-error">{error}</div>}
          {renderContent()}
        </main>
      </section>
    </div>
  );
}
