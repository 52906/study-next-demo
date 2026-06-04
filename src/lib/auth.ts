export const demoUser = {
  id: "usr_demo_1001",
  name: "Mia Chen",
  email: "mia@example.com",
  role: "customer",
  tier: "Gold member",
};

export async function getDemoSession() {
  return {
    user: demoUser,
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
  };
}
