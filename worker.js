export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // قراءة المحتوى لجميع المستخدمين
    if (url.pathname === "/api/content" && request.method === "GET") {
      const data = await env.UAE_TV_DATA.get("content");

      return Response.json(
        data ? JSON.parse(data) : { movies: [], series: [] },
        {
          headers: {
            "Cache-Control": "no-store"
          }
        }
      );
    }

    // إضافة أو تحديث المحتوى للأدمن
    if (url.pathname === "/api/content" && request.method === "POST") {
      if (
        !env.ADMIN_PIN ||
        request.headers.get("x-admin-pin") !== env.ADMIN_PIN
      ) {
        return Response.json(
          { error: "Unauthorized" },
          { status: 401 }
        );
      }

      try {
        const data = await request.json();

        if (
          !data ||
          !Array.isArray(data.movies) ||
          !Array.isArray(data.series)
        ) {
          return Response.json(
            { error: "Invalid content" },
            { status: 400 }
          );
        }

        await env.UAE_TV_DATA.put("content", JSON.stringify(data));

        return Response.json({ success: true });
      } catch {
        return Response.json(
          { error: "Invalid JSON" },
          { status: 400 }
        );
      }
    }

    // عرض صفحات الموقع
    return env.ASSETS.fetch(request);
  }
};

