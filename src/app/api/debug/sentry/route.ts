export async function GET() {
    if (process.env.NODE_ENV !== "development") {
      return new Response(null, { status: 404 });
    }
  
    throw new Error("Sentry test: deliberate server-side error");
  }