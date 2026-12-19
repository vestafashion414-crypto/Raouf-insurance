import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const ALLOWED_MIME = new Set(["video/mp4", "video/webm"]);
const MAX_BYTES = 200 * 1024 * 1024; // 200 MB

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function requireAdmin(authHeader: string | null) {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const { data: userData, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userData?.user) return null;

  const role = userData.user.app_metadata?.role;
  if (role !== "admin") return null;
  return { admin, userId: userData.user.id };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const ctx = await requireAdmin(req.headers.get("Authorization"));
    if (!ctx) return json({ error: "Unauthorized" }, 401);
    const { admin } = ctx;

    const url = new URL(req.url);

    // LIST recent uploads
    if (req.method === "GET" && url.searchParams.get("action") === "list") {
      const { data, error } = await admin.storage.from("site-media").list("background", {
        limit: 20,
        sortBy: { column: "created_at", order: "desc" },
      });
      if (error) return json({ error: "Could not list files" }, 500);
      return json({ files: data ?? [] });
    }

    // UPLOAD + activate in one step
    if (req.method === "POST") {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) return json({ error: "Missing file" }, 400);

      if (!ALLOWED_MIME.has(file.type)) {
        return json({ error: "Only MP4 and WebM videos are allowed" }, 400);
      }
      if (file.size > MAX_BYTES) {
        return json({ error: "File is too large (max 200MB)" }, 400);
      }

      const ext = file.type === "video/webm" ? "webm" : "mp4";
      const stamp = Date.now();
      const path = `background/bg-${stamp}.${ext}`;

      const { error: upErr } = await admin.storage
        .from("site-media")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) {
        console.error("upload failed", upErr);
        return json({ error: "Upload failed" }, 500);
      }

      const { error: setErr } = await admin
        .from("site_settings")
        .update({ background_video_path: path, updated_at: new Date().toISOString() })
        .eq("id", "global");
      if (setErr) {
        console.error("settings update failed", setErr);
        return json({ error: "Uploaded but could not activate the video" }, 500);
      }

      return json({ ok: true, path });
    }

    // ACTIVATE an already-uploaded file
    if (req.method === "POST" && url.searchParams.get("action") === "activate") {
      const path = url.searchParams.get("path");
      if (!path || path.includes("..") || !path.startsWith("background/")) {
        return json({ error: "Invalid path" }, 400);
      }
      const { error } = await admin
        .from("site_settings")
        .update({ background_video_path: path, updated_at: new Date().toISOString() })
        .eq("id", "global");
      if (error) return json({ error: "Could not activate the video" }, 500);
      return json({ ok: true });
    }

    // SIGN the active (or requested) video for preview/playback
    if (req.method === "GET" && url.searchParams.get("action") === "sign") {
      const path = url.searchParams.get("path");
      let target = path;
      if (!target) {
        const { data } = await admin
          .from("site_settings")
          .select("background_video_path")
          .eq("id", "global")
          .maybeSingle();
        target = data?.background_video_path ?? null;
      }
      if (!target) return json({ url: null });

      const { data, error } = await admin.storage
        .from("site-media")
        .createSignedUrl(target, 60 * 60);
      if (error || !data) return json({ error: "Could not sign video URL" }, 500);
      return json({ url: data.signedUrl, path: target });
    }

    // DELETE an uploaded file
    if (req.method === "DELETE") {
      const path = url.searchParams.get("path");
      if (!path || path.includes("..") || !path.startsWith("background/")) return json({ error: "Invalid path" }, 400);
      const { error } = await admin.storage.from("site-media").remove([path]);
      if (error) return json({ error: "Could not delete file" }, 500);

      const { data: settings } = await admin
        .from("site_settings")
        .select("background_video_path")
        .eq("id", "global")
        .maybeSingle();
      if (settings?.background_video_path === path) {
        await admin
          .from("site_settings")
          .update({ background_video_path: null, updated_at: new Date().toISOString() })
          .eq("id", "global");
      }
      return json({ ok: true });
    }

    return json({ error: "Method not allowed" }, 405);
  } catch (err) {
    console.error("admin-video error", err);
    return json({ error: "Unexpected server error" }, 500);
  }
});
