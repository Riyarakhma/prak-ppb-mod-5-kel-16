// src/pages/ProfilePage.jsx
import { useState, useEffect, useRef } from "react";
import {
  Camera,
  Edit2,
  Save,
  X,
  Mail,
  MapPin,
  Calendar,
  Heart,
  ChefHat,
  Award,
  Loader,
  AlertCircle,
  RefreshCw,
  User,
  Star,
} from "lucide-react";

import userService from "../services/userService";
import recipeService from "../services/recipeService";
import LazyImage from "../components/common/LazyImage";
import statsService from "../services/statsService";

export default function ProfilePage({ onRecipeClick }) {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    username: "",
    fullName: "",
    email: "",
    bio: "",
    placeOfBirth: "",
    dateOfBirth: "",
  });

  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const [favorites, setFavorites] = useState([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const [stats, setStats] = useState({
    totalRecipes: 0,
    totalReviews: 0,
    totalFavorites: 0,
  });

  useEffect(() => {
    loadProfile();
    loadFavoritesFromLocalStorage();
  }, []);

  useEffect(() => {
    if (favorites.length > 0) loadFavoriteRecipes();
  }, [favorites]);

  function formatToInputDate(d) {
    if (!d) return "";
    const date = new Date(d);
    if (isNaN(date.getTime())) return "";
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;
  }

  function parseFromInputDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date.toISOString();
  }

  const loadProfile = () => {
    const userProfile = userService.getUserProfile() || {};

    const fullName = userProfile.fullName ?? userProfile.full_name ?? userProfile.name ?? "";
    const placeOfBirth =
      userProfile.placeOfBirth ?? userProfile.place_of_birth ?? userProfile.place ?? "";
    const dateOfBirthRaw =
      userProfile.dateOfBirth ?? userProfile.date_of_birth ?? userProfile.dob ?? "";

    setProfile(userProfile);
    setEditForm({
      username: userProfile.username ?? "",
      fullName,
      email: userProfile.email ?? "",
      bio: userProfile.bio ?? "",
      placeOfBirth,
      dateOfBirth: formatToInputDate(dateOfBirthRaw),
    });

    setAvatarPreview(userProfile.avatar ?? userProfile.avatar_url ?? null);

    const s = statsService.getUserStats();
    setStats(s || { totalRecipes: 0, totalReviews: 0, totalFavorites: 0 });
  };

  const loadFavoritesFromLocalStorage = () => {
    try {
      const stored = localStorage.getItem("favorites");
      if (!stored) return setFavorites([]);

      const parsed = JSON.parse(stored);
      const normalized = Array.isArray(parsed)
        ? parsed.map((item) => (typeof item === "string" ? { id: item } : item))
        : [];

      setFavorites(normalized);
    } catch (err) {
      console.error(err);
      setFavorites([]);
    }
  };

  const loadFavoriteRecipes = async () => {
    if (!favorites || favorites.length === 0) return setFavoriteRecipes([]);

    try {
      setLoadingFavorites(true);
      const slice = favorites.slice(0, 12);
      const results = [];

      for (const fav of slice) {
        try {
          const id = fav?.id ?? fav;
          const r = await recipeService.getRecipeById(id);
          if (r?.success && r.data) results.push(r.data);
        } catch (err) {
          console.error(err);
        }
      }

      setFavoriteRecipes(results);
    } catch (err) {
      console.error(err);
      setLoadError("Tidak dapat memuat resep favorit");
    } finally {
      setLoadingFavorites(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("File harus berupa gambar");
    if (file.size > 2 * 1024 * 1024) return alert("Max 2MB");

    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async () => {
    const payload = {
      username: editForm.username.trim(),
      fullName: editForm.fullName.trim(),
      email: editForm.email.trim(),
      bio: editForm.bio,
      placeOfBirth: editForm.placeOfBirth,
      dateOfBirth: parseFromInputDate(editForm.dateOfBirth),
      avatar: avatarPreview,
    };

    try {
      const result = await userService.saveUserProfile(payload);
      if (result?.success) {
        setProfile(result.data);
        setIsEditing(false);
        alert("Profil Berhasil Disimpan");
      } else alert("Gagal menyimpan");
    } catch (err) {
      alert("Error saat simpan profil");
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    loadProfile();
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="max-w-5xl mx-auto px-4 pt-10">
        {/* HEADER CARD */}
        <div className="relative bg-white shadow-xl rounded-3xl border p-6 pb-14">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-20">
            <div className="relative">
              <div className="absolute inset-0 w-40 h-40 rounded-full bg-blue-300 blur-2xl opacity-40"></div>

              <div className="relative w-32 h-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-slate-200">
                {avatarPreview ? (
                  <LazyImage src={avatarPreview} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-500">
                    <User className="w-14 h-14 text-white" />
                  </div>
                )}
              </div>

              <label className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center cursor-pointer shadow-md hover:bg-blue-700">
                <Camera className="w-5 h-5 text-white" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
          </div>

          <div className="mt-20 text-center">
            <h1 className="text-3xl font-bold text-slate-800">{profile?.username}</h1>

            <div className="text-slate-600 space-y-1 mt-3">
              {profile?.email && (
                <div className="flex items-center justify-center gap-2 text-sm">
                  <Mail className="w-4 h-4" /> <span>{profile.email}</span>
                </div>
              )}

              {profile?.location && (
                <div className="flex items-center justify-center gap-2 text-sm">
                  <MapPin className="w-4 h-4" /> <span>{profile.location}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="mt-4 px-5 py-2 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-md transition"
            >
              <Edit2 className="w-4 h-4 inline mr-2" /> Edit Profil
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-md border p-5 text-center">
            <ChefHat className="w-7 h-7 mx-auto text-blue-600 mb-2" />
            <p className="text-2xl font-bold">{stats.totalRecipes}</p>
            <p className="text-slate-600 text-sm">Resep</p>
          </div>

          <div className="bg-white rounded-2xl shadow-md border p-5 text-center">
            <Heart className="w-7 h-7 mx-auto text-red-500 mb-2" />
            <p className="text-2xl font-bold">{stats.totalFavorites}</p>
            <p className="text-slate-600 text-sm">Favorit</p>
          </div>

          <div className="bg-white rounded-2xl shadow-md border p-5 text-center">
            <Award className="w-7 h-7 mx-auto text-amber-500 mb-2" />
            <p className="text-2xl font-bold">{stats.totalReviews}</p>
            <p className="text-slate-600 text-sm">Ulasan</p>
          </div>
        </div>

        {/* Favorites */}
        <div className="mb-10 mt-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Resep Favorit</h2>
              <p className="text-sm text-slate-500">Koleksi resep yang kamu simpan</p>
            </div>

            <button onClick={loadFavoriteRecipes} className="p-2 rounded-full bg-blue-600 text-white shadow hover:bg-blue-700 transition">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {loadingFavorites && (
            <div className="text-center py-10">
              <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            </div>
          )}

          {!loadingFavorites && favoriteRecipes.length === 0 && (
            <div className="text-center py-12">
              <Heart className="w-10 h-10 mx-auto text-red-400 mb-3" />
              <p className="text-slate-600 font-medium">Belum ada resep favorit</p>
              <p className="text-slate-400 text-sm">Tandai resep untuk muncul di sini</p>
            </div>
          )}

          {favoriteRecipes.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {favoriteRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  onClick={() => onRecipeClick(recipe.id)}
                  className="cursor-pointer group bg-white rounded-2xl border shadow-sm hover:shadow-md transition overflow-hidden"
                >
                  <div className="relative h-28 md:h-32 w-full overflow-hidden">
                    <img src={recipe.image_url} className="w-full h-full object-cover group-hover:scale-105 transition" />
                  </div>

                  <div className="p-3">
                    <h3 className="font-semibold text-slate-800 text-sm leading-tight line-clamp-2">
                      {recipe.name}
                    </h3>

                    <div className="flex items-center gap-1 mt-2">
                      <Star className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-slate-600">
                        {recipe.average_rating || "0.0"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* EDIT MODAL */}
        {isEditing && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-3xl shadow-2xl w-[92%] max-w-3xl p-6">

              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Edit Profil</h3>
                <button onClick={handleCancelEdit} className="p-2 rounded-md hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Username" name="username" value={editForm.username} onChange={handleInputChange} />
                <Input label="Nama Lengkap" name="fullName" value={editForm.fullName} onChange={handleInputChange} />
                <Input label="Email" name="email" type="email" value={editForm.email} onChange={handleInputChange} />
                <Input label="Tempat Lahir" name="placeOfBirth" value={editForm.placeOfBirth} onChange={handleInputChange} />
                <Input label="Tanggal Lahir" name="dateOfBirth" type="date" value={editForm.dateOfBirth} onChange={handleInputChange} />

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
                  <textarea name="bio" value={editForm.bio} onChange={handleInputChange} rows={3} className="w-full px-4 py-2 border rounded-lg" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-20 h-20 rounded-md overflow-hidden border shadow-sm">
                    {avatarPreview ? (
                      <img src={avatarPreview} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100">
                        <User className="w-6 h-6 text-slate-400" />
                      </div>
                    )}
                  </div>

                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white border cursor-pointer">
                    <Camera className="w-4 h-4 text-slate-600" />
                    <span className="text-sm text-slate-700">Unggah Foto</span>
                    <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                  </label>

                  {avatarPreview && (
                    <button
                      onClick={() => {
                        setAvatarPreview(null);
                        setAvatarFile(null);
                      }}
                      className="px-3 py-2 rounded-full bg-red-50 text-red-600 border hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={handleCancelEdit} className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200">
                    Batal
                  </button>

                  <button
                    onClick={handleSaveProfile}
                    className="px-5 py-2 rounded-full bg-blue-600 text-white flex items-center gap-2 hover:bg-blue-700"
                  >
                    <Save className="w-4 h-4" /> Simpan
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function Input({ label, name, type = "text", value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2 border rounded-lg"
      />
    </div>
  );
}
