function getRequiredEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const userData = {
  get username(): string {
    return getRequiredEnvironmentVariable('TEST_USERNAME');
  },
  get password(): string {
    return getRequiredEnvironmentVariable('TEST_PASSWORD');
  },
};