"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUpload } from "@/components/ui/file-upload";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { ChevronDownIcon } from "lucide-react";
import { toast } from "sonner";

type Profile = {
  full_name: string | null;
  bio: string | null;
  dob: string | null;
  avatar_url: string | null;
  primary_interest: string | null;
  energy_level: string | null;
};

type FileItem = {
  id: string;
  name: string;
  url: string;
  created_at: string;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [documents, setDocuments] = useState<FileItem[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [uploadKey, setUploadKey] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingProfile(true);

        const [profileRes, docsRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/documents"),
        ]);

        if (!profileRes.ok) throw new Error("Failed to load profile");
        if (!docsRes.ok) throw new Error("Failed to load documents");

        const profileData = await profileRes.json();
        const docsData = await docsRes.json();

        setProfile(profileData);
        setDocuments(docsData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoadingProfile(false);
      }
    }

    loadData();
  }, []);

  // ── Loading Skeleton ──
  if (loadingProfile) {
    return (
      <div className="mx-auto max-w-6xl p-8">
        {/* Header skeleton */}
        <div className="flex items-center gap-8 mb-12">
          <Skeleton className="h-32 w-32 rounded-none bg-carbon-mid" />
          <div className="space-y-3 flex-1">
            <Skeleton className="h-8 w-48 rounded-none bg-carbon-mid" />
            <Skeleton className="h-4 w-72 rounded-none bg-carbon-mid" />
          </div>
        </div>
        {/* Grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-80 rounded-none bg-carbon-mid" />
          <Skeleton className="h-80 rounded-none bg-carbon-mid" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6 text-racing-red font-display uppercase tracking-wider">
        Unauthorized
      </div>
    );
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      if (!res.ok) throw new Error("Failed to save profile");

      toast.success("Profile updated");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0]) return;

    setUploadingAvatar(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", e.target.files[0]);

      const res = await fetch("/api/avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Avatar upload failed");

      const data = await res.json();

      // Append cache-busting param so the browser fetches the new image
      const freshUrl = data.avatar_url.split("?")[0] + "?t=" + Date.now();
      setProfile((prev) =>
        prev ? { ...prev, avatar_url: freshUrl } : prev
      );
      toast.success("Avatar updated");
    } catch (err: any) {
      setError(err.message);
      toast.error("Failed to upload avatar");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleDocumentUpload(files: File[]) {
    if (!files.length) return;

    setUploadingDoc(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", files[0]);

      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Document upload failed");

      const docsRes = await fetch("/api/documents");
      const docsData = await docsRes.json();
      setDocuments(docsData);
      setUploadKey((k) => k + 1); // Reset the FileUpload component
      toast.success("Document uploaded");
    } catch (err: any) {
      setError(err.message);
      toast.error("Failed to upload document");
    } finally {
      setUploadingDoc(false);
    }
  }

  async function handleDeleteDocument(id: string) {
    setDeletingDocId(id);
    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      toast.success("Document deleted");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDeletingDocId(null);
    }
  }

  const initials = profile.full_name
    ? profile.full_name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : "U";

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 lg:px-8">
      {/* ── Error Banner ── */}
      {error && (
        <div className="mb-8 flex gap-4 px-5 py-4 border-l-[3px] bg-racing-red/[0.07] border-l-racing-red">
          <span className="font-display font-black text-base leading-none mt-0.5 text-racing-red">
            !
          </span>
          <p className="text-steel-light text-[0.84rem] leading-relaxed">
            {error}
          </p>
        </div>
      )}

      {/* ── Driver Card Header ── */}
      <section className="relative mb-12 overflow-hidden border border-steel/15 bg-carbon-mid">
        {/* Top racing-red accent */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-racing-red" />

        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-8 p-8 pt-10">
          {/* Avatar with upload overlay */}
          <div className="relative group shrink-0">
            <Avatar className="h-32 w-32 rounded-none border-2 border-steel/30 transition-all duration-300 group-hover:border-racing-red">
              <AvatarImage src={profile.avatar_url ?? ""} />
              <AvatarFallback className="rounded-none bg-carbon-light font-display text-3xl font-black text-steel">
                {initials}
              </AvatarFallback>
            </Avatar>

            {/* Hover overlay for avatar change */}
            <label className="absolute inset-0 flex items-center justify-center bg-carbon/70 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity duration-250">
              <span className="font-display text-[0.62rem] font-bold tracking-[0.2em] uppercase text-white-smoke">
                {uploadingAvatar ? "Uploading…" : "Change"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>

            {/* Uploading indicator */}
            {uploadingAvatar && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-racing-red animate-pulse" />
            )}
          </div>

          {/* Name + Meta */}
          <div className="flex-1 text-center sm:text-left pb-1">
            <p className="font-display text-[0.65rem] font-semibold tracking-[0.3em] uppercase text-racing-red mb-2 flex items-center gap-2 justify-center sm:justify-start">
              <span className="block w-5 h-px bg-racing-red" />
              Driver Profile
            </p>
            <h1 className="font-display text-4xl font-black uppercase tracking-tight text-white-smoke leading-none mb-3">
              {profile.full_name || "Set Your Name"}
            </h1>
            {profile.bio && (
              <p className="text-steel-light text-sm leading-relaxed max-w-md line-clamp-2">
                {profile.bio}
              </p>
            )}
            {profile.dob && (
              <p className="font-display text-[0.62rem] font-semibold tracking-[0.2em] uppercase text-steel mt-3">
                DOB: {new Date(profile.dob).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
              </p>
            )}
          </div>

          {/* Decorative number */}
          <span className="hidden md:block font-display font-black text-[7rem] leading-none text-transparent select-none" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.04)" }}>
            01
          </span>
        </div>
      </section>

      {/* ── Gold Divider ── */}
      <div className="h-[2px] w-16 bg-gold mb-10" />

      {/* ── Two Column Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Left: Profile Form ── */}
        <section className="relative border border-steel/15 bg-carbon-mid overflow-hidden">
          {/* Top accent that animates on hover */}
          <div className="absolute top-0 left-0 w-full h-0.5 bg-racing-red scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />

          <div className="p-7">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide text-white-smoke mb-1">
              Edit Profile
            </h2>
            <p className="font-display text-[0.62rem] font-semibold tracking-[0.25em] uppercase text-steel mb-6">
              Personal Information
            </p>

            <form onSubmit={handleProfileSubmit} className="space-y-5">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="font-display text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-steel flex items-center gap-2">
                  <span className="block w-2 h-2 bg-racing-red" />
                  Full Name
                </label>
                <Input
                  placeholder="Your full name"
                  value={profile.full_name ?? ""}
                  onChange={(e) =>
                    setProfile({ ...profile, full_name: e.target.value })
                  }
                  className="rounded-none bg-white/[0.03] border-steel/30 text-white-smoke font-body focus-visible:ring-0 focus-visible:border-racing-red placeholder:text-steel/50 h-11"
                />
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <label className="font-display text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-steel flex items-center gap-2">
                  <span className="block w-2 h-2 bg-racing-red" />
                  Bio
                </label>
                <Textarea
                  placeholder="Tell us about yourself — your travel style, interests…"
                  value={profile.bio ?? ""}
                  onChange={(e) =>
                    setProfile({ ...profile, bio: e.target.value })
                  }
                  className="rounded-none bg-white/[0.03] border-steel/30 text-white-smoke font-body focus-visible:ring-0 focus-visible:border-racing-red placeholder:text-steel/50 min-h-[120px] resize-none"
                />
              </div>

              {/* Primary Interest */}
              <div className="space-y-3">
                <label className="font-display text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-steel flex items-center gap-2">
                  <span className="block w-2 h-2 bg-racing-red" />
                  Primary Interest
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["Food", "Relax", "Adventure", "Culture"].map((interest) => {
                    const isSelected = profile.primary_interest === interest;
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => setProfile({ ...profile, primary_interest: interest })}
                        className={`rounded-none border py-2.5 px-4 font-display text-[0.62rem] font-bold tracking-widest uppercase transition-all duration-200 ${isSelected
                          ? "bg-racing-red border-racing-red text-white-smoke"
                          : "bg-white/[0.03] border-steel/20 text-steel hover:border-steel/40 hover:text-white-smoke"
                          }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Energy Level */}
              <div className="space-y-3">
                <label className="font-display text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-steel flex items-center gap-2">
                  <span className="block w-2 h-2 bg-gold" />
                  Energy Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Low", "Moderate", "High"].map((level) => {
                    const isSelected = profile.energy_level === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setProfile({ ...profile, energy_level: level })}
                        className={`rounded-none border py-2.5 px-2 font-display text-[0.62rem] font-bold tracking-widest uppercase transition-all duration-200 ${isSelected
                          ? "bg-gold border-gold text-carbon font-black"
                          : "bg-white/[0.03] border-steel/20 text-steel hover:border-steel/40 hover:text-white-smoke"
                          }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date of Birth */}
              <div className="space-y-1.5">
                <label className="font-display text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-steel flex items-center gap-2">
                  <span className="block w-2 h-2 bg-racing-red" />
                  Date of Birth
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      data-empty={!profile.dob}
                      className="w-full justify-between text-left font-body rounded-none bg-white/[0.03] border-steel/30 text-white-smoke focus-visible:ring-0 focus-visible:border-racing-red h-11 data-[empty=true]:text-steel/50 hover:bg-white/[0.05] hover:text-white-smoke"
                    >
                      {profile.dob
                        ? format(new Date(profile.dob), "PPP")
                        : "Pick a date"}
                      <ChevronDownIcon className="h-4 w-4 text-steel" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-none border-steel/30 bg-carbon-mid" align="start">
                    <Calendar
                      mode="single"
                      selected={profile.dob ? new Date(profile.dob) : undefined}
                      onSelect={(day) =>
                        setProfile({
                          ...profile,
                          dob: day ? day.toISOString().split("T")[0] : null,
                        })
                      }
                      defaultMonth={profile.dob ? new Date(profile.dob) : undefined}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-none font-display font-bold uppercase tracking-widest bg-racing-red text-white-smoke hover:bg-red-dim px-10 py-3.5 transition-all duration-250 active:scale-[0.97] disabled:opacity-50"
                >
                  {savingProfile ? (
                    <span className="flex items-center gap-2">
                      <span className="inline-block h-3 w-3 border-2 border-white-smoke/30 border-t-white-smoke animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    "Save Profile"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* ── Right: Documents ── */}
        <section className="relative border border-steel/15 bg-carbon-mid overflow-hidden flex flex-col">
          <div className="p-7 pb-5">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide text-white-smoke mb-1">
              Documents
            </h2>
            <p className="font-display text-[0.62rem] font-semibold tracking-[0.25em] uppercase text-steel mb-6">
              Upload travel documents
            </p>

            {/* FileUpload Component */}
            <div className="border border-dashed border-steel/25 bg-carbon-light/50 transition-colors duration-300 hover:border-racing-red/40">
              <FileUpload key={uploadKey} onChange={handleDocumentUpload} />
            </div>

            {uploadingDoc && (
              <div className="mt-3 flex items-center gap-2">
                <span className="inline-block h-3 w-3 border-2 border-steel/30 border-t-racing-red animate-spin" />
                <p className="font-display text-[0.62rem] font-semibold tracking-[0.2em] uppercase text-steel">
                  Uploading…
                </p>
              </div>
            )}
          </div>

          {/* Document List */}
          {documents.length > 0 && (
            <div className="border-t border-steel/10 px-7 py-5 flex-1">
              <p className="font-display text-[0.62rem] font-semibold tracking-[0.25em] uppercase text-steel mb-3">
                {documents.length} file{documents.length !== 1 ? "s" : ""} uploaded
              </p>
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="group/doc flex items-center justify-between gap-3 border border-steel/10 bg-carbon-light p-3 transition-all duration-250 hover:border-racing-red/30 hover:bg-carbon-light/80"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* File icon */}
                      <div className="shrink-0 flex items-center justify-center w-8 h-8 bg-racing-red/10 text-racing-red">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14,2 14,8 20,8" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <a
                          href={doc.url}
                          target="_blank"
                          className="block font-display text-[0.78rem] font-bold tracking-wider uppercase text-white-smoke hover:text-racing-red transition-colors truncate"
                        >
                          {doc.name}
                        </a>
                        <p className="font-display text-[0.58rem] tracking-[0.15em] uppercase text-steel">
                          {new Date(doc.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={deletingDocId === doc.id}
                          className="shrink-0 rounded-none font-display font-bold text-[0.62rem] tracking-widest uppercase text-racing-red border border-racing-red/40 hover:text-white-smoke hover:bg-racing-red hover:border-racing-red transition-all duration-200 px-3 py-1.5 disabled:opacity-50"
                        >
                          {deletingDocId === doc.id ? (
                            <span className="flex items-center gap-1.5">
                              <span className="inline-block h-2.5 w-2.5 border-2 border-racing-red/30 border-t-racing-red animate-spin" />
                              Deleting…
                            </span>
                          ) : (
                            "Delete"
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-none border-steel/30 bg-carbon-mid">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="font-display font-extrabold uppercase tracking-wide text-white-smoke">
                            Delete Document
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-steel-light text-sm">
                            Are you sure you want to delete <span className="font-bold text-white-smoke">{doc.name}</span>? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-none font-display font-bold uppercase tracking-widest border-steel/30 text-steel hover:text-white-smoke hover:bg-carbon-light">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="rounded-none font-display font-bold uppercase tracking-widest bg-racing-red text-white-smoke hover:bg-red-dim"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
