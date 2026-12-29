function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing. Run: npm run setup`);
  return value;
}

export const config = {
  port: 3000,
  /** Host names the browser may use. Others are refused, so that a web page cannot reach the app. */
  allowedHosts: ["localhost", "127.0.0.1"],
  apiUrl: process.env.API_URL ?? "http://127.0.0.1:8000",
  apiKey: required("INTERNAL_API_KEY"),
  uiFolder: "../frontend/dist",
};
